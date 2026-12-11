import { watch } from 'vue';
import type { AnnotationTargetKey, DebugLogImageDetail, DebugLogLlmDetail, GenerationParamsSnapshot, ImageCandidate, ImageHistoryEntry, ModelProfile, PromptDraft, SentenceAnnotation, StylePreset } from '../core/types';
import { createAnchor, resolveAnchor } from '../core/anchor';
import { resolveCleanedQuoteRange } from '../core/textCleaner';
import { findCharacter, mergeCharacterCards } from '../core/charExpand';
import { buildPromptContext, preparePromptSourceText } from '../core/promptContext';
import { parsePromptResponse, stripThinkBlocks, type PromptProtocolItem } from '../core/promptProtocol';
import { assemblePrompt, resolveDimensions } from '../core/promptAssemble';
import { generateNaiImage, randomNaiSeed } from '../backends/nai';
import { generateOpenAiImage } from '../backends/openai';
import { generateComfyImage, randomSeed } from '../backends/comfyui';
import { imageQueues } from '../backends/queue';
import { BackendError, type GenerateImageRequest, type GenerateImageResult } from '../backends/types';
import { getChatId, getStContext, tryGetStContext } from '../st/context';
import type { STContext, STMessage } from '../st/types';
import { addAnnotation, appendCandidate, getMessageBucket, getSwipeId, reindexBucketsAfterSwipeDelete, removeAnnotation, saveMessageData, selectCandidate } from '../st/storage';
import { isServerImagePath, uploadImage } from '../st/files';
import { generateLlmPrompt } from '../st/llmProxy';
import type { SwipeDeletedEvent } from '../st/events';
import { enterAnnotationMode } from '../annotation/mode';
import type { PendingSelection } from '../annotation/types';
import { chatSettings, settings } from './settings';
import { recordImageHistory } from './imageHistory';
import { beginRuntime, cancelRuntime, clearPendingRuntime, finishRuntime, isCurrentRun, runtimeEntries, runtimeKey, transitionRuntime, updateRuntime } from './runtime';
import { addDebugLog, updateDebugLog } from './debugLog';
import { getSecret } from './secrets';
import { imageModelOrWorkflow, imageSecretKey, llmSecretKey, type FloorActionHandlers } from './pipelineContract';

const imageGenerators = { nai: generateNaiImage, comfyui: generateComfyImage, openai: generateOpenAiImage };
function generateBackendImage(request: GenerateImageRequest): Promise<GenerateImageResult> {
  return imageGenerators[request.profile.backendType](request);
}

const refreshListeners = new Set<(messageId?: number) => void>();
export function onFloorRefresh(listener: (messageId?: number) => void): () => void {
  refreshListeners.add(listener);
  return () => { refreshListeners.delete(listener); };
}
export function notifyFloorRefresh(messageId?: number): void { for (const listener of refreshListeners) listener(messageId); }

interface Location {
  context: STContext;
  message: STMessage;
  chatId: string;
  messageId: number;
  swipeId: string;
  text: string;
}
export interface PromptBatchOptions { chatId?: string; swipeId?: string; expectedMessageText?: string; domText?: string }
function locate(messageId: number, options: PromptBatchOptions = {}): Location | undefined {
  const context = getStContext();
  const message = context.chat?.[messageId];
  if (!message) return;
  const chatId = getChatId(context), swipeId = getSwipeId(message);
  if ((options.chatId !== undefined && options.chatId !== chatId) || (options.swipeId !== undefined && options.swipeId !== swipeId)) return;
  return { context, message, messageId, chatId, swipeId, text: message.mes };
}
function current(location: Location): boolean {
  const context = tryGetStContext();
  return !!context && getChatId(context) === location.chatId && context.chat?.[location.messageId] === location.message &&
    getSwipeId(location.message) === location.swipeId && location.message.mes === location.text;
}
function targetFor(location: Location, annotationId: string): AnnotationTargetKey {
  return { chatId: location.chatId, messageId: location.messageId, swipeId: location.swipeId, annotationId };
}
function annotationAt(location: Location, annotationId: string): SentenceAnnotation | undefined {
  return getMessageBucket(location.message, location.swipeId)?.annotations.find(annotation => annotation.id === annotationId);
}
const anchorOptions = () => ({ characters: mergeCharacterCards(settings.globalCharacters, chatSettings.characters) });
function resolveAnnotationInMessage(location: Location, anchor: SentenceAnnotation['anchor'], domText?: string) {
  if (domText !== undefined) {
    const range = resolveAnchor(domText, anchor, anchorOptions());
    if (range.status !== 'orphaned' || domText === location.text) return { range, sourceText: domText };
  }
  const rawRange = resolveAnchor(location.text, anchor, anchorOptions());
  if (rawRange.status !== 'orphaned') return { range: rawRange, sourceText: location.text };
  const sourceText = preparePromptSourceText(location.text, settings.textCleaning);
  return { range: resolveAnchor(sourceText, anchor, anchorOptions()), sourceText };
}
function liveAnnotation(location: Location, target: AnnotationTargetKey, runToken: string): SentenceAnnotation | undefined {
  return current(location) && isCurrentRun(target, runToken) ? annotationAt(location, target.annotationId) : undefined;
}

