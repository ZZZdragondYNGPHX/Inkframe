import { reactive, watch } from 'vue';
import { ttsQueues } from '../backends/queue';
import { resolveGalEligibleProfiles, resolveGalProfile, type GalPlanDraft, type GalPlanDraftBeat } from '../core/galPlan';
import { buildGalTimeline, isGalIllustration, isGalScenePlan, type GalFloorTimeline } from '../core/galTimeline';
import { isProfileCompatibleWithLock, resolveAnnotationLock } from '../core/presets';
import type { BackendType, ShotAngle, ShotFraming, ShotRelation, TtsScriptMode } from '../core/types';
import { isServerAudioPath, isServerImagePath } from '../st/files';
import { getMessageBucket } from '../st/storage';
import { useToast } from '../ui/components/toastState';
import { audioCacheRevision, hasAudioCache } from './audioCache';
import { sanitizeDebugText } from './debugLog';
import { galSessionState } from './galSession';
import { assertGalImageReady, commitGalDraftForFloor, generateImageForAnnotation, getVisualStateForMessage, isCurrentGalFloor,
  CompensationSaveError, locateGalFloor, onFloorRefresh, planGalDraftForFloor, type GalFloor } from './pipeline';
import { runtimeEntries, runtimeKey } from './runtime';
import { chatSettings, effectiveCharacters, settings } from './settings';
import { confirmAndEnsureVoiceScript, getCommittedVoiceScript, synthesizeSegmentAudio, voiceDataRevision } from './voicePipeline';

export type GalPrepPhase = 'idle' | 'planning' | 'committing' | 'preparing' | 'done' | 'cancelled' | 'error';
export type GalAssetProbeResult = 'ok' | 'missing' | 'unreachable';
type AssetProbe = (url: string, signal?: AbortSignal) => Promise<GalAssetProbeResult>;

async function probeServerAsset(url: string, signal?: AbortSignal): Promise<GalAssetProbeResult> {
  let response = await fetch(url, { method: 'HEAD', signal });
  if (response.status === 405) {
    signal?.throwIfAborted();
    response = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-0' }, signal });
    // Some servers ignore Range and stream the entire file.
    await response.body?.cancel();
  }
  if (response.ok || response.status === 206) return 'ok';
  return response.status === 404 || response.status === 410 ? 'missing' : 'unreachable';
}

let probeAsset: AssetProbe = probeServerAsset;
export function setGalAssetProbeForTesting(probe?: AssetProbe | null): void {
  probeAsset = probe ?? probeServerAsset;
}

export interface GalBeatReadiness {
  beatId: string;
  annotationId: string;
  profileId: string;
  profileName: string;
  backendType?: BackendType;
  unmapped?: boolean;
  assetStatus?: GalAssetProbeResult;
  title?: string;
  firstSegmentIndex: number;
  lastSegmentIndex: number;
  hasImage: boolean;
  imagePath: string | null;
  hasDraft: boolean;
  generating: boolean;
  errorMessage?: string;
}

export interface GalFloorReadiness {
  sourceHash: string;
  hasCommittedScript: boolean;
  isScriptStale: boolean;
  hasExplicitPlan: boolean;
  totalBeats: number;
  readyBeats: number;
  missingImageBeats: number;
  unreachableImageBeats: number;
  beats: GalBeatReadiness[];
  annotationAssetStatuses?: Record<string, {
    imagePath: string | null;
    assetStatus: GalAssetProbeResult;
    hasImage: boolean;
  }>;
  totalLines: number;
  readyAudioLines: number;
  missingAudioLines: number;
  unreachableAudioLines: number;
  missingAudioSegmentIds: string[];
  missingServerCandidateIds?: string[];
  allReady: boolean;
}

export interface GalDirectorState {
  drawerOpen: boolean;
  chatId: string;
  messageId: number | null;
  swipeId: string;
  sourceHash: string;
  phase: GalPrepPhase;
  selectedProfileId: string;
  maxBeats: number;
  preferReuse: boolean;
  prepareImages: boolean;
  prepareAudio: boolean;
  audioScriptMode: TtsScriptMode;
  draft: GalPlanDraft | null;
  draftDirty: boolean;
  checkingReadiness: boolean;
  readiness: GalFloorReadiness | null;
  imageProgress: { done: number; total: number; succeeded: number; failed: number; verified: boolean; currentBeatTitle: string };
  audioProgress: { done: number; total: number };
  beatErrors: Record<string, string>;
  errorMessage: string | null;
  statusMessage: string;
}

const initialImageProgress = () => ({ done: 0, total: 0, succeeded: 0, failed: 0, verified: false, currentBeatTitle: '' });

function initialState(): GalDirectorState {
  return { drawerOpen: false, chatId: '', messageId: null, swipeId: '', sourceHash: '', phase: 'idle',
    selectedProfileId: '', maxBeats: 3, preferReuse: true, prepareImages: true, prepareAudio: true,
    audioScriptMode: chatSettings.ttsScriptModeOverride ?? settings.ttsScriptMode ?? 'rule',
    draft: null, draftDirty: false, checkingReadiness: false, readiness: null, imageProgress: initialImageProgress(),
    audioProgress: { done: 0, total: 0 }, beatErrors: {}, errorMessage: null, statusMessage: '' };
}
export const galDirectorState = reactive<GalDirectorState>(initialState());
const state = galDirectorState;
const toast = useToast();
const unmappedMessage = '存在未定位的分幕，请先为其重新指定起始句';
type Target = { chatId?: string; messageId?: number; swipeId?: string };
let locked: GalFloor | undefined;
let active: AbortController | undefined;
let taskGeneration = 0;
let inspection = 0;
let inspecting: AbortController | undefined;
let draftLines = '';

