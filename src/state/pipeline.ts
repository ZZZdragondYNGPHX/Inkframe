import { reactive, toRaw, watch } from 'vue';
import { NAI_MODEL_IDS } from '../core/types';
import type { AnnotationImpact, AnnotationTargetKey, BackendType, CandidateLineage, CharacterCard, CritiqueFinding, DebugLogImageDetail,
  DebugLogEntry, DebugLogLlmDetail, DraftCharacterSlot, GalScenePlan, GenerationParamsSnapshot, MessageInkframeData, ImageCandidate, ImageHistoryEntry, LlmConnection, LlmMessage, LlmPromptPreset, ModelProfile, PromptDraft,
  SentenceAnnotation, ShotSpec, ShotSubjectLayout, StoryboardPage, StylePreset, SwipeInkframeBucket, TextAnchor, VisualCritique, VisualEvent, VisualReference, VisualState, WorkflowMode } from '../core/types';
import { createAnchor, resolveAnchor } from '../core/anchor';
import { extractBlockAwareDomText } from '../core/domText';
import { cleanMessageText, resolveCleanedQuoteRange } from '../core/textCleaner';
import { characterIdentityKey, expandCharacter, expandCharacterSlot, findCharacter, formatCharacterRef, joinPromptParts,
  normalizeCharacterName, normalizeCharacterQualifier } from '../core/charExpand';
import { analyzeBranchImpact, computeMessageSourceHash, createLedgerNode, createManualFactEvent, isVisibleMessage, normalizeCharacterEntityId,
  normalizeObjectEntityId, replayVisualStateUpTo, resolveVisibleAnchor, snapshotUsedFacts } from '../core/continuity';
import { buildCritiquePredicates, buildSurgicalRepairPlan, buildVisionCritiqueMessages, computeCritiqueMetrics,
  parseVisionCritiqueResponse } from '../core/critique';
import { clampStageCoord, createDefaultShotSpec, matchSubjects, resolveDefaultUseCoords, resolveEffectiveNaiModel } from '../core/director';
import { DEFAULT_LLM_PRESETS, findBoundLlmPreset, findBoundStylePreset, isNativeMangaPreset, isProfileCompatibleWithLock,
  resolveAnnotationLock, resolveLlmPresetForProfile, resolveProfileForMode, resolveStoryboardLock, resolveStyleForProfile } from '../core/presets';
import { buildPromptContext, preparePromptSourceText } from '../core/promptContext';
import { parsePromptResponse, stripThinkBlocks, type ContinuityProtocolEvent, type PromptProtocolItem } from '../core/promptProtocol';
import { buildGalPlanContext, parseGalPlanResponse, resolveGalProfile, type GalExistingIllustrationSummary, type GalPlanDraft } from '../core/galPlan';
import { isGalIllustration, type GalFloorTimeline } from '../core/galTimeline';
import { computeVoiceSourceHash } from '../core/voiceScript';
import { buildComicPlanContext, parseComicPlanResponse, type ComicPlanTemplateId } from '../core/comicPlan';
import { createStoryboardFromComicPlan, recommendedPanelSizePreset, storyboardImageSize } from '../core/storyboard';
import { openStoryboardModal, storyboardModalState } from '../ui/studioState';
import { assemblePrompt, isMultiPanelDraft, resolveDimensions } from '../core/promptAssemble';
import { createRequestScope, generateNaiImage, normalizeRequestError, randomNaiSeed, resolveNaiEndpoint } from '../backends/nai';
import { generateOpenAiImage, parseOpenAiExtraBody, resolveOpenAiImageEndpoint } from '../backends/openai';
import { generateComfyImage, prepareComfyWorkflow, randomSeed, validateComfyWorkflowStructure } from '../backends/comfyui';
import { loadVisualReference, loadVisualReferences, toDataUrl } from '../backends/imageMedia';
import { imageQueues } from '../backends/queue';
import { BackendError, type GenerateImageRequest, type GenerateImageResult } from '../backends/types';
import { getChatId, getStContext, getStHeaders, tryGetStContext } from '../st/context';
import type { STContext, STMessage } from '../st/types';
import { isInkframeData } from '../st/messageData';
import { addAnnotation, appendCandidate, appendLedgerNode, ensureMessageUid, ensureSwipeUid, getMessageBucket, getMessageInkframe,
  getSwipeId, reindexBucketsAfterSwipeDelete, removeAnnotation, removeLedgerEvent, removeStoryboardPage, saveMessageData,
  selectCandidate, setCandidateCritique, setMessageGalPlan, setSceneAnchorImage, upsertStoryboardPage } from '../st/storage';
import { assertNoInlineAudio, containsInlineAudio, isServerImagePath, uploadImage } from '../st/files';
import { llmResponseForLog } from '../st/llmContent';
import { generateLlmPrompt } from '../st/llmProxy';
import type { SwipeDeletedEvent } from '../st/events';
import { enterAnnotationMode } from '../annotation/mode';
import type { PendingSelection } from '../annotation/types';
import { assertNoWorkflowImages, chatSettings, effectiveCharacters, enqueueChatMetadataTransaction, readVerifiedConnectionSecret,
  saveChatSettings, saveSettings, settings } from './settings';
import { recordImageHistory } from './imageHistory';
import { beginRuntime, cancelRuntime, clearPendingRuntime, finishRuntime, isCurrentRun, runtimeEntries, runtimeKey, transitionRuntime, updateRuntime, type PendingGalBinding, type PendingImage, type PendingTargetPanel } from './runtime';
import { addDebugLog, debugLogs, sanitizeDebugFields, sanitizeDebugText, updateDebugLog } from './debugLog';
import { imageModelOrWorkflow, imageSecretKey, llmSecretKey, type AvatarImageOptions, type FloorActionHandlers, type FloorAnnotationOptions, type QuickChatCharacterInput, type SaveAvatarOptions } from './pipelineContract';

const imageGenerators = { nai: generateNaiImage, comfyui: generateComfyImage, openai: generateOpenAiImage };
function imageRequestHeaders(): Record<string, string> {
  try { return getStHeaders(); } catch { return {}; }
}
function generateBackendImage(request: GenerateImageRequest): Promise<GenerateImageResult> {
  return imageGenerators[request.profile.backendType]({ ...request, getStHeaders: imageRequestHeaders });
}

const refreshListeners = new Set<(messageId?: number) => void>();
export function onFloorRefresh(listener: (messageId?: number) => void): () => void {
  refreshListeners.add(listener);
  return () => { refreshListeners.delete(listener); };
}
export function notifyFloorRefresh(messageId?: number): void { for (const listener of refreshListeners) listener(messageId); }

export function isContinuityEnabled(): boolean {
  return chatSettings.continuityOverride ?? settings.continuityEnabled ?? true;
}
const branchOptions = () => ({ characters: effectiveCharacters.value,
  textCleaning: settings.textCleaning });
const activeChat = () => typeof window === 'undefined' ? undefined : tryGetStContext()?.chat;
export const branchImpacts = reactive(new Map<string, AnnotationImpact>());
export function refreshBranchImpacts(context?: STContext): Map<string, AnnotationImpact> {
  const chat = context ? context.chat : activeChat();
  const impacts = analyzeBranchImpact(isContinuityEnabled() ? chat ?? [] : [], branchOptions());
  for (const key of branchImpacts.keys()) if (!impacts.has(key)) branchImpacts.delete(key);
  for (const [key, impact] of impacts) branchImpacts.set(key, impact);
  return branchImpacts;
}
export function getVisualStateForMessage(messageId: number, upToOffset?: number, annotationId?: string, galBeatId?: string): VisualState {
  return replayVisualStateUpTo(activeChat() ?? [], { upToMessageId: messageId, upToOffset, annotationId, galBeatId, ...branchOptions() });
}

export interface MessageTargetGuard {
  chatId?: string;
  messageRef?: STMessage;
  messageUid?: string;
  swipeUid?: string;
  expectedUpdatedAt?: number;
}
interface Location {
  context: STContext;
  message: STMessage;
  chatId: string;
  messageId: number;
  swipeId: string;
  text: string;
  messageUid?: string;
  swipeUid?: string;
}
export interface BatchPromptFailure {
  mode?: WorkflowMode;
  sessionConfig?: FloorAnnotationOptions;
  error: unknown;
  errorMessage: string;
  chatId: string;
  messageId: number;
  messageRef: STMessage;
  swipeId: string;
  expectedMessageText: string;
  domText?: string;
  selections: PendingSelection[];
}
interface PromptTargetOptions {
  profileId?: string;
  autoGenerate?: boolean;
  chatId?: string;
  swipeId?: string;
  expectedMessageText?: string;
  domText?: string;
  onBatchPromptFailed?: (failure: BatchPromptFailure) => void;
}
export type PromptBatchOptions = PromptTargetOptions;
function locate(messageId: number, options: PromptTargetOptions = {}): Location | undefined {
  const context = getStContext();
  const message = context.chat?.[messageId];
  if (!isVisibleMessage(message)) return;
  const chatId = getChatId(context), swipeId = getSwipeId(message);
  if ((options.chatId !== undefined && options.chatId !== chatId) || (options.swipeId !== undefined && options.swipeId !== swipeId)) return;
  return { context, message, messageId, chatId, swipeId, text: message.mes,
    messageUid: getMessageInkframe(message)?.messageUid, swipeUid: getMessageBucket(message, swipeId)?.swipeUid };
}
function requireLocation(messageId: number, swipeId?: string, guard?: MessageTargetGuard): Location {
  const location = locate(messageId, { swipeId, chatId: guard?.chatId });
  if (!location || (guard?.messageRef !== undefined && toRaw(guard.messageRef) !== toRaw(location.message)) ||
      (guard?.messageUid !== undefined && guard.messageUid !== location.messageUid) ||
      (guard?.swipeUid !== undefined && guard.swipeUid !== location.swipeUid)) throw new Error('目标楼层不存在、已隐藏或已切换分支');
  return location;
}
function current(location: Location): boolean {
  const context = tryGetStContext();
  return !!context && getChatId(context) === location.chatId && context.chat?.[location.messageId] === location.message &&
    isVisibleMessage(location.message) && getSwipeId(location.message) === location.swipeId && location.message.mes === location.text &&
    (location.messageUid === undefined || getMessageInkframe(location.message)?.messageUid === location.messageUid) &&
    (location.swipeUid === undefined || getMessageBucket(location.message, location.swipeId)?.swipeUid === location.swipeUid);
}
function targetFor(location: Location, annotationId: string): AnnotationTargetKey {
  return { chatId: location.chatId, messageId: location.messageId, swipeId: location.swipeId, annotationId };
}
function annotationAt(location: Location, annotationId: string): SentenceAnnotation | undefined {
  return getMessageBucket(location.message, location.swipeId)?.annotations.find(annotation => annotation.id === annotationId);
}
function resolveAnnotationInMessage(location: Location, anchor: SentenceAnnotation['anchor'], domText?: string) {
  const options = branchOptions();
  if (domText !== undefined) {
    const range = resolveAnchor(domText, anchor, options);
    if (range.status !== 'orphaned' || domText === location.text) return { range, sourceText: domText };
  }
  const rawRange = resolveAnchor(location.text, anchor, options);
  if (rawRange.status !== 'orphaned') return { range: rawRange, sourceText: location.text };
  const { cleanedText, sourceOffsets } = cleanMessageText(location.text, settings.textCleaning);
  return { range: resolveAnchor(cleanedText, anchor, options), sourceText: cleanedText, sourceOffsets };
}
function annotationOccupancy(location: Location, domText?: string) {
  const options = branchOptions(), clean = cleanMessageText(location.text, options.textCleaning);
  function project(anchor: SentenceAnnotation['anchor']) {
    const visible = resolveVisibleAnchor(clean, anchor, options.characters);
    if (visible) {
      const start = clean.sourceOffsets[visible.start], last = clean.sourceOffsets[visible.end - 1];
      if (start !== undefined && start >= 0 && last !== undefined && last >= start) {
        return { start, end: last + 1, sourceText: location.text };
      }
    }
    // A selection crossing Markdown markup may only exist in the rendered text.
    const { range, sourceText } = resolveAnnotationInMessage(location, anchor, domText);
    if (range.status !== 'orphaned') return { start: range.start, end: range.end, sourceText };
  }
  const existing = getMessageBucket(location.message, location.swipeId)?.annotations ?? [];
  const ids = new Set(existing.map(item => item.id));
  const occupied = existing.map(item => project(item.anchor)).filter(range => range !== undefined);
  function reserve({ id, anchor }: Pick<SentenceAnnotation, 'id' | 'anchor'>) {
    if (ids.has(id)) return false;
    const range = project(anchor);
    if (!range || occupied.some(item => item.sourceText === range.sourceText && range.start < item.end && item.start < range.end)) return false;
    ids.add(id);
    occupied.push(range);
    return true;
  }
  const raw: Array<{ start: number; end: number }> = occupied.filter(range => range.sourceText === location.text);
  return { ids, raw, reserve };
}
function cutOffsetForAnnotation(location: Location, annotation: SentenceAnnotation, galBeatId?: string): number | undefined {
  const beat = galBeatId === undefined ? undefined : getMessageBucket(location.message, location.swipeId)?.gal?.beats
    .find(item => item.id === galBeatId && item.annotationId === annotation.id);
  return beat ? anchorOffset(location, beat.startAnchor) : annotationOffset(location, annotation);
}
function annotationOffset(location: Location, annotation: SentenceAnnotation): number | undefined {
  return anchorOffset(location, annotation.anchor);
}
function anchorOffset(location: Location, anchor: TextAnchor): number | undefined {
  const clean = cleanMessageText(location.text, settings.textCleaning);
  const range = resolveVisibleAnchor(clean, anchor, branchOptions().characters);
  if (!range) return;
  const last = clean.sourceOffsets[range.end - 1];
  if (last !== undefined && last >= 0) return last + 1;
}
function liveAnnotation(location: Location, target: AnnotationTargetKey, runToken: string): SentenceAnnotation | undefined {
  return current(location) && isCurrentRun(target, runToken) ? annotationAt(location, target.annotationId) : undefined;
}

function saveScope({ chatId, messageId, swipeId }: Pick<Location, 'chatId' | 'messageId' | 'swipeId'>): string {
  return JSON.stringify([chatId, messageId, swipeId]);
}

// Reserve each turn before invoking listeners. Only a fully drained queue resets earlier failures.
let saveTail: Promise<ReadonlySet<string>> | undefined;
async function serializeSave(scope: string, write: () => Promise<void>): Promise<void> {
  const previous = saveTail;
  let release!: (failedScopes: ReadonlySet<string>) => void;
  const turn = saveTail = new Promise<ReadonlySet<string>>(resolve => { release = resolve; });
  const failedScopes = previous ? await previous : new Set<string>();
  let saved = false;
  try {
    await write();
    saved = true;
  } finally {
    if (saveTail === turn) saveTail = undefined;
    release(saved ? failedScopes : new Set(failedScopes).add(scope));
  }
}

export class CompensationSaveError extends Error {
  constructor(cause: unknown) {
    super('分幕变更已在内存撤销，但宿主回滚保存失败，请刷新确认', { cause });
    this.name = 'CompensationSaveError';
  }
}

export function writeMessage(location: Location, mutate: () => void,
  rollback?: (bucket: SwipeInkframeBucket | undefined, swipeId: string) => void, canSave?: () => boolean,
  onSaved?: () => void | Promise<void>, verifySaved?: () => boolean): Promise<void> {
  return serializeSave(saveScope(location), async () => {
    if (!current(location) || (canSave && !canSave())) throw new DOMException('目标楼层或分支已改变，任务已失效', 'AbortError');
    const { message, swipeId } = location;
    let targetBucket = getMessageBucket(message, swipeId);
    const hadExtra = !!message.extra, hadData = !!getMessageInkframe(message), hadBucket = !!targetBucket;
    let saved = false;
    try {
      try { mutate(); }
      finally { targetBucket ??= getMessageBucket(message, swipeId); }
      notifyFloorRefresh(location.messageId);
      await saveMessageData(location.context);
      saved = true;
      if (verifySaved && !verifySaved()) throw new DOMException('保存期间目标楼层或分支已改变', 'AbortError');
    } catch (error) {
      // A deleted swipe can leave a different bucket at the same numeric index during the host save.
      const data = getMessageInkframe(message);
      const key = getMessageBucket(message, swipeId) === targetBucket ? swipeId
        : verifySaved && targetBucket && data ? Object.keys(data.bySwipe).find(id => data.bySwipe[id] === targetBucket) : undefined;
      // The host may have detached the entire original extra and kept only swipe snapshots.
      if (key !== undefined || verifySaved) rollback?.(targetBucket, key ?? swipeId);
      if (key !== undefined) {
        if (!hadBucket && data && targetBucket && !targetBucket.annotations.length && Object.keys(targetBucket).length === 1) delete data.bySwipe[key];
        if (!hadData && data && message.extra?.sceneweave === data && !data.messageUid && !Object.keys(data.bySwipe).length) {
          delete message.extra.sceneweave;
        }
        if (!hadExtra && message.extra && !Object.keys(message.extra).length) delete message.extra;
      }
      refreshBranchImpacts();
      notifyFloorRefresh(location.messageId);
      // Compensate only in the original live chat, before releasing the shared save queue.
      if (saved) {
        const context = tryGetStContext();
        if (!context || getChatId(context) !== location.chatId || !context.chat?.includes(message)) {
          throw new CompensationSaveError(error);
        }
        try { await saveMessageData(context); }
        catch (cause) { throw new CompensationSaveError(cause); }
      }
      throw error;
    }
    await onSaved?.();
  });
}