// Every persistent message mutation uses this chain. Mutations and refresh are synchronous;
// saves are serialized so an older save cannot finish after a newer one.
let saveTail: Promise<void> = Promise.resolve();
function writeMessage(location: Location, mutate: () => void, rollback?: () => void): Promise<void> {
  mutate();
  notifyFloorRefresh(location.messageId);
  const save = saveTail.then(async () => {
    try { await saveMessageData(location.context); }
    catch (error) {
      rollback?.();
      notifyFloorRefresh(location.messageId);
      throw error;
    }
  });
  saveTail = save.then(() => {}, () => {});
  return save;
}
function activeProfile(profileId = settings.activeProfileId): ModelProfile {
  const profile = settings.profiles.find(item => item.id === profileId);
  if (!profile) throw new Error('请先选择有效的模型方案');
  return profile;
}
function generationParams(profile: ModelProfile, style: StylePreset, draft: PromptDraft, image: GenerateImageResult, durationMs: number): GenerationParamsSnapshot {
  const snapshot: GenerationParamsSnapshot = {
    profileId: profile.id, profileName: profile.name, stylePresetId: style.id, stylePresetName: style.name,
    backendType: profile.backendType, modelOrWorkflow: imageModelOrWorkflow(profile),
    promptMode: profile.promptMode, sizePreset: draft.sizePreset, width: image.width, height: image.height, seed: image.seed, durationMs,
  };
  if (profile.backendType === 'nai' && profile.naiParams) {
    const { model, steps, scale, cfgRescale, sampler, noiseSchedule, useCharCaptions, varietyBoost } = profile.naiParams;
    const medium = model === 'nai-diffusion-5-full-medium';
    snapshot.naiParams = { model, steps: medium ? 14 : steps, scale, cfgRescale: medium ? 0 : cfgRescale,
      sampler: medium ? 'k_euler_ancestral' : sampler, noiseSchedule: model.startsWith('nai-diffusion-5-') ? 'karras' : noiseSchedule,
      useCharCaptions, varietyBoost };
  }
  if (profile.backendType === 'openai' && profile.openaiParams) {
    const { model, apiMode, sizeParam, quality } = profile.openaiParams;
    snapshot.openaiParams = { model, apiMode, sizeParam, ...(quality ? { quality } : {}) };
  }
  return snapshot;
}
function emptyAnnotation(id: string, anchor: SentenceAnnotation['anchor'], source: SentenceAnnotation['source'], profile: ModelProfile): SentenceAnnotation {
  return { id, source, createdAt: Date.now(), anchor: { ...anchor },
    draft: { profileId: profile.id, stylePresetId: profile.defaultStylePresetId, sizePreset: profile.defaultSize,
      customWidth: profile.defaultCustomWidth, customHeight: profile.defaultCustomHeight, basePrompt: '', characters: [] },
    candidates: [], selectedCandidateId: null };
}
function applyPrompt(annotation: SentenceAnnotation, item: PromptProtocolItem): void {
  const cards = mergeCharacterCards(settings.globalCharacters, chatSettings.characters);
  Object.assign(annotation.draft, { basePrompt: item.basePrompt, nlPrompt: item.nlPrompt,
    characters: item.characters.map(slot => ({ ...slot, cardId: findCharacter(cards, slot.name)?.id })) });
  if (item.semanticUnits?.length) {
    annotation.anchor.semanticUnits = item.semanticUnits.map(unit => ({ ...unit, ...(unit.aliases ? { aliases: [...unit.aliases] } : {}) }));
    delete annotation.anchor.semanticDismissedQuote;
  }
}
const autoGenerate = () => chatSettings.autoGenerateOverride ?? settings.autoGenerateAfterPrompt;
const autoSelect = () => chatSettings.autoSelectOverride ?? settings.autoSelectOnAssistantMessage;
function errorInfo(error: unknown) {
  return { errorSummary: error instanceof Error ? error.message : String(error),
    ...(error instanceof BackendError && error.httpStatus !== undefined ? { httpStatus: error.httpStatus } : {}),
    errorRaw: error instanceof BackendError ? error.rawDetail ?? error.message : String(error) };
}