const errorText = (error: unknown) => sanitizeDebugText(error instanceof Error ? error.message : String(error));
const bucket = (floor: GalFloor) => getMessageBucket(floor.message, floor.swipeId);
const runtime = (floor: GalFloor, annotationId: string) => runtimeEntries.get(runtimeKey({ ...floor, annotationId }));
const annotation = (floor: GalFloor, id: string) => bucket(floor)?.annotations.find(item => item.id === id);
const parentDigest = (floor: GalFloor) => getVisualStateForMessage(floor.messageId - 1).historyDigest;

let beatErrorSummary: string | undefined;
const beatErrorMeta = new Map<string, {
  annotationId: string; fromRuntime: boolean; candidateCount: number; beatCandidateId?: string;
}>();

function setBeatError(floor: GalFloor, beat: GalBeatReadiness, failure: string) {
  const { beatId, annotationId } = beat;
  beatErrorMeta.set(beatId, { annotationId, fromRuntime: runtime(floor, annotationId)?.phase === 'error',
    candidateCount: annotation(floor, annotationId)?.candidates.length ?? 0,
    beatCandidateId: bucket(floor)?.gal?.beats.find(item => item.id === beatId)?.candidateId });
  state.beatErrors[beatId] = failure;
}

function clearBeatError(beatId: string) {
  beatErrorMeta.delete(beatId);
  delete state.beatErrors[beatId];
}

function clearAllBeatErrors() {
  beatErrorSummary = undefined;
  beatErrorMeta.clear();
  state.beatErrors = {};
}

function reconcileBeatErrors(floor: GalFloor) {
  if (!beatErrorMeta.size) return;
  const plan = explicitPlan(floor);
  for (const [beatId, meta] of beatErrorMeta) {
    const beat = plan?.beats.find(item => item.id === beatId);
    const ann = annotation(floor, meta.annotationId);
    if (!ann || (plan ? beat?.annotationId !== meta.annotationId : beatId !== meta.annotationId) ||
      (meta.fromRuntime && runtime(floor, meta.annotationId)?.phase !== 'error') ||
      ann.candidates.length > meta.candidateCount || beat?.candidateId !== meta.beatCandidateId) {
      clearBeatError(beatId);
    }
  }
  if (!beatErrorMeta.size && beatErrorSummary && state.errorMessage === beatErrorSummary) {
    Object.assign(state, { phase: 'idle', errorMessage: null });
    beatErrorSummary = undefined;
  }
}

function resolveTarget(target?: Target): GalFloor {
  if (target?.messageId !== undefined) return locateGalFloor(target.messageId, target);
  const { chatId, messageId, swipeId, sourceHash } = galSessionState;
  if (messageId === null) throw new Error('请先打开 GAL 楼层');
  const floor = locateGalFloor(messageId, { chatId: target?.chatId ?? chatId, swipeId: target?.swipeId ?? swipeId });
  if (floor.sourceHash !== sourceHash) throw new Error('当前楼层正文已变化');
  return floor;
}

function timeline(floor: GalFloor, derive = false): GalFloorTimeline {
  const data = bucket(floor);
  return buildGalTimeline({ message: floor.message, annotations: data?.annotations, galPlan: derive ? undefined : data?.gal,
    voiceScript: getCommittedVoiceScript(floor.message, floor.swipeId), textCleaning: settings.textCleaning,
    characters: effectiveCharacters.value, profiles: settings.profiles, llmPresets: settings.llmPresets });
}

function explicitPlan(floor: GalFloor) {
  const plan = bucket(floor)?.gal;
  return isGalScenePlan(plan) && plan.sourceHash === floor.sourceHash && plan.beats.length ? plan : undefined;
}

// Segment IDs and audio choices can change without changing the text anchors.
const lineKey = (view: GalFloorTimeline) => JSON.stringify(view.lines.map(({ segment }) =>
  [segment.startOffset, segment.endOffset, segment.rawText]));

function loadDraft(floor: GalFloor) {
  const plan = explicitPlan(floor);
  const view = timeline(floor);
  draftLines = lineKey(view);
  state.draft = plan ? { profileId: state.selectedProfileId, sourceHash: floor.sourceHash, parentDigest: parentDigest(floor),
    beats: plan.beats.map((beat, i) => {
      const mapped = view.beats.find(item => item.id === beat.id);
      return { id: beat.id, title: beat.title || `第 ${i + 1} 幕`, summary: beat.summary,
        reuseAnnotationId: beat.annotationId, profileId: annotation(floor, beat.annotationId)?.draft.profileId,
        startLineIndex: mapped?.firstSegmentIndex ?? -1, unmapped: !mapped,
        ...(!mapped && { originalAnchor: JSON.parse(JSON.stringify(beat.startAnchor)) }) };
    }) } : null;
  state.draftDirty = false;
}

function assertMapped() {
  if (state.draft?.beats.some(beat => beat.unmapped)) throw new Error(unmappedMessage);
}