function appendEvents(location: Location, events: VisualEvent[], parentDigest: string, coverage: 'manual' | 'partial') {
  const { message, swipeId } = location;
  const data = getMessageInkframe(message, true)!, bucket = getMessageBucket(message, swipeId, true)!;
  const hadMessageUid = !!data.messageUid, hadSwipeUid = !!bucket.swipeUid, hadLedger = !!bucket.ledger;
  const messageUid = ensureMessageUid(message), swipeUid = ensureSwipeUid(message, swipeId);
  const node = createLedgerNode({ messageUid, swipeUid, parentDigest, events, coverage,
    sourceHash: computeMessageSourceHash(message, messageUid, swipeUid, settings.textCleaning), readThrough: message.mes.length });
  const existing = bucket.ledger?.find(item => item.id === node.id);
  appendLedgerNode(message, node, swipeId);
  const written = bucket.ledger!.find(item => item.id === node.id)!;
  return (target = bucket, owner = data) => {
    const index = target.ledger?.findIndex(item => item.id === written.id) ?? -1;
    if (index < 0) return;
    if (existing) target.ledger![index] = existing;
    else target.ledger!.splice(index, 1);
    if (!target.ledger!.length) {
      if (!hadLedger) delete target.ledger;
      if (!hadSwipeUid && target.swipeUid === swipeUid) delete target.swipeUid;
      if (!hadMessageUid && owner.messageUid === messageUid && !Object.values(owner.bySwipe).some(other => other.ledger?.length)) {
        delete owner.messageUid;
      }
    }
  };
}

function protocolEvent(event: ContinuityProtocolEvent, cards: CharacterCard[], effectiveOffset: number, evidenceQuote: string): VisualEvent {
  const { entity, operation, category, field, value, targetEntity } = event;
  const scene = entity === 'scene', object = entity.startsWith('obj:');
  const matched = !scene && !object ? findCharacter(cards, entity) : undefined;
  const target = targetEntity ? findCharacter(cards, targetEntity) : undefined;
  const entityId = scene ? 'scene' : object ? normalizeObjectEntityId(entity)
    : matched ? 'char:' + matched.id : normalizeCharacterEntityId(entity);
  // Keep the qualifier in the fallback label so a disabled group cannot be rebound by bare name on replay.
  const entityLabel = scene ? '场景' : object ? entity.slice(4).trim() : matched ? formatCharacterRef(matched).slice(1) : entity.slice(1);
  return { id: crypto.randomUUID(), operation, entityId, entityLabel, category, field, value,
    targetEntityId: target ? 'char:' + target.id : targetEntity && normalizeCharacterEntityId(targetEntity, cards),
    targetEntityLabel: target ? formatCharacterRef(target).slice(1) : targetEntity?.replace(/^[@＠]/, ''),
    scope: event.scope ?? (scene || operation === 'enter_scene' ? 'scene' : 'persistent'),
    source: 'explicit', effectiveOffset, evidenceQuote, createdAt: Date.now() };
}

type PromptItem = PromptProtocolItem & { parentDigest?: string };
interface PromptEntry { annotation: SentenceAnnotation; item: PromptItem; galBeatId?: string }
function appendPromptEvents(location: Location, entries: PromptEntry[]) {
  const parentDigest = entries[0]?.item.parentDigest;
  if (!parentDigest || !isContinuityEnabled() || !entries.some(entry => entry.item.continuityEvents?.length)) return;
  const { characters, textCleaning } = branchOptions();
  const events: VisualEvent[] = [];
  for (const { annotation, item, galBeatId } of entries) {
    if (!item.continuityEvents?.length) continue;
    const cut = annotationOffset(location, annotation);
    const quote = item.quote ?? annotation.anchor.exact;
    for (const event of item.continuityEvents) {
      const evidence = event.evidenceQuote;
      // Prefer this occurrence of a repeated selection. Resolve separate evidence in the original UTF-16 coordinates.
      const range = evidence?.trim() ? resolveCleanedQuoteRange(location.text, textCleaning, evidence) : undefined;
      if (event.evidenceQuote !== undefined && !range) continue;
      const offset = evidence && !quote.includes(evidence) ? range?.end : cut ?? range?.end;
      if (offset === undefined) continue;
      const fact = protocolEvent(event, characters, offset, evidence ?? quote);
      if (fact.scope === 'shot') {
        fact.annotationId = annotation.id;
        if (galBeatId !== undefined) fact.galBeatId = galBeatId;
      }
      events.push(fact);
    }
  }
  if (events.length) return appendEvents(location, events, parentDigest, 'partial');
}

export async function addManualContinuityEvent(messageId: number, input: Parameters<typeof createManualFactEvent>[0],
  options: { swipeId?: string; guard?: MessageTargetGuard } = {}): Promise<VisualEvent> {
  const location = requireLocation(messageId, options.swipeId, options.guard);
  const event = createManualFactEvent({ ...input, createdAt: input.createdAt ?? Date.now(),
    effectiveOffset: input.effectiveOffset ?? location.text.length });
  let rollback: (() => void) | undefined;
  await writeMessage(location, () => {
    rollback = appendEvents(location, [event], getVisualStateForMessage(messageId - 1).historyDigest, 'manual');
  }, () => rollback?.());
  refreshBranchImpacts();
  notifyFloorRefresh();
  return event;
}

export async function removeManualContinuityEvent(messageId: number, eventId: string,
  options: { swipeId?: string; guard?: MessageTargetGuard } = {}): Promise<boolean> {
  const location = requireLocation(messageId, options.swipeId, options.guard);
  const bucket = getMessageBucket(location.message, location.swipeId);
  const hasEvent = () => bucket?.ledger?.some(node => node.events.some(event => event.id === eventId));
  if (!bucket || !hasEvent()) return false;
  let previous: typeof bucket.ledger;
  await writeMessage(location, () => {
    previous = bucket.ledger;
    removeLedgerEvent(location.message, eventId, location.swipeId);
  }, () => { bucket.ledger = previous; }, () => getMessageBucket(location.message, location.swipeId) === bucket && !!hasEvent());
  refreshBranchImpacts();
  notifyFloorRefresh();
  return true;
}

function profileForAnnotation(annotation: SentenceAnnotation, profileId = annotation.draft.profileId): ModelProfile {
  const lock = resolveAnnotationLock(annotation, settings.profiles);
  const profile = settings.profiles.find(item => item.id === profileId);
  if (!profile || !isProfileCompatibleWithLock(profile, lock.mode, lock.backendType)) {
    throw new Error('只能切换为同模式、同生图后端的模型方案');
  }
  return profile;
}

function generationParams(profile: ModelProfile, style: StylePreset, draft: PromptDraft, image: GenerateImageResult, durationMs: number): GenerationParamsSnapshot {
  const snapshot: GenerationParamsSnapshot = {
    profileId: profile.id, profileName: profile.name, stylePresetId: style.id, stylePresetName: style.name,
    backendType: profile.backendType, modelOrWorkflow: resolveEffectiveNaiModel(profile, draft.shot) ?? imageModelOrWorkflow(profile),
    promptMode: profile.promptMode, sizePreset: draft.sizePreset, width: image.width, height: image.height, seed: image.seed, durationMs,
  };
  if (profile.backendType === 'nai' && profile.naiParams) {
    const { steps, scale, cfgRescale, sampler, noiseSchedule, useCharCaptions, useCoords, legacyUc, varietyBoost, decrisper } = profile.naiParams;
    const effectiveV5 = snapshot.modelOrWorkflow.startsWith('nai-diffusion-5-');
    const model = snapshot.modelOrWorkflow.replace(/-inpainting$/, '') as typeof profile.naiParams.model;
    const medium = model === 'nai-diffusion-5-full-medium';
    const payload = image.payloadSent as { parameters?: { v4_prompt?: { use_coords?: unknown } } } | undefined;
    const sentUseCoords = payload?.parameters?.v4_prompt?.use_coords;
    const fallbackUseCoords = draft.shot ? Boolean(draft.shot.useCoords) : useCoords;
    snapshot.naiParams = { model, steps: medium ? 14 : steps, scale, cfgRescale: medium ? 0 : cfgRescale,
      sampler: medium ? 'k_euler_ancestral' : sampler, noiseSchedule,
      useCharCaptions, useCoords: typeof sentUseCoords === 'boolean' ? sentUseCoords : fallbackUseCoords, decrisper,
      ...(effectiveV5 ? {} : { varietyBoost, legacyUc }) };
  }
  if (profile.backendType === 'openai' && profile.openaiParams) {
    const { model, apiMode, sizeParam, quality } = profile.openaiParams;
    snapshot.openaiParams = { model, apiMode, sizeParam, ...(quality ? { quality } : {}) };
  }
  return snapshot;
}
function emptyAnnotation(id: string, anchor: SentenceAnnotation['anchor'], source: SentenceAnnotation['source'],
  profile: ModelProfile): SentenceAnnotation {
  const effectivePreset = findBoundLlmPreset(settings, profile);
  const isNativeManga = isNativeMangaPreset(effectivePreset);
  return { id, source, createdAt: Date.now(), anchor: { ...anchor },
    draft: { profileId: profile.id, mode: profile.mode, backendType: profile.backendType,
      sizePreset: isNativeManga && profile.defaultSize === 'square' ? 'portrait' : profile.defaultSize,
      customWidth: profile.defaultCustomWidth, customHeight: profile.defaultCustomHeight, basePrompt: '', characters: [] },
    candidates: [], selectedCandidateId: null };
}
function defaultShotUseCoords(profile?: ModelProfile): boolean {
  return resolveDefaultUseCoords(profile, settings.directorUseCoordsByDefault);
}
function syncShotSubjects(draft: PromptDraft, profile: ModelProfile | undefined,
  { useCoords, preferSlotCenters }: { useCoords?: boolean; preferSlotCenters?: boolean } = {}): void {
  const previous = draft.shot;
  const layout = createDefaultShotSpec(draft.characters, { previousShot: previous, relation: previous ? 'continue' : 'new',
    useCoords: useCoords ?? previous?.useCoords ?? defaultShotUseCoords(profile) });
  const subjects = preferSlotCenters
    ? layout.subjects.map((subject, i) => {
        const center = draft.characters[i]?.center;
        return center ? { ...subject, x: clampStageCoord(center.x), y: clampStageCoord(center.y) } : subject;
      })
    : layout.subjects;
  draft.shot = { ...(previous ?? layout), subjects, useCoords: layout.useCoords };
}
function applyPrompt(annotation: SentenceAnnotation, item: PromptProtocolItem): void {
  const cards = effectiveCharacters.value;
  Object.assign(annotation.draft, { basePrompt: item.basePrompt, nlPrompt: item.nlPrompt,
    characters: item.characters.map(slot => {
      const matched = findCharacter(cards, slot.name);
      return { ...slot, name: matched?.name ?? slot.name, cardId: matched?.id };
    }) });
  const sceneNegative = item.negative?.trim();
  if (sceneNegative) annotation.draft.sceneNegative = sceneNegative;
  else delete annotation.draft.sceneNegative;
  const profile = settings.profiles.find(item => item.id === annotation.draft.profileId);
  if (item.characters.some(slot => slot.center)) {
    syncShotSubjects(annotation.draft, profile, { preferSlotCenters: true, useCoords: profile?.backendType === 'nai' ? undefined : true });
  } else if (isMultiPanelDraft(annotation.draft, profile && findBoundLlmPreset(settings, profile))) {
    syncShotSubjects(annotation.draft, profile, { useCoords: false });
  } else if (annotation.draft.shot && item.characters.length) {
    syncShotSubjects(annotation.draft, profile);
  }
  if (item.semanticUnits?.length) {
    annotation.anchor.semanticUnits = item.semanticUnits.map(unit => ({ ...unit, ...(unit.aliases ? { aliases: [...unit.aliases] } : {}) }));
    delete annotation.anchor.semanticDismissedQuote;
  }
}
const autoGenerate = () => chatSettings.autoGenerateOverride ?? settings.autoGenerateAfterPrompt;
const autoSelect = () => chatSettings.autoSelectOverride ?? settings.autoSelectOnAssistantMessage;
function errorInfo(error: unknown, logId?: string, kind?: DebugLogEntry['kind']) {
  const raw = error instanceof BackendError ? error.rawDetail ?? error.message : String(error);
  return { errorSummary: sanitizeDebugText(error instanceof Error ? error.message : String(error), logId),
    ...(error instanceof BackendError && error.httpStatus !== undefined ? { httpStatus: error.httpStatus } : {}),
    errorRaw: sanitizeDebugText(kind === 'llm' ? llmResponseForLog(raw) : raw, logId) };
}

export function createLlmLogDetail(connection: LlmConnection, messages: LlmMessage[], taskLabel?: string): DebugLogLlmDetail {
  const { mode, baseUrl, model, stream, temperature, maxTokens, timeoutMs } = connection;
  // Snapshot while the request's secrets are still in the vault, before any asynchronous work.
  return sanitizeDebugFields({
    url: mode === 'custom' && baseUrl.trim() ? baseUrl.trim() : '/api/backends/chat-completions/generate',
    model, stream, taskLabel, connectionMode: mode, temperature, maxTokens, timeoutMs, stage: 'request',
    messages: messages.map(item => typeof item.content === 'string' && containsInlineAudio(item.content)
      ? { ...item, content: '[audio]' } : item),
  });
}

export function updateLlmLog(id: string, fields: Partial<DebugLogLlmDetail> & { messages?: never },
  status?: Partial<Pick<DebugLogEntry, 'status' | 'durationMs' | 'httpStatus' | 'errorSummary'>>) {
  // updateDebugLog replaces nested objects. Only sanitize and apply the changed fields here.
  const current = debugLogs.find(entry => entry.id === id)?.llmDetail;
  if (!current) return;
  Object.assign(current, sanitizeDebugFields(fields, id));
  if (status) updateDebugLog(id, status);
}

export function logLlmPayload(id: string, detail: DebugLogLlmDetail, payload: unknown, endpoint: string) {
  const sent = payload as { model?: string; reverse_proxy?: string; custom_url?: string };
  const url = sent.custom_url || sent.reverse_proxy || endpoint;
  updateLlmLog(id, { url, model: sent.model ?? detail.model });
}

export function logLlmResponse(id: string, detail: DebugLogLlmDetail, result: Awaited<ReturnType<typeof generateLlmPrompt>>,
  sanitize = (raw: string, logId: string) => containsInlineAudio(raw) ? '[audio]' : sanitizeDebugText(raw, logId)) {
  // Credentials and media can span both SSE frames and provider-native JSON blocks.
  const raw = llmResponseForLog(result.rawResponse, result.text);
  detail.stage = 'parse';
  detail.rawResponseLength = raw.length;
  detail.rawResponse = sanitize(raw, id);
  updateLlmLog(id, { stage: detail.stage, rawResponse: detail.rawResponse, rawResponseLength: raw.length },
    { httpStatus: result.httpStatus });
}

export function llmErrorCode(error: unknown, stage: DebugLogLlmDetail['stage']) {
  if (error instanceof BackendError) return error.code;
  return stage === 'parse' ? 'PARSE_ERROR' : stage === 'validate' ? 'VALIDATION_ERROR' : 'UNKNOWN_ERROR';
}

async function requestLoggedLlm<T>(location: Location, annotationIds: string[], messages: LlmMessage[], signal: AbortSignal | undefined,
  parse: (text: string) => T, valid: () => boolean, taskLabel?: string): Promise<T> {
  const connection = settings.llmConnections.find(item => item.id === settings.activeLlmConnectionId);
  if (!connection) throw new Error('请先配置提示词连接');
  const detail = createLlmLogDetail(connection, messages, taskLabel);
  const started = Date.now();
  const logId = addDebugLog({ kind: 'llm', status: 'running', chatId: location.chatId, messageId: location.messageId,
    swipeId: location.swipeId, annotationIds, llmDetail: detail });
  try {
    signal?.throwIfAborted();
    const result = await generateLlmPrompt({ connection: JSON.parse(JSON.stringify(connection)), secret: readVerifiedConnectionSecret(llmSecretKey(connection.id)),
      signal, messages,
      onPayloadReady: (payload, endpoint) => {
        signal?.throwIfAborted();
        if (!valid()) throw new DOMException('任务已失效', 'AbortError');
        logLlmPayload(logId, detail, payload, endpoint);
      } });
    signal?.throwIfAborted();
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    // Preserve readable text alongside redacted image summaries for visual tasks.
    logLlmResponse(logId, detail, result, sanitizeDebugText);
    updateLlmLog(logId, { thinkContent: stripThinkBlocks(result.text).thinkContent });
    const parsed = parse(result.text);
    updateLlmLog(logId, { parsedDraft: parsed }, { status: 'success', durationMs: Date.now() - started });
    return parsed;
  } catch (error) {
    const durationMs = Date.now() - started;
    if (signal?.aborted || (error instanceof Error && error.name === 'AbortError') ||
      (error instanceof BackendError && error.code === 'CANCELLED') || !valid()) {
      updateDebugLog(logId, { status: 'cancelled', durationMs });
    } else {
      const { errorRaw, ...info } = errorInfo(error, logId, 'llm');
      updateLlmLog(logId, { errorCode: llmErrorCode(error, detail.stage), errorRaw }, { status: 'error', durationMs, ...info });
    }
    throw error;
  }
}

function sameParent(location: Location, parentDigest?: string): boolean {
  return parentDigest === undefined || getVisualStateForMessage(location.messageId - 1).historyDigest === parentDigest;
}

export interface GalFloor extends Location { sourceHash: string }

export function locateGalFloor(messageId: number, target: { chatId?: string; swipeId?: string } = {}): GalFloor {
  const location = requireLocation(messageId, target.swipeId, target);
  if (!location.chatId) throw new Error('请先打开聊天');
  return { ...location, sourceHash: computeVoiceSourceHash(location.message, settings.textCleaning) };
}

export function isCurrentGalFloor(floor: GalFloor): boolean {
  return current(floor) && floor.sourceHash === computeVoiceSourceHash(floor.message, settings.textCleaning);
}