async function requestPrompt(location: Location, profile: ModelProfile, controller: AbortController,
  options: { selections?: string[]; mode: 'manual' | 'auto'; maxSelections?: number }, annotationIds: string[]) {
  const connection = settings.llmConnections.find(item => item.id === settings.activeLlmConnectionId);
  if (!connection) throw new Error('请先配置提示词连接');
  const preset = settings.llmPresets.find(item => item.id === profile.llmPresetId);
  if (!preset) throw new Error('提示词预设不存在');
  const sourceText = preparePromptSourceText(location.text, settings.textCleaning);
  const messages = buildPromptContext({ preset, text: location.text, textCleaning: settings.textCleaning, ...options,
    previousMessages: location.context.chat?.slice(0, location.messageId), contextPreviousMessages: settings.contextPreviousMessages,
    characters: mergeCharacterCards(settings.globalCharacters, chatSettings.characters) });
  let detail: DebugLogLlmDetail = { url: connection.baseUrl, model: connection.model, stream: connection.stream, messages };
  const started = Date.now();
  const logId = addDebugLog({ kind: 'llm', status: 'running', chatId: location.chatId, messageId: location.messageId,
    swipeId: location.swipeId, annotationIds, llmDetail: detail });
  try {
    controller.signal.throwIfAborted();
    const result = await generateLlmPrompt({ connection: JSON.parse(JSON.stringify(connection)), secret: getSecret(llmSecretKey(connection.id)),
      signal: controller.signal, messages,
      onPayloadReady: (payload, endpoint) => {
        const sent = payload as { model?: string; reverse_proxy?: string; custom_url?: string };
        detail = { ...detail, url: sent.custom_url || sent.reverse_proxy || endpoint, model: sent.model ?? connection.model };
        updateDebugLog(logId, { llmDetail: detail });
      } });
    detail = { ...detail, rawResponse: result.rawResponse };
    updateDebugLog(logId, { httpStatus: result.httpStatus, llmDetail: detail });
    detail = { ...detail, thinkContent: stripThinkBlocks(result.text).thinkContent };
    updateDebugLog(logId, { llmDetail: detail });
    const parsed = parsePromptResponse(result.text, { ...options, selectionCount: options.selections?.length, sourceText });
    detail = { ...detail, parsedDraft: parsed.items };
    updateDebugLog(logId, { status: controller.signal.aborted || !current(location) ? 'cancelled' : 'success',
      durationMs: Date.now() - started, llmDetail: detail });
    return parsed.items;
  } catch (error) {
    const { errorRaw, ...info } = errorInfo(error);
    updateDebugLog(logId, { status: controller.signal.aborted || !current(location) ? 'cancelled' : 'error',
      durationMs: Date.now() - started, ...info, llmDetail: { ...detail, errorRaw } });
    throw error;
  }
}

