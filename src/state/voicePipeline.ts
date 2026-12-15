import { reactive } from 'vue';
import { audioPlayerState, invalidateSegmentAudio, jumpToSegment, playPlaylist, stop } from '../audio/player';
import { synthesizeSpeech, type SynthesizeSpeechResult } from '../backends/tts';
import { ttsEndpoint } from '../backends/tts/types';
import { findCharacter, mergeCharacterCards } from '../core/charExpand';
import { isVisibleMessage } from '../core/continuity';
import { cleanMessageText } from '../core/textCleaner';
import type { AudioCandidate, CharacterVoiceConfig, DebugLogEntry, SpeechEmotion, SpeechSegment, TtsProfile,
  TtsReadingMode, TtsScriptMode, VoiceScript } from '../core/types';
import { buildRuleVoiceScript, buildVoiceDirectorMessages, computeVoiceSourceHash, filterPlayableSegments, parseVoiceDirectorResponse,
  resolveVoiceForSegment } from '../core/voiceScript';
import { getChatId, getStContext, tryGetStContext } from '../st/context';
import { assertNoInlineAudio, containsInlineAudio, isServerAudioPath, uploadAudio } from '../st/files';
import { generateLlmPrompt } from '../st/llmProxy';
import { appendAudioCandidate, clearMessageVoiceScript, getMessageBucket, getSwipeId,
  selectAudioCandidate, setMessageVoiceScript } from '../st/storage';
import type { STContext, STMessage } from '../st/types';
import { useToast } from '../ui/components/toastState';
import { getAudioCache, hasAudioCache, putAudioCache } from './audioCache';
import { addDebugLog, sanitizeDebugText, updateDebugLog } from './debugLog';
import { writeMessage } from './pipeline';
import { llmSecretKey, ttsSecretKey } from './pipelineContract';
import { activeChatIdRef, chatSettings, onSettingsApplied, readVerifiedConnectionSecret, settings } from './settings';

interface Target { chatId: string; messageId: number; swipeId: string }
interface Floor extends Target { context: STContext; message: STMessage; text: string; sourceHash: string }
interface VoiceEntry extends Target {
  segmentId?: string;
  phase: 'analyzing' | 'synthesizing' | 'uploading' | 'error';
  errorMessage?: string;
}
export const voiceRuntimeEntries = reactive(new Map<string, VoiceEntry>());
export const expandedVoiceFloors = reactive(new Set<number>());
const characters = () => mergeCharacterCards(settings.globalCharacters, chatSettings.characters);
const reading = () => chatSettings.ttsReadingModeOverride ?? settings.ttsReadingMode ?? 'audiobook';
const scriptMode = () => chatSettings.ttsScriptModeOverride ?? settings.ttsScriptMode ?? 'rule';
const sourceHash = (message: STMessage) => computeVoiceSourceHash(message, settings.textCleaning);
const synthesisDisabled = () => new Error('全局语音已关闭，无法合成新音频');
const canSynthesize = (allow?: boolean) => allow ?? (settings.ttsEnabled !== false);
onSettingsApplied(next => {
  if (next.ttsEnabled === false) cancelVoiceTasks();
});
const abort = () => new DOMException('语音任务已取消或楼层已变化', 'AbortError');
const errorText = (error: unknown) => {
  const text = error instanceof Error ? error.message : String(error);
  return containsInlineAudio(text) ? '语音服务返回异常音频' : sanitizeDebugText(text);
};
const cancelled = (error: unknown) => error instanceof Error && error.name === 'AbortError';

export function isVoiceScriptStale(message: STMessage, script: VoiceScript | undefined): boolean {
  return !script || getMessageBucket(message)?.voice !== script || script.sourceHash !== sourceHash(message);
}

function locate(messageId: number, swipe?: string): Floor {
  const context = getStContext(), message = context.chat?.[messageId];
  if (!isVisibleMessage(message)) throw new Error('找不到可朗读的楼层');
  const swipeId = getSwipeId(message);
  if (swipe !== undefined && swipe !== swipeId) throw abort();
  return { context, chatId: getChatId(context), messageId, swipeId, message, text: message.mes, sourceHash: sourceHash(message) };
}

function check(floor: Floor, signal?: AbortSignal, script?: VoiceScript) {
  signal?.throwIfAborted();
  const context = tryGetStContext(), { message, messageId, chatId, swipeId } = floor;
  if (!context || getChatId(context) !== chatId || context.chat?.[messageId] !== message ||
    getSwipeId(message) !== swipeId || message.mes !== floor.text || sourceHash(message) !== floor.sourceHash ||
    (script && getMessageBucket(message, swipeId)?.voice !== script)) throw abort();
}