export async function planGalDraftForFloor(floor: GalFloor, timeline: GalFloorTimeline, options: {
  profileId: string; maxBeats: number; existingIllustrations: GalExistingIllustrationSummary[]; signal: AbortSignal;
}): Promise<GalPlanDraft> {
  const { profileId, maxBeats, existingIllustrations, signal } = options;
  const profile = resolveGalProfile(settings, profileId);
  const preset = resolveLlmPresetForProfile({ llmPresets: [...settings.llmPresets, ...DEFAULT_LLM_PRESETS] }, profile);
  if (!timeline.lines.length || timeline.sourceHash !== floor.sourceHash || !isCurrentGalFloor(floor)) {
    throw new Error('当前楼层已变化或没有可分幕的正文');
  }
  const parent = getVisualStateForMessage(floor.messageId - 1);
  const continuityEnabled = isContinuityEnabled();
  const messages = buildGalPlanContext({ preset, text: floor.text, ...branchOptions(), maxBeats, existingIllustrations,
    lines: timeline.lines.map(({ index, speakerLabel, segment }) => ({ index, speakerLabel, kind: segment.kind, text: segment.rawText })),
    chatCharacterIds: new Set(chatSettings.characters.map(card => card.id)), continuityEnabled,
    continuityState: continuityEnabled ? parent : undefined, previousMessages: floor.context.chat?.slice(0, floor.messageId),
    contextPreviousMessages: settings.contextPreviousMessages });
  const validReuseIds = new Set(existingIllustrations.map(item => item.annotationId));
  const draft = await requestLoggedLlm(floor, [], messages, signal, text => parseGalPlanResponse(text,
    { profileId, sourceHash: floor.sourceHash, lineCount: timeline.lines.length, maxBeats, validReuseIds }).draft,
    () => !signal.aborted && isCurrentGalFloor(floor) && sameParent(floor, parent.historyDigest), 'GAL 导演分幕');
  if (!continuityEnabled) delete draft.continuityEvents;
  return { ...draft, parentDigest: parent.historyDigest };
}

// The timeline is read inside the shared save turn. A queued script replacement may have changed sentence boundaries.
export async function commitGalDraftForFloor(floor: GalFloor, draft: GalPlanDraft | null,
  readTimeline: () => GalFloorTimeline, signal: AbortSignal): Promise<void> {
  const { message, swipeId, messageId } = floor;
  const expectedPlan = getMessageBucket(message, swipeId)?.gal;
  const parentDigest = draft ? draft.parentDigest : getVisualStateForMessage(messageId - 1).historyDigest;
  if (!parentDigest || (draft && draft.sourceHash !== floor.sourceHash)) throw new Error('分幕草案已失效，请重新规划');
  const added = new Set<string>();
  let previousGal: GalScenePlan | undefined, rollbackEvents: ReturnType<typeof appendPromptEvents>;
  let previousSnapshot: string | undefined, previousGalRevision: string | undefined, txRev: string | undefined;
  function writePlan(plan?: GalScenePlan) {
    txRev = crypto.randomUUID();
    setMessageGalPlan(message, plan, swipeId);
    getMessageBucket(message, swipeId)!.galRevision = txRev;
  }
  await writeMessage(floor, () => {
    const targetBucket = getMessageBucket(message, swipeId);
    previousGal = targetBucket?.gal;
    previousSnapshot = JSON.stringify(previousGal);
    previousGalRevision = targetBucket?.galRevision;
    if (!draft) {
      if (previousGal) writePlan();
      return;
    }
    const timeline = readTimeline();
    if (!draft.beats.length || draft.beats.length > 6) throw new Error('请保留 1 至 6 幕');
    const plan: GalScenePlan = { version: 1, sourceHash: floor.sourceHash, beats: [] };
    const shots: SentenceAnnotation[] = [];
    const starts: number[] = [];
    let last = -1;
    for (const beat of draft.beats) {
      if (beat.unmapped) throw new Error('存在未定位的分幕，请先为其重新指定起始句');
      const { startLineIndex, id, reuseAnnotationId, summary } = beat;
      const segment = timeline.lines[startLineIndex]?.segment;
      if (!segment || !Number.isInteger(startLineIndex) || startLineIndex <= last ||
          segment.startOffset === undefined || segment.endOffset === undefined) throw new Error('分幕起始句无效或重复');
      last = startLineIndex;
      starts.push(segment.startOffset);
      const title = beat.title.trim();
      if (!title) throw new Error('分幕标题不能为空');
      const startAnchor = createAnchor(timeline.cleanedText, segment.startOffset, segment.endOffset);
      const saved = previousGal?.beats.find(item => item.id === id && item.annotationId === reuseAnnotationId);
      if (reuseAnnotationId) {
        const ann = annotationAt(floor, reuseAnnotationId);
        const selected = ann?.candidates.find(item => item.id === ann.selectedCandidateId);
        if (beat.profileId && ann && ann.draft.profileId !== beat.profileId) throw new Error('复用插画的模型方案已变化，请重新选择');
        if (beat.basePrompt?.trim() || !ann || !isGalIllustration(ann, settings.profiles, settings.llmPresets) ||
          (!saved && (!selected || !isServerImagePath(selected.path)))) throw new Error('复用插画已失效或与新画面提示词冲突');
        shots.push({ ...ann, anchor: startAnchor });
      } else {
        const basePrompt = beat.basePrompt?.trim();
        if (!basePrompt) throw new Error(`「${title}」缺少画面提示词 basePrompt`);
        const profile = resolveGalProfile(settings, beat.profileId ?? draft.profileId);
        const ann = emptyAnnotation(crypto.randomUUID(), startAnchor, 'manual', profile);
        applyPrompt(ann, { basePrompt, characters: beat.characters ?? [], negative: beat.negative, nlPrompt: beat.nlPrompt });
        if (isMultiPanelDraft(ann.draft)) throw new Error('GAL 分幕不允许多格漫画');
        const shot = createDefaultShotSpec(ann.draft.characters, { previousShot: shots.at(-1)?.draft.shot,
          relation: beat.relation, useCoords: ann.draft.shot?.useCoords ?? defaultShotUseCoords(profile) });
        if (beat.framing) shot.framing = beat.framing;
        if (beat.angle) shot.angle = beat.angle;
        ann.draft.shot = shot;
        shots.push(ann);
        added.add(addAnnotation(message, ann, swipeId).id);
      }
      plan.beats.push({ id, title, summary, startAnchor, annotationId: shots.at(-1)!.id, candidateId: saved?.candidateId });
    }
    writePlan(plan);
    if (draft.continuityEvents?.length) {
      const { sourceOffsets } = cleanMessageText(floor.text, settings.textCleaning);
      const entries: PromptEntry[] = [];
      for (const event of draft.continuityEvents) {
        const range = event.evidenceQuote && resolveCleanedQuoteRange(floor.text, settings.textCleaning, event.evidenceQuote);
        // Evidence ranges use raw UTF-16 coordinates, while sentence boundaries use cleaned text.
        const offset = range ? sourceOffsets.indexOf(range.start) : -1;
        const index = starts.findIndex((start, i) => start <= offset && offset < (starts[i + 1] ?? timeline.cleanedText.length));
        if (index < 0 && event.scope === 'shot') continue;
        const annotation = shots[index] ?? shots.at(-1)!;
        entries.push({ annotation, galBeatId: index >= 0 ? plan.beats[index]?.id : undefined,
          item: { basePrompt: annotation.draft.basePrompt, characters: annotation.draft.characters, parentDigest, continuityEvents: [event] } });
      }
      rollbackEvents = appendPromptEvents(floor, entries);
    }
  }, target => {
    rollbackEvents?.();
    const seen = new Set<SwipeInkframeBucket>();
    function restoreBucket(bucket: SwipeInkframeBucket, data?: MessageInkframeData) {
      if (seen.has(bucket) || !Array.isArray(bucket?.annotations)) return;
      seen.add(bucket);
      if (txRev && bucket.galRevision === txRev) {
        if (!previousSnapshot) delete bucket.gal;
        else bucket.gal = bucket === target && JSON.stringify(previousGal) === previousSnapshot
          ? previousGal : JSON.parse(previousSnapshot);
        if (previousGalRevision === undefined) delete bucket.galRevision;
        else bucket.galRevision = previousGalRevision;
        if (data) rollbackEvents?.(bucket, data);
      }
      // A later plan can supersede the revision while retaining our uncommitted annotations.
      if (!added.size) return;
      for (let i = bucket.annotations.length - 1; i >= 0; i--) {
        if (added.has(bucket.annotations[i]!.id)) bucket.annotations.splice(i, 1);
      }
    }
    if (target) restoreBucket(target);
    for (const extra of [message.extra, ...(message.swipe_info ?? []).map(info => info?.extra)]) {
      const data = extra?.sceneweave;
      if (isInkframeData(data)) for (const bucket of Object.values(data.bySwipe)) restoreBucket(bucket, data);
    }
  }, () => valid() && getMessageBucket(message, swipeId)?.gal === expectedPlan, undefined, valid);
  refreshBranchImpacts();

  function valid() {
    return !signal.aborted && isCurrentGalFloor(floor) && sameParent(floor, parentDigest);
  }
}

export function assertGalImageReady(floor: GalFloor, annotation: SentenceAnnotation, galBeatId?: string): void {
  if (!isGalIllustration(annotation, settings.profiles, settings.llmPresets) || !annotation.draft.basePrompt.trim()) {
    throw new Error('此幕缺少可用的单图草稿');
  }
  const profile = profileForAnnotation(annotation);
  const connection = requireImageConnection(profile);
  const style = resolveStyleForProfile(settings, profile);
  if (connection.type === 'comfyui') {
    const cut = isContinuityEnabled() ? cutOffsetForAnnotation(floor, annotation, galBeatId) ?? 0 : undefined;
    const ledgerState = cut === undefined ? undefined : getVisualStateForMessage(floor.messageId, cut, annotation.id, galBeatId);
    const { draft, prompt, dimensions, effectiveRefs } = prepareAnnotationImage(floor, annotation, profile, style, ledgerState, cut);
    assertNoWorkflowImages(profile.comfyParams?.workflowJson ?? '');
    prepareComfyWorkflow({ connection, profile, prompt, dimensions, seed: 0, shot: draft.shot, resolvedReferences: effectiveRefs });
    return;
  }
  if (!readVerifiedConnectionSecret(imageSecretKey(profile.backendType, connection.id)).trim()) {
    throw new Error(`请先配置有效的 ${profile.backendType === 'nai' ? 'NAI' : 'OpenAI'} 生图密钥`);
  }
  if (connection.type === 'nai') {
    if (!profile.naiParams || !NAI_MODEL_IDS.includes(profile.naiParams.model)) throw new Error('NAI 生图模型无效');
    try { resolveNaiEndpoint(connection); }
    catch { throw new Error('NAI 生图地址必须为 HTTP(S) URL'); }
  } else {
    const params = profile.openaiParams;
    if (!params?.model?.trim() || !['images', 'chat'].includes(params.apiMode) || !['size', 'aspect_ratio', 'none'].includes(params.sizeParam)) {
      throw new Error('请配置有效的 OpenAI 生图模型和调用模式');
    }
    resolveOpenAiImageEndpoint(connection, params.apiMode);
    parseOpenAiExtraBody(params.extraBodyJson);
  }
}

async function requestPrompt(location: Location, profile: ModelProfile, controller: AbortController,
  options: { selections?: string[]; mode: 'manual' | 'auto'; maxSelections?: number; singlePanelOverride?: boolean },
  annotationIds: string[]): Promise<PromptItem[]> {
  const preset = resolveLlmPresetForProfile(settings, profile);
  const sourceText = preparePromptSourceText(location.text, settings.textCleaning);
  const continuityEnabled = isContinuityEnabled();
  const continuityState = continuityEnabled ? getVisualStateForMessage(location.messageId - 1) : undefined;
  const parentDigest = continuityState?.historyDigest;
  const messages = buildPromptContext({ preset, text: location.text, ...branchOptions(),
    chatCharacterIds: new Set(chatSettings.characters.map(card => card.id)), ...options, continuityEnabled, continuityState,
    previousMessages: location.context.chat?.slice(0, location.messageId), contextPreviousMessages: settings.contextPreviousMessages });
  const items = await requestLoggedLlm(location, annotationIds, messages, controller.signal,
    text => parsePromptResponse(text, { ...options, selectionCount: options.selections?.length, sourceText }).items,
    () => current(location) && sameParent(location, parentDigest), '插画提示词生成');
  return items.map(item => ({ ...item, parentDigest }));
}

interface PromptRun { target: AnnotationTargetKey; runToken: string; annotation: SentenceAnnotation; pendingDraft?: PromptItem }

async function rollbackEmptyAnnotations(location: Location, runs: PromptRun[]): Promise<Set<string>> {
  const removed: Array<{ annotation: SentenceAnnotation; index: number }> = [];
  const pristine = (run: PromptRun) => {
    const annotation = liveAnnotation(location, run.target, run.runToken);
    return annotation && !annotation.draft.basePrompt.trim() && !annotation.draft.nlPrompt?.trim() &&
      !annotation.candidates.length && !runtimeEntries.get(runtimeKey(run.target))?.pendingDraft;
  };
  if (runs.some(pristine)) {
    await writeMessage(location, () => {
      const annotations = getMessageBucket(location.message, location.swipeId)!.annotations;
      // Recheck ownership after earlier saves, edits and cancellations have settled.
      for (const run of runs) {
        if (!pristine(run)) continue;
        const index = annotations.findIndex(item => item.id === run.target.annotationId);
        removed.push({ annotation: annotations.splice(index, 1)[0]!, index });
      }
    }, bucket => {
      for (const { annotation, index } of removed.reverse()) bucket!.annotations.splice(index, 0, annotation);
    }, () => runs.some(pristine));
    refreshBranchImpacts();
  }
  return new Set(removed.map(item => item.annotation.id));
}

async function promptAnnotations(location: Location, annotations: SentenceAnnotation[], initialSave?: () => Promise<void>,
  options: { retrySave?: boolean; retryAutoGenerate?: boolean; storyboardPageId?: string;
    batch?: PromptBatchOptions & { selections: PendingSelection[] } } = {}): Promise<SentenceAnnotation[]> {
  const controller = new AbortController();
  const requested = options.batch?.autoGenerate ?? options.retryAutoGenerate
    ?? (annotations.some(item => item.comicPageId) ? false : undefined);
  const runs: PromptRun[] = [];
  const cancel = () => {
    if (runs.every(run => !isCurrentRun(run.target, run.runToken))) controller.abort();
    notifyFloorRefresh(location.messageId);
  };
  for (const annotation of annotations) {
    const target = targetFor(location, annotation.id);
    const entry = beginRuntime(target, 'prompting', cancel, { reusePending: options.retrySave, storyboardPageId: options.storyboardPageId });
    if (entry) runs.push({ target, runToken: entry.runToken, annotation, pendingDraft: options.retrySave ? entry.pendingDraft : undefined });
  }
  if (!runs.length) return [];
  if (!initialSave) notifyFloorRefresh(location.messageId);
  const landed: SentenceAnnotation[] = [];
  let stage: 'initialSave' | 'request' | 'draft' = 'initialSave';
  let failure: BatchPromptFailure | undefined;
  try {
    await initialSave?.();
    stage = 'request';
    if (!current(location) || controller.signal.aborted) return [];
    const activeRuns = runs.filter(run => liveAnnotation(location, run.target, run.runToken));
    if (!activeRuns.length) return [];
    let items: PromptItem[];
    if (options.retrySave) {
      items = activeRuns.map(run => run.pendingDraft!);
      if (!sameParent(location, items[0]?.parentDigest)) throw new DOMException('前文已改变', 'AbortError');
    } else {
      const groups = new Map<string, number[]>();
      activeRuns.forEach(({ annotation }, index) => {
        const key = annotation.draft.profileId + '|' + Boolean(annotation.comicPageId);
        const indices = groups.get(key) ?? [];
        indices.push(index);
        groups.set(key, indices);
      });
      items = [];
      for (const indices of groups.values()) {
        const group = indices.map(index => activeRuns[index]!.annotation);
        const profile = profileForAnnotation(group[0]!);
        const response = await requestPrompt(location, profile, controller,
          { mode: 'manual', selections: group.map(annotation => annotation.anchor.exact),
            singlePanelOverride: profile.mode === 'comic' }, group.map(annotation => annotation.id));
        indices.forEach((index, i) => { items[index] = response[i]!; });
      }
    }
    stage = 'draft';
    const validRuns = activeRuns.filter(run => liveAnnotation(location, run.target, run.runToken));
    if (!validRuns.length) return [];
    const snapshots = new Map<string, { draft: PromptDraft; writtenBasePrompt: string; writtenNlPrompt: string | undefined;
      writtenSceneNegative: string | undefined;
      writtenCharacters: PromptDraft['characters']; writtenShot?: ShotSpec; semanticUnits: SentenceAnnotation['anchor']['semanticUnits'];
      semanticDismissedQuote?: string; writtenUnits: SentenceAnnotation['anchor']['semanticUnits'] }>();
    let rollbackEvents: (() => void) | undefined;
    await writeMessage(location, () => {
      const entries: PromptEntry[] = [];
      for (let index = 0; index < activeRuns.length; index++) {
        const run = activeRuns[index]!, annotation = liveAnnotation(location, run.target, run.runToken);
        if (annotation) {
          const previous = { draft: { ...annotation.draft },
            writtenBasePrompt: '', writtenNlPrompt: undefined as string | undefined, writtenSceneNegative: undefined as string | undefined,
            writtenCharacters: [] as PromptDraft['characters'],
            semanticUnits: annotation.anchor.semanticUnits, semanticDismissedQuote: annotation.anchor.semanticDismissedQuote,
            writtenUnits: undefined as SentenceAnnotation['anchor']['semanticUnits'] };
          applyPrompt(annotation, items[index]!);
          previous.writtenBasePrompt = annotation.draft.basePrompt;
          previous.writtenNlPrompt = annotation.draft.nlPrompt;
          previous.writtenSceneNegative = annotation.draft.sceneNegative;
          previous.writtenCharacters = annotation.draft.characters;
          if (items[index]!.semanticUnits?.length) previous.writtenUnits = annotation.anchor.semanticUnits;
          snapshots.set(annotation.id, { ...previous, writtenShot: annotation.draft.shot });
          updateRuntime(run.target, run.runToken, { pendingDraft: items[index]!,
            pendingAutoGenerate: requested });
          entries.push({ annotation, item: items[index]! });
        }
      }
      rollbackEvents = appendPromptEvents(location, entries);
    }, () => {
      rollbackEvents?.();
      for (let index = 0; index < activeRuns.length; index++) {
        const run = activeRuns[index]!, annotation = annotationAt(location, run.target.annotationId);
        const previous = snapshots.get(run.target.annotationId);
        if (annotation && previous) {
          if (annotation.draft.basePrompt === previous.writtenBasePrompt) annotation.draft.basePrompt = previous.draft.basePrompt;
          if (annotation.draft.nlPrompt === previous.writtenNlPrompt) {
            if (previous.draft.nlPrompt === undefined) delete annotation.draft.nlPrompt;
            else annotation.draft.nlPrompt = previous.draft.nlPrompt;
          }
          if (annotation.draft.sceneNegative === previous.writtenSceneNegative) {
            if (previous.draft.sceneNegative === undefined) delete annotation.draft.sceneNegative;
            else annotation.draft.sceneNegative = previous.draft.sceneNegative;
          }
          if (annotation.draft.characters === previous.writtenCharacters) annotation.draft.characters = previous.draft.characters;
          if (previous.writtenShot && annotation.draft.shot === previous.writtenShot) {
            if (previous.draft.shot) annotation.draft.shot = previous.draft.shot;
            else delete annotation.draft.shot;
          }
          if (previous.writtenUnits) {
            if (annotation.anchor.semanticUnits === previous.writtenUnits) {
              if (previous.semanticUnits === undefined) delete annotation.anchor.semanticUnits;
              else annotation.anchor.semanticUnits = previous.semanticUnits;
            }
            if (annotation.anchor.semanticDismissedQuote === undefined && previous.semanticDismissedQuote !== undefined) {
              annotation.anchor.semanticDismissedQuote = previous.semanticDismissedQuote;
            }
          }
        }
      }
    }, () => sameParent(location, items[0]?.parentDigest) && validRuns.some(run => liveAnnotation(location, run.target, run.runToken)));
    if (rollbackEvents) refreshBranchImpacts();
    const generate = (requested ?? autoGenerate()) && sameParent(location, items[0]?.parentDigest);
    const imageTasks: Promise<void>[] = [];
    for (const run of validRuns) {
      updateRuntime(run.target, run.runToken, { pendingDraft: undefined, pendingAutoGenerate: undefined, retryPromptSave: undefined });
      const annotation = liveAnnotation(location, run.target, run.runToken);
      if (!annotation) continue;
      landed.push(annotation);
      if (generate) imageTasks.push(generateImageForAnnotation(location.messageId, location.swipeId, annotation.id,
        { trigger: requested ? 'manual' : 'auto', expectedRunToken: run.runToken, storyboardPageId: options.storyboardPageId }));
      else finishRuntime(run.target, run.runToken);
    }
    await Promise.all(imageTasks);
  } catch (error) {
    const cancelled = controller.signal.aborted || error instanceof Error && error.name === 'AbortError' ||
      error instanceof BackendError && error.code === 'CANCELLED';
    let errorMessage = errorInfo(error).errorSummary;
    if (options.batch && stage !== 'draft' && !cancelled && current(location)) {
      // The initial write already undoes its own additions if saving fails.
      let removed = new Set<string>();
      if (stage === 'request') {
        try {
          removed = await rollbackEmptyAnnotations(location, runs);
        } catch (saveError) {
          errorMessage += `（撤销空白标注保存失败：${errorInfo(saveError).errorSummary}）`;
        }
      }
      const retryIds = new Set(runs.filter(({ target, runToken }) => isCurrentRun(target, runToken) &&
        (stage === 'initialSave' ? !annotationAt(location, target.annotationId) : removed.has(target.annotationId)))
        .map(run => run.target.annotationId));
      failure = { mode: 'illustration', sessionConfig: { mode: 'illustration', profileId: options.batch.profileId },
        error, errorMessage, chatId: location.chatId, messageId: location.messageId, messageRef: location.message, swipeId: location.swipeId,
        expectedMessageText: location.text, domText: options.batch.domText, selections: options.batch.selections.filter(item => retryIds.has(item.id)) };
    }
    for (const run of runs) if (liveAnnotation(location, run.target, run.runToken)) {
      if (cancelled) finishRuntime(run.target, run.runToken);
      else {
        const pending = runtimeEntries.get(runtimeKey(run.target));
        updateRuntime(run.target, run.runToken, { phase: 'error', failedPhase: 'prompting',
          retryPromptSave: !!(pending?.pendingDraft || pending?.pendingAnchorSync), errorMessage });
      }
    }
  } finally {
    for (const run of runs) if (!current(location) || !annotationAt(location, run.target.annotationId)) finishRuntime(run.target, run.runToken);
    notifyFloorRefresh(location.messageId);
  }
  if (failure && !controller.signal.aborted && current(location)) options.batch?.onBatchPromptFailed?.(failure);
  return landed;
}