async function promptAnnotations(location: Location, annotations: SentenceAnnotation[], initialSave?: () => Promise<void>, options: { retrySave?: boolean } = {}): Promise<SentenceAnnotation[]> {
  const controller = new AbortController();
  const runs: Array<{ target: AnnotationTargetKey; runToken: string; annotation: SentenceAnnotation; pendingDraft?: PromptProtocolItem }> = [];
  const cancel = () => {
    if (runs.every(run => !isCurrentRun(run.target, run.runToken))) controller.abort();
    notifyFloorRefresh(location.messageId);
  };
  for (const annotation of annotations) {
    const target = targetFor(location, annotation.id);
    const entry = beginRuntime(target, 'prompting', cancel, { reusePending: options.retrySave });
    if (entry) runs.push({ target, runToken: entry.runToken, annotation, pendingDraft: options.retrySave ? entry.pendingDraft : undefined });
  }
  if (!runs.length) return [];
  if (!initialSave) notifyFloorRefresh(location.messageId);
  const landed: SentenceAnnotation[] = [];
  try {
    await initialSave?.();
    if (!current(location) || controller.signal.aborted) return [];
    const activeRuns = runs.filter(run => liveAnnotation(location, run.target, run.runToken));
    if (!activeRuns.length) return [];
    let items: PromptProtocolItem[];
    if (options.retrySave && activeRuns.every(run => run.pendingDraft)) {
      items = activeRuns.map(run => run.pendingDraft!);
    } else {
      items = await requestPrompt(location, activeProfile(activeRuns[0]!.annotation.draft.profileId), controller,
        { mode: 'manual', selections: activeRuns.map(run => run.annotation.anchor.exact) }, activeRuns.map(run => run.annotation.id));
    }
    const validRuns = activeRuns.filter(run => liveAnnotation(location, run.target, run.runToken));
    if (!validRuns.length) return [];
    const snapshots = new Map<string, { draft: PromptDraft; writtenBasePrompt: string; writtenNlPrompt: string | undefined;
      writtenCharacters: PromptDraft['characters']; semanticUnits: SentenceAnnotation['anchor']['semanticUnits'];
      semanticDismissedQuote?: string; writtenUnits: SentenceAnnotation['anchor']['semanticUnits'] }>();
    await writeMessage(location, () => {
      for (let index = 0; index < activeRuns.length; index++) {
        const run = activeRuns[index]!, annotation = liveAnnotation(location, run.target, run.runToken);
        if (annotation) {
          const previous = { draft: JSON.parse(JSON.stringify(annotation.draft)) as PromptDraft,
            writtenBasePrompt: '', writtenNlPrompt: undefined as string | undefined, writtenCharacters: [] as PromptDraft['characters'],
            semanticUnits: annotation.anchor.semanticUnits, semanticDismissedQuote: annotation.anchor.semanticDismissedQuote,
            writtenUnits: undefined as SentenceAnnotation['anchor']['semanticUnits'] };
          applyPrompt(annotation, items[index]!);
          previous.writtenBasePrompt = annotation.draft.basePrompt;
          previous.writtenNlPrompt = annotation.draft.nlPrompt;
          previous.writtenCharacters = annotation.draft.characters;
          if (items[index]!.semanticUnits?.length) previous.writtenUnits = annotation.anchor.semanticUnits;
          snapshots.set(annotation.id, previous);
          updateRuntime(run.target, run.runToken, { pendingDraft: items[index]! });
        }
      }
    }, () => {
      for (let index = 0; index < activeRuns.length; index++) {
        const run = activeRuns[index]!, annotation = annotationAt(location, run.target.annotationId);
        const previous = snapshots.get(run.target.annotationId);
        if (annotation && previous) {
          if (annotation.draft.basePrompt === previous.writtenBasePrompt) annotation.draft.basePrompt = previous.draft.basePrompt;
          if (annotation.draft.nlPrompt === previous.writtenNlPrompt) {
            if (previous.draft.nlPrompt === undefined) delete annotation.draft.nlPrompt;
            else annotation.draft.nlPrompt = previous.draft.nlPrompt;
          }
          if (annotation.draft.characters === previous.writtenCharacters) annotation.draft.characters = previous.draft.characters;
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
    });
    const imageTasks: Promise<void>[] = [];
    for (const run of validRuns) {
      updateRuntime(run.target, run.runToken, { pendingDraft: undefined });
      const annotation = liveAnnotation(location, run.target, run.runToken);
      if (!annotation) continue;
      landed.push(annotation);
      if (autoGenerate()) imageTasks.push(generateImageForAnnotation(location.messageId, location.swipeId, annotation.id,
        { trigger: 'auto', expectedRunToken: run.runToken }));
      else finishRuntime(run.target, run.runToken);
    }
    await Promise.all(imageTasks);
  } catch (error) {
    for (const run of runs) if (liveAnnotation(location, run.target, run.runToken)) {
      if (controller.signal.aborted) finishRuntime(run.target, run.runToken);
      else updateRuntime(run.target, run.runToken, { phase: 'error', failedPhase: 'prompting', errorMessage: errorInfo(error).errorSummary });
    }
  } finally {
    for (const run of runs) if (!current(location) || !annotationAt(location, run.target.annotationId)) finishRuntime(run.target, run.runToken);
    notifyFloorRefresh(location.messageId);
  }
  return landed;
}

export async function runPromptBatchForSelections(messageId: number, selections: PendingSelection[], options: PromptBatchOptions = {}): Promise<SentenceAnnotation[]> {
  const location = locate(messageId, options);
  if (!location) return [];
  if (options.expectedMessageText !== undefined && location.message.mes !== options.expectedMessageText) throw new Error('消息正文已修改，请重新选择标注片段');
  if (!selections.length) return [];
  const profile = activeProfile();
  const resolveRange = (anchor: SentenceAnnotation['anchor']) => resolveAnnotationInMessage(location, anchor, options.domText).range;
  const existing = getMessageBucket(location.message, location.swipeId)?.annotations ?? [];
  const ids = new Set(existing.map(item => item.id));
  const occupied: Array<{ start: number; end: number }> = [];
  for (const annotation of existing) {
    const range = resolveRange(annotation.anchor);
    if (range.status !== 'orphaned') occupied.push(range);
  }
  const annotations = selections.filter(selection => {
    if (ids.has(selection.id)) return false;
    const range = resolveRange(selection.anchor);
    if (range.status === 'orphaned' || occupied.some(item => range.start < item.end && item.start < range.end)) return false;
    ids.add(selection.id); occupied.push(range); return true;
  })
    .map(selection => emptyAnnotation(selection.id, selection.anchor, 'manual', profile));
  if (!annotations.length) return [];
  return promptAnnotations(location, annotations, () => writeMessage(location, () => {
    for (const annotation of annotations) addAnnotation(location.message, annotation, location.swipeId);
  }));
}

export async function rerunPromptForAnnotation(messageId: number, swipeId: string, annotationId: string, options: { retrySave?: boolean } = {}): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (!location || !annotation) return;
  const pendingAnchorSync = runtimeEntries.get(runtimeKey(targetFor(location, annotationId)))?.pendingAnchorSync;
  if (pendingAnchorSync) await syncAnnotationAnchorAndRerunPrompt(messageId, swipeId, annotationId, pendingAnchorSync);
  else await promptAnnotations(location, [annotation], undefined, options);
}

export async function syncAnnotationAnchorAndRerunPrompt(messageId: number, swipeId: string, annotationId: string, options: { domText?: string } = {}): Promise<void> {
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
    updateRuntime(target, runToken, { pendingAnchorSync: { ...options } });
    await writeMessage(location, () => {
      annotation.anchor = createAnchor(sourceText, range.start, range.end);
      applied = annotation.anchor;
    }, () => { if (annotation.anchor === applied) annotation.anchor = previous; });
    updateRuntime(target, runToken, { pendingAnchorSync: undefined });
  });
}