function assertCurrent(floor: GalFloor, signal?: AbortSignal) {
  signal?.throwIfAborted();
  if (!isCurrentGalFloor(floor)) throw new DOMException('目标楼层或分支已变化', 'AbortError');
}

export async function inspectGalReadiness(floor: GalFloor, signal?: AbortSignal): Promise<GalFloorReadiness> {
  assertCurrent(floor, signal);
  const view = timeline(floor);
  const plan = explicitPlan(floor);
  const probes = new Map<string, Promise<GalAssetProbeResult>>();
  function probe(path: string) {
    let result = probes.get(path);
    if (!result) {
      result = probeAsset(path, signal).catch(() => {
        signal?.throwIfAborted();
        return 'unreachable' as const;
      });
      probes.set(path, result);
    }
    return result;
  }
  const annotations = new Map(bucket(floor)?.annotations.map(ann => [ann.id, ann]));
  const images = view.beats.map(async ({ id, annotationId, title, firstSegmentIndex, lastSegmentIndex, imagePath }): Promise<GalBeatReadiness> => {
    const ann = annotations.get(annotationId);
    const profileId = ann?.draft.profileId ?? '';
    const profile = settings.profiles.find(item => item.id === profileId);
    const assetStatus = imagePath ? await probe(imagePath) : 'missing';
    const entry = runtime(floor, annotationId);
    const entryOwner = entry?.pendingGalBinding?.galBeatId ?? entry?.galBeatId;
    const ownsRuntime = !entryOwner || entryOwner === id;
    const runtimeError = ownsRuntime ? entry?.errorMessage : undefined;
    return { beatId: id, annotationId, title, firstSegmentIndex, lastSegmentIndex, hasImage: assetStatus === 'ok', imagePath, assetStatus,
      profileId, profileName: profile?.name ?? (profileId || '未绑定方案'), backendType: profile?.backendType ?? ann?.draft.backendType,
      hasDraft: !!ann?.draft.basePrompt.trim() && isGalIllustration(ann, settings.profiles, settings.llmPresets),
      generating: !!entry && entry.phase !== 'error' && ownsRuntime, errorMessage: runtimeError ?? (floor === locked ? state.beatErrors[id] : undefined) };
  });
  // A draft can reuse a gallery selection outside the plan, or a different image from a pinned beat.
  const reusable = new Set<string>();
  for (const ann of annotations.values()) {
    if (isGalIllustration(ann, settings.profiles, settings.llmPresets)) reusable.add(ann.id);
  }
  if (floor === locked && state.draft) {
    for (const beat of state.draft.beats) if (beat.reuseAnnotationId) reusable.add(beat.reuseAnnotationId);
  }
  const assets = [...reusable].map(async id => {
    const ann = annotations.get(id);
    const selected = ann?.candidates.find(item => item.id === ann.selectedCandidateId);
    const imagePath = selected && isServerImagePath(selected.path) ? selected.path : null;
    const assetStatus = imagePath ? await probe(imagePath) : 'missing';
    return [id, { imagePath, assetStatus, hasImage: assetStatus === 'ok' }] as const;
  });
  const missingServerCandidateIds: string[] = [];
  const audio = view.lines.map(async ({ segment }): Promise<GalAssetProbeResult> => {
    const candidate = segment.candidates.find(item => item.id === segment.selectedCandidateId);
    if (!candidate || view.isPreviewScript) return 'missing';
    if (candidate.storage === 'server') {
      if (!candidate.path || !isServerAudioPath(candidate.path)) return 'missing';
      const status = await probe(candidate.path);
      if (status === 'missing') missingServerCandidateIds.push(candidate.id);
      return status;
    }
    return candidate.storage === 'cache' && candidate.cacheKey && await hasAudioCache(candidate.cacheKey, signal) ? 'ok' : 'missing';
  });
  const [beats, available, statuses] = await Promise.all([Promise.all(images), Promise.all(audio), Promise.all(assets)]);
  assertCurrent(floor, signal);
  const missingAudioSegmentIds = view.lines.filter(line => available[line.index] === 'missing').map(line => line.segment.id);
  const totalLines = view.lines.length, missingAudioLines = missingAudioSegmentIds.length;
  const unreachableAudioLines = available.filter(status => status === 'unreachable').length;
  const unreachableImageBeats = beats.filter(beat => beat.assetStatus === 'unreachable').length;
  const readyBeats = beats.filter(beat => beat.hasImage).length;
  const totalBeats = plan?.beats.length ?? beats.length;
  return { sourceHash: view.sourceHash, hasCommittedScript: !view.isPreviewScript, isScriptStale: view.isScriptStale,
    hasExplicitPlan: !!plan, totalBeats, readyBeats, missingImageBeats: totalBeats - readyBeats - unreachableImageBeats,
    unreachableImageBeats, beats, annotationAssetStatuses: Object.fromEntries(statuses), totalLines, missingAudioLines, unreachableAudioLines,
    readyAudioLines: totalLines - missingAudioLines - unreachableAudioLines, missingAudioSegmentIds, missingServerCandidateIds,
    allReady: !!totalBeats && readyBeats === totalBeats && !!totalLines && !view.isPreviewScript && !missingAudioLines && !unreachableAudioLines };
}