export async function runPromptBatchForSelections(messageId: number, selections: PendingSelection[], options: PromptBatchOptions = {}): Promise<SentenceAnnotation[]> {
  const location = locate(messageId, options);
  if (!location) return [];
  if (options.expectedMessageText !== undefined && location.message.mes !== options.expectedMessageText) throw new Error('消息正文已修改，请重新选择标注片段');
  if (!selections.length) return [];
  const profile = resolveProfileForMode(settings, 'illustration', options.profileId);
  const occupied = annotationOccupancy(location, options.domText);
  const accepted = selections.filter(selection => occupied.reserve(selection));
  const annotations = accepted.map(selection =>
    emptyAnnotation(selection.id, selection.anchor, 'manual', profile));
  if (!annotations.length) return [];
  return promptAnnotations(location, annotations, async () => {
    const added: SentenceAnnotation[] = [];
    await writeMessage(location, () => {
      for (const annotation of annotations) added.push(addAnnotation(location.message, annotation, location.swipeId));
    }, () => {
      for (const annotation of added) {
        if (annotationAt(location, annotation.id) === annotation) removeAnnotation(location.message, annotation.id, location.swipeId);
      }
    }, () => {
      const currentRanges = annotationOccupancy(location, options.domText);
      return annotations.every(item => currentRanges.reserve(item));
    });
    refreshBranchImpacts();
  }, { batch: { ...options, profileId: profile.id, selections: accepted } });
}

interface ComicPageOptions extends PromptTargetOptions {
  expectedBackendType?: BackendType;
  openStoryboard?: boolean;
  onPageCreated?: (page: StoryboardPage, annotations: SentenceAnnotation[]) => void;
  template?: ComicPlanTemplateId;
}
interface ComicPageResult { page: StoryboardPage; annotations: SentenceAnnotation[] }

function liveFloorDomText(messageId: number): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const mesText = document.querySelector<HTMLElement>(`#chat .mes[mesid="${messageId}"] .mes_text`);
  if (!mesText) return undefined;
  const domText = extractBlockAwareDomText(mesText).text;
  return domText.trim() ? domText : undefined;
}

export async function runComicPageForMessage(messageId: number,
  options: ComicPageOptions & { text?: string; selections?: readonly string[]; sourceAnchors?: readonly TextAnchor[] } = {}): Promise<ComicPageResult | undefined> {
  const location = locate(messageId, options);
  if (!location) return;
  const text = preparePromptSourceText(location.text, settings.textCleaning);
  const domText = options.domText ?? liveFloorDomText(messageId);
  let selections: PendingSelection[];
  if (options.sourceAnchors?.length) {
    selections = options.sourceAnchors.map(anchor => {
      const { range } = resolveAnnotationInMessage(location, anchor, domText);
      if (range.status === 'orphaned') throw new Error('正文已变动，请重新划选');
      return { id: crypto.randomUUID(), start: range.start, end: range.end, preview: anchor.exact, anchor: { ...anchor } };
    });
  } else {
    let quotes: string[];
    if (options.selections?.length) {
      quotes = options.selections.map(quote => preparePromptSourceText(quote, settings.textCleaning));
    } else {
      const excerpt = options.text === undefined ? text : preparePromptSourceText(options.text, settings.textCleaning);
      if (!excerpt.trim()) return;
      quotes = excerpt.split(/[\r\n]+/).filter(line => line.trim());
    }
    const matchIn = (haystack: string): PendingSelection[] | undefined => {
      let cursor = options.selections?.length || options.text === undefined ? 0
        : Math.max(0, haystack.indexOf(preparePromptSourceText(options.text, settings.textCleaning)));
      const built: PendingSelection[] = [];
      for (const quote of quotes) {
        let start = haystack.indexOf(quote, cursor);
        if (start < 0) start = haystack.indexOf(quote);
        if (!quote.trim() || start < 0) return undefined;
        const end = start + quote.length;
        cursor = end;
        built.push({ id: crypto.randomUUID(), start, end, preview: quote, anchor: createAnchor(haystack, start, end) });
      }
      return built;
    };
    const matched = matchIn(text) ?? (domText ? matchIn(domText) : undefined);
    if (!matched) throw new Error('正文已变动，请重新划选');
    selections = matched;
  }
  return runComicPageForSelections(messageId, selections, { ...options, chatId: location.chatId,
    swipeId: location.swipeId, expectedMessageText: location.text, domText: domText ?? text });
}

export function isComicPlanAnnotationId(annotationId: string): boolean {
  return annotationId === '$comic-page' || annotationId.startsWith('$comic-page:');
}

export function comicPlanAnnotationId(planId?: string): string {
  return planId ? `$comic-page:${planId}` : '$comic-page';
}

function hasActiveComicPlan(location: Location): boolean {
  for (const { target, phase } of runtimeEntries.values()) {
    if (target.chatId === location.chatId && target.messageId === location.messageId && target.swipeId === location.swipeId &&
        isComicPlanAnnotationId(target.annotationId) && phase !== 'error') return true;
  }
  return false;
}

export async function runComicPageForSelections(messageId: number, selections: PendingSelection[],
  options: ComicPageOptions = {}): Promise<ComicPageResult | undefined> {
  const [result] = await runComicPlans(messageId, selections, options, 'single');
  return result;
}

export async function runComicPagesForSelections(messageId: number, selections: PendingSelection[],
  options: ComicPageOptions = {}): Promise<ComicPageResult[]> {
  if (selections.length === 1) {
    const result = await runComicPageForSelections(messageId, selections, options);
    return result ? [result] : [];
  }
  return runComicPlans(messageId, selections, options, 'perSelection');
}

interface ComicPlanRun {
  target: AnnotationTargetKey;
  runToken: string;
  controller: AbortController;
  selected: PendingSelection[];
  quotes: string[];
  sourceExcerpt: string;
}

function reserveComicPlan(location: Location, selected: PendingSelection[], profile: ModelProfile,
  index: number, planId?: string): ComicPlanRun | undefined {
  const target = targetFor(location, comicPlanAnnotationId(planId));
  const entry = beginRuntime(target, index === 0 ? 'prompting' : 'queued');
  if (!entry) return;
  const { runToken } = entry;
  const controller = new AbortController();
  const quotes = selected.map(item => item.anchor.exact);
  const sourceExcerpt = quotes.join('\n');
  const anchor = selected.at(-1)!.anchor;
  updateRuntime(target, runToken, {
    queuePosition: index || undefined,
    cancel: () => {
      if (entry.phase === 'saving') return;
      if (entry.phase === 'prompting') controller.abort();
      if (finishRuntime(target, runToken)) notifyFloorRefresh(location.messageId);
    },
    pendingComicPlan: {
      excerpt: sourceExcerpt, profileName: profile.name, styleName: findBoundStylePreset(settings, profile)?.name,
      anchor: { ...anchor }, paragraphAnchorText: anchor.exact.split(/[\r\n]+/).filter(line => line.trim()).at(-1) ?? anchor.exact,
    },
  });
  return { target, runToken, controller, selected, quotes, sourceExcerpt };
}

async function runComicPlans(messageId: number, selections: PendingSelection[], options: ComicPageOptions,
  grouping: 'single' | 'perSelection'): Promise<ComicPageResult[]> {
  let autoOpenedStoryboard = false;
  const location = locate(messageId, options);
  if (!location || !selections.length) return [];
  const { message, swipeId, chatId } = location;
  const selected = [...selections].sort((a, b) => a.start - b.start);
  const sessionConfig: FloorAnnotationOptions = { mode: 'comic', profileId: options.profileId };
  const reportFailure = (error: unknown, remaining = selected) => options.onBatchPromptFailed?.({
    error, errorMessage: errorInfo(error).errorSummary, chatId, messageId, messageRef: message, swipeId,
    expectedMessageText: options.expectedMessageText ?? location.text, domText: options.domText, selections: remaining, mode: 'comic', sessionConfig,
  });
  if (hasActiveComicPlan(location)) {
    reportFailure(new Error('本楼已有拆镜任务进行中'));
    return [];
  }
  let profile: ModelProfile;
  let preset: LlmPromptPreset;
  try {
    if (options.expectedMessageText !== undefined && location.text !== options.expectedMessageText) {
      throw new Error('消息正文已修改，请重新选择标注片段');
    }
    profile = { ...resolveProfileForMode(settings, 'comic', options.profileId) };
    if (options.expectedBackendType !== undefined && profile.backendType !== options.expectedBackendType) {
      throw new Error('只能使用同生图后端的分镜漫画方案重拆');
    }
    sessionConfig.profileId = profile.id;
    preset = resolveLlmPresetForProfile(settings, profile);
  } catch (error) {
    if (!options.onBatchPromptFailed) throw error;
    reportFailure(error);
    return [];
  }
  const continuityEnabled = isContinuityEnabled();
  const parent = getVisualStateForMessage(messageId - 1);
  let bucketBefore = getMessageBucket(message, swipeId);
  const liveFloor = () => current(location) && (!bucketBefore || getMessageBucket(message, swipeId) === bucketBefore);
  const liveBranch = () => liveFloor() && sameParent(location, parent.historyDigest);

  const planAndSave = async (run: ComicPlanRun, valid: () => boolean): Promise<ComicPageResult | undefined> => {
    const { target, controller, selected, quotes, sourceExcerpt } = run;
    const annotations: SentenceAnnotation[] = [];
    let page: StoryboardPage | undefined;
    if (saveTail) await saveTail;
    if (!valid()) return;
    const messages = buildComicPlanContext({ preset, text: location.text, ...branchOptions(),
      chatCharacterIds: new Set(chatSettings.characters.map(card => card.id)),
      selections: quotes, template: options.template, continuityEnabled, continuityState: parent,
      previousMessages: location.context.chat?.slice(0, messageId), contextPreviousMessages: settings.contextPreviousMessages });
    // A transport may settle late after abort. Let the next selection proceed independently.
    const cancelled = new Promise<undefined>(resolve => {
      controller.signal.addEventListener('abort', () => resolve(undefined), { once: true });
    });
    const llmPromise = requestLoggedLlm(location, [], messages, controller.signal, parseComicPlanResponse, valid, '分镜漫画规划');
    llmPromise.catch(() => {});
    const plan = await Promise.race([cancelled, llmPromise]);
    if (!plan || !valid()) return;
    const drafts = plan.panels.map((panel, i) => {
      // Multiple shots can share a source sentence. Never anchor generated dialogue as if it were source text.
      const fallback = selected[Math.round(i * (selected.length - 1) / (plan.panels.length - 1))]!;
      const quote = panel.quote;
      const source = quote && (fallback.anchor.exact.includes(quote) ? fallback : selected.find(item => item.anchor.exact.includes(quote)));
      let anchor = fallback.anchor;
      if (source && quote) {
        const { range, sourceText } = resolveAnnotationInMessage(location, source.anchor, options.domText);
        if (range.status !== 'orphaned') {
          const start = sourceText.indexOf(quote, range.start);
          if (start >= 0 && start + quote.length <= range.end) anchor = createAnchor(sourceText, start, start + quote.length);
        }
      }
      const annotation = emptyAnnotation(crypto.randomUUID(), anchor, 'manual', profile);
      annotation.draft.sizePreset = recommendedPanelSizePreset(plan.template, i, plan.readingOrder);
      applyPrompt(annotation, panel);
      return annotation;
    });
    const draftPage = createStoryboardFromComicPlan(plan, drafts.map(a => ({ annotationId: a.id, quote: a.anchor.exact })));
    draftPage.profileId = profile.id;
    draftPage.backendType = profile.backendType;
    draftPage.sourceExcerpt = sourceExcerpt;
    draftPage.sourceSelections = quotes;
    draftPage.sourceAnchors = selected.map(item => ({ ...item.anchor }));
    for (const draft of drafts) draft.comicPageId = draftPage.id;
    let hadPages = false;
    let rollbackEvents: (() => void) | undefined;
    updateRuntime(target, run.runToken, { phase: 'saving', cancel: undefined, savingStoryboardPageId: draftPage.id });
    notifyFloorRefresh(messageId);
    await writeMessage(location, () => {
      hadPages = !!getMessageBucket(message, swipeId)?.storyboards;
      for (const draft of drafts) annotations.push(addAnnotation(message, draft, swipeId));
      upsertStoryboardPage(message, draftPage, swipeId);
      page = storyboardAt(location, draftPage.id)!;
      if (continuityEnabled && plan.continuityEvents?.length) {
        const entries: PromptEntry[] = plan.continuityEvents.map(event => {
          const evidence = event.evidenceQuote;
          const index = evidence ? annotations.findIndex(a => a.anchor.exact.includes(evidence)) : -1;
          const annotation = annotations.at(index)!;
          return { annotation, item: { ...plan.panels.at(index)!, quote: annotation.anchor.exact,
            parentDigest: parent.historyDigest, continuityEvents: [event] } };
        });
        rollbackEvents = appendPromptEvents(location, entries);
      }
    }, bucket => {
      rollbackEvents?.();
      if (page && storyboardAt(location, page.id) === page) removeStoryboardPage(message, page.id, swipeId);
      if (!hadPages && bucket?.storyboards?.length === 0) delete bucket.storyboards;
      for (const annotation of annotations) {
        if (annotationAt(location, annotation.id) === annotation) removeAnnotation(message, annotation.id, swipeId);
      }
    }, () => valid() && !storyboardAt(location, draftPage.id));
    if (page) return { page, annotations };
  };

  const runs: ComicPlanRun[] = [];
  const results: ComicPageResult[] = [];
  const active = (run: ComicPlanRun) => isCurrentRun(run.target, run.runToken);
  const releaseRuns = () => {
    let changed = false;
    for (const run of runs) if (finishRuntime(run.target, run.runToken)) changed = true;
    if (changed) notifyFloorRefresh(messageId);
  };
  try {
    const groups = grouping === 'single' ? [selected] : selected.map(item => [item]);
    const ids = new Set<string>();
    for (const [index, group] of groups.entries()) {
      let id = grouping === 'single' ? undefined : group[0]!.id || String(index);
      while (id && ids.has(id)) id = `${id}:${index}`;
      if (id) ids.add(id);
      const run = reserveComicPlan(location, group, profile, index, id);
      if (!run) {
        releaseRuns();
        reportFailure(new Error('本楼已有拆镜任务进行中'));
        return [];
      }
      runs.push(run);
    }
    notifyFloorRefresh(messageId);

    for (const [index, run] of runs.entries()) {
      if (!liveBranch()) break;
      if (!active(run)) continue;
      const { target, runToken, controller } = run;
      if (index > 0) {
        updateRuntime(target, runToken, { phase: 'prompting', queuePosition: undefined });
        notifyFloorRefresh(messageId);
      }
      const valid = () => active(run) && liveBranch();
      let result: ComicPageResult | undefined;
      try {
        result = await planAndSave(run, valid);
      } catch (error) {
        if (!liveBranch()) break;
        if (!active(run) || controller.signal.aborted) continue;
        if (!options.onBatchPromptFailed) throw error;
        const remaining = runs.slice(index).filter(active).flatMap(item => item.selected);
        releaseRuns();
        reportFailure(error, remaining);
        break;
      }
      if (!result) continue;
      bucketBefore ??= getMessageBucket(message, swipeId);
      refreshBranchImpacts();
      // A batch reports every commit, even if the callback switches branches or cancels the rest.
      if (grouping === 'perSelection') results.push(result);
      const { page, annotations } = result;
      if (!valid()) break;
      options.onPageCreated?.(page, annotations);
      if (!valid()) break;
      if (options.openStoryboard && !autoOpenedStoryboard && !storyboardModalState.open) {
        autoOpenedStoryboard = true;
        openStoryboardModal({ chatId, messageId, swipeId, pageId: page.id });
      }
      finishRuntime(target, runToken);
      notifyFloorRefresh(messageId);
      if (options.autoGenerate === true) await generateMissingPanels(location, page, 'manual');
      if (!liveFloor()) break;
      const saved = storyboardAt(location, page.id);
      if (saved) {
        result.page = saved;
        if (grouping === 'single') results.push(result);
      }
    }
    return results;
  } finally {
    releaseRuns();
  }
}