export async function dismissAnnotationDrift(messageId: number, swipeId: string, annotationId: string, options: { domText?: string } = {}): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (!location || !annotation) return;
  const { range } = resolveAnnotationInMessage(location, annotation.anchor, options.domText);
  if (range.status === 'orphaned') throw new Error('原句已失锚，请重新选择正文');
  const anchor = annotation.anchor, previous = anchor.semanticDismissedQuote;
  await writeMessage(location, () => { anchor.semanticDismissedQuote = range.matchedText; }, () => {
    if (anchor.semanticDismissedQuote !== range.matchedText) return;
    if (previous === undefined) delete anchor.semanticDismissedQuote;
    else anchor.semanticDismissedQuote = previous;
  });
}

/** Stable per-swipe automatic selection fingerprint; never used to block manual requests. */
export function hashMessageText(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return `${text.length}:${(hash >>> 0).toString(16)}`;
}
export interface AutoSelectOptions extends PromptBatchOptions { source?: 'manual' | 'auto'; maxSelections?: number }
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
  const annotations: SentenceAnnotation[] = [];
  const annotationRuns: Array<{ target: AnnotationTargetKey; runToken: string }> = [];
  notifyFloorRefresh(messageId);
  try {
    const profile = activeProfile();
    const items = await requestPrompt(location, profile, controller,
      { mode: 'auto', maxSelections: Math.max(1, Math.min(5, options.maxSelections ?? settings.autoSelectMaxSentences)) }, []);
    if (!valid()) return [];
    const occupied: Array<{ start: number; end: number }> = [];
    for (const existing of getMessageBucket(location.message, location.swipeId)?.annotations ?? []) {
      const range = resolveAnchor(location.text, existing.anchor, anchorOptions());
      if (range.status !== 'orphaned') occupied.push(range);
    }
    for (const item of items) {
      const range = resolveCleanedQuoteRange(location.text, settings.textCleaning, item.quote!, occupied);
      if (!range) continue;
      // The source span includes any stripped invisible characters or inline wrappers, never dropped blocks.
      const anchor = createAnchor(location.text, range.start, range.end);
      occupied.push(range);
      const annotation = emptyAnnotation(crypto.randomUUID(), anchor, source, profile);
      applyPrompt(annotation, item); annotations.push(annotation);
    }
    for (const annotation of annotations) {
      const target = targetFor(location, annotation.id), entry = beginRuntime(target, 'prompting');
      if (entry) annotationRuns.push({ target, runToken: entry.runToken });
    }
    await writeMessage(location, () => {
      for (const annotation of annotations) addAnnotation(location.message, annotation, location.swipeId);
      if (source === 'auto') getMessageBucket(location.message, location.swipeId, true)!.autoPlannedHash = textHash;
    });
    if (!valid()) return [];
    finishRuntime(target, run.runToken);
    const imageTasks: Promise<void>[] = [];
    for (const entry of annotationRuns) {
      if (!liveAnnotation(location, entry.target, entry.runToken)) continue;
      if (autoGenerate()) imageTasks.push(generateImageForAnnotation(messageId, location.swipeId, entry.target.annotationId,
        { trigger: 'auto', expectedRunToken: entry.runToken }));
      else finishRuntime(entry.target, entry.runToken);
    }
    await Promise.all(imageTasks);
  } catch (error) {
    if (valid()) updateRuntime(target, run.runToken, { phase: 'error', failedPhase: 'prompting', errorMessage: errorInfo(error).errorSummary });
    for (const entry of annotationRuns) if (liveAnnotation(location, entry.target, entry.runToken)) {
      updateRuntime(entry.target, entry.runToken, { phase: 'error', failedPhase: 'prompting', errorMessage: errorInfo(error).errorSummary });
    }
    return [];
  } finally {
    stopWatchingAutoSelect?.();
    // Automatic planning has no persistent card to own an error runtime.
    finishRuntime(target, run.runToken);
    for (const entry of annotationRuns) {
      if (!current(location) || runtimeEntries.get(runtimeKey(entry.target))?.phase !== 'error') finishRuntime(entry.target, entry.runToken);
    }
    notifyFloorRefresh(messageId);
  }
  return annotations;
}