function invalidateInspection() {
  inspection++;
  inspecting?.abort();
  inspecting = undefined;
  state.checkingReadiness = false;
  state.readiness = null;
}

async function refresh(floor: GalFloor, signal?: AbortSignal) {
  if (floor !== locked) return inspectGalReadiness(floor, signal);
  reconcileBeatErrors(floor);
  const version = ++inspection;
  inspecting?.abort();
  // Background refreshes may supersede each other, but must never abort a paid operation.
  inspecting = signal ? undefined : new AbortController();
  state.checkingReadiness = true;
  state.readiness = null;
  try {
    const result = await inspectGalReadiness(floor, signal ?? inspecting?.signal);
    if (version !== inspection || floor !== locked) return result;
    state.readiness = result;
    return state.readiness;
  } catch (error) {
    if (version === inspection && floor === locked && !signal?.aborted) state.errorMessage = errorText(error);
    throw error;
  } finally {
    if (version === inspection) {
      inspecting = undefined;
      state.checkingReadiness = false;
    }
  }
}

export async function refreshGalReadiness(target?: Target): Promise<GalFloorReadiness | null> {
  try {
    let floor = target || !locked ? resolveTarget(target) : locked;
    if (locked && isCurrentGalFloor(locked) && locked.message === floor.message && locked.messageId === floor.messageId) floor = locked;
    return await refresh(floor);
  } catch {
    return null;
  }
}

export async function openGalPrepDrawer(target?: Target): Promise<void> {
  try {
    const floor = resolveTarget(target);
    if (!locked || !isCurrentGalFloor(locked) || locked.message !== floor.message || locked.messageId !== floor.messageId) {
      taskGeneration++;
      cancelGalPrep();
      clearAllBeatErrors();
      locked = floor;
      const profiles = resolveGalEligibleProfiles(settings);
      Object.assign(state, initialState(), { chatId: floor.chatId, messageId: floor.messageId, swipeId: floor.swipeId,
        sourceHash: floor.sourceHash, selectedProfileId: (profiles.find(p => p.id === settings.activeProfileId) ?? profiles[0])?.id ?? '' });
    }
    reconcileBeatErrors(locked);
    state.drawerOpen = true;
    if (!active && !state.draftDirty) loadDraft(locked);
    await refreshGalReadiness();
  } catch (error) {
    state.errorMessage = errorText(error);
  }
}

export function closeGalPrepDrawer(): void { state.drawerOpen = false; }

export function cancelGalPrep(): void {
  if (!active) return;
  const task = active;
  active = undefined;
  task.abort();
  invalidateInspection();
  Object.assign(state, { phase: 'cancelled', statusMessage: '已取消，已完成的资源已保留', errorMessage: null });
  state.imageProgress.currentBeatTitle = '';
}

export function syncGalDirectorOnChatMutation(reason: 'chat_changed' | 'message_deleted' | 'message_mutated' | 'swipe_deleted',
  messageId?: number): void {
  if (!locked) return;
  if (reason !== 'chat_changed' && reason !== 'message_deleted' && messageId !== undefined &&
    messageId > locked.messageId && isCurrentGalFloor(locked)) return;
  taskGeneration++;
  cancelGalPrep();
  clearAllBeatErrors();
  locked = undefined;
  invalidateInspection();
  Object.assign(state, initialState(), { phase: 'cancelled' });
}

watch(() => settings.textCleaning, () => {
  if (locked && !isCurrentGalFloor(locked)) syncGalDirectorOnChatMutation('message_mutated');
}, { deep: true });
watch(() => [galSessionState.open, galSessionState.messageId] as const, ([isOpen, id], [wasOpen]) => {
  if (wasOpen && !isOpen) {
    cancelGalPrep();
    state.drawerOpen = false;
    invalidateInspection();
  } else if (isOpen && typeof id === 'number' && locked && (id !== locked.messageId || !isCurrentGalFloor(locked))) {
    syncGalDirectorOnChatMutation('message_mutated');
  }
}, { flush: 'sync' });

function watchingFloor(floor: GalFloor) {
  return floor === locked && (state.drawerOpen || (galSessionState.open && galSessionState.messageId === floor.messageId))
    && isCurrentGalFloor(floor);
}

function refreshResources(messageId?: number) {
  if (!locked || active || (messageId !== undefined && messageId !== locked.messageId) || !watchingFloor(locked)) return;
  reconcileBeatErrors(locked);
  void refreshGalReadiness();
}
watch(voiceDataRevision, () => {
  if (locked && !active && !state.draftDirty && watchingFloor(locked) && lineKey(timeline(locked)) !== draftLines) loadDraft(locked);
  refreshResources();
}, { flush: 'sync' });
watch(audioCacheRevision, () => refreshResources(), { flush: 'sync' });
onFloorRefresh(refreshResources);