export const storyboardBatchAnnotationId = (pageId: string) => `$comic-batch:${pageId}`;

function missingPanelIds(location: Location, page: StoryboardPage, annotationIds?: readonly string[]) {
  const allowed = annotationIds && new Set(annotationIds);
  const ids = new Set<string>();
  for (const panel of page.panels) {
    if (panel.annotationId && !panel.imagePath && (!allowed || allowed.has(panel.annotationId)) &&
        Boolean(annotationAt(location, panel.annotationId))) ids.add(panel.annotationId);
  }
  return ids;
}

function panelGenerationTask(location: Location, id: string) {
  const key = runtimeKey(targetFor(location, id));
  const entry = runtimeEntries.get(key);
  if (entry && entry.phase !== 'error') return;
  return { key, retrySave: !!(entry?.pendingImage || entry?.pendingCandidate) };
}

async function generateMissingPanels(location: Location, page: StoryboardPage, trigger: 'auto' | 'manual',
  annotationIds?: readonly string[]) {
  const batchTarget = targetFor(location, storyboardBatchAnnotationId(page.id));
  const controller = new AbortController();
  const batchRun = beginRuntime(batchTarget, 'generating', () => controller.abort());
  if (!batchRun) return;
  const active = () => !controller.signal.aborted && current(location) && isCurrentRun(batchTarget, batchRun.runToken);
  try {
    for (const id of missingPanelIds(location, page, annotationIds)) {
      if (!active()) break;
      const livePage = storyboardAt(location, page.id);
      if (!livePage) break;
      const panel = livePage.panels.find(item => item.annotationId === id && !item.imagePath);
      if (!panel) continue;
      const task = panelGenerationTask(location, id);
      if (!task) continue;
      const before = annotationAt(location, id)?.candidates.length;
      if (before === undefined) continue;
      await generateImageForAnnotation(location.messageId, location.swipeId, id, { trigger, retrySave: task.retrySave,
        storyboardPageId: page.id, batchRunToken: batchRun.runToken });
      if (!active() || runtimeEntries.get(task.key)?.phase === 'error') break;
      const filled = storyboardAt(location, page.id)?.panels.some(item => item.id === panel.id && item.annotationId === id && item.imagePath);
      if (!filled && (annotationAt(location, id)?.candidates.length ?? 0) <= before) break;
    }
  } finally {
    if (finishRuntime(batchTarget, batchRun.runToken)) notifyFloorRefresh(location.messageId);
  }
}

export async function generateMissingPanelsForStoryboard(messageId: number, swipeId: string, pageId: string,
  annotationIds?: readonly string[]): Promise<void> {
  const location = requireLocation(messageId, swipeId);
  const page = storyboardAt(location, pageId);
  if (!page) throw new Error('分镜页不存在');
  await generateMissingPanels(location, page, 'manual', annotationIds);
}

export async function generateNextMissingPanelForStoryboard(messageId: number, swipeId: string, pageId: string,
  annotationIds?: readonly string[]): Promise<string | undefined> {
  const location = requireLocation(messageId, swipeId);
  const page = storyboardAt(location, pageId);
  if (!page) throw new Error('分镜页不存在');
  if (runtimeEntries.has(runtimeKey(targetFor(location, storyboardBatchAnnotationId(page.id))))) return;
  for (const id of missingPanelIds(location, page, annotationIds)) {
    const task = panelGenerationTask(location, id);
    if (!task) continue;
    await generateImageForAnnotation(messageId, swipeId, id, { trigger: 'manual', retrySave: task.retrySave, storyboardPageId: page.id });
    return id;
  }
}

export function cancelStoryboardGeneration(messageId: number, swipeId: string, pageId: string,
  options: { chatId?: string; annotationIds?: readonly string[] } = {}): void {
  const chatId = options.chatId ?? getChatId();
  const batchId = storyboardBatchAnnotationId(pageId);
  cancelRuntime({ chatId, messageId, swipeId, annotationId: batchId });
  const context = tryGetStContext();
  const message = context && getChatId(context) === chatId ? context.chat?.[messageId] : undefined;
  const annotations = message && getMessageBucket(message, swipeId)?.annotations;
  for (const { target, phase, storyboardPageId, pendingDraft } of [...runtimeEntries.values()]) {
    if (target.chatId !== chatId || target.messageId !== messageId || target.swipeId !== swipeId ||
        target.annotationId === batchId || phase === 'saving' || phase === 'error' ||
        (phase === 'prompting' && pendingDraft)) continue;
    const ownerPageId = storyboardPageId ?? annotations?.find(item => item.id === target.annotationId)?.comicPageId;
    if (ownerPageId === pageId) cancelTargetTasks(target);
  }
  notifyFloorRefresh(messageId);
}

export async function rerunPromptForAnnotation(messageId: number, swipeId: string, annotationId: string,
  options: { retrySave?: boolean; storyboardPageId?: string } = {}): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  const pending = location && runtimeEntries.get(runtimeKey(targetFor(location, annotationId)));
  if (pending && pending.phase !== 'error') return;
  if (options.retrySave) {
    if (pending?.retryPromptSave && saveTail) await saveTail;
    if (!location || !annotation || !current(location) || annotationAt(location, annotationId) !== annotation ||
        !(pending?.pendingDraft || pending?.pendingAnchorSync) || !isCurrentRun(pending.target, pending.runToken)) {
      throw new Error('待保存的提示词草稿已失效，请确认后手动重新写词');
    }
  }
  if (!location || !annotation) return;
  if (pending?.pendingAnchorSync && !pending.pendingDraft) await syncAnnotationAnchorAndRerunPrompt(messageId, swipeId, annotationId,
    { ...pending.pendingAnchorSync, storyboardPageId: options.storyboardPageId });
  else await promptAnnotations(location, [annotation], undefined, {
    storyboardPageId: options.storyboardPageId,
    retrySave: options.retrySave, retryAutoGenerate: options.retrySave ? pending?.pendingAutoGenerate : undefined,
  });
}

export async function syncAnnotationAnchorAndRerunPrompt(messageId: number, swipeId: string, annotationId: string,
  options: { domText?: string; storyboardPageId?: string } = {}): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (!location || !annotation) return;
  const target = targetFor(location, annotationId), running = runtimeEntries.get(runtimeKey(target));
  if (running && running.phase !== 'error') return;
  const { range, sourceText } = resolveAnnotationInMessage(location, annotation.anchor, options.domText);
  if (range.status === 'orphaned') throw new Error('原句已失锚，请重新选择正文');
  const previous = annotation.anchor;
  let applied: SentenceAnnotation['anchor'];
  // The same runtime owns both persistence and the request, so cancellation during save
  // and repeat clicks cannot start an extra request. Old units describe the old quote.
  await promptAnnotations(location, [annotation], async () => {
    const runToken = runtimeEntries.get(runtimeKey(target))!.runToken;
    updateRuntime(target, runToken, { pendingAnchorSync: { domText: options.domText } });
    await writeMessage(location, () => {
      annotation.anchor = createAnchor(sourceText, range.start, range.end);
      applied = annotation.anchor;
    }, () => { if (annotation.anchor === applied) annotation.anchor = previous; },
    () => liveAnnotation(location, target, runToken) === annotation && annotation.anchor === previous);
    updateRuntime(target, runToken, { pendingAnchorSync: undefined });
  }, { storyboardPageId: options.storyboardPageId });
}

export async function dismissAnnotationDrift(messageId: number, swipeId: string, annotationId: string, options: { domText?: string } = {}): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (!location || !annotation) return;
  const { range } = resolveAnnotationInMessage(location, annotation.anchor, options.domText);
  if (range.status === 'orphaned') throw new Error('原句已失锚，请重新选择正文');
  const anchor = annotation.anchor;
  let previous: string | undefined;
  await writeMessage(location, () => {
    previous = anchor.semanticDismissedQuote;
    anchor.semanticDismissedQuote = range.matchedText;
  }, () => {
    if (anchor.semanticDismissedQuote !== range.matchedText) return;
    if (previous === undefined) delete anchor.semanticDismissedQuote;
    else anchor.semanticDismissedQuote = previous;
  }, () => annotationAt(location, annotationId) === annotation && annotation.anchor === anchor);
}

/** Stable per-swipe automatic selection fingerprint; never used to block manual requests. */
export function hashMessageText(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return `${text.length}:${(hash >>> 0).toString(16)}`;
}
export interface AutoSelectOptions extends PromptTargetOptions { source?: 'manual' | 'auto'; maxSelections?: number }
export async function runAutoSelectForMessage(messageId: number, options: AutoSelectOptions = {}): Promise<SentenceAnnotation[]> {
  const location = locate(messageId, options), source = options.source ?? 'manual';
  if (!location || (source === 'auto' && !autoSelect())) return [];
  const cleanedText = preparePromptSourceText(location.text, settings.textCleaning);
  if (!cleanedText.trim()) return [];
  const textHash = hashMessageText(location.text);
  if (source === 'auto' && getMessageBucket(location.message, location.swipeId)?.autoPlannedHash === textHash) return [];
  const controller = new AbortController();
  const target = targetFor(location, '$auto-select');
  const run = beginRuntime(target, 'prompting', () => controller.abort());
  if (!run) return [];
  const valid = () => current(location) && isCurrentRun(target, run.runToken) && !controller.signal.aborted && (source !== 'auto' || autoSelect());
  const stopWatchingAutoSelect = source === 'auto' ? watch(autoSelect, enabled => {
    if (!enabled && isCurrentRun(target, run.runToken)) cancelRuntime(target);
  }, { flush: 'sync' }) : undefined;
  const committedAnnotations: Array<PromptEntry & { target: AnnotationTargetKey; runToken: string }> = [];
  notifyFloorRefresh(messageId);
  try {
    const profile = { ...resolveProfileForMode(settings, 'illustration', options.profileId) };
    const items = await requestPrompt(location, profile, controller,
      { mode: 'auto', maxSelections: Math.max(1, Math.min(5, options.maxSelections ?? settings.autoSelectMaxSentences)) }, []);
    if (!valid()) return [];
    let previousHash: string | undefined;
    let rollbackEvents: (() => void) | undefined;
    await writeMessage(location, () => {
      const bucket = getMessageBucket(location.message, location.swipeId);
      previousHash = bucket?.autoPlannedHash;
      const { ids, raw: occupied } = annotationOccupancy(location, options.domText);
      for (const item of items) {
        const range = resolveCleanedQuoteRange(location.text, settings.textCleaning, item.quote!, occupied);
        if (!range) continue;
        const id = crypto.randomUUID();
        if (ids.has(id)) continue;
        const anchor = createAnchor(location.text, range.start, range.end);
        const annotation = emptyAnnotation(id, anchor, source, profile);
        applyPrompt(annotation, item);
        const target = targetFor(location, id), entry = beginRuntime(target, 'prompting');
        if (!entry) continue;
        const stored = addAnnotation(location.message, annotation, location.swipeId);
        committedAnnotations.push({ annotation: stored, item, target, runToken: entry.runToken });
        ids.add(id);
        occupied.push(range);
      }
      if (source === 'auto') getMessageBucket(location.message, location.swipeId, true)!.autoPlannedHash = textHash;
      rollbackEvents = appendPromptEvents(location, committedAnnotations);
    }, bucket => {
      rollbackEvents?.();
      if (source === 'auto' && bucket?.autoPlannedHash === textHash) {
        if (previousHash === undefined) delete bucket.autoPlannedHash;
        else bucket.autoPlannedHash = previousHash;
      }
      for (const { annotation } of committedAnnotations) {
        if (annotationAt(location, annotation.id) === annotation) removeAnnotation(location.message, annotation.id, location.swipeId);
      }
    }, () => valid() && sameParent(location, items[0]?.parentDigest));
    refreshBranchImpacts();
    if (!valid()) return [];
    finishRuntime(target, run.runToken);
    const generate = (options.autoGenerate ?? autoGenerate()) && sameParent(location, items[0]?.parentDigest);
    const imageTasks: Promise<void>[] = [];
    for (const entry of committedAnnotations) {
      if (liveAnnotation(location, entry.target, entry.runToken) !== entry.annotation) continue;
      if (generate) imageTasks.push(generateImageForAnnotation(messageId, location.swipeId, entry.target.annotationId,
        { trigger: options.autoGenerate ? 'manual' : 'auto', expectedRunToken: entry.runToken }));
      else finishRuntime(entry.target, entry.runToken);
    }
    await Promise.all(imageTasks);
  } catch (error) {
    if (valid()) updateRuntime(target, run.runToken, { phase: 'error', failedPhase: 'prompting', errorMessage: errorInfo(error).errorSummary });
    for (const entry of committedAnnotations) if (liveAnnotation(location, entry.target, entry.runToken) === entry.annotation) {
      updateRuntime(entry.target, entry.runToken, { phase: 'error', failedPhase: 'prompting', errorMessage: errorInfo(error).errorSummary });
    }
    return [];
  } finally {
    stopWatchingAutoSelect?.();
    // Automatic planning has no persistent card to own an error runtime.
    finishRuntime(target, run.runToken);
    for (const entry of committedAnnotations) {
      if (!current(location) || runtimeEntries.get(runtimeKey(entry.target))?.phase !== 'error') finishRuntime(entry.target, entry.runToken);
    }
    notifyFloorRefresh(messageId);
  }
  return committedAnnotations.map(entry => entry.annotation);
}

function effectiveReferences(location: Location, draft: PromptDraft, cards: CharacterCard[], state?: VisualState, cut?: number): VisualReference[] {
  const refs = [...(draft.shot?.references ?? [])];
  if (settings.autoAttachCharacterRefs) {
    for (const slot of draft.characters) {
      const card = findCharacter(cards, slot.name, slot.cardId);
      const path = card?.referenceImage || card?.avatarImage;
      if (!card || !path || refs.some(ref => ref.role === 'identity' &&
          (ref.characterId === card.id || !ref.characterId && (ref.path === path || ref.label === card.name)))) continue;
      refs.push({ id: 'ref-identity-' + card.id, role: 'identity', path, characterId: card.id, label: card.name });
    }
  }
  if (state && cut && draft.shot?.relation === 'continue' && !refs.some(ref => ref.role === 'environment')) {
    for (let id = location.messageId; id >= 0; id--) {
      const message = location.context.chat?.[id];
      if (!isVisibleMessage(message)) continue;
      const bucket = getMessageBucket(message), path = bucket?.sceneAnchorImage, meta = bucket?.sceneAnchorMeta;
      if (!path || !meta || meta.sceneId !== state.sceneId || meta.cutOffset === undefined ||
          meta.cutOffset < 0 || meta.cutOffset > (id === location.messageId ? cut : message.mes.length) ||
          getVisualStateForMessage(id, meta.cutOffset).sceneId !== meta.sceneId) continue;
      if (meta.sourceCandidateId) {
        const source = bucket.annotations.find(item => item.candidates.some(candidate => candidate.id === meta.sourceCandidateId && candidate.path === path));
        const origin = locate(id);
        if (!source || !origin || annotationOffset(origin, source) !== meta.cutOffset) continue;
      }
      refs.push({ id: 'ref-environment', role: 'environment', path, label: '场景基准图' });
      break;
    }
  }
  return refs;
}

function resolveOperation(refs: VisualReference[], profile: ModelProfile): CandidateLineage['operation'] {
  if (refs.some(ref => ref.role === 'mask')) return 'inpaint';
  if (refs.some(ref => ref.role === 'base')) return profile.backendType === 'openai' ? 'edit' : 'img2img';
  return 'generate';
}

