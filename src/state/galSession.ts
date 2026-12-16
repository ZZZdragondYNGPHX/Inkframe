import { computed, reactive, shallowRef, toRaw, watch } from 'vue';
import { exitAnnotationMode } from '../annotation/mode';
import { audioPlayerState as player, pause, resume, setPlaybackRate, stop } from '../audio/player';
import { isVisibleMessage } from '../core/continuity';
import { buildGalTimeline, type GalFloorTimeline, type GalLine } from '../core/galTimeline';
import { cleanMessageText } from '../core/textCleaner';
import type { TtsScriptMode } from '../core/types';
import { computeVoiceSourceHash, filterPlayableSegments } from '../core/voiceScript';
import { closeLightbox } from '../floor/lightboxState';
import { getChatId, tryGetStContext } from '../st/context';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import { useToast } from '../ui/components/toastState';
import { closeComicViewerModal, closeIllustrationStudioModal, closeStoryboardModal } from '../ui/studioState';
import { closeSettings } from '../ui/uiState';
import { floorStageState } from './floorStageState';
import { onFloorRefresh } from './pipeline';
import { effectiveCharacters, settings } from './settings';
import { assertVoiceSynthesisReady, confirmAndEnsureVoiceScript, getActiveVoicePlaylistId, getActiveVoiceSessionId,
  getCommittedVoiceScript, invalidatePendingVoicePlayback, MissingVoiceScriptError, playMessageVoice, voiceDataRevision } from './voicePipeline';

export type GalPlayMode = 'voice' | 'read';
export type GalStageStatus = 'closed' | 'ready' | 'buffering' | 'playing' | 'paused' | 'ended' | 'error';
export type GalImageFit = 'contain' | 'cover';

export interface GalOpenOptions {
  chatId?: string;
  messageId: number;
  swipeId?: string;
  startLineIndex?: number;
  autoPlay?: boolean;
}

export interface GalSessionState {
  open: boolean;
  chatId: string;
  messageId: number | null;
  swipeId: string;
  sourceHash: string;
  playMode: GalPlayMode;
  playbackRate: number;
  buildingScriptMode: TtsScriptMode | null;
  autoAdvance: boolean;
  autoContinueNextFloor: boolean;
  imageFit: GalImageFit;
  status: GalStageStatus;
  currentLineIndex: number;
  pendingLineIndex: number | null;
  displayedBeatIndex: number;
  displayedImagePath: string | null;
  previousImagePath: string | null;
  imageLoading: boolean;
  imageError: string | null;
  uiHidden: boolean;
  historyOpen: boolean;
  errorMessage: string | null;
  revision: number;
}

function initialState(): GalSessionState {
  return { open: false, chatId: '', messageId: null, swipeId: '', sourceHash: '', playMode: 'read',
    playbackRate: 1, buildingScriptMode: null,
    autoAdvance: true, autoContinueNextFloor: false, imageFit: 'contain', status: 'closed',
    currentLineIndex: 0, pendingLineIndex: null, displayedBeatIndex: -1, displayedImagePath: null,
    previousImagePath: null, imageLoading: false, imageError: null, uiHidden: false, historyOpen: false,
    errorMessage: null, revision: 0 };
}
export const galSessionState = reactive<GalSessionState>(initialState());
const state = galSessionState;
const toast = useToast();

interface Session {
  id: string;
  chatId: string;
  messageId: number;
  messageRef: STMessage;
  swipeId: string;
  sourceHash: string;
  expectedText: string;
  request?: AbortController;
  buildTask?: Promise<void>;
  image?: AbortController;
  warm?: AbortController;
  decoded: Set<string>;
  skippedBeat?: string;
  voiceRequested: boolean;
  allowSynthesize?: boolean;
  ownsPlayer: boolean;
  lastSeenPlaylistId: number;
  singleEnded: boolean;
}
let session: Session | undefined;
let token = 0;

function locked(s: Session): boolean {
  const context = tryGetStContext();
  const message = context?.chat?.[s.messageId];
  return !!context && getChatId(context) === s.chatId && isVisibleMessage(message) &&
    toRaw(message) === toRaw(s.messageRef) && getSwipeId(message) === s.swipeId &&
    message.mes === s.expectedText && computeVoiceSourceHash(message, settings.textCleaning) === s.sourceHash;
}

function current(s: Session | undefined): s is Session {
  if (!s || s !== session) return false;
  if (locked(s)) return true;
  closeGalStage();
  return false;
}