async function run<T>(phase: GalPrepPhase, fallback: T, work: (floor: GalFloor, signal: AbortSignal) => Promise<T>): Promise<T> {
  const floor = locked;
  if (!floor || active) return fallback;
  const generation = ++taskGeneration;
  beatErrorSummary = undefined;
  const controller = active = new AbortController();
  Object.assign(state, { phase, errorMessage: null, statusMessage: '' });
  try {
    assertCurrent(floor, controller.signal);
    const result = await work(floor, controller.signal);
    assertCurrent(floor, controller.signal);
    return result;
  } catch (error) {
    if (error instanceof CompensationSaveError) {
      if (generation === taskGeneration && floor === locked) {
        Object.assign(state, { phase: 'error', errorMessage: error.message, statusMessage: '' });
      }
      toast.error(error.message);
    } else if (active === controller) {
      if (!isCurrentGalFloor(floor)) syncGalDirectorOnChatMutation('message_mutated');
      else if (error instanceof Error && error.name === 'AbortError') cancelGalPrep();
      else {
        controller.abort();
        Object.assign(state, { phase: 'error', errorMessage: errorText(error), statusMessage: '' });
      }
    }
    return fallback;
  } finally {
    if (active === controller) active = undefined;
    else if (!active && state.phase === 'cancelled' && watchingFloor(floor)) {
      await refreshGalReadiness();
    }
  }
}

export function requestAiGalPlan(options: { profileId?: string; maxBeats?: number; preferReuse?: boolean } = {}): Promise<GalPlanDraft | null> {
  return run<GalPlanDraft | null>('planning', null, async (floor, signal) => {
    const profile = resolveGalProfile(settings, options.profileId ?? state.selectedProfileId);
    const limit = options.maxBeats ?? state.maxBeats;
    state.maxBeats = Number.isFinite(limit) ? Math.max(2, Math.min(6, Math.trunc(limit))) : 3;
    state.selectedProfileId = profile.id;
    state.preferReuse = options.preferReuse ?? state.preferReuse;
    const view = timeline(floor, true);
    const existingIllustrations = state.preferReuse ? view.beats.map(({ annotationId, firstSegmentIndex, quote }) => ({
      annotationId, lineIndex: firstSegmentIndex, quote, promptSummary: annotation(floor, annotationId)!.draft.basePrompt.slice(0, 240),
    })) : [];
    const draft = await planGalDraftForFloor(floor, view, { profileId: profile.id, maxBeats: state.maxBeats, existingIllustrations, signal });
    assertCurrent(floor, signal);
    if (lineKey(view) !== lineKey(timeline(floor))) throw new Error('配音分句已变化，请重新规划');
    for (const beat of draft.beats) {
      if (beat.reuseAnnotationId) beat.profileId = annotation(floor, beat.reuseAnnotationId)?.draft.profileId;
    }
    draftLines = lineKey(view);
    Object.assign(state, { draft, draftDirty: true, phase: 'idle', statusMessage: '分幕草案已生成，尚未保存' });
    return state.draft;
  });
}

function editableFloor(): GalFloor | undefined {
  if (active || !locked) return;
  if (!isCurrentGalFloor(locked)) {
    syncGalDirectorOnChatMutation('message_mutated');
    return;
  }
  return locked;
}

function validStart(index: number, exceptId?: string): boolean {
  if (!Number.isInteger(index) || index < 0 || index >= (state.readiness?.totalLines ?? 0)) {
    state.errorMessage = '起始句超出当前楼层范围';
    return false;
  }
  if (state.draft?.beats.some(beat => beat.id !== exceptId && beat.startLineIndex === index)) {
    state.errorMessage = '该句已有分幕';
    return false;
  }
  return true;
}

function edited() {
  taskGeneration++;
  state.draft!.beats.sort((a, b) => a.startLineIndex - b.startLineIndex);
  Object.assign(state, { draftDirty: true, phase: 'idle', errorMessage: null, statusMessage: '' });
}

export function updateGalDraftBeatStartLine(beatId: string, newStartLineIndex: number): void {
  const beat = state.draft?.beats.find(item => item.id === beatId);
  if (!editableFloor() || !beat || !validStart(newStartLineIndex, beatId)) return;
  beat.startLineIndex = newStartLineIndex;
  beat.unmapped = false;
  delete beat.originalAnchor;
  edited();
}

function detachIllustration(floor: GalFloor, beat: GalPlanDraftBeat) {
  if (!beat.reuseAnnotationId) return;
  const source = annotation(floor, beat.reuseAnnotationId)?.draft;
  if (source) Object.assign(beat, { basePrompt: source.basePrompt, nlPrompt: source.nlPrompt,
    negative: source.negativeOverride ?? source.sceneNegative, characters: JSON.parse(JSON.stringify(source.characters)),
    relation: source.shot?.relation, framing: source.shot?.framing, angle: source.shot?.angle });
  delete beat.reuseAnnotationId;
}

export function switchGalDraftBeatProfile(beatId: string, profileId: string): void {
  const floor = editableFloor();
  const beat = state.draft?.beats.find(item => item.id === beatId);
  if (!floor || !beat) return;
  const profile = resolveGalEligibleProfiles(settings).find(item => item.id === profileId);
  if (!profile) {
    state.errorMessage = '请选择可用的单图模型方案';
    return;
  }
  if (beat.reuseAnnotationId) {
    const source = annotation(floor, beat.reuseAnnotationId);
    if (!source) {
      state.errorMessage = '复用插画已失效';
      return;
    }
    const lock = resolveAnnotationLock(source, settings.profiles);
    if (source.draft.profileId === profileId && isProfileCompatibleWithLock(profile, lock.mode, lock.backendType)) return;
    // A profile belongs to the gallery annotation. Switching a cut must not rebind other users of it.
    detachIllustration(floor, beat);
  }
  beat.profileId = profileId;
  edited();
}

