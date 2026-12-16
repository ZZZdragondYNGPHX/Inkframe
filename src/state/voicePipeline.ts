import { reactive, ref, toRaw, watch } from 'vue';
import { audioPlayerState, getPlaylistId, getPlaylistSessionId, invalidateSegmentAudio, type PlaylistOptions,
  jumpToSegment, playPlaylist, setPlaybackRate, stop, stopIfPlaylistInvalid } from '../audio/player';
import { synthesizeSpeech, type SynthesizeSpeechResult } from '../backends/tts';
import { ttsEndpoint } from '../backends/tts/types';
import { BackendError } from '../backends/types';
import { findCharacter } from '../core/charExpand';
import { isVisibleMessage } from '../core/continuity';
import { stripThinkBlocks } from '../core/promptProtocol';
import { cleanMessageText } from '../core/textCleaner';
import type { AudioCandidate, CharacterVoiceConfig, DebugLogEntry, DebugLogLlmDetail, ExpressiveTextDialect, LlmConnection, SpeechEmotion, SpeechSegment, TtsProfile,
  TtsScriptMode, VoiceScript } from '../core/types';
import { buildRuleVoiceScript, buildVoiceDirectorMessages, buildVoiceDirectorRepairMessages, computeVoiceSourceHash,
  filterPlayableSegments, hasUncoveredRuleTail, mergeVoiceDirectorChunks, parseVoiceDirectorOutput, resolveDirectorVoiceGuidance, resolveVoiceForSegment,
  restoreVoiceDirectorGaps, splitVoiceDirectorChunks, VOICE_DIRECTOR_CHUNK_CONTEXT_CHARS, type VoiceDirectorChunk,
  type VoiceDirectorParseResult } from '../core/voiceScript';
import { getChatId, getStContext, tryGetStContext } from '../st/context';
import { assertNoInlineAudio, containsInlineAudio, isServerAudioPath, uploadAudio } from '../st/files';
import { llmResponseForLog } from '../st/llmContent';
import { generateLlmPrompt } from '../st/llmProxy';
import { appendAudioCandidate, clearMessageVoiceScript, getMessageBucket, getSwipeId, saveMessageData,
  selectAudioCandidate, setMessageVoiceScript } from '../st/storage';
import type { STContext, STMessage } from '../st/types';
import { activeConfirmRef, resolveActiveConfirm, useConfirm } from '../ui/components/confirmState';
import { useToast } from '../ui/components/toastState';
import { clearFloorStageDrafts } from './floorStageState';
import { getAudioCache, hasAudioCache, putAudioCache } from './audioCache';
import { addDebugLog, sanitizeDebugText, updateDebugLog } from './debugLog';
import { createLlmLogDetail, getVisualStateForMessage, isContinuityEnabled, llmErrorCode, logLlmPayload, logLlmResponse,
  notifyFloorRefresh, updateLlmLog, writeMessage } from './pipeline';
import { llmSecretKey, ttsSecretKey } from './pipelineContract';
import { chatSettings, effectiveCharacters, onSettingsApplied, readVerifiedConnectionSecret, resolveVoiceLlmConnection, settings } from './settings';

interface Target { chatId: string; messageId: number; swipeId: string }
interface Floor extends Target { context: STContext; message: STMessage; text: string; sourceHash: string }
interface VoiceEntry extends Target {
  segmentId?: string;
  phase: 'analyzing' | 'synthesizing' | 'uploading' | 'error';
  errorMessage?: string;
}
export const voiceRuntimeEntries = reactive(new Map<string, VoiceEntry>());
export const voiceDataRevision = ref(0);
const scriptMode = () => chatSettings.ttsScriptModeOverride ?? settings.ttsScriptMode ?? 'rule';
const sourceHash = (message: STMessage) => computeVoiceSourceHash(message, settings.textCleaning);
const synthesisDisabled = () => new Error('全局语音已关闭，无法合成新音频');
const canSynthesize = (allow?: boolean) => allow ?? (settings.ttsEnabled !== false);
onSettingsApplied(next => {
  if (next.ttsEnabled === false) cancelVoiceTasks();
  else if (audioPlayerState.status !== 'idle') stopIfPlaylistInvalid();
});
// The cleaning editor and tag sync also change reactive rules without reloading settings.
watch(() => settings.textCleaning, stopIfPlaylistInvalid, { deep: true });
const abort = () => new DOMException('语音任务已取消或楼层已变化', 'AbortError');
const errorText = (error: unknown, logId?: string) => {
  const text = error instanceof Error ? error.message : String(error);
  return containsInlineAudio(text) ? '语音服务返回异常音频' : sanitizeDebugText(text, logId);
};
const cancelled = (error: unknown) => error instanceof Error && error.name === 'AbortError';

interface ScriptSave {
  swipeId: string;
  signal?: AbortSignal;
  previous?: VoiceScript;
  written?: VoiceScript;
  rollback: () => void;
  replacement?: Promise<void>;
}
const pendingScriptSaves = new Map<STMessage, ScriptSave>();
const pendingSegmentSaves = new WeakMap<SpeechSegment, Promise<void>>();

// handleSwipeDeleted saves the reindexed buckets in the same queue. Undo a pending write
// before its bucket moves, while the original key and the identity check are still valid.
export function rollbackVoiceBeforeSwipeDelete(message: STMessage, deletedSwipeId: number): void {
  const pending = pendingScriptSaves.get(message);
  if (pending && Number(pending.swipeId) > deletedSwipeId) pending.rollback();
}

// The host serializes the live bucket. Until it commits, an existing playlist still owns the previous script.
function committedScript(message: STMessage, swipeId = getSwipeId(message)): VoiceScript | undefined {
  const current = getMessageBucket(message, swipeId)?.voice;
  const pending = pendingScriptSaves.get(message);
  return pending?.replacement && current === pending.written ? pending.previous : current;
}

export function getCommittedVoiceScript(message: STMessage, swipeId = getSwipeId(message)): VoiceScript | undefined {
  return committedScript(message, swipeId);
}

async function waitForPromise(done: Promise<void>, signal?: AbortSignal): Promise<void> {
  if (!signal) {
    await done;
    return;
  }
  signal.throwIfAborted();
  await new Promise<void>((resolve, reject) => {
    const cancel = () => reject(signal.reason);
    signal.addEventListener('abort', cancel, { once: true });
    void done.then(() => {
      signal.removeEventListener('abort', cancel);
      resolve();
    });
  });
}

async function waitForScriptSave(message: STMessage, signal?: AbortSignal): Promise<void> {
  for (;;) {
    const done = pendingScriptSaves.get(message)?.replacement;
    if (!done) return;
    await waitForPromise(done, signal);
  }
}

async function waitForSegmentSave(segment: SpeechSegment, signal?: AbortSignal): Promise<void> {
  for (;;) {
    const done = pendingSegmentSaves.get(segment);
    if (!done) return;
    await waitForPromise(done, signal);
  }
}

async function waitForFloorSaves(message: STMessage, script: VoiceScript, signal?: AbortSignal): Promise<void> {
  for (;;) {
    if (pendingScriptSaves.get(message)?.replacement) {
      await waitForScriptSave(message, signal);
      continue;
    }
    const pendingSeg = script.segments.find(seg => pendingSegmentSaves.has(seg));
    if (pendingSeg) {
      await waitForSegmentSave(pendingSeg, signal);
      continue;
    }
    return;
  }
}

export function isVoiceScriptStale(message: STMessage, script: VoiceScript | undefined): boolean {
  return !script || committedScript(message) !== script || script.sourceHash !== sourceHash(message);
}

function locate(
  messageId: number,
  swipe?: string,
  expected?: { chatId?: string; messageRef?: STMessage; expectedText?: string },
): Floor {
  const context = getStContext(), message = context.chat?.[messageId];
  if (!isVisibleMessage(message)) throw new Error('找不到可朗读的楼层');
  const chatId = getChatId(context);
  if (expected?.chatId !== undefined && expected.chatId !== chatId) throw abort();
  if (expected?.messageRef !== undefined && toRaw(message) !== toRaw(expected.messageRef)) throw abort();
  if (expected?.expectedText !== undefined && (message.mes ?? '') !== expected.expectedText) throw abort();
  const swipeId = getSwipeId(message);
  if (swipe !== undefined && swipe !== swipeId) throw abort();
  return { context, chatId, messageId, swipeId, message, text: message.mes, sourceHash: sourceHash(message) };
}