watch(() => settings.textCleaning, () => {
  if (session && !locked(session)) closeGalStage();
}, { deep: true });

export const galCurrentTimeline = computed<GalFloorTimeline | null>(() => {
  void state.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;
  if (!state.open || !session || !locked(session)) return null;
  const { messageRef: message, swipeId } = session;
  const bucket = getMessageBucket(message, swipeId);
  return buildGalTimeline({ message, textCleaning: settings.textCleaning, characters: effectiveCharacters.value,
    annotations: bucket?.annotations, galPlan: bucket?.gal, voiceScript: getCommittedVoiceScript(message, swipeId),
    profiles: settings.profiles, llmPresets: settings.llmPresets });
});

function matchLine(timeline: GalFloorTimeline, line: GalLine): GalLine | undefined {
  const { id, startOffset, endOffset } = line.segment;
  const sameIndex = timeline.lines[line.index];
  if (sameIndex?.segment.id === id) return sameIndex;
  return timeline.lines.find(item => item.segment.id === id) ??
    timeline.lines.find(({ segment }) => startOffset !== undefined && endOffset !== undefined &&
      segment.startOffset !== undefined && segment.endOffset !== undefined &&
      segment.startOffset < endOffset && segment.endOffset > startOffset);
}

// Keep the committed words stable across re-segmentation until the audio clock commits a new line.
const displayed = shallowRef<GalLine | null>(null);
export const galDisplayedLine = computed<GalLine | null>(() => displayed.value);

function snapshotLine(line: GalLine): GalLine {
  return { ...line, segment: { ...line.segment } };
}

export function clearGalPreviousImage(): void {
  state.previousImagePath = null;
}

function syncDisplayed(timeline: GalFloorTimeline | null) {
  const line = displayed.value;
  if (!line) return;
  const mapped = timeline && matchLine(timeline, line);
  if (mapped) {
    state.currentLineIndex = mapped.index;
    if (line.segment.id === mapped.segment.id) {
      displayed.value = snapshotLine(mapped);
    } else if (line.index !== mapped.index || line.beatId !== mapped.beatId ||
      line.beatIndex !== mapped.beatIndex || line.isBeatStart !== mapped.isBeatStart) {
      displayed.value = { ...line, index: mapped.index, beatId: mapped.beatId,
        beatIndex: mapped.beatIndex, isBeatStart: mapped.isBeatStart };
    }
  }
  state.displayedBeatIndex = mapped?.beatIndex ?? -1;
  if (state.displayedImagePath && (!mapped || timeline?.beats[mapped.beatIndex]?.imagePath !== state.displayedImagePath)) {
    state.displayedImagePath = null;
    clearGalPreviousImage();
  } else if (state.previousImagePath && !timeline?.beats.some(beat => beat.imagePath === state.previousImagePath)) {
    clearGalPreviousImage();
  }
}

watch(galCurrentTimeline, syncDisplayed, { flush: 'sync' });
onFloorRefresh(messageId => {
  if (state.open && session && (messageId === undefined || messageId === session.messageId)) state.revision++;
});

function adjacent(direction: 'prev' | 'next', skipUser = false): number | undefined {
  void state.revision;
  void floorStageState.revision;
  if (!state.open || !session || !locked(session)) return;
  const chat = tryGetStContext()?.chat ?? [];
  const step = direction === 'next' ? 1 : -1;
  for (let i = session.messageId + step; i >= 0 && i < chat.length; i += step) {
    const message = chat[i];
    if (isVisibleMessage(message) && !(skipUser && message.is_user) &&
      cleanMessageText(message.mes, settings.textCleaning).cleanedText.trim()) return i;
  }
}
export const galCanPrevFloor = computed(() => adjacent('prev') !== undefined);
export const galCanNextFloor = computed(() => adjacent('next') !== undefined);

export class GalImageLoadError extends Error {
  constructor(cause: unknown) {
    super('图片加载失败，请重试或继续文字阅读', { cause });
    this.name = 'GalImageLoadError';
  }
}