export function updateGalDraftBeatFields(beatId: string, patch: {
  title?: string; summary?: string; basePrompt?: string; nlPrompt?: string; negative?: string; reuseAnnotationId?: string;
  relation?: ShotRelation; framing?: ShotFraming; angle?: ShotAngle;
}): void {
  const floor = editableFloor();
  const beat = state.draft?.beats.find(item => item.id === beatId);
  if (!floor || !beat) return;
  if (patch.reuseAnnotationId) {
    const { id, startLineIndex, title, summary, unmapped, originalAnchor } = beat;
    state.draft!.beats.splice(state.draft!.beats.indexOf(beat), 1, { id, startLineIndex, unmapped, originalAnchor,
      profileId: annotation(floor, patch.reuseAnnotationId)?.draft.profileId, title: patch.title ?? title,
      summary: patch.summary ?? summary, reuseAnnotationId: patch.reuseAnnotationId });
  } else {
    // Editing a reused image creates an independent prompt. Never mutate the shared gallery annotation here.
    if (beat.reuseAnnotationId && Object.keys(patch).some(key => key !== 'title' && key !== 'summary')) {
      detachIllustration(floor, beat);
    }
    Object.assign(beat, patch);
  }
  edited();
}

export function addGalDraftBeat(input: {
  startLineIndex: number; title?: string; reuseAnnotationId?: string; basePrompt?: string;
}): GalPlanDraftBeat | null {
  const floor = editableFloor();
  if (!floor || !validStart(input.startLineIndex)) return null;
  if ((state.draft?.beats.length ?? 0) >= 6) {
    state.errorMessage = '每楼最多 6 幕';
    return null;
  }
  if (!state.draft) {
    draftLines = lineKey(timeline(floor));
    state.draft = { profileId: state.selectedProfileId, sourceHash: floor.sourceHash, beats: [], parentDigest: parentDigest(floor) };
  }
  const id = crypto.randomUUID();
  state.draft.beats.push({ id, startLineIndex: input.startLineIndex, title: input.title ?? `第 ${state.draft.beats.length + 1} 幕`,
    ...(input.reuseAnnotationId ? { reuseAnnotationId: input.reuseAnnotationId, profileId: annotation(floor, input.reuseAnnotationId)?.draft.profileId }
      : { basePrompt: input.basePrompt, characters: [] }) });
  edited();
  return state.draft.beats.find(item => item.id === id)!;
}

export function removeGalDraftBeat(beatId: string): void {
  if (!editableFloor() || !state.draft) return;
  const index = state.draft.beats.findIndex(item => item.id === beatId);
  if (index < 0) return;
  state.draft.beats.splice(index, 1);
  edited();
}

export function discardGalDraft(): void {
  const floor = editableFloor();
  if (!floor) return;
  taskGeneration++;
  loadDraft(floor);
  Object.assign(state, { phase: 'idle', errorMessage: null, statusMessage: '' });
}

async function commit(floor: GalFloor, signal: AbortSignal, clear = false): Promise<void> {
  if (!clear) assertMapped();
  if (!clear && !state.draft?.beats.length) throw new Error('请先添加分幕');
  const snapshot: GalPlanDraft | null = clear ? null : JSON.parse(JSON.stringify(state.draft));
  const expectedLines = draftLines;
  state.phase = 'committing';
  await commitGalDraftForFloor(floor, snapshot, () => {
    const view = timeline(floor);
    if (lineKey(view) !== expectedLines) throw new Error('配音分句已变化，请重新规划');
    return view;
  }, signal);
  assertCurrent(floor, signal);
  loadDraft(floor);
  clearAllBeatErrors();
  galSessionState.revision++;
}

function save(clear: boolean): Promise<boolean> {
  return run('committing', false, async (floor, signal) => {
    await commit(floor, signal, clear);
    await refresh(floor, signal);
    assertCurrent(floor, signal);
    Object.assign(state, { phase: 'idle', statusMessage: clear ? '已恢复按插画自动分幕' : '分幕已保存' });
    return true;
  });
}

export function saveGalPlanDraft(): Promise<boolean> { return save(false); }
export function clearSavedGalPlan(): Promise<boolean> { return save(true); }

function imageTarget(floor: GalFloor, beat: GalBeatReadiness) {
  const ann = annotation(floor, beat.annotationId);
  if (!ann || !beat.hasDraft || !isGalIllustration(ann, settings.profiles, settings.llmPresets)) {
    throw new Error('此幕没有可用的单图草稿');
  }
  if (ann.draft.profileId !== beat.profileId) throw new Error('此幕的模型方案已变化，请刷新后重试');
  const entry = runtime(floor, ann.id);
  if (entry && entry.phase !== 'error') throw new Error('此幕已有生成任务');
  const retrySave = !!(entry?.pendingImage || entry?.pendingCandidate);
  if (retrySave && entry.pendingGalBinding?.galBeatId !== beat.beatId) {
    throw new Error('该插画存在其他分幕或任务的待保存图片，请先完成原任务重试保存后再操作');
  }
  if (!retrySave) assertGalImageReady(floor, ann, beat.beatId);
  return { ann, retrySave };
}