function getSegment(floor: Floor, segmentId: string) {
  const script = getMessageBucket(floor.message, floor.swipeId)?.voice;
  if (!script || isVoiceScriptStale(floor.message, script)) throw new Error('语音剧本已失效，请重新生成');
  const segment = script.segments.find(item => item.id === segmentId);
  if (!segment) throw new Error('语音片段不存在');
  return { script, segment };
}

// Share the host save queue with visual edits. Snapshot only the affected segment once our turn starts.
async function persist(floor: Floor, mutate: () => void, signal?: AbortSignal, script?: VoiceScript, segment?: SpeechSegment) {
  let rollback: (() => void) | undefined;
  await writeMessage(floor, () => {
    const bucket = getMessageBucket(floor.message, floor.swipeId);
    const previous = bucket?.voice;
    const snapshot = segment && { characterId: undefined, direction: undefined, pauseAfterMs: undefined,
      ...segment, candidates: [...segment.candidates] };
    const updatedAt = previous?.updatedAt;
    rollback = () => {
      if (!previous) clearMessageVoiceScript(floor.message, floor.swipeId);
      else {
        bucket!.voice = previous;
        previous.updatedAt = updatedAt!;
        if (snapshot && segment) Object.assign(segment, snapshot);
      }
    };
    mutate();
    if (script) script.updatedAt = Date.now();
  }, () => rollback?.(), () => {
    check(floor, signal, script);
    return true;
  });
  check(floor, signal, script);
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
let pendingPlay: Floor | undefined;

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
      if (!--job.consumers) job.controller.abort();
      reject(signal.reason);
    };
    signal.addEventListener('abort', leave, { once: true });
    job.promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', leave));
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
  const matches = (target: { chatId: string; messageId: number | null }) =>
    (chatId === undefined || chatId === target.chatId) && (messageId === undefined || messageId === target.messageId);
  if (pendingPlay && matches(pendingPlay)) pendingPlay = undefined;
  if (matches(audioPlayerState)) stop();
  for (const map of jobs) {
    for (const [key, job] of map) if (matches(job.floor)) {
      map.delete(key);
      job.controller.abort();
    }
  }
  for (const [key, entry] of voiceRuntimeEntries) if (matches(entry)) voiceRuntimeEntries.delete(key);
  if (messageId === undefined && (chatId === undefined || chatId === activeChatIdRef.value)) {
    expandedVoiceFloors.clear();
  }
}

async function logged<T>(entry: Pick<DebugLogEntry, 'kind' | 'llmDetail' | 'ttsDetail'>, target: Target,
  signal: AbortSignal, work: (logId: string) => Promise<T>): Promise<T> {
  const { chatId, messageId, swipeId } = target;
  const started = Date.now(), id = addDebugLog({ ...entry, chatId, messageId, swipeId, status: 'running' });
  try {
    const result = await work(id);
    signal.throwIfAborted();
    updateDebugLog(id, { status: 'success', durationMs: Date.now() - started });
    return result;
  } catch (error) {
    const stopped = signal.aborted || cancelled(error);
    updateDebugLog(id, { status: stopped ? 'cancelled' : 'error', durationMs: Date.now() - started,
      errorSummary: stopped ? undefined : errorText(error) });
    if (stopped) throw abort();
    throw error;
  }
}

interface ScriptOptions { mode?: TtsScriptMode; readingMode?: TtsReadingMode; forceRebuild?: boolean; swipeId?: string; allowSynthesize?: boolean }

function reusableScript(floor: Floor, mode?: TtsScriptMode, forceRebuild?: boolean) {
  const stored = getMessageBucket(floor.message, floor.swipeId)?.voice;
  if (!forceRebuild && stored && (mode === undefined || mode === stored.mode) && stored.sourceHash === floor.sourceHash) return stored;
}