export async function generateImageForAnnotation(messageId: number, swipeId: string, annotationId: string,
  options: { trigger?: 'manual' | 'auto'; expectedRunToken?: string; retrySave?: boolean } = {}): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (!location || !annotation) return;
  const target = targetFor(location, annotationId), controller = new AbortController();
  if (options.trigger === 'auto' && !autoGenerate()) {
    if (options.expectedRunToken) finishRuntime(target, options.expectedRunToken);
    return;
  }
  if (options.expectedRunToken && runtimeEntries.get(runtimeKey(target))?.phase !== 'prompting') return;
  const run = options.expectedRunToken
    ? transitionRuntime(target, options.expectedRunToken, 'queued', () => controller.abort())
    : beginRuntime(target, 'queued', () => controller.abort(), { reusePending: options.retrySave });
  if (!run) return;
  const valid = () => !controller.signal.aborted && !!liveAnnotation(location, target, run.runToken) && (options.trigger !== 'auto' || autoGenerate());
  const stopWatching = options.trigger === 'auto' ? watch(autoGenerate, enabled => {
    if (!enabled && isCurrentRun(target, run.runToken)) cancelRuntime(target);
  }, { flush: 'sync' }) : undefined;
  const started = Date.now();
  let logId: string | undefined, detail: DebugLogImageDetail | undefined;
  let failedPhase: 'generating' | 'saving' = 'generating';
  const saveCandidate = async (candidate: ImageCandidate) => {
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    const destination = annotationAt(location, annotationId)!;
    const selectedBefore = destination.selectedCandidateId;
    await writeMessage(location, () => {
      appendCandidate(destination, candidate);
      failedPhase = 'saving';
      updateRuntime(target, run.runToken, { pendingCandidate: candidate });
    }, () => {
      destination.candidates = destination.candidates.filter(item => item.id !== candidate.id);
      if (destination.selectedCandidateId === candidate.id) destination.selectedCandidateId = selectedBefore;
    });
    updateRuntime(target, run.runToken, { pendingCandidate: undefined });
    const params = candidate.paramsSnapshot;
    try {
      await recordImageHistory({ ...candidate, source: 'floor', ...target, quote: annotation.anchor.exact,
        profileName: params?.profileName ?? settings.profiles.find(profile => profile.id === candidate.profileId)?.name ?? candidate.profileId,
        stylePresetId: params?.stylePresetId, stylePresetName: params?.stylePresetName, durationMs: params?.durationMs });
    } catch { /* History persistence must not roll back a saved floor image. */ }
  };
  notifyFloorRefresh(messageId);
  try {
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    if (options.retrySave && run.pendingCandidate) {
      await saveCandidate(run.pendingCandidate);
      finishRuntime(target, run.runToken);
      return;
    }
    // Snapshot the paid request; edits to the card during generation affect only the next request.
    const draft: PromptDraft = JSON.parse(JSON.stringify(annotation.draft));
    const profile: ModelProfile = JSON.parse(JSON.stringify(activeProfile(draft.profileId)));
    const selectedConnection = settings.imageConnections.find(item => item.id === profile.connectionId && item.type === profile.backendType);
    if (!selectedConnection) throw new Error('生图连接不存在或后端类型不匹配');
    const connection = JSON.parse(JSON.stringify(selectedConnection)) as typeof selectedConnection;
    const secret = getSecret(imageSecretKey(profile.backendType, connection.id));
    const selectedStyle = settings.stylePresets.find(item => item.id === (draft.stylePresetId ?? profile.defaultStylePresetId));
    if (!selectedStyle) throw new Error('画风预设不存在');
    const style: StylePreset = JSON.parse(JSON.stringify(selectedStyle));
    const prompt = assemblePrompt(draft, profile, style, settings.globalCharacters, chatSettings.characters);
    const dimensions = resolveDimensions(draft.sizePreset, draft.customWidth, draft.customHeight);
    const seed = profile.backendType === 'nai' ? (profile.naiParams?.seed ?? randomNaiSeed()) : randomSeed();
    const modelOrWorkflow = imageModelOrWorkflow(profile);
    detail = { backendType: profile.backendType, endpoint: connection.endpoint,
      channel: connection.type === 'comfyui' ? connection.channel : undefined, modelOrWorkflow, payload: null };
    logId = addDebugLog({ kind: 'image', status: 'running', chatId: location.chatId, messageId, swipeId,
      annotationIds: [annotationId], imageDetail: detail });
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    const handle = imageQueues[profile.backendType].enqueue(signal => {
      if (!valid()) throw new DOMException('任务已失效', 'AbortError');
      const request = { profile, connection, secret, prompt, dimensions, seed, signal,
        onPayloadReady: (payload: unknown, endpoint: string) => { detail = { ...detail!, payload, endpoint }; updateDebugLog(logId!, { imageDetail: detail }); } };
      return generateBackendImage(request);
    }, { signal: controller.signal, onPosition: position => {
      if (position >= 0 && updateRuntime(target, run.runToken, { phase: position === 0 ? 'generating' : 'queued', queuePosition: position || undefined })) notifyFloorRefresh(messageId);
    } });
    const image = await handle.promise;
    detail = { ...detail, endpoint: image.endpoint, payload: image.payloadSent, responseFormat: image.responseFormat };
    updateDebugLog(logId, { imageDetail: detail });
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    const path = await uploadImage(image, { signal: controller.signal });
    if (!valid()) throw new DOMException('任务已失效', 'AbortError');
    await saveCandidate({ id: crypto.randomUUID(), path, createdAt: Date.now(), profileId: profile.id, backendType: profile.backendType,
      modelOrWorkflow, seed: image.seed, width: image.width, height: image.height, finalPromptSnapshot: prompt,
      paramsSnapshot: generationParams(profile, style, draft, image, Date.now() - started) });
    finishRuntime(target, run.runToken);
    updateDebugLog(logId, { status: 'success', durationMs: Date.now() - started, imageDetail: { ...detail, savedPath: path } });
  } catch (error) {
    const cancelled = !valid();
    const { errorRaw, ...info } = errorInfo(error);
    if (logId) updateDebugLog(logId, { status: cancelled ? 'cancelled' : 'error', durationMs: Date.now() - started, ...info,
      imageDetail: { ...detail!, errorRaw } });
    if (cancelled) finishRuntime(target, run.runToken);
    else updateRuntime(target, run.runToken, { phase: 'error', failedPhase, errorMessage: info.errorSummary });
  } finally {
    stopWatching?.();
    if (!current(location) || !annotationAt(location, annotationId)) finishRuntime(target, run.runToken);
    notifyFloorRefresh(messageId);
  }
}