type ImageLoader = (url: string, signal: AbortSignal) => Promise<void>;
const loadImage: ImageLoader = (url, signal) => new Promise((resolve, reject) => {
  const img = new Image();
  const finish = (error?: unknown) => {
    signal.removeEventListener('abort', cancel);
    img.onload = img.onerror = null;
    if (error) reject(error);
    else resolve();
  };
  const cancel = () => {
    finish(signal.reason);
    img.removeAttribute('src');
  };
  signal.addEventListener('abort', cancel, { once: true });
  img.onload = async () => {
    try { await img.decode?.(); finish(); }
    catch (error) { finish(error); }
  };
  img.onerror = () => finish(new Error('无法读取图片'));
  img.src = url;
});
let preloader = loadImage;
export function setImagePreloaderForTesting(loader?: ImageLoader | null): void {
  preloader = loader ?? loadImage;
  session?.decoded.clear();
}

async function decode(s: Session, path: string, signal: AbortSignal) {
  signal.throwIfAborted();
  if (s.decoded.has(path)) return;
  await preloader(path, signal);
  signal.throwIfAborted();
  s.decoded.add(path);
}

function clearBuild(s: Session) {
  s.buildTask = undefined;
  state.buildingScriptMode = null;
}

function cancelPending(s: Session) {
  s.request?.abort();
  s.image?.abort();
  s.warm?.abort();
  clearBuild(s);
  state.imageLoading = false;
}

function restoreSilentPreview(s: Session, targetIndex: number): void {
  const timeline = galCurrentTimeline.value;
  if (!timeline?.lines.length) {
    closeGalStage();
    toast.info('当前楼层没有可放映的句子');
    return;
  }
  const line = timeline.lines[clampLine(targetIndex, timeline)]!;
  if (state.imageError) s.skippedBeat = line.beatId ?? undefined;
  commit(s, line, 'ready');
  const targetPath = imagePath(s, line);
  if (targetPath && !s.decoded.has(targetPath)) {
    const controller = s.image = new AbortController();
    const expectedLineId = line.segment.id;
    const expectedBeatId = line.beatId;
    void decode(s, targetPath, controller.signal).then(() => {
      if (controller.signal.aborted || !current(s)) return;
      const liveLine = displayed.value;
      if (!liveLine || liveLine.segment.id !== expectedLineId || liveLine.beatId !== expectedBeatId) return;
      const liveTimeline = galCurrentTimeline.value;
      const mapped = liveTimeline && matchLine(liveTimeline, liveLine);
      if (!mapped || imagePath(s, mapped) !== targetPath) return;
      commit(s, mapped, state.status === 'playing' ? 'playing' : 'ready');
    }).catch(() => {});
  }
}

function returnToPreview(s: Session) {
  const targetIndex = state.pendingLineIndex ?? state.currentLineIndex;
  s.voiceRequested = false;
  if (!displayed.value) return restoreSilentPreview(s, targetIndex);
  state.pendingLineIndex = null;
  state.status = 'ready';
}

function begin(s: Session, index: number, voice: boolean): AbortSignal {
  cancelPending(s);
  s.request = new AbortController();
  s.voiceRequested = voice;
  s.singleEnded = false;
  Object.assign(state, { pendingLineIndex: index, imageError: null, errorMessage: null, status: 'buffering' });
  return s.request.signal;
}

function imagePath(s: Session, line: GalLine) {
  if (s.skippedBeat === line.beatId) return null;
  return galCurrentTimeline.value?.beats[line.beatIndex]?.imagePath ?? null;
}

async function prepareImage(s: Session, line: GalLine, signal: AbortSignal, warmNext: boolean) {
  const path = imagePath(s, line);
  state.pendingLineIndex = line.index;
  state.status = 'buffering';
  state.imageLoading = !!path && path !== state.displayedImagePath && !s.decoded.has(path);
  if (state.imageLoading) {
    // The audio gate and the stage can be cancelled independently (e.g. close with stopAudio: false).
    s.image = new AbortController();
    signal = AbortSignal.any([signal, s.image.signal]);
  }
  const decoding = path && state.imageLoading ? decode(s, path, signal) : undefined;
  if (warmNext) {
    s.warm?.abort();
    const next = galCurrentTimeline.value?.beats[line.beatIndex + 1]?.imagePath;
    if (next && next !== path) {
      s.warm = new AbortController();
      // A speculative failure is retried and reported only if this beat becomes the target.
      void decode(s, next, s.warm.signal).catch(() => {});
    }
  }
  if (!decoding) return;
  try {
    await decoding;
  } catch (cause) {
    signal.throwIfAborted();
    const error = new GalImageLoadError(cause);
    if (current(s)) Object.assign(state, { imageError: error.message, status: 'error' });
    throw error;
  } finally {
    if (!signal.aborted && current(s)) {
      s.image = undefined;
      state.imageLoading = false;
    }
  }
}