export async function ensureVoiceScript(messageId: number, options: ScriptOptions = {}): Promise<VoiceScript> {
  const floor = locate(messageId, options.swipeId);
  const { message, swipeId, chatId } = floor, mode = options.mode ?? scriptMode();
  const stored = reusableScript(floor, options.mode, options.forceRebuild);
  if (stored) return stored;
  const active = currentJob(builds, floor, jobKey(floor, 'analyzing', mode));
  if (active) return subscribe(active);
  const { cleanedText } = cleanMessageText(message.mes, settings.textCleaning);
  if (!cleanedText.trim()) throw new Error('当前楼层没有可朗读的正文');
  const params = { cleanedText, sourceHash: floor.sourceHash, readingMode: options.readingMode ?? reading(),
    defaultSpeaker: message.name?.trim() || '角色', characters: characters() };
  // Invalidate previous work on this floor before replacing its segment identities.
  cancelVoiceTasks(chatId, messageId);
  return runJob(builds, floor, 'analyzing', mode, async signal => {
    if (mode === 'director' && !canSynthesize(options.allowSynthesize)) throw synthesisDisabled();
    getProfileConnection(getProfile());
    let script: VoiceScript;
    if (mode === 'rule') script = buildRuleVoiceScript({ ...params, text: cleanedText });
    else {
      const connection = settings.llmConnections.find(item => item.id === settings.activeLlmConnectionId);
      if (!connection) throw new Error('请先配置语音导演使用的提示词连接');
      const previous = getStContext().chat?.[messageId - 1];
      const previousContext = isVisibleMessage(previous) ? cleanMessageText(previous.mes, settings.textCleaning).cleanedText.slice(-1200) : undefined;
      const messages = buildVoiceDirectorMessages({ ...params, previousContext, extraRules: settings.ttsDirectorExtraRules });
      const llmDetail = { url: connection.baseUrl, model: connection.model, stream: connection.stream,
        messages: messages.map(item => typeof item.content === 'string' && containsInlineAudio(item.content)
          ? { ...item, content: '[audio]' } : item) };
      script = await logged({ kind: 'llm', llmDetail }, floor, signal, async id => {
        const result = await generateLlmPrompt({ connection: { ...connection }, messages,
          secret: readVerifiedConnectionSecret(llmSecretKey(connection.id)), signal });
        check(floor, signal);
        updateDebugLog(id, { httpStatus: result.httpStatus, llmDetail: { ...llmDetail,
          rawResponse: containsInlineAudio(result.text) ? '[audio]' : result.text } });
        return parseVoiceDirectorResponse(result.text, params);
      });
    }
    await persist(floor, () => setMessageVoiceScript(message, script, swipeId), signal);
    return getMessageBucket(message, swipeId)!.voice!;
  });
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
  if ((connection.type === 'minimax' || connection.type === 'fish_audio')
    && !readVerifiedConnectionSecret(ttsSecretKey(connection.type, connection.id)).trim()) {
    throw new Error(connection.type === 'minimax' ? '请填写 MiniMax 密钥' : '请填写 Fish Audio 密钥');
  }
  return connection;
}

export function hasReadyTtsProfile(): boolean {
  try { getProfileConnection(getProfile()); return true; }
  catch { return false; }
}

interface SpeechRequest {
  profile: TtsProfile; characterVoice?: CharacterVoiceConfig; voiceId?: string; emotion: SpeechEmotion;
  text: string; direction?: string; segmentId?: string;
}
type TtsDetail = NonNullable<DebugLogEntry['ttsDetail']>;
async function synthesize<T>(target: Target, request: SpeechRequest, signal: AbortSignal,
  consume: (result: SynthesizeSpeechResult, detail: TtsDetail) => Promise<T>): Promise<T> {
  const { profile, segmentId, text, emotion } = request;
  const connection = getProfileConnection(profile);
  const secret = readVerifiedConnectionSecret(ttsSecretKey(connection.type, connection.id));
  const ttsDetail: TtsDetail = { profileId: profile.id, backendType: profile.backendType, segmentId, emotion, textLength: text.length };
  return logged({ kind: 'tts', ttsDetail }, target, signal, async id => {
    const result = await synthesizeSpeech({ ...request, profile: JSON.parse(JSON.stringify(profile)),
      connection, secret, signal });
    signal.throwIfAborted();
    ttsDetail.extension = result.extension;
    ttsDetail.byteLength = result.bytes.length;
    try { return await consume(result, ttsDetail); }
    finally { updateDebugLog(id, { ttsDetail }); }
  });
}