export async function generateStylePreviewImage(style: StylePreset, options: { profileId?: string; signal?: AbortSignal } = {}): Promise<{ path: string; entry: ImageHistoryEntry }> {
  options.signal?.throwIfAborted();
  const profile: ModelProfile = JSON.parse(JSON.stringify(activeProfile(options.profileId)));
  const styleSnapshot: StylePreset = JSON.parse(JSON.stringify(style));
  const selectedConnection = settings.imageConnections.find(item => item.id === profile.connectionId && item.type === profile.backendType);
  if (!selectedConnection) throw new Error('生图连接不存在或后端类型不匹配');
  const connection = JSON.parse(JSON.stringify(selectedConnection)) as typeof selectedConnection;
  const secret = getSecret(imageSecretKey(profile.backendType, connection.id));
  const natural = 'A single anime girl portrait, upper body, looking at the viewer, clean simple background.';
  const draft: PromptDraft = { profileId: profile.id, stylePresetId: styleSnapshot.id, sizePreset: profile.defaultSize,
    customWidth: profile.defaultCustomWidth, customHeight: profile.defaultCustomHeight,
    basePrompt: profile.promptMode === 'natural' ? natural : '1girl, upper body, looking at viewer, simple background',
    ...(profile.promptMode === 'hybrid' ? { nlPrompt: natural } : {}), characters: [] };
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
    let entry: ImageHistoryEntry = { id: crypto.randomUUID(), path, createdAt: Date.now(), source: 'style-preview', starred: false,
      ...paramsSnapshot, finalPromptSnapshot: prompt, paramsSnapshot };
    try { entry = await recordImageHistory(entry); }
    catch { /* The uploaded preview remains usable when history storage is unavailable. */ }
    options.signal?.throwIfAborted();
    updateDebugLog(logId, { status: 'success', durationMs: Date.now() - started, imageDetail: { ...detail, savedPath: path } });
    return { path, entry };
  } catch (error) {
    const { errorRaw, ...info } = errorInfo(error);
    updateDebugLog(logId, { status: options.signal?.aborted ? 'cancelled' : 'error', durationMs: Date.now() - started, ...info,
      imageDetail: { ...detail, errorRaw } });
    throw error;
  }
}