function prepareAnnotationImage(location: Location, annotation: SentenceAnnotation, profile: ModelProfile, style: StylePreset,
  ledgerState?: VisualState, cut?: number) {
  const draft: PromptDraft = JSON.parse(JSON.stringify(annotation.draft));
  const llmPreset = findBoundLlmPreset(settings, profile);
  const cards = effectiveCharacters.value;
  if (profile.backendType === 'comfyui' && !draft.shot?.subjects.length && draft.characters.length &&
      /%ref_image_[1-9]\d*%/i.test(profile.comfyParams?.workflowJson ?? '')) {
    syncShotSubjects(draft, profile);
  }
  const prompt = assemblePrompt(draft, profile, style, cards, [], { ledgerState, llmPreset });
  if (profile.backendType === 'comfyui' && draft.shot?.subjects.length) {
    const { subjects } = draft.shot;
    for (const slot of draft.characters) slot.cardId = findCharacter(cards, slot.name, slot.cardId)?.id ?? slot.cardId;
    for (const subject of subjects) {
      subject.characterId = findCharacter(cards, subject.name, subject.characterId)?.id ?? subject.characterId;
    }
    const slotsBySubject = new Map<ShotSubjectLayout, DraftCharacterSlot>();
    matchSubjects(draft.characters, subjects).forEach((subject, i) => {
      if (subject) slotsBySubject.set(subject, draft.characters[i]!);
    });
    prompt.charCaptions = subjects.map(subject => {
      const slot = slotsBySubject.get(subject) ?? { name: subject.name, cardId: subject.characterId };
      subject.characterId = slot.cardId ?? subject.characterId;
      return { positive: expandCharacterSlot(slot, cards, profile.promptMode, ledgerState), negative: slot.negative ?? '' };
    });
  }
  const effectiveRefs = effectiveReferences(location, draft, cards, ledgerState, cut);
  const dimensions = resolveDimensions(draft.sizePreset, draft.customWidth, draft.customHeight);
  return { draft, cards, prompt, effectiveRefs, dimensions };
}

export async function generateImageForAnnotation(messageId: number, swipeId: string, annotationId: string,
  options: Partial<PendingGalBinding> & {
    trigger?: 'manual' | 'auto'; signal?: AbortSignal; expectedRunToken?: string; retrySave?: boolean; selectCandidate?: boolean;
    targetPanel?: PendingTargetPanel; storyboardPageId?: string; batchRunToken?: string } = {}): Promise<void> {
  options.signal?.throwIfAborted();
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (options.retrySave || options.galBeatId !== undefined) {
    const pending = location && runtimeEntries.get(runtimeKey(targetFor(location, annotationId)));
    const hasPending = !!(pending?.pendingCandidate || pending?.pendingImage);
    if (hasPending && options.galBeatId !== undefined && pending?.pendingGalBinding?.galBeatId !== options.galBeatId) {
      if (options.retrySave) throw new Error('该插画存在其他分幕或任务的待保存图片，无法由当前分幕重试保存');
      throw new Error('该插画存在其他分幕或任务的待保存图片，请先完成原任务重试保存后再操作');
    }
    if (pending && pending.phase !== 'error') return;
    if (options.retrySave && (!annotation || !hasPending)) throw new Error('待保存结果已失效，请确认后手动重新生成');
  }
  if (!location || !annotation) return;
  const target = targetFor(location, annotationId);
  if (options.expectedRunToken && runtimeEntries.get(runtimeKey(target))?.phase !== 'prompting') return;
  const ownerPageId = options.storyboardPageId ?? options.targetPanel?.pageId ?? annotation.comicPageId;
  const batchEntry = ownerPageId !== undefined
    ? runtimeEntries.get(runtimeKey(targetFor(location, storyboardBatchAnnotationId(ownerPageId)))) : undefined;
  if ((batchEntry && batchEntry.phase !== 'error' && options.batchRunToken !== batchEntry.runToken) ||
      (options.trigger === 'auto' && !autoGenerate())) {
    if (options.expectedRunToken) finishRuntime(target, options.expectedRunToken);
    return;
  }
  const controller = new AbortController();
  const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
  const run = options.expectedRunToken
    ? transitionRuntime(target, options.expectedRunToken, 'queued', () => controller.abort(), { storyboardPageId: ownerPageId, galBeatId: options.galBeatId })
    : beginRuntime(target, options.retrySave ? 'saving' : 'queued', () => controller.abort(),
      { reusePending: options.retrySave, storyboardPageId: ownerPageId, galBeatId: options.galBeatId });
  if (!run) return;
  const galBinding: PendingGalBinding | undefined = options.retrySave ? run.pendingGalBinding
    : options.galBeatId === undefined ? undefined : {
      galBeatId: options.galBeatId, pinGalBeatCandidateOnly: options.pinGalBeatCandidateOnly,
      expectedSelectedCandidateId: options.expectedSelectedCandidateId, expectedManuallyHidden: options.expectedManuallyHidden,
    };
  const selectOnSave = options.selectCandidate ?? run.pendingSelectCandidate;
  const targetPanel = options.targetPanel ?? run.pendingTargetPanel;
  const pendingDigest = run.pendingCandidate?.lineage?.historyDigest ?? run.pendingImage?.lineage.historyDigest;
  let cut: number | undefined, historyDigestBefore: string | undefined;
  const active = () => !signal.aborted && liveAnnotation(location, target, run.runToken) === annotation &&
    (options.trigger !== 'auto' || autoGenerate());
  const valid = () => active() && (!historyDigestBefore ||
    ((cutOffsetForAnnotation(location, annotation, galBinding?.galBeatId) ?? 0) === cut &&
      getVisualStateForMessage(messageId, cut, annotationId, galBinding?.galBeatId).historyDigest === historyDigestBefore));
  const stopWatching = options.trigger === 'auto' ? watch(autoGenerate, enabled => {
    if (!enabled && isCurrentRun(target, run.runToken)) cancelRuntime(target);
  }, { flush: 'sync' }) : undefined;
  const started = Date.now();
  let logId: string | undefined, detail: DebugLogImageDetail | undefined;
  let failedPhase: 'generating' | 'saving' = options.retrySave ? 'saving' : 'generating';
  const saveCandidate = async (candidate: ImageCandidate) => {
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    updateRuntime(target, run.runToken, { pendingCandidate: candidate, pendingImage: undefined, pendingSelectCandidate: selectOnSave,
      pendingTargetPanel: targetPanel, pendingGalBinding: galBinding });
    let previousSelectedCandidateId: string | null;
    let previousManuallyHidden: boolean | undefined;
    let added: ImageCandidate | undefined;
    const undo: Array<() => void> = [];
    await writeMessage(location, () => {
      previousSelectedCandidateId = annotation.selectedCandidateId;
      previousManuallyHidden = annotation.manuallyHidden;
      const index = annotation.candidates.length;
      appendCandidate(annotation, candidate);
      added = annotation.candidates[index];
      if (!added) return;
      const changed = (galBinding?.expectedSelectedCandidateId !== undefined && galBinding.expectedSelectedCandidateId !== previousSelectedCandidateId) ||
        (galBinding?.expectedManuallyHidden !== undefined && galBinding.expectedManuallyHidden !== Boolean(previousManuallyHidden));
      const plan = galBinding ? getMessageBucket(location.message, swipeId)?.gal : undefined;
      const beat = plan?.beats.find(item => item.id === galBinding?.galBeatId && item.annotationId === annotationId);
      const pinOnly = galBinding?.pinGalBeatCandidateOnly || plan?.beats.some(item => item !== beat && item.annotationId === annotationId);
      if (changed || pinOnly || (plan && !beat) || (galBinding && previousManuallyHidden)) {
        // appendCandidate automatically selects the first image. Undo even that implicit selection.
        annotation.selectedCandidateId = previousSelectedCandidateId;
        if (!changed && pinOnly && beat && !previousManuallyHidden) pinCandidate(beat);
        return;
      }
      if (selectOnSave) selectCandidate(annotation, candidate.id);
      // Floor rerolls only fill empty panels with the current selection. The book omits unselected candidates.
      const selected = annotation.candidates.find(item => item.id === annotation.selectedCandidateId);
      if (!selected) return;
      if (beat?.candidateId && selected.id === candidate.id) pinCandidate(beat);
      for (const page of getMessageBucket(location.message, swipeId)?.storyboards ?? []) {
        const linked = page.panels.filter(panel => {
          if (panel.annotationId !== annotationId) return false;
          if (!panel.imagePath) return true;
          if (selected.id !== candidate.id) return false;
          if (panel.candidateId === previousSelectedCandidateId) return true;
          return !!targetPanel && page.id === targetPanel.pageId && panel.id === targetPanel.panelId &&
            (panel.candidateId ?? '') === (targetPanel.expectedCandidateId ?? '') &&
            (panel.imagePath ?? '') === (targetPanel.expectedImagePath ?? '');
        });
        if (!linked.length) continue;
        const before = page.updatedAt;
        const updatedAt = page.updatedAt = Math.max(Date.now(), before + 1);
        undo.push(() => { if (page.updatedAt === updatedAt) page.updatedAt = before; });
        for (const panel of linked) {
          const snapshot = { ...panel };
          panel.imagePath = selected.path;
          panel.candidateId = selected.id;
          panel.imageSize = storyboardImageSize(selected);
          undo.push(() => {
            if (panel.annotationId !== annotationId || panel.candidateId !== selected.id || panel.imagePath !== selected.path) return;
            for (const key of ['imagePath', 'candidateId', 'imageSize'] as const) {
              if (Object.hasOwn(snapshot, key)) Object.assign(panel, { [key]: snapshot[key] });
              else delete panel[key];
            }
          });
        }
      }
    }, () => {
      for (const rollback of undo) rollback();
      if (!added) return;
      const index = annotation.candidates.indexOf(added);
      if (index >= 0) annotation.candidates.splice(index, 1);
      if (annotation.selectedCandidateId === candidate.id) {
        annotation.selectedCandidateId = previousSelectedCandidateId;
        if (previousManuallyHidden === undefined) delete annotation.manuallyHidden;
        else annotation.manuallyHidden = previousManuallyHidden;
      }
    }, valid);
    function pinCandidate(beat: GalScenePlan['beats'][number]) {
      const previous = beat.candidateId;
      beat.candidateId = candidate.id;
      undo.push(() => {
        if (beat.candidateId !== candidate.id) return;
        if (previous === undefined) delete beat.candidateId;
        else beat.candidateId = previous;
      });
    }
    updateRuntime(target, run.runToken, { pendingCandidate: undefined, pendingSelectCandidate: undefined,
      pendingTargetPanel: undefined, pendingGalBinding: undefined });
    refreshBranchImpacts();
    const params = candidate.paramsSnapshot;
    try {
      await recordImageHistory({ ...candidate, source: 'floor', ...target, quote: candidate.quoteSnapshot ?? annotation.anchor.exact,
        profileName: params?.profileName ?? settings.profiles.find(profile => profile.id === candidate.profileId)?.name ?? candidate.profileId,
        stylePresetId: params?.stylePresetId, stylePresetName: params?.stylePresetName, durationMs: params?.durationMs });
    } catch { /* History persistence must not roll back a saved floor image. */ }
  };
  const uploadAndSave = async (image: PendingImage) => {
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    failedPhase = 'saving';
    updateRuntime(target, run.runToken, { phase: 'saving', pendingImage: image, pendingSelectCandidate: selectOnSave,
      pendingTargetPanel: targetPanel, pendingGalBinding: galBinding });
    notifyFloorRefresh(messageId);
    const path = await uploadImage(image, { signal });
    if (!isServerImagePath(path)) throw new Error('图片上传返回了无效的服务端图片路径');
    const { bytes, mimeType, extension, ...snapshot } = image;
    await saveCandidate({ ...snapshot, id: crypto.randomUUID(), path, createdAt: Date.now() });
    return path;
  };
  notifyFloorRefresh(messageId);
  try {
    // Reserve the runtime immediately, but never pay for a draft that is queued or being rolled back.
    if (!options.retrySave && saveTail) {
      const parentDigest = isContinuityEnabled() ? getVisualStateForMessage(messageId - 1).historyDigest : undefined;
      const failedScopes = await saveTail;
      if (failedScopes.has(saveScope(location)) || (failedScopes.size && !sameParent(location, parentDigest))) {
        if (active()) addDebugLog({ kind: 'image', status: 'cancelled', chatId: location.chatId, messageId, swipeId,
          annotationIds: [annotationId], errorSummary: '聊天保存失败，已取消本次生图' });
        finishRuntime(target, run.runToken);
        return;
      }
    }
    if (!active()) throw new DOMException('任务已失效', 'AbortError');
    cut = isContinuityEnabled() || pendingDigest ? cutOffsetForAnnotation(location, annotation, galBinding?.galBeatId) ?? 0 : undefined;
    const ledgerState = cut === undefined || pendingDigest ? undefined : getVisualStateForMessage(messageId, cut, annotationId, galBinding?.galBeatId);
    historyDigestBefore = pendingDigest ?? ledgerState?.historyDigest;
    if (options.retrySave) {
      if (run.pendingCandidate) await saveCandidate(run.pendingCandidate);
      else await uploadAndSave(run.pendingImage!);
      finishRuntime(target, run.runToken);
      return;
    }
    // Snapshot the paid request; edits to the card during generation affect only the next request.
    const quoteSnapshot = annotation.anchor.exact;
    const profile: ModelProfile = JSON.parse(JSON.stringify(profileForAnnotation(annotation)));
    const selectedConnection = settings.imageConnections.find(item => item.id === profile.connectionId && item.type === profile.backendType);
    if (!selectedConnection) throw new Error('生图连接不存在或后端类型不匹配');
    const connection = JSON.parse(JSON.stringify(selectedConnection)) as typeof selectedConnection;
    const secret = readVerifiedConnectionSecret(imageSecretKey(profile.backendType, connection.id));
    const style: StylePreset = JSON.parse(JSON.stringify(resolveStyleForProfile(settings, profile)));
    const { draft, cards, prompt, effectiveRefs, dimensions } = prepareAnnotationImage(location, annotation, profile, style, ledgerState, cut);
    const lineage: CandidateLineage = {
      parentCandidateId: draft.shot?.parentCandidateId, operation: resolveOperation(effectiveRefs, profile),
      historyDigest: ledgerState?.historyDigest,
      usedFacts: ledgerState ? snapshotUsedFacts(ledgerState, draft.characters.map(slot => slot.cardId ? `char:${slot.cardId}` : slot.name), cards, draft.characters) : undefined,
      referencePaths: effectiveRefs.length ? effectiveRefs.map(ref => ref.path) : undefined,
    };
    const seed = profile.backendType === 'nai' ? (profile.naiParams?.seed ?? randomNaiSeed()) : randomSeed();
    const modelOrWorkflow = resolveEffectiveNaiModel(profile, draft.shot) ?? imageModelOrWorkflow(profile);
    detail = { backendType: profile.backendType, endpoint: connection.endpoint,
      channel: connection.type === 'comfyui' ? connection.channel : undefined, modelOrWorkflow, payload: null };
    logId = addDebugLog({ kind: 'image', status: 'running', chatId: location.chatId, messageId, swipeId,
      annotationIds: [annotationId], imageDetail: detail });
    const handle = imageQueues[profile.backendType].enqueue(async signal => {
      if (!valid()) throw new DOMException('任务已失效', 'AbortError');
      let resolvedReferences: GenerateImageRequest['resolvedReferences'];
      if (effectiveRefs.length) {
        const scope = createRequestScope(signal, connection.timeoutMs);
        try { resolvedReferences = await loadVisualReferences(effectiveRefs, { signal: scope.signal }); }
        catch (error) { throw normalizeRequestError(error, scope); }
        finally { scope.dispose(); }
        if (!valid()) throw new DOMException('任务已失效', 'AbortError');
      }
      const request = { profile, connection, secret, prompt, dimensions, seed, signal, shot: draft.shot, resolvedReferences,
        onPayloadReady: (payload: unknown, endpoint: string) => {
          if (!valid()) throw new DOMException('任务已失效', 'AbortError');
          detail = { ...detail!, payload, endpoint };
          updateDebugLog(logId!, { imageDetail: detail });
        } };
      return generateBackendImage(request);
    }, { signal, onPosition: position => {
      if (position >= 0 && updateRuntime(target, run.runToken, { phase: position === 0 ? 'generating' : 'queued', queuePosition: position || undefined })) notifyFloorRefresh(messageId);
    } });
    const image = await handle.promise;
    detail = { ...detail, endpoint: image.endpoint, payload: image.payloadSent, responseFormat: image.responseFormat };
    updateDebugLog(logId, { imageDetail: detail });
    const path = await uploadAndSave({ bytes: image.bytes, mimeType: image.mimeType, extension: image.extension,
      profileId: profile.id, backendType: profile.backendType,
      modelOrWorkflow, seed: image.seed, width: image.width, height: image.height, quoteSnapshot, lineage, finalPromptSnapshot: prompt,
      paramsSnapshot: generationParams(profile, style, draft, image, Date.now() - started) });
    finishRuntime(target, run.runToken);
    updateDebugLog(logId, { status: 'success', durationMs: Date.now() - started, imageDetail: { ...detail, savedPath: path } });
  } catch (error) {
    const cancelled = !valid();
    const { errorRaw, ...info } = errorInfo(error, logId);
    if (logId) updateDebugLog(logId, { status: cancelled ? 'cancelled' : 'error', durationMs: Date.now() - started, ...info,
      imageDetail: { ...detail!, errorRaw } });
    if (cancelled && signal.aborted && failedPhase === 'saving' && current(location)) {
      updateRuntime(target, run.runToken, { phase: 'error', failedPhase, errorMessage: '保存已取消，可重试保存' });
    } else if (cancelled) finishRuntime(target, run.runToken);
    else updateRuntime(target, run.runToken, { phase: 'error', failedPhase, errorMessage: info.errorSummary });
  } finally {
    stopWatching?.();
    if (!current(location) || !annotationAt(location, annotationId)) finishRuntime(target, run.runToken);
    notifyFloorRefresh(messageId);
  }
}