async function storeAudio(floor: Floor, script: VoiceScript, segment: SpeechSegment, result: SynthesizeSpeechResult,
  detail: TtsDetail, signal: AbortSignal): Promise<AudioCandidate> {
  check(floor, signal, script);
  const { bytes, extension, mimeType, durationMs, voiceId } = result;
  const { chatId, messageId, swipeId } = floor, now = Date.now(), id = crypto.randomUUID();
  const policy = settings.ttsStoragePolicy ?? 'auto';
  let path: string | undefined;
  if (policy === 'server' || (policy === 'auto' && ['mp3', 'opus', 'ogg'].includes(extension) && bytes.length <= 2 * 1024 * 1024)) {
    try { path = await uploadAudio(result, { signal }); }
    catch (error) {
      check(floor, signal, script);
      if (policy === 'server' || cancelled(error)) throw error;
      detail.warning = '服务端上传失败，降级为本地音频缓存：' + errorText(error);
    }
  }
  if (!path) {
    const stored = await putAudioCache({ key: id, bytes, extension, mimeType, byteLength: bytes.length, createdAt: now,
      lastAccessedAt: now, chatId, messageId, swipeId, segmentId: segment.id }, settings.ttsCacheLimitMb, signal);
    if (!stored) throw new Error('音频缓存空间不足，请提高缓存上限或清理收藏');
  }
  check(floor, signal, script);
  detail.storage = path ? 'server' : 'cache';
  const candidate: AudioCandidate = { id, createdAt: now, storage: detail.storage, ...(path ? { path } : { cacheKey: id }),
    extension, mimeType, durationMs, byteLength: bytes.length, voiceId, emotion: segment.emotion,
    profileId: detail.profileId, backendType: detail.backendType, spokenTextSnapshot: segment.spokenText };
  await persist(floor, () => {
    appendAudioCandidate(segment, candidate);
    selectAudioCandidate(segment, id);
    // A slot awaiting this very synthesis must receive its result, not abort its own subscription.
    const listener = awaitingSynthesis.get(segment);
    if (!listener || listener.aborted) invalidateSegmentAudio(segment.id, floor);
  }, signal, script, segment);
  return candidate;
}

const awaitingSynthesis = new WeakMap<SpeechSegment, AbortSignal>();
const selected = (segment: SpeechSegment) => segment.candidates.find(item => item.id === segment.selectedCandidateId);