async function renderBeat(floor: GalFloor, beat: GalBeatReadiness, signal: AbortSignal, force = false) {
  assertCurrent(floor, signal);
  const { beatId, annotationId } = beat;
  const current = timeline(floor).beats.find(item => item.id === beatId && item.annotationId === annotationId);
  if (!current) throw new Error('分幕已变化，请刷新后重试');
  if (current.imagePath && !force && (current.imagePath !== beat.imagePath || beat.assetStatus !== 'missing')) return;
  const { ann, retrySave } = imageTarget(floor, beat);
  const expectedSelectedCandidateId = ann.selectedCandidateId, expectedManuallyHidden = Boolean(ann.manuallyHidden);
  const pinGalBeatCandidateOnly = bucket(floor)?.gal?.beats.some(item => item.id !== beatId && item.annotationId === annotationId);
  const previousCount = ann.candidates.length;
  beat.generating = true;
  state.imageProgress.currentBeatTitle = beat.title || `第 ${current.index + 1} 幕`;
  clearBeatError(beatId);
  try {
    await generateImageForAnnotation(floor.messageId, floor.swipeId, annotationId,
      { trigger: 'manual', selectCandidate: true, retrySave, signal, galBeatId: beatId,
        expectedSelectedCandidateId, expectedManuallyHidden, pinGalBeatCandidateOnly });
    assertCurrent(floor, signal);
    const entry = runtime(floor, annotationId);
    if (entry?.phase === 'error') throw new Error(entry.errorMessage || '生图失败');
    if (ann.candidates.length <= previousCount) throw new Error('未保存新的候选图片');
    beat.errorMessage = undefined;
  } finally {
    beat.generating = false;
  }
}

async function prepareImages(floor: GalFloor, beats: GalBeatReadiness[], signal: AbortSignal, force = false) {
  const failures = new Set<string>();
  for (const beat of beats) {
    assertCurrent(floor, signal);
    try {
      // Several cuts may reference one annotation. A failed payment must never cause an implicit second attempt.
      if (!failures.has(beat.annotationId)) await renderBeat(floor, beat, signal, force);
    } catch (error) {
      assertCurrent(floor, signal);
      failures.add(beat.annotationId);
      const failure = errorText(error);
      setBeatError(floor, beat, failure);
      beat.errorMessage = failure;
    }
    assertCurrent(floor, signal);
    if (failures.has(beat.annotationId)) {
      state.imageProgress.failed++;
    } else {
      state.imageProgress.succeeded++;
    }
    state.imageProgress.done++;
  }
  state.imageProgress.currentBeatTitle = '';
}

async function prepareAudio(floor: GalFloor, ready: GalFloorReadiness, signal: AbortSignal) {
  const ids = ready.missingAudioSegmentIds;
  const profile = settings.ttsProfiles?.find(item => item.id === settings.activeTtsProfileId);
  if (!ids.length || !profile) return;
  const concurrency = Math.min(2, ttsQueues[profile.backendType].concurrency);
  const pending = ids.values();
  const missingFiles = new Set(ready.missingServerCandidateIds);
  let failure: string | undefined;
  async function worker() {
    for (const id of pending) {
      assertCurrent(floor, signal);
      try {
        const segment = getCommittedVoiceScript(floor.message, floor.swipeId)?.segments.find(item => item.id === id);
        // Only bypass the voice pipeline's path reuse for the exact candidate confirmed missing.
        const forceRegenerate = !!segment?.selectedCandidateId && missingFiles.has(segment.selectedCandidateId);
        await synthesizeSegmentAudio(floor.messageId, floor.swipeId, id, { signal, forceRegenerate });
      } catch (error) {
        assertCurrent(floor, signal);
        failure ??= errorText(error);
      }
      assertCurrent(floor, signal);
      state.audioProgress.done++;
    }
  }
  await Promise.all(Array.from({ length: Math.min(ids.length, concurrency) }, worker));
  return failure;
}

interface PrepOptions { prepareImages?: boolean; prepareAudio?: boolean; audioScriptMode?: TtsScriptMode }