function isCurrentFloor(floor: Floor): boolean {
  const context = tryGetStContext(), { message, messageId, chatId, swipeId } = floor;
  return !!context && getChatId(context) === chatId && context.chat?.[messageId] === message && isVisibleMessage(message) &&
    getSwipeId(message) === swipeId && message.mes === floor.text && sourceHash(message) === floor.sourceHash;
}

function check(floor: Floor, signal?: AbortSignal, script?: VoiceScript) {
  signal?.throwIfAborted();
  if (!isCurrentFloor(floor) || (script && (script.sourceHash !== floor.sourceHash ||
    committedScript(floor.message, floor.swipeId) !== script))) throw abort();
}

function assertValidPlayback(floor: Floor, script: VoiceScript): void {
  if (!isCurrentFloor(floor)) throw new MissingVoiceScriptError('stale');
  const current = committedScript(floor.message, floor.swipeId);
  if (!current) throw new MissingVoiceScriptError('missing');
  if (current !== script || script.sourceHash !== floor.sourceHash) throw new MissingVoiceScriptError('stale');
}

function getSegment(floor: Floor, segmentId: string) {
  const script = committedScript(floor.message, floor.swipeId);
  if (!script || isVoiceScriptStale(floor.message, script)) throw new Error('语音剧本已失效，请重新生成');
  const segment = script.segments.find(item => item.id === segmentId);
  if (!segment) throw new Error('语音片段不存在');
  return { script, segment };
}

// Share the host save queue with visual edits. Snapshot only the affected segment once our turn starts.
async function persist(floor: Floor, mutate: () => void, options: {
  signal?: AbortSignal; script?: VoiceScript; segment?: SpeechSegment; guard?: () => void; onSaved?: () => void;
} = {}) {
  const { signal, script, segment, guard, onSaved } = options;
  const { message, swipeId } = floor;
  let pending: ScriptSave | undefined;
  let release: (() => void) | undefined;
  let rollback: (() => void) | undefined;
  let stillWritten: (() => boolean) | undefined;
  const restore = () => { if (!stillWritten || stillWritten()) rollback?.(); };
  await writeMessage(floor, () => {
    const bucket = getMessageBucket(message, swipeId);
    const previous = bucket?.voice;
    const snapshot = segment && { characterId: undefined, direction: undefined, expressiveText: undefined,
      expressiveDialect: undefined, pauseAfterMs: undefined, ...segment, candidates: [...segment.candidates] };
    const updatedAt = previous?.updatedAt;
    rollback = () => {
      if (!previous) clearMessageVoiceScript(message, swipeId);
      else {
        bucket!.voice = previous;
        previous.updatedAt = updatedAt!;
        if (snapshot && segment) Object.assign(segment, snapshot);
      }
    };
    mutate();
    if (script) script.updatedAt = Math.max(Date.now(), script.updatedAt + 1);
    const target = getMessageBucket(message, swipeId), written = target?.voice;
    stillWritten = () => getMessageBucket(message, swipeId) === target && target?.voice === written;
    pending = { swipeId, signal, previous, written, rollback: restore };
    if (written && written !== previous) pending.replacement = new Promise<void>(resolve => { release = resolve; });
    pendingScriptSaves.set(message, pending);
  }, restore, () => {
    check(floor, signal, script);
    guard?.();
    return true;
  }, async () => {
    // The host save can outlive a cancellation or a branch change. Never restore over a newer script.
    if (!stillWritten?.()) throw abort();
    try { check(floor, signal, script); }
    catch (error) {
      rollback?.();
      voiceDataRevision.value += 1;
      const context = tryGetStContext();
      const liveIndex = context && getChatId(context) === floor.chatId
        ? (context.chat?.indexOf(floor.message) ?? -1)
        : -1;
      notifyFloorRefresh(liveIndex >= 0 ? liveIndex : floor.messageId);
      if (context && liveIndex >= 0) {
        // Keep the compensation in this save turn, before another write can snapshot the chat.
        try { await saveMessageData(context); }
        catch (saveError) { toast.error('语音变更已撤销，但恢复聊天保存失败：' + errorText(saveError)); }
      }
      throw error;
    }
    pendingScriptSaves.delete(message);
    onSaved?.();
    voiceDataRevision.value += 1;
  }).finally(() => {
    if (pending && pendingScriptSaves.get(message) === pending) pendingScriptSaves.delete(message);
    release?.();
  });
}

interface Job<T> {
  floor: Floor;
  controller: AbortController;
  consumers: number;
  promise: Promise<T>;
}
const builds = new Map<string, Job<VoiceScript>>();
const syntheses = new Map<string, Job<AudioCandidate>>();
const promotions = new Map<string, Job<AudioCandidate>>();
const jobs = [builds, syntheses, promotions];
const activeWaiters = new Set<{ floor: Target; controller: AbortController }>();
let pendingPlay: Floor | undefined;
let pendingAutoBuild: Floor | undefined;
let playIntentVersion = 0;

// A finished playlist can still be waiting for the next floor after the player went idle.
export function invalidatePendingVoicePlayback(): void {
  playIntentVersion++;
  pendingPlay = undefined;
  pendingAutoBuild = undefined;
  stop();
}