function commit(s: Session, line: GalLine, status: 'ready' | 'playing') {
  const timeline = galCurrentTimeline.value;
  syncDisplayed(timeline);
  const mapped = timeline && matchLine(timeline, line);
  const target = mapped && imagePath(s, mapped);
  const path = target && s.decoded.has(target) ? target : null;
  if (mapped) line = mapped;
  if (line.beatId !== s.skippedBeat) s.skippedBeat = undefined;
  displayed.value = snapshotLine(line);
  Object.assign(state, { currentLineIndex: line.index, pendingLineIndex: null, displayedBeatIndex: line.beatIndex,
    previousImagePath: !path ? null : path === state.displayedImagePath ? state.previousImagePath : state.displayedImagePath,
    displayedImagePath: path, imageLoading: false, imageError: null, errorMessage: null, status });
}

function stopOwned(s: Session) {
  if (getActiveVoiceSessionId() === s.id) stop();
}

export function closeGalStage(options: { stopAudio?: boolean } = {}): void {
  const s = session;
  session = undefined;
  displayed.value = null;
  if (s) {
    cancelPending(s);
    if (options.stopAudio !== false) stopOwned(s);
  }
  Object.assign(state, initialState(), { revision: state.revision + 1 });
}

function initialMode(): GalPlayMode {
  try { assertVoiceSynthesisReady(); return 'voice'; }
  catch { return 'read'; }
}

function clampLine(index: number, timeline: GalFloorTimeline) {
  return Math.min(timeline.lines.length - 1, Math.max(0, Number.isFinite(index) ? Math.trunc(index) : 0));
}

async function open(options: GalOpenOptions, adjacentFloor = false): Promise<boolean> {
  const context = tryGetStContext(), chatId = context && getChatId(context);
  const message = context?.chat?.[options.messageId];
  if (!chatId || (options.chatId !== undefined && options.chatId !== chatId) || !isVisibleMessage(message) ||
    (options.swipeId !== undefined && options.swipeId !== getSwipeId(message)) ||
    !cleanMessageText(message.mes, settings.textCleaning).cleanedText.trim()) {
    toast.info('当前楼层没有可放映的正文或已切换分支');
    return false;
  }
  const preferences = adjacentFloor
    ? { playMode: state.playMode, playbackRate: state.playbackRate, autoAdvance: state.autoAdvance,
        autoContinueNextFloor: state.autoContinueNextFloor, imageFit: state.imageFit }
    : { playMode: initialMode(), playbackRate: settings.ttsPlaybackRate ?? 1,
        autoContinueNextFloor: !!settings.ttsAutoContinueNextFloor };
  const allowSynthesize = adjacentFloor ? session?.allowSynthesize : undefined;
  const lastSeenPlaylistId = getActiveVoicePlaylistId();
  closeGalStage({ stopAudio: false });
  invalidatePendingVoicePlayback();
  closeSettings();
  closeLightbox();
  closeIllustrationStudioModal();
  closeStoryboardModal();
  closeComicViewerModal();
  exitAnnotationMode();
  const s: Session = session = { id: 'gal:' + ++token, chatId, messageId: options.messageId, messageRef: message,
    swipeId: getSwipeId(message), expectedText: message.mes, sourceHash: computeVoiceSourceHash(message, settings.textCleaning),
    decoded: new Set(), ownsPlayer: false, lastSeenPlaylistId, voiceRequested: false, singleEnded: false, allowSynthesize };
  try {
    Object.assign(state, preferences, { chatId, messageId: s.messageId, swipeId: s.swipeId,
      sourceHash: s.sourceHash, status: 'ready', revision: state.revision + 1, open: true });
    const timeline = galCurrentTimeline.value;
    if (!timeline?.lines.length) {
      closeGalStage();
      toast.info('当前楼层没有可放映的句子');
      return false;
    }
    const index = clampLine(options.startLineIndex ?? 0, timeline);
    state.currentLineIndex = index;
    if (options.autoPlay === true && state.playMode === 'voice' && !timeline.isPreviewScript) {
      const signal = begin(s, index, true);
      await prepareImage(s, timeline.lines[index]!, signal, false);
      if (!signal.aborted && current(s)) await playGalFromLine(index, { allowSynthesize });
    } else {
      await jumpToGalLine(index, { autoplay: false });
      if (options.autoPlay === true && current(s) && state.playMode === 'voice' && timeline.isPreviewScript) {
        toast.info(new MissingVoiceScriptError(timeline.isScriptStale ? 'stale' : 'missing').message);
      }
    }
    return current(s);
  } catch (error) {
    if (!current(s)) return false;
    if (error instanceof GalImageLoadError || (error instanceof DOMException && error.name === 'AbortError')) return true;
    if (error instanceof MissingVoiceScriptError) {
      toast.info(error.message);
      await jumpToGalLine(state.currentLineIndex, { autoplay: false });
      return current(s);
    }
    closeGalStage();
    toast.error(error instanceof Error ? error.message : String(error));
    return false;
  }
}