function prepare(options: PrepOptions, single?: { beatId: string; force: boolean }): Promise<boolean> {
  return run('preparing', false, async (floor, signal) => {
    assertMapped();
    const wasDirty = state.draftDirty;
    const confirmedImageBeatIds = new Set<string>();
    if (!single) {
      const { readiness, draft } = state;
      if (wasDirty && draft) {
        for (const { id, reuseAnnotationId } of draft.beats) {
          const previous = reuseAnnotationId && (readiness?.beats.find(beat =>
            beat.beatId === id && beat.annotationId === reuseAnnotationId)?.assetStatus ??
            readiness?.annotationAssetStatuses?.[reuseAnnotationId]?.assetStatus);
          if (!reuseAnnotationId || previous === 'missing') confirmedImageBeatIds.add(id);
        }
      } else if (!wasDirty) {
        for (const beat of readiness?.beats ?? []) {
          if (beat.assetStatus === 'missing') confirmedImageBeatIds.add(beat.beatId);
        }
      }
    }
    if (wasDirty) await commit(floor, signal);
    assertCurrent(floor, signal);
    let images = options.prepareImages ?? state.prepareImages;
    const audio = options.prepareAudio ?? state.prepareAudio;
    const mode = options.audioScriptMode ?? state.audioScriptMode;
    if (!single && options.prepareImages === undefined && audio && !resolveGalEligibleProfiles(settings).length) images = false;
    if (!images && !audio) throw new Error('请选择要准备的画面或语音');
    state.phase = 'preparing';
    if (!single) Object.assign(state, { prepareImages: images, prepareAudio: audio, audioScriptMode: mode });
    state.imageProgress = initialImageProgress();
    state.audioProgress = { done: 0, total: 0 };
    let ready = await refresh(floor, signal);
    assertCurrent(floor, signal);
    function abortIfBudgetIncreased(ready: GalFloorReadiness, pending: GalBeatReadiness[]) {
      if (single || !images || !pending.some(beat => !confirmedImageBeatIds.has(beat.beatId))) return false;
      galSessionState.revision++;
      const prefix = wasDirty ? '分幕已保存，' : '';
      Object.assign(state, { phase: 'idle', errorMessage: null, readiness: ready,
        statusMessage: `${prefix}检测到待生成画面增加（需新生成 ${pending.length} 张），请确认最新预算后重新点击一键备场` });
      toast.info(state.statusMessage);
      return true;
    }
    function targets(view: GalFloorReadiness) {
      if (view.hasExplicitPlan && view.beats.length < view.totalBeats) {
        loadDraft(floor);
        throw new Error(unmappedMessage);
      }
      if (!images) return [];
      if (single && !view.beats.some(beat => beat.beatId === single.beatId)) throw new Error('找不到该分幕');
      if (!single && !view.beats.length) {
        if (!audio) throw new Error('请先添加分幕或选择语音备场');
        images = state.prepareImages = false;
        return [];
      }
      const pending = view.beats.filter(beat => (!single || beat.beatId === single.beatId) &&
        (single?.force || beat.assetStatus === 'missing'));
      if (abortIfBudgetIncreased(view, pending)) return null;
      if (pending.length && !resolveGalEligibleProfiles(settings).length) throw new Error('请先配置可用的单图模型方案');
      for (const beat of pending) imageTarget(floor, beat);
      return pending;
    }
    let beats = targets(ready);
    if (!beats) return false;
    if (audio && (ready.missingAudioLines || !ready.hasCommittedScript)) {
      const script = await confirmAndEnsureVoiceScript(floor.messageId, { mode, requireSynthesisReady: true, signal,
        chatId: floor.chatId, swipeId: floor.swipeId, messageRef: floor.message, expectedText: floor.text });
      assertCurrent(floor, signal);
      if (!script) {
        cancelGalPrep();
        return false;
      }
      ready = await refresh(floor, signal);
      assertCurrent(floor, signal);
      if (!ready.hasCommittedScript) throw new Error('未能建立当前楼层的配音剧本');
      if (!state.draftDirty) loadDraft(floor);
      beats = targets(ready);
      if (!beats) return false;
    }
    if (single) clearBeatError(single.beatId);
    else if (images) clearAllBeatErrors();
    state.imageProgress.total = beats.length;
    state.audioProgress.total = audio ? ready.missingAudioLines : 0;
    const [, audioFailure] = await Promise.all([
      prepareImages(floor, beats, signal, single?.force), audio && prepareAudio(floor, ready, signal),
    ]);
    assertCurrent(floor, signal);
    const result = await refresh(floor, signal);
    assertCurrent(floor, signal);
    galSessionState.revision++;
    const failed = beats.filter(beat => state.beatErrors[beat.beatId]);
    const failedCount = beats.filter(beat => state.beatErrors[beat.beatId] ||
      result.beats.find(item => item.beatId === beat.beatId)?.assetStatus !== 'ok').length;
    Object.assign(state.imageProgress, { failed: failedCount, succeeded: beats.length - failedCount, verified: true });
    const issues: string[] = [];
    if (failed.length) issues.push(`${failed.length} 幕失败：${state.beatErrors[failed[0]!.beatId]}`);
    else if (single && result.beats.some(beat => beat.beatId === single.beatId && beat.imagePath && beat.assetStatus === 'missing')) {
      issues.push('此幕仍缺少可用图片，请检查候选和服务端文件');
    } else if (images && !single && result.missingImageBeats) issues.push(`仍有 ${result.missingImageBeats} 幕缺少图片`);
    if (images && result.beats.some(beat => (!single || beat.beatId === single.beatId) && beat.assetStatus === 'unreachable')) {
      issues.push('图片服务暂不可达，请检查网络后重试');
    }
    if (audio && result.unreachableAudioLines) issues.push('语音文件暂不可达，请检查网络后重试');
    if (audio && (audioFailure || result.missingAudioLines)) issues.push(audioFailure || `仍有 ${result.missingAudioLines} 句缺少语音`);
    if (issues.length) {
      if (failed.length && issues.length === 1) beatErrorSummary = issues[0];
      throw new Error(issues.join('；'));
    }
    Object.assign(state, { phase: 'done', statusMessage: beats.length || state.audioProgress.total ? '备场完成' : '无需补齐资源' });
    return true;
  });
}

export function startGalPreparation(options: PrepOptions = {}): Promise<boolean> { return prepare(options); }

export function generateSingleGalBeatImage(beatId: string, options: { forceRegenerate?: boolean } = {}): Promise<boolean> {
  return prepare({ prepareImages: true, prepareAudio: false }, { beatId, force: !!options.forceRegenerate });
}