export async function generateProfilePreviewImage(profile: ModelProfile, options: { signal?: AbortSignal } = {}): Promise<{ path: string; entry: ImageHistoryEntry }> {
  const natural = 'A single anime girl portrait, upper body, looking at the viewer, clean simple background.';
  const draft: PromptDraft = { profileId: profile.id, mode: profile.mode, backendType: profile.backendType, sizePreset: profile.defaultSize,
    customWidth: profile.defaultCustomWidth, customHeight: profile.defaultCustomHeight,
    basePrompt: profile.promptMode === 'natural' ? natural : '1girl, upper body, looking at viewer, simple background',
    ...(profile.promptMode === 'hybrid' ? { nlPrompt: natural } : {}), characters: [] };
  return renderStandaloneImage(profile, draft, { source: 'profile-preview' }, options);
}

function requireImageConnection(profile: ModelProfile) {
  const connection = settings.imageConnections.find(item => item.id === profile.connectionId && item.type === profile.backendType);
  if (!connection?.endpoint.trim()) throw new Error('请先在模型方案中绑定匹配的生图连接');
  return connection;
}

async function renderStandaloneImage(profileInput: ModelProfile, draft: PromptDraft,
  history: { source: 'profile-preview' } | { source: 'character-avatar'; quote: string }, options: { signal?: AbortSignal }) {
  options.signal?.throwIfAborted();
  const profile: ModelProfile = JSON.parse(JSON.stringify(profileInput));
  if (profile.backendType === 'comfyui') {
    const workflowJson = profile.comfyParams?.workflowJson;
    if (workflowJson?.trim()) assertNoWorkflowImages(workflowJson);
  }
  const selectedConnection = requireImageConnection(profile);
  const connection = JSON.parse(JSON.stringify(selectedConnection)) as typeof selectedConnection;
  const style = profile.defaultStylePresetId ? findBoundStylePreset(settings, profile) : undefined;
  if (profile.defaultStylePresetId && !style) throw new Error('模型方案绑定的画风预设不存在或不匹配');
  const styleSnapshot: StylePreset = style ? { ...style } : {
    id: '', name: '', backendType: profile.backendType, modeScope: 'all', positivePrefix: '', positiveSuffix: '', negativePrompt: '',
  };
  const secret = readVerifiedConnectionSecret(imageSecretKey(profile.backendType, connection.id));
  const prompt = assemblePrompt(draft, profile, styleSnapshot);
  const dimensions = resolveDimensions(draft.sizePreset, draft.customWidth, draft.customHeight);
  const seed = profile.backendType === 'nai' ? profile.naiParams?.seed ?? randomNaiSeed() : randomSeed();
  const modelOrWorkflow = imageModelOrWorkflow(profile);
  let detail: DebugLogImageDetail = { backendType: profile.backendType, endpoint: connection.endpoint,
    channel: connection.type === 'comfyui' ? connection.channel : undefined, modelOrWorkflow, payload: null };
  const started = Date.now();
  const logId = addDebugLog({ kind: 'image', status: 'running', imageDetail: detail });
  try {
    const image = await imageQueues[profile.backendType].enqueue(signal => {
      const request = { profile, connection, secret, prompt, dimensions, seed, signal,
        onPayloadReady: (payload: unknown, endpoint: string) => { detail = { ...detail, payload, endpoint }; updateDebugLog(logId, { imageDetail: detail }); } };
      return generateBackendImage(request);
    }, { signal: options.signal }).promise;
    detail = { ...detail, endpoint: image.endpoint, payload: image.payloadSent, responseFormat: image.responseFormat };
    updateDebugLog(logId, { imageDetail: detail });
    options.signal?.throwIfAborted();
    const path = await uploadImage(image, { signal: options.signal });
    options.signal?.throwIfAborted();
    if (!isServerImagePath(path)) throw new Error('图片上传返回了无效的服务端图片路径');
    const paramsSnapshot = generationParams(profile, styleSnapshot, draft, image, Date.now() - started);
    let entry: ImageHistoryEntry = { id: crypto.randomUUID(), path, createdAt: Date.now(), ...history, starred: false,
      ...paramsSnapshot, finalPromptSnapshot: prompt, paramsSnapshot };
    try { entry = await recordImageHistory(entry, undefined, options.signal); }
    catch (error) {
      // An uploaded profile preview remains usable even when its optional local history is unavailable.
      if (history.source === 'character-avatar') throw error;
    }
    options.signal?.throwIfAborted();
    updateDebugLog(logId, { status: 'success', durationMs: Date.now() - started, imageDetail: { ...detail, savedPath: path } });
    return { path, entry };
  } catch (error) {
    const { errorRaw, ...info } = errorInfo(error, logId);
    updateDebugLog(logId, { status: options.signal?.aborted ? 'cancelled' : 'error', durationMs: Date.now() - started, ...info,
      imageDetail: { ...detail, errorRaw } });
    throw error;
  }
}

export const generatingAvatarIds = reactive(new Set<string>());

async function withAvatarGeneration<T>(key: string, work: () => Promise<T>): Promise<T> {
  if (generatingAvatarIds.has(key)) throw new Error('该角色的头像正在生成中');
  generatingAvatarIds.add(key);
  try { return await work(); }
  finally { generatingAvatarIds.delete(key); }
}

function assertAvatarGenerationReady(profileId?: string) {
  const profiles = settings.profiles.filter(item => item.mode === 'illustration');
  const profile = profiles.find(item => item.id === profileId)
    ?? profiles.find(item => item.id === settings.activeProfileId) ?? profiles[0];
  if (!profile) throw new Error('请先在设置中配置至少一个单图模型方案后再生成人物头像');
  if (profile.backendType === 'comfyui') {
    const workflowJson = profile.comfyParams?.workflowJson ?? '';
    validateComfyWorkflowStructure(workflowJson);
    assertNoWorkflowImages(workflowJson);
  }
  requireImageConnection(profile);
  return profile;
}

function renderAvatar(card: CharacterCard, options: AvatarImageOptions) {
  options.signal?.throwIfAborted();
  const profile = assertAvatarGenerationReady(options.profileId);
  const tags = joinPromptParts('solo, portrait, upper body, close-up face, looking at viewer, simple background',
    expandCharacter(card, undefined, 'tags'), card.briefNote);
  const natural = [
    'Character portrait avatar of ' + card.name + ', close-up upper body, looking at viewer, expressive face, centered composition, clean soft background.',
    expandCharacter(card, undefined, 'natural'), card.briefNote?.trim(),
  ].filter(Boolean).join(' ');
  const draft: PromptDraft = { profileId: profile.id, mode: 'illustration', backendType: profile.backendType,
    sizePreset: 'square', basePrompt: profile.promptMode === 'natural' ? natural : tags, characters: [],
    ...(profile.promptMode === 'hybrid' ? { nlPrompt: natural } : {}) };
  assertNoInlineAudio([card.name, draft.basePrompt, draft.nlPrompt]);
  return renderStandaloneImage(profile, draft, { source: 'character-avatar', quote: card.name }, options);
}

export async function generateCharacterAvatarImage(cardInput: CharacterCard, options: AvatarImageOptions = {}):
  Promise<{ path: string; entry: ImageHistoryEntry }> {
  return withAvatarGeneration(cardInput.id || cardInput.name.trim().toLowerCase(), () => renderAvatar(cardInput, options));
}

function assertChatOwner(chatId: string, cards: CharacterCard[]) {
  const context = tryGetStContext();
  if (!context || getChatId(context) !== chatId || cards !== chatSettings.characters) {
    throw new DOMException('当前聊天已切换，头像任务已失效', 'AbortError');
  }
  return context;
}

export async function generateAndSaveCharacterAvatar(cardId: string, options: SaveAvatarOptions = {}):
  Promise<{ path: string; card: CharacterCard }> {
  options.signal?.throwIfAborted();
  const chatCard = options.scope !== 'global' && chatSettings.characters.find(item => item.id === cardId);
  const card = chatCard || (options.scope !== 'chat' && settings.globalCharacters.find(item => item.id === cardId));
  if (!card) throw new Error('找不到目标角色卡');
  const chatId = getChatId(), cards = chatSettings.characters;
  const previous = card.avatarImage, hadAvatar = Object.hasOwn(card, 'avatarImage');
  return withAvatarGeneration(card.id, async () => {
    const { path } = await renderAvatar(card, options);
    const commit = async () => {
      options.signal?.throwIfAborted();
      const context = chatCard ? assertChatOwner(chatId, cards) : getStContext();
      const current = (chatCard ? cards : settings.globalCharacters).find(item => item.id === cardId);
      if (current !== card || card.avatarImage !== previous) throw new DOMException('角色卡或头像已变更', 'AbortError');
      card.avatarImage = path;
      try {
        if (chatCard) await saveChatSettings(context);
        else saveSettings(context);
      } catch (error) {
        if (card.avatarImage === path) {
          if (hadAvatar) card.avatarImage = previous;
          else delete card.avatarImage;
        }
        throw error;
      }
    };
    if (chatCard) await enqueueChatMetadataTransaction(commit);
    else await commit();
    notifyFloorRefresh();
    return { path, card };
  });
}

export async function createQuickChatCharacterAndAvatar(input: QuickChatCharacterInput):
  Promise<{ card: CharacterCard; path: string }> {
  input.signal?.throwIfAborted();
  const name = normalizeCharacterName(input.name);
  const qualifier = normalizeCharacterQualifier(input.qualifier);
  if (!name) throw new Error('角色名不能为空');
  const normalizedTarget = characterIdentityKey({ name, qualifier });
  assertNoInlineAudio([name, input.qualifier, input.staticTags, input.staticNatural, input.briefNote]);
  const chatId = getChatId(), cards = chatSettings.characters;
  const tags = input.staticTags?.trim(), natural = input.staticNatural?.trim(), briefNote = input.briefNote?.trim();
  const id = await enqueueChatMetadataTransaction(async () => {
    input.signal?.throwIfAborted();
    const context = assertChatOwner(chatId, cards);
    assertAvatarGenerationReady(input.profileId);
    const existing = cards.find(card => characterIdentityKey(card) === normalizedTarget);
    if (existing && !tags && !natural && !briefNote) return existing.id;
    const id = existing?.id ?? crypto.randomUUID();
    return withAvatarGeneration(id, async () => {
      const previous = existing?.staticTraits, note = existing?.briefNote;
      const hadNote = existing && Object.hasOwn(existing, 'briefNote');
      const staticTraits = { tags: tags || previous?.tags || '', natural: natural || previous?.natural || '' };
      const card = existing ?? { id, name, ...(qualifier && { qualifier }), aliases: [], staticTraits };
      if (tags || natural) card.staticTraits = staticTraits;
      if (briefNote) card.briefNote = briefNote;
      if (!existing) cards.push(card);
      try { await saveChatSettings(context); }
      catch (error) {
        if (!existing) {
          const at = cards.indexOf(card);
          if (at >= 0) cards.splice(at, 1);
        } else {
          if (toRaw(existing.staticTraits) === staticTraits) existing.staticTraits = previous!;
          if (briefNote && existing.briefNote === briefNote) {
            if (hadNote) existing.briefNote = note;
            else delete existing.briefNote;
          }
        }
        throw error;
      }
      return id;
    });
  });
  assertChatOwner(chatId, cards);
  return generateAndSaveCharacterAvatar(id, { scope: 'chat', profileId: input.profileId, signal: input.signal });
}

function beginDraftEdit(target: AnnotationTargetKey) {
  const pending = runtimeEntries.get(runtimeKey(target));
  if (pending?.phase === 'prompting') cancelRuntime(target);
  return () => {
    if (pending?.phase === 'error' && isCurrentRun(target, pending.runToken)) clearPendingRuntime(target);
  };
}

function applyDraftPatch(draft: PromptDraft, changes: Partial<PromptDraft>) {
  if (changes.shot?.references.some(ref => !isServerImagePath(ref.path))) throw new Error('参考图必须使用酒馆服务端图片路径');
  const before = { ...draft };
  Object.assign(draft, changes);
  for (const key of ['negativeOverride', 'sceneNegative', 'nlPrompt', 'customWidth', 'customHeight', 'shot'] as const) {
    if (Object.hasOwn(changes, key) && changes[key] === undefined) delete draft[key];
  }
  return () => {
    for (const key of Object.keys(changes) as Array<keyof PromptDraft>) {
      if (draft[key] !== changes[key]) continue;
      if (Object.hasOwn(before, key)) Object.assign(draft, { [key]: before[key] });
      else delete draft[key];
    }
  };
}

export async function updateAnnotationDraft(messageId: number, swipeId: string, annotationId: string, patch: Partial<PromptDraft>): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (location && annotation) {
    const draft = annotation.draft;
    const changes = { ...patch };
    // Only a validated profile switch may write the lock.
    delete changes.mode;
    delete changes.backendType;
    if (changes.profileId === undefined) delete changes.profileId;
    if (!Object.keys(changes).length) return;
    if (patch.characters) changes.characters = patch.characters.map(slot => ({ ...slot }));
    if (patch.shot) changes.shot = JSON.parse(JSON.stringify(patch.shot)) as ShotSpec;
    let committed: (() => void) | undefined;
    let rollback: (() => void) | undefined;
    await writeMessage(location, () => {
      if (changes.profileId !== undefined) {
        const profile = profileForAnnotation(annotation, changes.profileId);
        changes.mode = profile.mode;
        changes.backendType = profile.backendType;
      }
      committed = beginDraftEdit(targetFor(location, annotationId));
      rollback = applyDraftPatch(draft, changes);
    }, () => rollback?.(), () => annotationAt(location, annotationId) === annotation && annotation.draft === draft, () => committed?.());
  }
}

export async function setSceneAnchorForMessage(messageId: number, swipeId: string, imagePath: string | undefined): Promise<void> {
  const location = requireLocation(messageId, swipeId);
  let previous: string | undefined, previousMeta: Parameters<typeof setSceneAnchorImage>[3];
  await writeMessage(location, () => {
    const bucket = getMessageBucket(location.message, swipeId);
    previous = bucket?.sceneAnchorImage;
    previousMeta = bucket?.sceneAnchorMeta;
    if (!imagePath) return setSceneAnchorImage(location.message, imagePath, swipeId);
    const source = bucket?.annotations.find(item => item.candidates.some(candidate => candidate.path === imagePath));
    const sourceCandidateId = source?.candidates.find(candidate => candidate.path === imagePath)?.id;
    const cutOffset = source ? annotationOffset(location, source) : location.text.length;
    if (cutOffset === undefined) throw new Error('场景基准图来源已失锚，请重新选择');
    const sceneId = getVisualStateForMessage(messageId, cutOffset).sceneId;
    setSceneAnchorImage(location.message, imagePath, swipeId, { sceneId, sourceCandidateId, cutOffset });
  }, targetBucket => {
    if (targetBucket && targetBucket.sceneAnchorImage === imagePath) setSceneAnchorImage(location.message, previous, swipeId, previousMeta);
  });
}

function requireCandidate(messageId: number, swipeId: string, annotationId: string, candidateId: string) {
  const location = requireLocation(messageId, swipeId);
  const annotation = annotationAt(location, annotationId);
  const candidate = annotation?.candidates.find(item => item.id === candidateId);
  if (!annotation || !candidate) throw new Error('候选图片不存在');
  return { location, annotation, candidate };
}

function withBaseImage(shot: ShotSpec, candidate: ImageCandidate, editInstruction?: string): ShotSpec {
  return { ...shot, parentCandidateId: candidate.id, editInstruction,
    references: [...shot.references.filter(ref => ref.role !== 'base'),
      { id: 'ref-base', role: 'base', path: candidate.path, sourceCandidateId: candidate.id, required: true, label: '修改底图' }] };
}

export async function startEditFromCandidate(messageId: number, swipeId: string, annotationId: string, candidateId: string,
  editInstruction?: string): Promise<void> {
  const { annotation, candidate } = requireCandidate(messageId, swipeId, annotationId, candidateId);
  const { draft } = annotation;
  const profile = settings.profiles.find(item => item.id === draft.profileId);
  const shot = draft.shot ?? createDefaultShotSpec(draft.characters, { useCoords: defaultShotUseCoords(profile) });
  await updateAnnotationDraft(messageId, swipeId, annotationId, { shot: withBaseImage(shot, candidate, editInstruction) });
}

function manualCritique(candidateId: string, findings: CritiqueFinding[]): VisualCritique {
  return { candidateId, createdAt: Date.now(), source: 'manual', ...computeCritiqueMetrics(findings),
    findings: findings.map(finding => ({ ...finding, source: 'manual' })) };
}

function critiqueRepairPlan(annotation: SentenceAnnotation, candidate: ImageCandidate, options: { useBaseImage?: boolean }) {
  if (!candidate.critique) throw new Error('请先完成视觉质检');
  const plan = buildSurgicalRepairPlan(annotation, candidate.critique, options);
  if (options.useBaseImage && plan.promptPatch.shot) plan.promptPatch.shot = withBaseImage(plan.promptPatch.shot, candidate, plan.editInstruction);
  return plan;
}

async function saveCritique({ location, annotation, candidate }: ReturnType<typeof requireCandidate>, critique: VisualCritique,
  { valid, repair }: { valid?: () => boolean; repair?: { useBaseImage?: boolean } } = {}) {
  let previous: VisualCritique | undefined;
  let written: VisualCritique | undefined;
  let rollbackDraft: (() => void) | undefined;
  let summary = '';
  const committed = repair && beginDraftEdit(targetFor(location, annotation.id));
  await writeMessage(location, () => {
    previous = candidate.critique;
    setCandidateCritique(annotation, candidate.id, critique);
    written = candidate.critique;
    if (repair) {
      const plan = critiqueRepairPlan(annotation, candidate, repair);
      summary = plan.summary;
      rollbackDraft = applyDraftPatch(annotation.draft, plan.promptPatch);
    }
  }, () => {
    rollbackDraft?.();
    if (candidate.critique !== written) return;
    if (previous) candidate.critique = previous;
    else delete candidate.critique;
  }, () => annotationAt(location, annotation.id) === annotation && annotation.candidates.includes(candidate) && (!valid || valid()), committed);
  return { critique: written!, summary };
}