async function withFloorCancel<T>(floor: Target, externalSignal: AbortSignal | undefined,
  work: (signal: AbortSignal) => Promise<T>): Promise<T> {
  externalSignal?.throwIfAborted();
  const controller = new AbortController();
  const waiter = { floor, controller };
  const onExternalAbort = () => controller.abort(externalSignal?.reason);
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  activeWaiters.add(waiter);
  try {
    return await work(controller.signal);
  } catch (error) {
    if (controller.signal.aborted && !externalSignal?.aborted) throw abort();
    throw error;
  } finally {
    activeWaiters.delete(waiter);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

type JobPhase = Exclude<VoiceEntry['phase'], 'error'>;
function jobKey({ chatId, messageId, swipeId }: Target, phase: JobPhase, id: string) {
  return JSON.stringify([chatId, messageId, swipeId, phase, id]);
}

function currentJob<T>(map: Map<string, Job<T>>, floor: Floor, key: string) {
  const job = map.get(key);
  if (job && !job.controller.signal.aborted && job.floor.message === floor.message &&
    job.floor.sourceHash === floor.sourceHash && job.floor.text === floor.text) return job;
}

// Each subscriber can leave independently. Only the last one cancels the paid operation.
function subscribe<T>(job: Job<T>, signal?: AbortSignal): Promise<T> {
  job.consumers++;
  if (!signal) return job.promise;
  return new Promise((resolve, reject) => {
    const leave = () => {
      if (!--job.consumers) {
        job.controller.abort();
        // Once a replacement has reached the host, cancellation finishes with its rollback.
        const pending = pendingScriptSaves.get(job.floor.message);
        if (pending?.replacement && pending.signal === job.controller.signal) return;
      }
      reject(signal.reason);
    };
    signal.addEventListener('abort', leave, { once: true });
    job.promise.then(resolve, error => reject(signal.aborted ? signal.reason : error))
      .finally(() => signal.removeEventListener('abort', leave));
  });
}

function runJob<T>(map: Map<string, Job<T>>, floor: Floor, phase: JobPhase, id: string,
  work: (signal: AbortSignal) => Promise<T>, signal?: AbortSignal, segmentId?: string): Promise<T> {
  signal?.throwIfAborted();
  const { chatId, messageId, swipeId } = floor;
  const key = jobKey(floor, phase, id);
  const existing = currentJob(map, floor, key);
  if (existing) return subscribe(existing, signal);
  map.get(key)?.controller.abort();
  const controller = new AbortController();
  const entry = { chatId, messageId, swipeId, segmentId, phase };
  voiceRuntimeEntries.set(key, entry);
  const promise = Promise.resolve().then(() => {
    check(floor, controller.signal);
    return work(controller.signal);
  }).catch(error => {
    if (controller.signal.aborted) throw abort();
    if (!cancelled(error)) voiceRuntimeEntries.set(key, { ...entry, phase: 'error', errorMessage: errorText(error) });
    throw error;
  }).finally(() => {
    if (map.get(key)?.controller !== controller) return;
    map.delete(key);
    if (voiceRuntimeEntries.get(key)?.phase !== 'error') voiceRuntimeEntries.delete(key);
  });
  const job = { floor, controller, consumers: 0, promise };
  map.set(key, job);
  return subscribe(job, signal);
}

export function cancelVoiceTasks(chatId?: string, messageId?: number): void {
  cancelTasks(chatId, messageId);
  voiceDataRevision.value += 1;
}

function cancelTasks(chatId?: string, messageId?: number, keepBuildKey?: string): void {
  const matches = (target: { chatId: string; messageId: number | null }) =>
    (chatId === undefined || chatId === target.chatId) && (messageId === undefined || messageId === target.messageId);
  if (pendingPlay && matches(pendingPlay)) pendingPlay = undefined;
  if (!keepBuildKey && pendingAutoBuild && matches(pendingAutoBuild)) pendingAutoBuild = undefined;
  if (matches(audioPlayerState)) stop();
  for (const waiter of [...activeWaiters]) if (matches(waiter.floor)) {
    activeWaiters.delete(waiter);
    waiter.controller.abort();
  }
  for (const map of jobs) {
    for (const [key, job] of map) if (key !== keepBuildKey && matches(job.floor)) {
      map.delete(key);
      job.controller.abort();
    }
  }
  for (const [key, entry] of voiceRuntimeEntries) if (key !== keepBuildKey && matches(entry)) voiceRuntimeEntries.delete(key);
}

async function logged<T>(entry: { kind: 'llm'; llmDetail: DebugLogLlmDetail }
  | { kind: 'tts'; ttsDetail: TtsDetail }, target: Target,
  signal: AbortSignal, work: (logId: string) => Promise<T>): Promise<T> {
  const { chatId, messageId, swipeId } = target;
  const started = Date.now(), id = addDebugLog({ ...entry, chatId, messageId, swipeId, status: 'running' });
  const tts = entry.kind === 'tts' ? entry : undefined;
  try {
    const result = await work(id);
    signal.throwIfAborted();
    updateDebugLog(id, { ...tts, status: 'success', durationMs: Date.now() - started });
    return result;
  } catch (error) {
    const stopped = signal.aborted || cancelled(error) || (error instanceof BackendError && error.code === 'CANCELLED');
    const durationMs = Date.now() - started;
    if (stopped) {
      updateDebugLog(id, { ...tts, status: 'cancelled', durationMs });
      throw abort();
    }
    const raw = error instanceof BackendError ? error.rawDetail ?? error.message : error;
    const errorRaw = errorText(entry.kind === 'llm' && typeof raw === 'string' ? llmResponseForLog(raw) : raw, id);
    if (entry.kind === 'llm') updateLlmLog(id, { errorCode: llmErrorCode(error, entry.llmDetail.stage), errorRaw });
    else entry.ttsDetail.errorRaw = errorRaw;
    updateDebugLog(id, { ...tts, status: 'error', durationMs, errorSummary: errorText(error, id),
      ...(error instanceof BackendError && error.httpStatus !== undefined ? { httpStatus: error.httpStatus } : {}) });
    throw error;
  }
}

class DirectorProtocolError extends Error {}

function sliceTailSafe(text: string, end: number, maxChars: number): string {
  let start = Math.max(0, end - maxChars);
  const code = text.charCodeAt(start);
  if (code >= 0xDC00 && code <= 0xDFFF) start++;
  return text.slice(start, end);
}

async function directVoiceScript(floor: Floor, params: Parameters<typeof parseVoiceDirectorOutput>[1],
  connection: LlmConnection, parent: AbortSignal) {
  const pinnedConnection = { ...connection };
  function connectionMatches() {
    const live = settings.llmConnections.find(item => item.id === pinnedConnection.id);
    return live?.mode === pinnedConnection.mode && live.baseUrl.trim() === pinnedConnection.baseUrl.trim();
  }
  const { cleanedText, characters = [] } = params;
  const chunks = splitVoiceDirectorChunks(cleanedText);
  const previous = floor.context.chat?.[floor.messageId - 1];
  const previousText = isVisibleMessage(previous) ? cleanMessageText(previous.mes, settings.textCleaning).cleanedText : '';
  const previousContext = sliceTailSafe(previousText, previousText.length, 1200);
  const profiles = settings.ttsProfiles ?? [];
  const activeProfile = profiles.find(profile => profile.id === settings.activeTtsProfileId);
  const guidance = resolveDirectorVoiceGuidance({ activeProfile, profiles, characters });
  const common = { ...params, guidance, expressiveDialect: guidance?.dialect, rosterText: cleanedText,
    chatCharacterIds: new Set(chatSettings.characters.map(card => card.id)),
    continuityState: characters.length > 24 && isContinuityEnabled() ? getVisualStateForMessage(floor.messageId - 1) : undefined,
    extraRules: settings.ttsDirectorExtraRules };
  // A fatal response must stop sibling requests without turning the original error into a cancelled job.
  const controller = new AbortController(), signal = controller.signal;
  const stopRequests = () => controller.abort();
  const fatal = (error: unknown) => cancelled(error) || (error instanceof BackendError &&
    (error.code === 'CANCELLED' || error.code === 'AUTH' || error.code === 'CONFIG_ERROR'));
  const lastLogs = new Map<number, { id: string; llmDetail: DebugLogLlmDetail }>();
  function warn(index: number, message: string) {
    const log = lastLogs.get(index);
    if (!log) return;
    log.llmDetail.warning = [log.llmDetail.warning, message].filter(Boolean).join('；');
    updateLlmLog(log.id, { warning: log.llmDetail.warning });
  }

  async function directChunk(chunk: VoiceDirectorChunk) {
    const label = chunks.length > 1 ? `语音导演 · 第 ${chunk.index + 1}/${chunks.length} 块` : '语音导演';
    const chunkParams = { ...common, cleanedText: chunk.text,
      previousContext: chunk.index === 0 ? previousContext : sliceTailSafe(cleanedText, chunk.start, VOICE_DIRECTOR_CHUNK_CONTEXT_CHARS) };

    function request(input: typeof chunkParams, attempt: 'initial' | 'repair' | 'continue', errorReason = '') {
      check(floor, signal);
      const messages = attempt === 'repair' ? buildVoiceDirectorRepairMessages(input, errorReason) : buildVoiceDirectorMessages(input);
      const taskLabel = label + (attempt === 'repair' ? '（补修）' : attempt === 'continue' ? '（续写）' : '');
      const llmDetail = createLlmLogDetail(pinnedConnection, messages, taskLabel);
      return logged({ kind: 'llm', llmDetail }, floor, signal, async id => {
        lastLogs.set(chunk.index, { id, llmDetail });
        if (!connectionMatches()) throw abort();
        const result = await generateLlmPrompt({ connection: pinnedConnection, messages,
          secret: readVerifiedConnectionSecret(llmSecretKey(pinnedConnection.id), { ...settings, llmConnections: [pinnedConnection] }), signal,
          onPayloadReady(payload, endpoint) {
            check(floor, signal);
            logLlmPayload(id, llmDetail, payload, endpoint);
          } });
        check(floor, signal);
        logLlmResponse(id, llmDetail, result);
        let parsed: VoiceDirectorParseResult;
        try {
          const { thinkContent } = stripThinkBlocks(result.text);
          updateLlmLog(id, { thinkContent: containsInlineAudio(thinkContent) ? '[audio]' : sanitizeDebugText(thinkContent, id) });
          parsed = parseVoiceDirectorOutput(result.text, { ...input,
            restoreUncoveredTail: attempt === 'repair', partialRecovery: attempt === 'continue' });
        } catch (error) {
          if (error instanceof BackendError || cancelled(error)) throw error;
          throw new DirectorProtocolError(errorText(error, id), { cause: error });
        }
        const { warnings, truncated, coveredEndOffset, restoredCount, script } = parsed;
        if (attempt === 'continue' && !coveredEndOffset) throw new DirectorProtocolError('语音导演续写未定位到剩余正文');
        if (truncated && !coveredEndOffset) throw new DirectorProtocolError('语音导演截断前未定位到原文');
        const remaining = truncated && attempt === 'initial' && hasUncoveredRuleTail(input.cleanedText, coveredEndOffset, input);
        const degraded = restoredCount > 0 || (truncated && attempt === 'continue');
        const notes = [
          attempt === 'repair' && '已定向补修', attempt === 'continue' && '已续写截断部分',
          warnings.length && `已自动修正 ${warnings.length} 处导演字段：${warnings.slice(0, 5).join('，')}`,
          truncated && (attempt === 'continue' ? '续写再次截断' : remaining ? '输出截断，将续写剩余正文' : '已挽救截断输出'),
          restoredCount > 0 && `已用规则补齐 ${restoredCount} 句`,
        ].filter(Boolean);
        if (notes.length) llmDetail.warning = notes.join('；');
        updateLlmLog(id, { warning: llmDetail.warning, parsedDraft: containsInlineAudio(JSON.stringify(script)) ? '[audio]' : script });
        return { script, degraded, coveredEndOffset, remaining };
      });
    }

    let initial;
    try { initial = await request(chunkParams, 'initial'); }
    catch (error) {
      if (!(error instanceof DirectorProtocolError)) throw error;
      warn(chunk.index, '解析失败，将定向补修一次');
      return request(chunkParams, 'repair', error.message);
    }
    if (!initial.remaining) return initial;

    const start = initial.coveredEndOffset, tail = chunk.text.slice(start);
    let continuation;
    try {
      continuation = await request({ ...chunkParams, cleanedText: tail,
        previousContext: sliceTailSafe(chunk.text, start, VOICE_DIRECTOR_CHUNK_CONTEXT_CHARS),
        extraRules: [common.extraRules, '续写模式：上文已完成切分，请仅从「本楼正文」开头继续切分至结尾，切勿重复上文内容。'].filter(Boolean).join('\n'),
      }, 'continue');
    } catch (error) {
      check(floor, signal);
      if (fatal(error)) throw error;
      warn(chunk.index, '续写失败，已用规则补齐尾部');
    }
    const { script, restoredCount } = restoreVoiceDirectorGaps([
      { chunk: { index: 0, start: 0 }, segments: initial.script.segments },
      { chunk: { index: 1, start }, segments: continuation?.script.segments ?? [] },
    ], chunkParams, true);
    if (continuation && restoredCount > 0) warn(chunk.index, `已用规则补齐 ${restoredCount} 句`);
    return { script, degraded: initial.degraded || !continuation || continuation.degraded || restoredCount > 0 };
  }

  const results = new Map<number, VoiceScript>();
  let next = 0, hadFallback = false, firstError: unknown;
  async function worker() {
    while (next < chunks.length) {
      check(floor, signal);
      const chunk = chunks[next++]!;
      try {
        const { script, degraded } = await directChunk(chunk);
        results.set(chunk.index, script);
        hadFallback ||= degraded;
      } catch (error) {
        check(floor, signal);
        if (chunks.length === 1 || fatal(error)) {
          stopRequests();
          throw error;
        }
        firstError ??= error;
      }
    }
  }
  parent.throwIfAborted();
  const stopWatchingConnection = watch(connectionMatches, matches => {
    if (!matches) stopRequests();
  }, { flush: 'sync' });
  parent.addEventListener('abort', stopRequests, { once: true });
  try {
    await Promise.all(Array.from({ length: Math.min(3, chunks.length) }, worker));
    check(floor, signal);
    if (!results.size) throw firstError;
    if (chunks.length === 1) return { script: results.get(0)!, hadFallback };
    const parts = chunks.map(chunk => {
      const result = results.get(chunk.index);
      if (result) return { chunk, segments: result.segments };
      hadFallback = true;
      warn(chunk.index, '此段导演失败，已降级为规则切句');
      return { chunk, segments: buildRuleVoiceScript({ ...params, text: chunk.text }).segments };
    });
    return { script: mergeVoiceDirectorChunks(parts, params), hadFallback };
  } catch (error) {
    stopRequests();
    throw error;
  } finally {
    stopWatchingConnection();
    parent.removeEventListener('abort', stopRequests);
  }
}

interface ScriptOptions {
  mode?: TtsScriptMode; forceRebuild?: boolean; onlyIfMissing?: boolean; swipeId?: string;
  chatId?: string; messageRef?: STMessage; expectedText?: string;
  expectedScript?: VoiceScript; expectedUpdatedAt?: number;
  allowSynthesize?: boolean; signal?: AbortSignal;
}

export interface ConfirmEnsureVoiceScriptOptions {
  mode: TtsScriptMode;
  chatId?: string;
  messageRef?: STMessage;
  expectedText?: string;
  swipeId?: string;
  forceRebuild?: boolean;
  requireSynthesisReady?: boolean;
  signal?: AbortSignal;
  onConfirmed?: () => void;
}

// The shared dialog queue cannot remove a queued entry. Keep abortable requests out of it until idle.
function waitForConfirmSlot(signal: AbortSignal): Promise<void> {
  return new Promise(resolve => {
    const done = () => {
      unwatch();
      signal.removeEventListener('abort', done);
      resolve();
    };
    const unwatch = watch(activeConfirmRef, active => { if (!active) done(); });
    signal.addEventListener('abort', done, { once: true });
  });
}

export async function confirmAndEnsureVoiceScript(
  messageId: number, options: ConfirmEnsureVoiceScriptOptions,
): Promise<VoiceScript | null> {
  const { signal, mode, requireSynthesisReady } = options;
  if (signal?.aborted) return null;
  const floor = locate(messageId, options.swipeId, options);
  const { chatId, message: messageRef, swipeId, text: expectedText } = floor;
  const frozenScript = committedScript(messageRef, swipeId);
  const expectedUpdatedAt = frozenScript?.updatedAt;
  if (requireSynthesisReady) assertVoiceSynthesisReady();
  const hasExisting = Boolean(frozenScript);
  const stale = Boolean(frozenScript && isVoiceScriptStale(messageRef, frozenScript));
  const needsRebuild = !hasExisting || stale || Boolean(options.forceRebuild);
  if (!needsRebuild && frozenScript) return frozenScript;

  if (frozenScript) {
    const intact = () => !signal?.aborted && isCurrentFloor(floor) &&
      committedScript(messageRef, swipeId) === frozenScript && frozenScript.updatedAt === expectedUpdatedAt;
    while (signal && activeConfirmRef.value) {
      await waitForConfirmSlot(signal);
      if (!intact()) return null;
      if (requireSynthesisReady) assertVoiceSynthesisReady();
    }
    const confirmation = useConfirm().confirm({
      title: '重新生成配音剧本',
      message: stale
        ? '当前楼层正文已变化，重新生成剧本将覆盖原有精修与候选绑定，是否继续？'
        : '重新生成将覆盖当前楼层的逐句剧本、手工编辑与音频候选绑定，是否继续？',
      confirmText: '重新生成', danger: true,
    });
    const dialog = activeConfirmRef.value;
    const cancel = () => {
      if (dialog && activeConfirmRef.value === dialog) resolveActiveConfirm(false);
    };
    signal?.addEventListener('abort', cancel, { once: true });
    const accepted = await confirmation.finally(() => signal?.removeEventListener('abort', cancel));
    if (!accepted || !intact()) return null;
    if (requireSynthesisReady) assertVoiceSynthesisReady();
    if (options.onConfirmed) {
      options.onConfirmed();
      if (!intact()) return null;
    }
  }
  return ensureVoiceScript(messageId, { mode, chatId, messageRef, expectedText, swipeId,
    expectedScript: frozenScript, expectedUpdatedAt, forceRebuild: hasExisting, onlyIfMissing: !hasExisting, signal });
}

export async function ensureVoiceScript(messageId: number, options: ScriptOptions = {}): Promise<VoiceScript> {
  options.signal?.throwIfAborted();
  const floor = locate(messageId, options.swipeId, {
    chatId: options.chatId,
    messageRef: options.messageRef,
    expectedText: options.expectedText,
  });
  const { message, swipeId, chatId } = floor, mode = options.mode ?? scriptMode();
  const stored = committedScript(message, swipeId);
  if (options.onlyIfMissing && stored) {
    if (stored.sourceHash === floor.sourceHash) return stored;
    throw abort();
  }
  if (!options.forceRebuild && stored && (!options.mode || mode === stored.mode) && stored.sourceHash === floor.sourceHash) return stored;
  const { cleanedText } = cleanMessageText(message.mes, settings.textCleaning);
  if (!cleanedText.trim()) throw new Error('当前楼层没有可朗读的正文');
  if (mode === 'director' && !canSynthesize(options.allowSynthesize)) throw synthesisDisabled();
  const connection = mode === 'director' ? resolveVoiceLlmConnection(settings) : undefined;
  if (mode === 'director' && !connection) throw new Error('请先配置语音导演使用的提示词连接');
  const buildKey = jobKey(floor, 'analyzing', mode);
  const otherKey = jobKey(floor, 'analyzing', mode === 'rule' ? 'director' : 'rule');
  builds.get(otherKey)?.controller.abort();
  const params = { cleanedText, sourceHash: floor.sourceHash,
    defaultSpeaker: message.name?.trim() || '角色', characters: effectiveCharacters.value };
  return runJob(builds, floor, 'analyzing', mode, async signal => {
    const { script, hadFallback } = connection
      ? await directVoiceScript(floor, params, connection, signal)
      : { script: buildRuleVoiceScript({ ...params, text: cleanedText }), hadFallback: false };
    let saved!: VoiceScript;
    await persist(floor, () => setMessageVoiceScript(message, script, swipeId), {
      signal,
      // Edits and new audio candidates also change the confirmed script in place.
      guard: () => {
        const current = getMessageBucket(message, swipeId)?.voice;
        if (current !== stored || (options.expectedScript && current !== options.expectedScript) ||
          (options.expectedUpdatedAt !== undefined && current?.updatedAt !== options.expectedUpdatedAt)) throw abort();
      },
      onSaved: () => {
        saved = getMessageBucket(message, swipeId)!.voice!;
        cancelTasks(chatId, messageId, buildKey);
        const keep = new Set(saved.segments.map(item => item.id));
        clearFloorStageDrafts(chatId, message, swipeId, keep);
      },
    });
    if (hadFallback) toast.info('部分段落语音导演处理异常，已自动降级为规则切句，其余段落保留导演结果');
    return saved;
  }, options.signal);
}

export function assertVoiceSynthesisReady(profileId = settings.activeTtsProfileId): void {
  if (settings.ttsEnabled === false) throw synthesisDisabled();
  getProfileConnection(getProfile(profileId));
}

function getProfile(id = settings.activeTtsProfileId): TtsProfile {
  const profile = id && settings.ttsProfiles?.find(item => item.id === id);
  if (!profile) throw new Error('请先选择有效的语音方案');
  return profile;
}

function getProfileConnection(profile: TtsProfile) {
  const connection = profile.connectionId?.trim() && settings.ttsConnections?.find(
    item => item.id === profile.connectionId && item.type === profile.backendType);
  if (!connection || !connection.endpoint.trim()) throw new Error('请为语音方案配置匹配的连接');
  ttsEndpoint(connection, '');
  if ((connection.type === 'minimax' || connection.type === 'fish_audio' || connection.type === 'mimo_tts')
    && !readVerifiedConnectionSecret(ttsSecretKey(connection.type, connection.id)).trim()) {
    if (connection.type === 'mimo_tts') throw new Error('请填写 MiMo API 密钥');
    throw new Error(connection.type === 'minimax' ? '请填写 MiniMax 密钥' : '请填写 Fish Audio 密钥');
  }
  return connection;
}

interface SpeechRequest {
  profile: TtsProfile; characterVoice?: CharacterVoiceConfig; voiceId?: string; emotion: SpeechEmotion;
  text: string; expressiveText?: string; expressiveDialect?: ExpressiveTextDialect; direction?: string; segmentId?: string;
}
type TtsDetail = NonNullable<DebugLogEntry['ttsDetail']>;
async function synthesize<T>(target: Target, request: SpeechRequest, signal: AbortSignal,
  consume: (result: SynthesizeSpeechResult, detail: TtsDetail, logId: string) => Promise<T>): Promise<T> {
  const { profile, segmentId, text, emotion } = request;
  const connection = getProfileConnection(profile);
  const secret = readVerifiedConnectionSecret(ttsSecretKey(connection.type, connection.id));
  const ttsDetail: TtsDetail = { profileId: profile.id, backendType: profile.backendType, segmentId, emotion, textLength: text.length };
  return logged({ kind: 'tts', ttsDetail }, target, signal, async logId => {
    const result = await synthesizeSpeech({ ...request, profile: JSON.parse(JSON.stringify(profile)),
      connection, secret, signal });
    signal.throwIfAborted();
    ttsDetail.extension = result.extension;
    ttsDetail.byteLength = result.bytes.length;
    return consume(result, ttsDetail, logId);
  });
}

interface SegmentSynthesisInput {
  kind: SpeechSegment['kind'];
  speaker: string;
  characterId?: string;
  emotion: SpeechEmotion;
  direction?: string;
  spokenText: string;
  expressiveText?: string;
  expressiveDialect?: ExpressiveTextDialect;
}
function snapshotSegmentInput(segment: SpeechSegment): SegmentSynthesisInput {
  return {
    kind: segment.kind,
    speaker: segment.speaker,
    characterId: segment.characterId,
    emotion: segment.emotion,
    direction: segment.direction,
    spokenText: segment.spokenText,
    expressiveText: segment.expressiveText,
    expressiveDialect: segment.expressiveDialect,
  };
}
function matchesSegmentInput(segment: SpeechSegment, input: SegmentSynthesisInput): boolean {
  return segment.kind === input.kind &&
    segment.speaker === input.speaker &&
    segment.characterId === input.characterId &&
    segment.emotion === input.emotion &&
    segment.direction === input.direction &&
    segment.spokenText === input.spokenText &&
    segment.expressiveText === input.expressiveText &&
    segment.expressiveDialect === input.expressiveDialect;
}

async function storeAudio(floor: Floor, script: VoiceScript, segment: SpeechSegment, input: SegmentSynthesisInput,
  result: SynthesizeSpeechResult, detail: TtsDetail, signal: AbortSignal, logId: string): Promise<AudioCandidate> {
  if (pendingScriptSaves.get(floor.message)?.replacement) await waitForScriptSave(floor.message, signal);
  if (pendingSegmentSaves.has(segment)) await waitForSegmentSave(segment, signal);
  check(floor, signal, script);
  if (!matchesSegmentInput(segment, input)) throw abort();
  const { bytes, extension, mimeType, durationMs, voiceId } = result;
  const { chatId, messageId, swipeId } = floor, now = Date.now(), id = crypto.randomUUID();
  const policy = settings.ttsStoragePolicy ?? 'auto';
  let path: string | undefined;
  if (policy === 'server' || (policy === 'auto' && ['mp3', 'opus', 'ogg'].includes(extension) && bytes.length <= 2 * 1024 * 1024)) {
    try { path = await uploadAudio(result, { signal }); }
    catch (error) {
      check(floor, signal, script);
      if (policy === 'server' || cancelled(error)) throw error;
      detail.warning = '服务端上传失败，降级为本地音频缓存：' + errorText(error, logId);
    }
  }
  if (!path) {
    const stored = await putAudioCache({ key: id, bytes, extension, mimeType, byteLength: bytes.length, createdAt: now,
      lastAccessedAt: now, chatId, messageId, swipeId, segmentId: segment.id }, settings.ttsCacheLimitMb, signal);
    if (!stored) throw new Error('音频缓存空间不足，请提高缓存上限或清理收藏');
  }
  if (pendingSegmentSaves.has(segment)) await waitForSegmentSave(segment, signal);
  check(floor, signal, script);
  if (!matchesSegmentInput(segment, input)) throw abort();
  detail.storage = path ? 'server' : 'cache';
  const candidate: AudioCandidate = { id, createdAt: now, storage: detail.storage, ...(path ? { path } : { cacheKey: id }),
    extension, mimeType, durationMs, byteLength: bytes.length, voiceId, emotion: input.emotion,
    profileId: detail.profileId, backendType: detail.backendType, spokenTextSnapshot: input.spokenText };
  await persist(floor, () => {
    if (!matchesSegmentInput(segment, input)) throw abort();
    appendAudioCandidate(segment, candidate);
    selectAudioCandidate(segment, id);
    // A slot awaiting this very synthesis must receive its result, not abort its own subscription.
    const listener = awaitingSynthesis.get(segment);
    if (!listener || listener.aborted) invalidateSegmentAudio(segment.id, floor);
  }, { signal, script, segment });
  return candidate;
}

const awaitingSynthesis = new WeakMap<SpeechSegment, AbortSignal>();
const selected = (segment: SpeechSegment) => segment.candidates.find(item => item.id === segment.selectedCandidateId);

export async function synthesizeSegmentAudio(messageId: number, swipeId: string, segmentId: string,
  options: { forceRegenerate?: boolean; signal?: AbortSignal; allowSynthesize?: boolean } = {}): Promise<AudioCandidate> {
  options.signal?.throwIfAborted();
  const floor = locate(messageId, swipeId), { script, segment } = getSegment(floor, segmentId);
  const startSynthesis = () => runJob(syntheses, floor, 'synthesizing', segmentId, async signal => {
    if (pendingScriptSaves.get(floor.message)?.replacement) await waitForScriptSave(floor.message, signal);
    if (pendingSegmentSaves.has(segment)) await waitForSegmentSave(segment, signal);
    check(floor, signal, script);
    if (!canSynthesize(options.allowSynthesize)) throw synthesisDisabled();
    const input = snapshotSegmentInput(segment);
    const voice = resolveVoiceForSegment({ segment, profile: getProfile(), profiles: settings.ttsProfiles ?? [], characters: effectiveCharacters.value });
    return synthesize(floor, {
      ...voice, segmentId, emotion: input.emotion, direction: input.direction, text: input.spokenText,
      expressiveText: input.expressiveText, expressiveDialect: input.expressiveDialect,
    }, signal, (result, detail, logId) => storeAudio(floor, script, segment, input, result, detail, signal, logId));
  }, options.signal, segmentId);
  if (options.forceRegenerate) {
    const active = currentJob(syntheses, floor, jobKey(floor, 'synthesizing', segmentId));
    return active ? subscribe(active, options.signal) : startSynthesis();
  }
  return withFloorCancel(floor, options.signal, async signal => {
    if (pendingScriptSaves.get(floor.message)?.replacement) await waitForScriptSave(floor.message, signal);
    if (pendingSegmentSaves.has(segment)) await waitForSegmentSave(segment, signal);
    check(floor, signal, script);
    const active = currentJob(syntheses, floor, jobKey(floor, 'synthesizing', segmentId));
    if (active) return subscribe(active, signal);
    const existing = selected(segment);
    if (existing) {
      if (existing.storage === 'server' && isServerAudioPath(existing.path!)) return existing;
      if (existing.cacheKey && await hasAudioCache(existing.cacheKey, signal)) return existing;
      check(floor, signal, script);
      if (selected(segment) !== existing) return synthesizeSegmentAudio(messageId, swipeId, segmentId, { ...options, signal });
    }
    signal.throwIfAborted();
    return startSynthesis();
  });
}

class MissingAudio extends Error {
  constructor() { super('音频缓存已淘汰，播放时将自动重新合成'); }
}

function objectUrl(audio: Pick<SynthesizeSpeechResult, 'bytes' | 'mimeType'>) {
  return { url: URL.createObjectURL(new Blob([new Uint8Array(audio.bytes)], { type: audio.mimeType })), revokeOnDone: true };
}

export async function resolveCandidatePlayableUrl(candidate: AudioCandidate, signal?: AbortSignal) {
  signal?.throwIfAborted();
  if (candidate.storage === 'server') {
    if (!candidate.path || !isServerAudioPath(candidate.path)) throw new Error('服务端音频路径无效');
    return { url: candidate.path, revokeOnDone: false };
  }
  const cached = candidate.cacheKey && await getAudioCache(candidate.cacheKey, signal);
  if (!cached) throw new MissingAudio();
  signal?.throwIfAborted();
  return objectUrl(cached);
}

async function resolveSegment(floor: Floor, script: VoiceScript, segmentId: string, signal: AbortSignal, allow?: boolean) {
  if (pendingScriptSaves.get(floor.message)?.replacement) await waitForScriptSave(floor.message, signal);
  check(floor, signal, script);
  const { segment } = getSegment(floor, segmentId);
  if (pendingSegmentSaves.has(segment)) await waitForSegmentSave(segment, signal);
  check(floor, signal, script);
  const current = selected(segment);
  if (current && (!canSynthesize(allow) || !currentJob(syntheses, floor, jobKey(floor, 'synthesizing', segmentId)))) {
    try { return await resolveCandidatePlayableUrl(current, signal); }
    catch (error) { if (!(error instanceof MissingAudio)) throw error; }
  }
  check(floor, signal, script);
  if (!canSynthesize(allow)) throw synthesisDisabled();
  awaitingSynthesis.set(segment, signal);
  try {
    const candidate = await synthesizeSegmentAudio(floor.messageId, floor.swipeId, segmentId, { signal, allowSynthesize: allow });
    check(floor, signal, script);
    return resolveCandidatePlayableUrl(candidate, signal);
  } finally {
    if (awaitingSynthesis.get(segment) === signal) awaitingSynthesis.delete(segment);
  }
}

export class MissingVoiceScriptError extends Error {
  readonly reason: 'missing' | 'stale';
  constructor(reason: 'missing' | 'stale') {
    super(
      reason === 'stale'
        ? '当前楼层正文已变化，请在楼层顶部工具栏重新生成剧本'
        : '当前楼层尚未生成剧本，请在楼层顶部工具栏点击「生成剧本」',
    );
    this.name = 'MissingVoiceScriptError';
    this.reason = reason;
  }
}

export interface PlayOptions {
  startSegmentId?: string;
  endSegmentId?: string;
  segmentIds?: readonly string[];
  autoBuildMode?: TtsScriptMode;
  sessionId?: string;
  expectedIntentVersion?: number;
  playbackRate?: number | (() => number);
  signal?: AbortSignal;
  beforeSegmentPlay?: PlaylistOptions['beforeSegmentPlay'];
  onSegmentPlaying?: PlaylistOptions['onSegmentPlaying'];
  shouldAdvance?: PlaylistOptions['shouldAdvance'];
  onFinished?: () => void | Promise<void>;
  singleSegment?: boolean;
  allowSynthesize?: boolean;
  chatId?: string;
  messageRef?: STMessage;
  expectedText?: string;
  swipeId?: string;
}
let playlistSynthesisOverride: boolean | undefined;
let playlistScope: 'single' | 'range' | 'floor' = 'floor';
export function getActiveVoiceSessionId(): string | null {
  return getPlaylistSessionId();
}
export function getActiveVoicePlaylistId(): number {
  return getPlaylistId();
}
export function getVoicePlaybackIntentVersion(): number {
  return playIntentVersion;
}
const toast = useToast();
const autoplayBlocked = () => toast.info('浏览器已阻止自动播放，请点击播放继续');

function playbackSegments(script: VoiceScript, options: PlayOptions) {
  const index = (id: string) => {
    const at = script.segments.findIndex(item => item.id === id);
    if (at < 0) throw new Error('语音片段不存在');
    return at;
  };
  const start = options.startSegmentId === undefined ? 0 : index(options.startSegmentId);
  if (options.segmentIds !== undefined || options.endSegmentId !== undefined) {
    const end = options.endSegmentId === undefined ? script.segments.length : index(options.endSegmentId) + 1;
    const ids = options.segmentIds && new Set(options.segmentIds);
    const segments = script.segments.slice(start, end).filter(item => !ids || ids.has(item.id));
    const playable = filterPlayableSegments({ ...script, segments });
    return { segments: options.singleSegment ? playable.slice(0, 1) : playable, startIndex: 0 };
  }
  if (options.singleSegment && options.startSegmentId !== undefined) {
    const segment = script.segments[start]!;
    if (!segment.spokenText.trim()) throw new Error('当前句子没有可朗读的文本');
    return { segments: filterPlayableSegments({ ...script, segments: [segment] }), startIndex: 0 };
  }
  const segments = filterPlayableSegments(script);
  // Keep earlier lines available for manual navigation, but never rewind a filtered start.
  const startIndex = start === 0 ? 0 : segments.findIndex(segment => segment.index >= start);
  return { segments: options.singleSegment ? segments.slice(0, 1) : segments, startIndex };
}

// Preview IDs encode the source interval. A director may split one preview line
// into several rows, so use every overlapping row before falling back to its index.
function remapPlayback(options: PlayOptions, script: VoiceScript): PlayOptions {
  const remap = (id: string): string[] => {
    if (script.segments.some(row => row.id === id)) return [id];
    const [prefix, hash, index, start, end] = id.split(':');
    const preview = prefix === 'preview' && hash === script.sourceHash;
    if (preview) {
      const matches = script.segments.filter(row => row.startOffset! < Number(end) && row.endOffset! > Number(start));
      if (matches.length) return matches.map(row => row.id);
    }
    const row = preview && script.segments[Number(index)];
    if (!row) throw new Error('语音片段不存在');
    return [row.id];
  };
  return { ...options,
    startSegmentId: options.startSegmentId === undefined ? undefined : remap(options.startSegmentId)[0],
    endSegmentId: options.endSegmentId === undefined ? undefined : remap(options.endSegmentId).at(-1),
    segmentIds: options.segmentIds?.flatMap(remap) };
}

export async function playMessageVoice(messageId: number, options: PlayOptions = {}): Promise<void> {
  if (options.expectedIntentVersion !== undefined && options.expectedIntentVersion !== playIntentVersion) return;
  const intent = playIntentVersion;
  options.signal?.throwIfAborted();
  const floor = locate(messageId, options.swipeId, {
    chatId: options.chatId,
    messageRef: options.messageRef,
    expectedText: options.expectedText,
  });
  const { swipeId, chatId } = floor;
  const stored = committedScript(floor.message, swipeId);
  let script: VoiceScript;
  pendingAutoBuild = undefined;
  if (stored && isVoiceScriptStale(floor.message, stored)) throw new MissingVoiceScriptError('stale');
  if (!stored) {
    if (!options.autoBuildMode) throw new MissingVoiceScriptError('missing');
    if (!canSynthesize(options.allowSynthesize)) throw synthesisDisabled();
    getProfileConnection(getProfile());
    pendingPlay = undefined;
    pendingAutoBuild = floor;
    try {
      script = await ensureVoiceScript(messageId, {
        mode: options.autoBuildMode, signal: options.signal,
        swipeId,
        chatId,
        messageRef: floor.message,
        expectedText: floor.message.mes ?? '',
        onlyIfMissing: true,
        allowSynthesize: options.allowSynthesize,
      });
      if (intent !== playIntentVersion || pendingAutoBuild !== floor) return;
      check(floor, undefined, script);
    } catch (error) {
      if (intent !== playIntentVersion) return;
      throw error;
    } finally {
      if (pendingAutoBuild === floor) pendingAutoBuild = undefined;
    }
  } else script = stored;
  if (options.autoBuildMode) options = remapPlayback(options, script);
  const sessionId = options.sessionId ?? 'theater';
  const singleSegment = Boolean(options.singleSegment);
  const scope = singleSegment ? 'single' : options.segmentIds !== undefined || options.endSegmentId !== undefined ? 'range' : 'floor';
  const advance = async () => {
    if (intent !== playIntentVersion || settings.ttsEnabled === false || !settings.ttsAutoContinueNextFloor) return;
    check(floor, undefined, script);
    const chat = getStContext().chat!;
    for (let id = messageId + 1; id < chat.length; id++) {
      const message = chat[id];
      if (!isVisibleMessage(message) || !cleanMessageText(message.mes, settings.textCleaning).cleanedText.trim()) continue;
      const next = committedScript(message);
      if (!next || isVoiceScriptStale(message, next)) {
        toast.info('下一楼尚未生成配音剧本，已停止连播');
        return;
      }
      await withFloorCancel({ chatId, messageId: id, swipeId: getSwipeId(message) }, undefined, signal =>
        waitForFloorSaves(message, next, signal));
      if (intent !== playIntentVersion) return;
      check(floor, undefined, script);
      const settledNext = committedScript(message);
      if (!settledNext || isVoiceScriptStale(message, settledNext)) {
        toast.info('下一楼尚未生成配音剧本，已停止连播');
        return;
      }
      if (!filterPlayableSegments(settledNext).length) continue;
      return playMessageVoice(id, { allowSynthesize: options.allowSynthesize });
    }
  };
  pendingPlay = floor;
  try {
    await withFloorCancel(floor, options.signal, signal => waitForFloorSaves(floor.message, script, signal));
    if (intent !== playIntentVersion) return;
    options.signal?.throwIfAborted();
    if (pendingPlay !== floor) return;
    assertValidPlayback(floor, script);
    const { segments, startIndex } = playbackSegments(script, options);
    if (!segments.length || startIndex < 0) {
      toast.info('当前楼层没有可朗读的正文');
      return;
    }
    if (canSynthesize(options.allowSynthesize)) {
      for (const segment of segments.slice(startIndex)) {
        const candidate = selected(segment);
        if (candidate?.storage === 'server' && isServerAudioPath(candidate.path!)) continue;
        if (candidate?.cacheKey) {
          const cached = await hasAudioCache(candidate.cacheKey, options.signal);
          if (intent !== playIntentVersion) return;
          options.signal?.throwIfAborted();
          if (pendingPlay !== floor) return;
          check(floor, undefined, script);
          if (cached) continue;
        }
        getProfileConnection(getProfile());
        break;
      }
    }
    const finished = options.onFinished ?? (scope === 'floor' ? advance : undefined);
    const callbacks = {
      beforeSegmentPlay: options.beforeSegmentPlay, onSegmentPlaying: options.onSegmentPlaying,
      shouldAdvance: options.shouldAdvance,
      onFinished: finished && (async () => {
        try { await finished(); }
        catch (error) { if (!cancelled(error)) toast.error(errorText(error)); }
      }),
    };
    const playbackRate = typeof options.playbackRate === 'function' ? options.playbackRate() : options.playbackRate;
    if (canSynthesize(options.allowSynthesize) && playlistSynthesisOverride === options.allowSynthesize &&
      playlistScope === scope && getActiveVoiceSessionId() === sessionId &&
      audioPlayerState.chatId === chatId && audioPlayerState.messageId === messageId &&
      audioPlayerState.swipeId === swipeId && audioPlayerState.status !== 'error' &&
      segments.length === audioPlayerState.segmentIds.length && segments.every((item, i) => item.id === audioPlayerState.segmentIds[i])) {
      if (playbackRate !== undefined) setPlaybackRate(playbackRate);
      return jumpToSegment(startIndex, callbacks);
    }
    playlistSynthesisOverride = options.allowSynthesize;
    playlistScope = scope;
    await playPlaylist({ chatId, messageId, swipeId, sessionId, ...callbacks,
      segments: segments.map(segment => ({
        id: segment.id, get speaker() { return segment.speaker; }, get text() { return segment.spokenText; },
        get emotion() { return segment.emotion; }, get pauseAfterMs() { return segment.pauseAfterMs; },
      })),
      startIndex,
      prefetchCount: singleSegment ? 0 : settings.ttsPrefetchCount, playbackRate: playbackRate ?? settings.ttsPlaybackRate,
      validate: () => assertValidPlayback(floor, script),
      resolveAudio: (id, signal) => resolveSegment(floor, script, id, signal, options.allowSynthesize), onAutoplayBlocked: autoplayBlocked,
    });
  } catch (error) {
    if (intent !== playIntentVersion) return;
    throw error;
  } finally {
    if (pendingPlay === floor) pendingPlay = undefined;
  }
}

function invalidateSegment(floor: Floor, segmentId: string) {
  invalidateSegmentAudio(segmentId, floor);
  const key = jobKey(floor, 'synthesizing', segmentId);
  syntheses.get(key)?.controller.abort();
  syntheses.delete(key);
  voiceRuntimeEntries.delete(key);
}

const segmentPatchFields = ['speaker', 'characterId', 'spokenText', 'expressiveText', 'emotion', 'direction', 'kind', 'pauseAfterMs'] as const;
type SegmentPatch = Partial<Pick<SpeechSegment, typeof segmentPatchFields[number]>>;
export async function updateSpeechSegment(messageId: number, swipeId: string, segmentId: string, patch: SegmentPatch): Promise<void> {
  const floor = locate(messageId, swipeId), { script, segment } = getSegment(floor, segmentId);
  const changes: SegmentPatch & Pick<SpeechSegment, 'expressiveDialect'> = {};
  for (const key of segmentPatchFields) {
    if (Object.hasOwn(patch, key)) Object.assign(changes, { [key]: patch[key] });
  }
  assertNoInlineAudio(changes);
  if (Object.hasOwn(changes, 'expressiveText')) {
    if (changes.expressiveText !== undefined && typeof changes.expressiveText !== 'string') throw new Error('expressiveText 必须是文本');
    changes.expressiveText = changes.expressiveText?.trim() || undefined;
    changes.expressiveDialect = changes.expressiveText ? 'manual' : undefined;
  }
  if (Object.hasOwn(changes, 'direction')) {
    if (changes.direction !== undefined && typeof changes.direction !== 'string') throw new Error('表演指导必须是文本');
    changes.direction = changes.direction?.trim() || undefined;
  }
  if (Object.hasOwn(changes, 'pauseAfterMs')) {
    if (typeof changes.pauseAfterMs !== 'number' || !Number.isFinite(changes.pauseAfterMs)) throw new Error('停顿时间必须是有限数字');
    changes.pauseAfterMs = Math.max(0, Math.min(1500, Math.round(changes.pauseAfterMs)));
  }
  if (changes.speaker !== undefined && !Object.hasOwn(changes, 'characterId') &&
      !(segment.characterId && changes.speaker === segment.speaker)) {
    const card = findCharacter(effectiveCharacters.value, changes.speaker);
    changes.characterId = card?.id;
    if (card && changes.speaker.includes('#')) changes.speaker = card.name;
  }
  if (changes.kind === 'narration') Object.assign(changes, { speaker: 'narrator', characterId: undefined });
  if (changes.kind && changes.kind !== segment.kind) cancelVoiceTasks(floor.chatId, messageId);
  let releaseSegmentSave!: () => void;
  const saveDone = new Promise<void>(resolve => { releaseSegmentSave = resolve; });
  pendingSegmentSaves.set(segment, saveDone);
  try {
    await persist(floor, () => {
      if (changes.spokenText !== undefined && changes.spokenText !== segment.spokenText && !Object.hasOwn(changes, 'expressiveText')) {
        changes.expressiveText = undefined;
        changes.expressiveDialect = undefined;
      }
      const keys = Object.keys(changes) as Array<keyof typeof changes>;
      if (keys.some(key => key !== 'pauseAfterMs' && changes[key] !== segment[key])) {
        invalidateSegment(floor, segmentId);
        selectAudioCandidate(segment, null);
      }
      Object.assign(segment, changes);
    }, { script, segment });
  } finally {
    if (pendingSegmentSaves.get(segment) === saveDone) pendingSegmentSaves.delete(segment);
    releaseSegmentSave();
  }
}

export async function selectSegmentAudioCandidate(messageId: number, swipeId: string, segmentId: string, candidateId: string | null): Promise<void> {
  const floor = locate(messageId, swipeId), { script, segment } = getSegment(floor, segmentId);
  await persist(floor, () => {
    selectAudioCandidate(segment, candidateId);
    invalidateSegment(floor, segmentId);
  }, { script, segment });
}

export async function promoteAudioCandidateToServer(messageId: number, swipeId: string, segmentId: string, candidateId: string): Promise<AudioCandidate> {
  const floor = locate(messageId, swipeId), { script, segment } = getSegment(floor, segmentId);
  const candidate = segment.candidates.find(item => item.id === candidateId);
  if (!candidate) throw new Error('候选音频不存在');
  if (candidate.storage === 'server') return candidate;
  return runJob(promotions, floor, 'uploading', candidateId, async signal => {
    const cached = candidate.cacheKey && await getAudioCache(candidate.cacheKey, signal);
    if (!cached) throw new MissingAudio();
    check(floor, signal, script);
    const path = await uploadAudio(cached, { signal });
    check(floor, signal, script);
    if (!isServerAudioPath(path)) throw new Error('服务端音频路径无效');
    const promoted: AudioCandidate = { ...candidate, storage: 'server', path };
    delete promoted.cacheKey;
    await persist(floor, () => {
      const index = segment.candidates.indexOf(candidate);
      if (index < 0) throw abort();
      segment.candidates[index] = promoted;
    }, { signal, script, segment });
    return promoted;
  }, undefined, segmentId);
}

export async function deleteMessageVoiceScript(messageId: number, swipeId?: string,
  expected?: { chatId?: string; scriptCreatedAt?: number }): Promise<void> {
  const floor = locate(messageId, swipeId);
  const matches = () => (expected?.chatId === undefined || floor.chatId === expected.chatId) &&
    (expected?.scriptCreatedAt === undefined || getMessageBucket(floor.message, floor.swipeId)?.voice?.createdAt === expected.scriptCreatedAt);
  if (!matches()) return;
  cancelVoiceTasks(floor.chatId, messageId);
  await persist(floor, () => {
    if (!matches()) throw abort();
    clearMessageVoiceScript(floor.message, floor.swipeId);
  });
  clearFloorStageDrafts(floor.chatId, floor.message, floor.swipeId);
}

export async function previewVoiceSample(options: {
  profileId?: string; connectionId?: string; voiceId?: string; characterVoice?: CharacterVoiceConfig; emotion?: SpeechEmotion; text?: string;
}): Promise<{ durationMs?: number; elapsedMs: number }> {
  const characterVoice = options.characterVoice?.enabled === false ? undefined : options.characterVoice;
  const profile = getProfile(options.profileId || characterVoice?.profileId || settings.activeTtsProfileId);
  const text = options.text?.trim() || '你好，语音测试。', emotion = options.emotion ?? 'neutral';
  const target = { chatId: getChatId(), messageId: -1, swipeId: '' };
  const started = performance.now();
  let durationMs: number | undefined;
  pendingPlay = pendingAutoBuild = undefined;
  await playPlaylist({ ...target, segments: [{ id: 'preview', speaker: profile.name, text, emotion }],
    onAutoplayBlocked: autoplayBlocked,
    resolveAudio: async (_, signal) => {
      const result = await synthesize(target, { profile: { ...profile, connectionId: options.connectionId || profile.connectionId },
        voiceId: options.voiceId, characterVoice, text, emotion }, signal, async result => result);
      signal.throwIfAborted();
      durationMs = result.durationMs;
      return objectUrl(result);
    },
  });
  return { durationMs, elapsedMs: Math.round(performance.now() - started) };
}