export function openGalStage(options: GalOpenOptions): Promise<boolean> {
  return open(options);
}

function atEnd() {
  state.status = 'ended';
  state.pendingLineIndex = null;
  toast.info('已放映至本楼末尾');
}

async function finished(s: Session) {
  if (!current(s)) return;
  if (state.currentLineIndex + 1 < (galCurrentTimeline.value?.lines.length ?? 0)) {
    if (state.autoAdvance) return playGalFromLine(state.currentLineIndex + 1, { allowSynthesize: s.allowSynthesize });
    s.singleEnded = true;
    state.status = 'paused';
    return;
  }
  state.status = 'ended';
  if (state.autoAdvance && state.autoContinueNextFloor) {
    const id = adjacent('next', true);
    const message = id === undefined ? undefined : tryGetStContext()?.chat?.[id];
    const script = message && getCommittedVoiceScript(message);
    if (message && script && script.sourceHash === computeVoiceSourceHash(message, settings.textCleaning) &&
      filterPlayableSegments(script).length) {
      await goToAdjacentGalFloor('next', { autoPlay: true, skipUser: true });
    } else atEnd();
  }
}

function voiceLine(s: Session, id: string) {
  if (!current(s) || !s.voiceRequested || getActiveVoiceSessionId() !== s.id) return;
  return galCurrentTimeline.value?.lines.find(line => line.segment.id === id);
}

export function playGalFromLine(lineIndex = state.pendingLineIndex ?? state.currentLineIndex,
  options: { buildScriptMode?: TtsScriptMode; allowSynthesize?: boolean } = {}): Promise<void> {
  const s = session;
  if (!current(s)) return Promise.resolve();
  const mode = options.allowSynthesize === false ? undefined : options.buildScriptMode;
  if (mode && s.buildTask && state.buildingScriptMode === mode) return s.buildTask;
  s.allowSynthesize = options.allowSynthesize;
  const task = playLine(s, lineIndex, mode);
  if (mode && state.buildingScriptMode === mode) s.buildTask = task;
  return task;
}

async function playLine(s: Session, lineIndex: number, buildScriptMode?: TtsScriptMode): Promise<void> {
  if (settings.ttsEnabled === false) {
    toast.info('全局语音已关闭');
    return;
  }
  state.playMode = 'voice';
  let timeline = galCurrentTimeline.value;
  if (!timeline?.lines.length) return;
  let line = timeline.lines[clampLine(lineIndex, timeline)]!;
  if (timeline.isPreviewScript && !buildScriptMode) {
    throw new MissingVoiceScriptError(timeline.isScriptStale ? 'stale' : 'missing');
  }
  if (getActiveVoiceSessionId() === s.id) pause();
  const signal = begin(s, line.index, true);
  const { messageId, messageRef, swipeId, chatId, expectedText } = s;
  const target = { messageRef, swipeId, chatId, expectedText, signal };
  try {
    if (timeline.isPreviewScript && buildScriptMode) {
      state.buildingScriptMode = buildScriptMode;
      const built = await confirmAndEnsureVoiceScript(messageId, { ...target, mode: buildScriptMode,
        forceRebuild: !!getCommittedVoiceScript(messageRef, swipeId), requireSynthesisReady: true });
      if (signal.aborted || !current(s)) return;
      clearBuild(s);
      if (!built) return returnToPreview(s);
      state.revision++;
      timeline = galCurrentTimeline.value;
      if (!timeline?.lines.length || timeline.isPreviewScript) throw new MissingVoiceScriptError('stale');
      line = matchLine(timeline, line) ?? timeline.lines[clampLine(line.index, timeline)]!;
      state.pendingLineIndex = line.index;
    }
    await playMessageVoice(messageId, { ...target, sessionId: s.id, startSegmentId: line.segment.id,
      allowSynthesize: s.allowSynthesize,
      playbackRate: () => state.playbackRate,
      singleSegment: !state.autoAdvance, shouldAdvance: () => session === s && state.autoAdvance,
      beforeSegmentPlay: async (id, _index, gate) => {
        const targetLine = voiceLine(s, id);
        if (!targetLine) throw new DOMException('放映会话已失效', 'AbortError');
        await prepareImage(s, targetLine, gate, true);
        gate.throwIfAborted();
        if (!voiceLine(s, id)) throw new DOMException('放映会话已失效', 'AbortError');
      },
      onSegmentPlaying: id => {
        const playing = voiceLine(s, id);
        if (playing) commit(s, playing, 'playing');
      },
      onFinished: () => finished(s),
    });
  } catch (error) {
    if (signal.aborted || !current(s) || error instanceof GalImageLoadError) return;
    if (state.buildingScriptMode) {
      clearBuild(s);
      s.voiceRequested = false;
      state.pendingLineIndex = null;
    }
    if (error instanceof DOMException && error.name === 'AbortError') return returnToPreview(s);
    state.status = 'error';
    state.errorMessage = playbackError(s, error instanceof Error ? error.message : String(error));
    if (error instanceof MissingVoiceScriptError) throw error;
    toast.error(state.errorMessage);
  }
}