export async function saveManualCritique(messageId: number, swipeId: string, annotationId: string, candidateId: string,
  findings: CritiqueFinding[]): Promise<VisualCritique> {
  const target = requireCandidate(messageId, swipeId, annotationId, candidateId);
  return (await saveCritique(target, manualCritique(candidateId, findings))).critique;
}

export async function runVisionCritiqueForCandidate(messageId: number, swipeId: string, annotationId: string, candidateId: string,
  options: { signal?: AbortSignal } = {}): Promise<VisualCritique | undefined> {
  options.signal?.throwIfAborted();
  const target = requireCandidate(messageId, swipeId, annotationId, candidateId);
  const { location, annotation, candidate } = target;
  const key = targetFor(location, `$critique:${annotationId}:${candidateId}`);
  const controller = new AbortController(), { signal } = controller;
  const abort = () => controller.abort();
  const run = beginRuntime(key, 'prompting', abort);
  if (!run) return;
  options.signal?.addEventListener('abort', abort, { once: true });
  try {
    const previous = candidate.critique, { anchor, draft } = annotation;
    const snapshot = JSON.stringify([draft, anchor]);
    const valid = () => !signal.aborted && isCurrentRun(key, run.runToken) && current(location) &&
      annotationAt(location, annotationId) === annotation && annotation.anchor === anchor && annotation.draft === draft &&
      JSON.stringify([draft, anchor]) === snapshot && annotation.candidates.includes(candidate) && candidate.critique === previous;
    const image = await loadVisualReference({ id: candidate.id, role: 'base', path: candidate.path }, { signal });
    if (!valid()) throw new DOMException('质检目标已改变', 'AbortError');
    const predicates = buildCritiquePredicates(annotation, { candidateId });
    const messages = buildVisionCritiqueMessages(toDataUrl(image), annotation, predicates);
    const critique = await requestLoggedLlm(location, [annotationId], messages, signal,
      text => parseVisionCritiqueResponse(text, candidateId, predicates), valid, '视觉质检');
    if (!valid()) throw new DOMException('质检目标已改变', 'AbortError');
    return (await saveCritique(target, critique, { valid })).critique;
  } finally {
    options.signal?.removeEventListener('abort', abort);
    finishRuntime(key, run.runToken);
  }
}

export async function saveAndApplyCritiqueRepair(messageId: number, swipeId: string, annotationId: string, candidateId: string,
  findings: CritiqueFinding[], options: { useBaseImage?: boolean } = {}): Promise<{ summary: string }> {
  const target = requireCandidate(messageId, swipeId, annotationId, candidateId);
  const { summary } = await saveCritique(target, manualCritique(candidateId, findings), { repair: options });
  return { summary };
}

export async function applyCritiqueRepairPlan(messageId: number, swipeId: string, annotationId: string, candidateId: string,
  options: { useBaseImage?: boolean } = {}): Promise<{ summary: string }> {
  const { annotation, candidate } = requireCandidate(messageId, swipeId, annotationId, candidateId);
  const { summary, promptPatch } = critiqueRepairPlan(annotation, candidate, options);
  if (Object.keys(promptPatch).length) await updateAnnotationDraft(messageId, swipeId, annotationId, promptPatch);
  return { summary };
}

function storyboardAt(location: Location, pageId: string, expectedUpdatedAt?: number) {
  const page = getMessageBucket(location.message, location.swipeId)?.storyboards?.find(item => item.id === pageId);
  if (expectedUpdatedAt !== undefined && page?.updatedAt !== expectedUpdatedAt) throw new DOMException('分镜页已改变', 'AbortError');
  return page;
}

export async function saveStoryboardPageForMessage(messageId: number, swipeId: string, page: StoryboardPage,
  guard?: MessageTargetGuard): Promise<void> {
  const location = requireLocation(messageId, swipeId, guard);
  const { id } = page, expected = guard?.expectedUpdatedAt;
  const initial = storyboardAt(location, id, expected);
  let previous: StoryboardPage | undefined;
  let written: StoryboardPage | undefined;
  let hadPages = false;
  await writeMessage(location, () => {
    previous = storyboardAt(location, id);
    hadPages = !!getMessageBucket(location.message, swipeId)?.storyboards;
    upsertStoryboardPage(location.message, page, swipeId);
    written = storyboardAt(location, id);
  }, () => {
    if (!written || storyboardAt(location, id) !== written) return;
    const bucket = getMessageBucket(location.message, swipeId)!;
    const pages = bucket.storyboards!;
    if (previous) pages[pages.indexOf(written)] = previous;
    else removeStoryboardPage(location.message, id, swipeId);
    if (!hadPages && !pages.length) delete bucket.storyboards;
  }, () => page.id === id && (expected === undefined || storyboardAt(location, id, expected) === initial));
}

function otherPageAnnotationIds(pages: StoryboardPage[], pageId: string): Set<string> {
  const ids = new Set<string>();
  for (const other of pages) {
    if (other.id === pageId) continue;
    for (const panel of other.panels) if (panel.annotationId) ids.add(panel.annotationId);
  }
  return ids;
}

export async function updateStoryboardPageConfig(messageId: number, swipeId: string, pageId: string,
  patch: { profileId: string }, guard?: MessageTargetGuard): Promise<StoryboardPage> {
  const location = requireLocation(messageId, swipeId, guard);
  const { profileId } = patch;
  const expected = guard?.expectedUpdatedAt;
  const undo: Array<() => void> = [];
  const pendingEdits: { target: AnnotationTargetKey; runToken: string }[] = [];
  let updated!: StoryboardPage;
  await writeMessage(location, () => {
    const page = storyboardAt(location, pageId, expected);
    if (!page) throw new Error('分镜页不存在');
    const bucket = getMessageBucket(location.message, swipeId)!;
    const pages = bucket.storyboards!;
    const byId = new Map(bucket.annotations.map(item => [item.id, item]));
    const referenced = page.panels
      .map(panel => (panel.annotationId ? byId.get(panel.annotationId) : undefined))
      .filter((item): item is SentenceAnnotation => Boolean(item));
    const linked = [...new Set(referenced)].filter(item => item.comicPageId === pageId);
    const lock = resolveStoryboardLock(page, referenced, settings.profiles);
    const target = settings.profiles.find(item => item.id === profileId);
    if (!target || !isProfileCompatibleWithLock(target, lock.mode, lock.backendType)) {
      throw new Error('只能切换为同后端的分镜漫画方案');
    }
    const changes = { profileId: target.id, backendType: target.backendType };
    const draftChanges = { ...changes, mode: target.mode };
    updated = { ...page, ...changes, updatedAt: Math.max(Date.now(), page.updatedAt + 1) };
    pages[pages.indexOf(page)] = updated;
    undo.push(() => {
      const index = pages.indexOf(updated);
      if (index !== -1) pages[index] = page;
    });
    for (const annotation of linked) {
      const pending = runtimeEntries.get(runtimeKey(targetFor(location, annotation.id)));
      if (pending?.phase === 'prompting' || pending?.phase === 'error') pendingEdits.push(pending);
      undo.push(applyDraftPatch(annotation.draft, draftChanges));
    }
  }, () => undo.forEach(restore => restore()), undefined, () => {
    // Only invalidate superseded requests once every draft has committed.
    for (const { target, runToken } of pendingEdits) {
      if (isCurrentRun(target, runToken)) beginDraftEdit(target)();
    }
  });
  return updated;
}

export async function deleteStoryboardPageForMessage(messageId: number, swipeId: string, pageId: string,
  guard?: MessageTargetGuard & { deletePanels?: boolean }, options?: { deletePanels?: boolean }): Promise<void> {
  const location = requireLocation(messageId, swipeId, guard);
  const expected = guard?.expectedUpdatedAt;
  const previous = storyboardAt(location, pageId, expected);
  if (!previous) return;
  cancelRuntime(targetFor(location, storyboardBatchAnnotationId(pageId)));
  const deletePanels = (options?.deletePanels ?? guard?.deletePanels) === true;
  const removed: { annotation: SentenceAnnotation; index: number }[] = [];
  const detached: SentenceAnnotation[] = [];
  let pages: StoryboardPage[], index: number;
  await writeMessage(location, () => {
    const bucket = getMessageBucket(location.message, swipeId)!;
    pages = bucket.storyboards!;
    const referencedByOthers = otherPageAnnotationIds(pages, pageId);
    index = pages.indexOf(previous);
    removeStoryboardPage(location.message, pageId, swipeId);
    // Ownership survives layout edits. Manually linked, unowned annotations must be preserved.
    for (let i = bucket.annotations.length - 1; i >= 0; i--) {
      const annotation = bucket.annotations[i]!;
      if (annotation.comicPageId !== pageId) continue;
      if (deletePanels && !referencedByOthers.has(annotation.id)) {
        removed.push({ annotation, index: i });
        bucket.annotations.splice(i, 1);
      } else {
        detached.push(annotation);
        delete annotation.comicPageId;
      }
    }
  }, bucket => {
    if (!pages.some(item => item.id === pageId)) pages.splice(index, 0, previous);
    for (const item of removed.reverse()) bucket!.annotations.splice(item.index, 0, item.annotation);
    for (const annotation of detached) annotation.comicPageId = pageId;
  }, () => storyboardAt(location, pageId, expected) === previous);
  if (deletePanels) {
    for (const { annotation } of removed) cancelTargetTasks(targetFor(location, annotation.id));
    refreshBranchImpacts();
    notifyFloorRefresh(messageId);
  }
}

export async function uploadStoryboardPngForMessage(messageId: number, swipeId: string, pageId: string,
  png: { bytes: Uint8Array; extension: 'png' }, guard?: MessageTargetGuard): Promise<string> {
  const location = requireLocation(messageId, swipeId, guard);
  const page = storyboardAt(location, pageId, guard?.expectedUpdatedAt);
  if (!page) throw new Error('分镜页不存在');
  const expectedUpdatedAt = page.updatedAt;
  const path = await uploadImage(png);
  if (!current(location) || storyboardAt(location, pageId, expectedUpdatedAt) !== page) throw new DOMException('分镜页已改变', 'AbortError');
  await saveStoryboardPageForMessage(messageId, swipeId, { ...page, exportedPath: path, updatedAt: Date.now() },
    { ...guard, expectedUpdatedAt });
  return path;
}

function cancelTargetTasks(key: AnnotationTargetKey): void {
  const { chatId, messageId, swipeId, annotationId } = key;
  cancelRuntime(key);
  for (const { target } of [...runtimeEntries.values()]) {
    if (target.chatId === chatId && target.messageId === messageId && target.swipeId === swipeId &&
        target.annotationId.startsWith(`$critique:${annotationId}:`)) cancelRuntime(target);
  }
}
export function cancelAnnotationTask(messageId: number, swipeId: string, annotationId: string,
  options?: { expectedStoryboardPageId?: string }): void {
  const target = { chatId: getChatId(), messageId, swipeId, annotationId };
  if (options?.expectedStoryboardPageId !== undefined) {
    const entry = runtimeEntries.get(runtimeKey(target));
    if (!entry || entry.phase === 'saving' || (entry.phase === 'prompting' && entry.pendingDraft)) return;
    let ownerPageId = entry.storyboardPageId;
    if (ownerPageId === undefined) {
      const location = locate(messageId, { swipeId });
      ownerPageId = location && annotationAt(location, annotationId)?.comicPageId;
    }
    if (ownerPageId !== options.expectedStoryboardPageId) return;
  } else if (isComicPlanAnnotationId(annotationId) && runtimeEntries.get(runtimeKey(target))?.phase === 'saving') return;
  cancelTargetTasks(target);
  notifyFloorRefresh(messageId);
}
export async function deleteAnnotation(messageId: number, swipeId: string, annotationId: string): Promise<void> {
  cancelAnnotationTask(messageId, swipeId, annotationId);
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (location && annotation) {
    const annotations = getMessageBucket(location.message, swipeId)!.annotations;
    let index: number;
    await writeMessage(location, () => {
      index = annotations.indexOf(annotation);
      removeAnnotation(location.message, annotationId, swipeId);
    }, () => {
      if (!annotations.some(item => item.id === annotationId)) annotations.splice(index, 0, annotation);
    }, () => annotationAt(location, annotationId) === annotation);
    refreshBranchImpacts();
  }
}
export async function selectAnnotationCandidate(messageId: number, swipeId: string, annotationId: string, candidateId: string | null): Promise<void> {
  const location = requireLocation(messageId, swipeId);
  const annotation = annotationAt(location, annotationId);
  if (!annotation) throw new Error('目标标注不存在');
  let selected: string | null, hidden: boolean | undefined;
  await writeMessage(location, () => {
    selected = annotation.selectedCandidateId;
    hidden = annotation.manuallyHidden;
    selectCandidate(annotation, candidateId);
  }, () => {
    if (annotation.selectedCandidateId !== candidateId) return;
    annotation.selectedCandidateId = selected;
    if (hidden === undefined) delete annotation.manuallyHidden;
    else annotation.manuallyHidden = hidden;
  }, () => annotationAt(location, annotationId) === annotation);
  refreshBranchImpacts();
}

export async function handleSwipeDeleted(event: SwipeDeletedEvent): Promise<void> {
  const context = tryGetStContext(), message = context?.chat?.[event.messageId];
  if (!context || !message) return;
  const chatId = getChatId(context);
  for (const entry of [...runtimeEntries.values()]) if (entry.target.chatId === chatId && entry.target.messageId === event.messageId) cancelRuntime(entry.target);
  const sameChat = () => {
    const active = tryGetStContext();
    return !!active && getChatId(active) === chatId;
  };
  if (!sameChat() || context.chat?.[event.messageId] !== message) return;
  // The host has already spliced its swipes. The replacement can change text before the next save turn.
  reindexBucketsAfterSwipeDelete(message, event.swipeId);
  notifyFloorRefresh(event.messageId);
  refreshBranchImpacts();
  await serializeSave(saveScope({ chatId, messageId: event.messageId, swipeId: getSwipeId(message) }),
    async () => { if (sameChat()) await saveMessageData(context); });
}

export function createFloorActionHandlers(options: {
  onOpenLightbox: FloorActionHandlers['onOpenLightbox'];
  onBatchPromptFailed?: PromptBatchOptions['onBatchPromptFailed'];
  onSelectExisting?: (messageId: number, annotationId: string) => void;
  onNotice?: (message: string) => void;
  onOpenIllustrationStudio?: FloorActionHandlers['onOpenIllustrationStudio'];
  onOpenComicViewer?: FloorActionHandlers['onOpenComicViewer'];
  onOpenStoryboard?: FloorActionHandlers['onOpenStoryboard'];
  onOpenContinuity?: FloorActionHandlers['onOpenContinuity'];
  onJumpToMessage?: FloorActionHandlers['onJumpToMessage'];
}) {
  const pageCreated = (messageId: number, swipeId: string) => {
    let autoOpened = false;
    return (page: StoryboardPage) => {
      const shouldOpen = !autoOpened && !storyboardModalState.open;
      autoOpened = true;
      if (shouldOpen && options.onOpenStoryboard) {
        options.onOpenStoryboard({ messageId, swipeId, pageId: page.id, initialPage: page });
      } else {
        options.onNotice?.(`新漫画页「${page.title}」已生成，可在漫画工坊页签切换`);
      }
    };
  };
  return {
    onEnterAnnotation: (messageId, element, optionsOrSelections = {}) => {
      const config: FloorAnnotationOptions = 'length' in optionsOrSelections
        ? { initialSelections: optionsOrSelections } : optionsOrSelections;
      enterAnnotationMode(messageId, element, {
        onConfirm: async payload => {
          await runPromptBatchForSelections(messageId, payload.selections, { ...payload,
            onBatchPromptFailed: options.onBatchPromptFailed });
        },
        onConfirmComic: async payload => {
          await runComicPagesForSelections(messageId, payload.selections, { ...payload, autoGenerate: false,
            onBatchPromptFailed: options.onBatchPromptFailed,
            onPageCreated: pageCreated(messageId, payload.swipeId) });
        },
        onSelectExisting: id => options.onSelectExisting?.(messageId, id), onNotice: options.onNotice,
      }, config);
    },
    onAutoSelectMessage: async messageId => { await runAutoSelectForMessage(messageId, { source: 'manual', autoGenerate: false }); },
    onRunComicPageForMessage: async messageId => {
      const location = locate(messageId);
      if (!location) return;
      await runComicPageForMessage(messageId, { autoGenerate: false, onPageCreated: pageCreated(messageId, location.swipeId) });
    },
    onGenerateImage: generateImageForAnnotation, onRerunPrompt: rerunPromptForAnnotation, onCancelTask: cancelAnnotationTask,
    onSyncAndRerunPrompt: syncAnnotationAnchorAndRerunPrompt, onDismissDrift: dismissAnnotationDrift,
    onUpdateDraft: updateAnnotationDraft, onDeleteAnnotation: deleteAnnotation, onSelectCandidate: selectAnnotationCandidate,
    onOpenLightbox: options.onOpenLightbox,
    onRunVisionCritique: runVisionCritiqueForCandidate, onSaveManualCritique: saveManualCritique,
    onApplyCritiqueRepair: applyCritiqueRepairPlan, onSaveAndApplyCritiqueRepair: saveAndApplyCritiqueRepair,
    onSetSceneAnchor: setSceneAnchorForMessage,
    onStartEditFromCandidate: startEditFromCandidate,
    onOpenIllustrationStudio: payload => options.onOpenIllustrationStudio?.(payload),
    onOpenComicViewer: payload => options.onOpenComicViewer?.(payload),
    onOpenStoryboard: payload => options.onOpenStoryboard?.(payload),
    onOpenContinuity: messageId => options.onOpenContinuity?.(messageId),
    onJumpToMessage: messageId => options.onJumpToMessage?.(messageId),
  } satisfies Required<FloorActionHandlers>;
}