export async function updateAnnotationDraft(messageId: number, swipeId: string, annotationId: string, patch: Partial<PromptDraft>): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (location && annotation) {
    const target = targetFor(location, annotationId);
    if (runtimeEntries.get(runtimeKey(target))?.phase === 'prompting') cancelRuntime(target);
    clearPendingRuntime(target);
    await writeMessage(location, () => {
      Object.assign(annotation.draft, patch, patch.characters === undefined ? {} : { characters: patch.characters.map(slot => ({ ...slot })) });
      for (const key of ['negativeOverride', 'stylePresetId', 'nlPrompt', 'customWidth', 'customHeight'] as const) {
        if (Object.hasOwn(patch, key) && patch[key] === undefined) delete annotation.draft[key];
      }
    });
  }
}
export function cancelAnnotationTask(messageId: number, swipeId: string, annotationId: string): void {
  cancelRuntime({ chatId: getChatId(), messageId, swipeId, annotationId });
  notifyFloorRefresh(messageId);
}
export async function deleteAnnotation(messageId: number, swipeId: string, annotationId: string): Promise<void> {
  cancelAnnotationTask(messageId, swipeId, annotationId);
  const location = locate(messageId, { swipeId });
  if (location && annotationAt(location, annotationId)) await writeMessage(location, () => { removeAnnotation(location.message, annotationId, swipeId); });
}
export async function selectAnnotationCandidate(messageId: number, swipeId: string, annotationId: string, candidateId: string | null): Promise<void> {
  const location = locate(messageId, { swipeId });
  const annotation = location && annotationAt(location, annotationId);
  if (location && annotation) await writeMessage(location, () => selectCandidate(annotation, candidateId));
}

export async function handleSwipeDeleted(event: SwipeDeletedEvent): Promise<void> {
  const location = locate(event.messageId);
  if (!location) return;
  for (const entry of [...runtimeEntries.values()]) if (entry.target.chatId === location.chatId && entry.target.messageId === event.messageId) cancelRuntime(entry.target);
  await writeMessage(location, () => { reindexBucketsAfterSwipeDelete(location.message, event.swipeId); });
}

export function createFloorActionHandlers(options: {
  onOpenLightbox: FloorActionHandlers['onOpenLightbox'];
  onSelectExisting?: (messageId: number, annotationId: string) => void;
  onNotice?: (message: string) => void;
}): Required<FloorActionHandlers> {
  return {
    onEnterAnnotation: (messageId, element) => enterAnnotationMode(messageId, element, {
      onConfirm: async payload => { await runPromptBatchForSelections(payload.messageId, payload.selections, payload); },
      onSelectExisting: id => options.onSelectExisting?.(messageId, id), onNotice: options.onNotice,
    }),
    onAutoSelectMessage: async messageId => { await runAutoSelectForMessage(messageId, { source: 'manual' }); },
    onGenerateImage: generateImageForAnnotation, onRerunPrompt: rerunPromptForAnnotation, onCancelTask: cancelAnnotationTask,
    onSyncAndRerunPrompt: syncAnnotationAnchorAndRerunPrompt, onDismissDrift: dismissAnnotationDrift,
    onUpdateDraft: updateAnnotationDraft, onDeleteAnnotation: deleteAnnotation, onSelectCandidate: selectAnnotationCandidate,
    onOpenLightbox: options.onOpenLightbox,
  };
}