function playbackError(s: Session, message: string | null) {
  if (s.allowSynthesize === false && /全局语音已关闭|音频/.test(message ?? '')) return '音频缺失或无法播放，请返回备场检查并补齐语音';
  return message ?? '播放失败';
}

// The player alone signals audible progress. A loading target can be many seconds ahead of the scene.
watch(() => [player.status, player.currentSegmentId] as const, ([status, id]) => {
  const s = session;
  if (!s) return;
  if (status === 'idle' || status === 'error') {
    if (!s.ownsPlayer) return;
    s.ownsPlayer = false;
    s.warm?.abort();
    state.imageLoading = false;
    if (status === 'error') {
      state.status = 'error';
      if (!state.imageError) state.errorMessage = playbackError(s, player.errorMessage);
    } else {
      state.pendingLineIndex = null;
      state.status = 'ready';
    }
    return;
  }
  const playlistId = getActiveVoicePlaylistId();
  if (getActiveVoiceSessionId() !== s.id) {
    if (playlistId !== 0 && playlistId !== s.lastSeenPlaylistId) closeGalStage({ stopAudio: false });
    return;
  }
  s.lastSeenPlaylistId = playlistId;
  s.ownsPlayer = true;
  if (status === 'paused') {
    s.warm?.abort();
    state.imageLoading = false;
    state.status = 'paused';
  } else if (status === 'playing' && state.status === 'paused' && player.activeSegmentId === id) {
    // Resuming a pause between sentences keeps the last audible line.
    state.status = 'playing';
  } else if (status === 'loading') {
    state.status = 'buffering';
    if (id) state.pendingLineIndex = voiceLine(s, id)?.index ?? null;
  }
}, { flush: 'sync' });

export function pauseGal(): void {
  const s = session;
  if (!current(s) || !s.voiceRequested || !['playing', 'buffering'].includes(state.status)) return;
  const building = state.buildingScriptMode !== null;
  s.voiceRequested = false;
  cancelPending(s);
  if (building) return returnToPreview(s);
  if (getActiveVoiceSessionId() === s.id) pause();
  state.status = 'paused';
}

export async function resumeGal(): Promise<void> {
  const s = session;
  if (!current(s)) return;
  const target = state.pendingLineIndex ?? state.currentLineIndex;
  if (!s.singleEnded && getActiveVoiceSessionId() === s.id && player.status === 'paused' &&
    galCurrentTimeline.value?.lines[target]?.segment.id === player.currentSegmentId) {
    s.voiceRequested = true;
    return resume();
  }
  await playGalFromLine(s.singleEnded ? state.currentLineIndex + 1 : target, { allowSynthesize: s.allowSynthesize });
}

export async function toggleGalPlayPause(): Promise<void> {
  if (state.status === 'playing' || (state.status === 'buffering' && session?.voiceRequested)) pauseGal();
  else await resumeGal();
}