export async function synthesizeSegmentAudio(messageId: number, swipeId: string, segmentId: string,
  options: { forceRegenerate?: boolean; signal?: AbortSignal; allowSynthesize?: boolean } = {}): Promise<AudioCandidate> {
  options.signal?.throwIfAborted();
  const floor = locate(messageId, swipeId), { script, segment } = getSegment(floor, segmentId);
  const active = currentJob(syntheses, floor, jobKey(floor, 'synthesizing', segmentId));
  if (active) return subscribe(active, options.signal);
  const existing = selected(segment);
  if (!options.forceRegenerate && existing) {
    if (existing.storage === 'server' && isServerAudioPath(existing.path!)) return existing;
    if (existing.cacheKey && await hasAudioCache(existing.cacheKey, options.signal)) return existing;
    check(floor, options.signal, script);
    if (selected(segment) !== existing) return synthesizeSegmentAudio(messageId, swipeId, segmentId, options);
  }
  return runJob(syntheses, floor, 'synthesizing', segmentId, async signal => {
    check(floor, signal, script);
    if (!canSynthesize(options.allowSynthesize)) throw synthesisDisabled();
    const voice = resolveVoiceForSegment({ segment, profile: getProfile(), profiles: settings.ttsProfiles ?? [], characters: characters() });
    return synthesize(floor, { ...voice, text: segment.spokenText, segmentId, emotion: segment.emotion,
      direction: segment.direction }, signal, (result, detail) => storeAudio(floor, script, segment, result, detail, signal));
  }, options.signal, segmentId);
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
  check(floor, signal, script);
  const { segment } = getSegment(floor, segmentId);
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

interface PlayOptions {
  startSegmentId?: string; readingMode?: TtsReadingMode; scriptMode?: TtsScriptMode; forceRebuild?: boolean; allowSynthesize?: boolean;
}
let playlistSynthesisOverride: boolean | undefined;
const toast = useToast();
const autoplayBlocked = () => toast.info('浏览器已阻止自动播放，请点击播放继续');

export async function playMessageVoice(messageId: number, options: PlayOptions = {}): Promise<void> {
  await playFloor(messageId, options, false);
}

async function playFloor(messageId: number, options: PlayOptions, continuing: boolean): Promise<void> {
  const floor = locate(messageId);
  const { swipeId, chatId } = floor;
  const readingMode = options.readingMode ?? reading();
  const current = reusableScript(floor, options.scriptMode, options.forceRebuild);
  const allowed = canSynthesize(options.allowSynthesize);
  if (!current && !allowed) throw synthesisDisabled();
  if (!current) stop();
  const building = current ?? ensureVoiceScript(messageId, {
    mode: options.scriptMode, readingMode, swipeId, forceRebuild: options.forceRebuild, allowSynthesize: options.allowSynthesize,
  });
  pendingPlay = floor;
  const advance = async () => {
    if (settings.ttsEnabled === false || !settings.ttsAutoContinueNextFloor) return;
    check(floor);
    const chat = getStContext().chat!;
    for (let id = messageId + 1; id < chat.length; id++) {
      const message = chat[id];
      if (isVisibleMessage(message) && cleanMessageText(message.mes, settings.textCleaning).cleanedText.trim()) {
        return playFloor(id, { readingMode, scriptMode: options.scriptMode, allowSynthesize: options.allowSynthesize }, true);
      }
    }
  };
  try {
    const script = await building;
    if (pendingPlay !== floor) return;
    check(floor, undefined, script);
    const segments = filterPlayableSegments(script, readingMode);
    if (!segments.length) {
      if (continuing) return advance();
      toast.info(readingMode === 'gal' ? '当前楼层没有角色对白，可切换有声剧模式朗读旁白' : '当前楼层没有可朗读的正文');
      return;
    }
    const startIndex = Math.max(0, segments.findIndex(item => item.id === options.startSegmentId));
    if (current && allowed && !hasReadyTtsProfile()) {
      // Existing audio can play without a configured synthesis service.
      for (const segment of segments.slice(startIndex)) {
        const candidate = selected(segment);
        if (candidate?.storage === 'server' && isServerAudioPath(candidate.path!)) continue;
        if (candidate?.cacheKey && await hasAudioCache(candidate.cacheKey)) continue;
        getProfileConnection(getProfile());
        break;
      }
      if (pendingPlay !== floor) return;
      check(floor, undefined, script);
    }
    if (current && allowed && playlistSynthesisOverride === options.allowSynthesize &&
      audioPlayerState.chatId === chatId && audioPlayerState.messageId === messageId &&
      audioPlayerState.swipeId === swipeId && audioPlayerState.status !== 'error' &&
      segments.length === audioPlayerState.segmentIds.length && segments.every((item, i) => item.id === audioPlayerState.segmentIds[i])) {
      return jumpToSegment(startIndex);
    }
    playlistSynthesisOverride = options.allowSynthesize;
    await playPlaylist({ chatId, messageId, swipeId,
      segments: segments.map(segment => ({
        id: segment.id, get speaker() { return segment.speaker; }, get text() { return segment.spokenText; },
        get emotion() { return segment.emotion; }, get pauseAfterMs() { return segment.pauseAfterMs; },
      })),
      startIndex,
      prefetchCount: settings.ttsPrefetchCount, playbackRate: settings.ttsPlaybackRate,
      resolveAudio: (id, signal) => resolveSegment(floor, script, id, signal, options.allowSynthesize), onAutoplayBlocked: autoplayBlocked,
      onFinished: () => {
        void advance().catch(error => { if (!cancelled(error)) toast.error(errorText(error)); });
      },
    });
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

type SegmentPatch = Partial<Pick<SpeechSegment, 'speaker' | 'characterId' | 'spokenText' | 'emotion' | 'direction' | 'kind' | 'pauseAfterMs'>>;
export async function updateSpeechSegment(messageId: number, swipeId: string, segmentId: string, patch: SegmentPatch): Promise<void> {
  const floor = locate(messageId, swipeId), { script, segment } = getSegment(floor, segmentId);
  const changes: SegmentPatch = {};
  for (const key of ['speaker', 'characterId', 'spokenText', 'emotion', 'direction', 'kind', 'pauseAfterMs'] as const) {
    if (Object.hasOwn(patch, key)) Object.assign(changes, { [key]: patch[key] });
  }
  assertNoInlineAudio(changes);
  if (changes.speaker !== undefined && !Object.hasOwn(changes, 'characterId')) {
    changes.characterId = findCharacter(characters(), changes.speaker)?.id;
  }
  if (changes.kind === 'narration') Object.assign(changes, { speaker: 'narrator', characterId: undefined });
  if (changes.kind && changes.kind !== segment.kind) cancelVoiceTasks(floor.chatId, messageId);
  await persist(floor, () => {
    invalidateSegment(floor, segmentId);
    const keys = Object.keys(changes) as Array<keyof SegmentPatch>;
    if (keys.some(key => key !== 'pauseAfterMs' && changes[key] !== segment[key])) selectAudioCandidate(segment, null);
    Object.assign(segment, changes);
  }, undefined, script, segment);
}

export async function selectSegmentAudioCandidate(messageId: number, swipeId: string, segmentId: string, candidateId: string | null): Promise<void> {
  const floor = locate(messageId, swipeId), { script, segment } = getSegment(floor, segmentId);
  await persist(floor, () => {
    selectAudioCandidate(segment, candidateId);
    invalidateSegment(floor, segmentId);
  }, undefined, script, segment);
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
    }, signal, script, segment);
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
  expandedVoiceFloors.delete(messageId);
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
  pendingPlay = undefined;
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