export async function jumpToGalLine(lineIndex: number, options: { autoplay?: boolean } = {}): Promise<void> {
  const s = session;
  if (!current(s)) return;
  const timeline = galCurrentTimeline.value;
  const line = timeline?.lines[lineIndex];
  if (!line) return;
  const autoplay = options.autoplay ?? (s.voiceRequested && (state.status === 'playing' || state.status === 'buffering'));
  if (state.playMode === 'voice' && autoplay) return playGalFromLine(line.index, { allowSynthesize: s.allowSynthesize });
  stopOwned(s);
  const signal = begin(s, line.index, false);
  try {
    await prepareImage(s, line, signal, false);
    if (!signal.aborted && current(s)) commit(s, line, 'ready');
  } catch (error) {
    if (!signal.aborted && !(error instanceof GalImageLoadError)) throw error;
  }
}

export async function jumpToGalBeat(beatIndex: number, options?: { autoplay?: boolean }): Promise<void> {
  const beat = galCurrentTimeline.value?.beats[beatIndex];
  if (beat) await jumpToGalLine(beat.firstSegmentIndex, options);
}

export async function advanceGalLine(): Promise<void> {
  const s = session;
  if (!current(s)) return;
  const next = (state.pendingLineIndex ?? state.currentLineIndex) + 1;
  if (galCurrentTimeline.value?.lines[next]) return jumpToGalLine(next);
  if (state.pendingLineIndex !== null) return;
  if (s.voiceRequested && state.playMode === 'voice' && state.status === 'playing') {
    stopOwned(s);
    return finished(s);
  }
  if (state.status === 'paused') stopOwned(s);
  if (state.autoContinueNextFloor && await goToAdjacentGalFloor('next', { skipUser: true })) return;
  if (current(s)) atEnd();
}

export async function prevGalLine(): Promise<void> {
  await jumpToGalLine((state.pendingLineIndex ?? state.currentLineIndex) - 1);
}

export async function retryGalImageLoad(): Promise<void> {
  if (!state.imageError || state.pendingLineIndex === null) return;
  await jumpToGalLine(state.pendingLineIndex, { autoplay: session?.voiceRequested });
}

export async function continueWithoutGalImage(): Promise<void> {
  if (!session || !state.imageError || state.pendingLineIndex === null) return;
  session.skippedBeat = galCurrentTimeline.value?.lines[state.pendingLineIndex]?.beatId ?? undefined;
  await retryGalImageLoad();
}

export function setGalPlayMode(mode: GalPlayMode): void {
  const s = session;
  if (!current(s) || state.playMode === mode) return;
  state.playMode = mode;
  if (mode === 'read') {
    const targetIndex = state.pendingLineIndex ?? state.currentLineIndex;
    stopOwned(s);
    cancelPending(s);
    s.voiceRequested = s.singleEnded = false;
    if (!displayed.value) return restoreSilentPreview(s, targetIndex);
    Object.assign(state, { status: 'ready', pendingLineIndex: null, imageError: null, errorMessage: null });
  }
}
export function setGalPlaybackRate(rate: number): void {
  if (!session || !Number.isFinite(rate)) return;
  setPlaybackRate(rate);
  state.playbackRate = player.playbackRate;
}
export function toggleGalAutoAdvance(): void { state.autoAdvance = !state.autoAdvance; }
export function toggleGalAutoContinueNextFloor(): void { state.autoContinueNextFloor = !state.autoContinueNextFloor; }
export function toggleGalImageFit(): void { state.imageFit = state.imageFit === 'contain' ? 'cover' : 'contain'; }
export function toggleGalUiHidden(force?: boolean): void { state.uiHidden = force ?? !state.uiHidden; }
export function toggleGalHistory(force?: boolean): void { state.historyOpen = force ?? !state.historyOpen; }

export async function goToAdjacentGalFloor(direction: 'prev' | 'next',
  options: { autoPlay?: boolean; skipUser?: boolean } = {}): Promise<boolean> {
  if (!current(session)) return false;
  const messageId = adjacent(direction, options.skipUser);
  if (messageId === undefined) return false;
  return open({ messageId, chatId: state.chatId, autoPlay: options.autoPlay }, true);
}

export function syncGalSessionOnChatMutation(reason: 'chat_changed' | 'message_deleted' | 'message_mutated' | 'swipe_deleted',
  messageId?: number): void {
  if (!session) return;
  if (reason === 'chat_changed' || reason === 'message_deleted' || messageId === undefined ||
    messageId === session.messageId || !locked(session)) closeGalStage();
  else state.revision++;
}
