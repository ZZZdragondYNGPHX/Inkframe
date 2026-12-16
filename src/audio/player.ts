import { reactive } from 'vue';
import type { SpeechEmotion } from '../core/types';

interface PlayerState {
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'error';
  chatId: string;
  messageId: number | null;
  swipeId: string;
  segmentIds: string[];
  currentIndex: number;
  currentSegmentId: string | null;
  activeIndex: number;
  activeSegmentId: string | null;
  currentSpeaker: string;
  currentText: string;
  currentEmotion: SpeechEmotion;
  currentTime: number;
  duration: number;
  playbackRate: number;
  errorMessage: string | null;
  autoplayBlocked: boolean;
  prefetchingSegmentIds: string[];
}

function initialState(): PlayerState {
  return { status: 'idle', chatId: '', messageId: null, swipeId: '', segmentIds: [], currentIndex: -1,
    currentSegmentId: null, activeIndex: -1, activeSegmentId: null, currentSpeaker: '', currentText: '', currentEmotion: 'neutral',
    currentTime: 0, duration: 0, playbackRate: 1, errorMessage: null, autoplayBlocked: false, prefetchingSegmentIds: [] };
}
export const audioPlayerState = reactive(initialState());
const state = audioPlayerState;

type AudioSource = { url: string; revokeOnDone?: boolean };
export interface PlaylistOptions {
  sessionId?: string;
  chatId: string;
  messageId: number;
  swipeId: string;
  segments: Array<{ id: string; speaker: string; text: string; emotion: SpeechEmotion; pauseAfterMs?: number }>;
  startIndex?: number;
  playbackRate?: number;
  prefetchCount?: number;
  validate?: () => void;
  resolveAudio: (segmentId: string, signal: AbortSignal) => Promise<AudioSource>;
  beforeSegmentPlay?: (segmentId: string, index: number, signal: AbortSignal) => Promise<void> | void;
  onSegmentPlaying?: (segmentId: string, index: number) => void;
  shouldAdvance?: () => boolean;
  onFinished?: () => void;
  onAutoplayBlocked?: () => void;
}

let factory = () => new Audio();
export function setAudioFactoryForTesting(create?: (() => HTMLAudioElement) | null): void {
  stop();
  factory = create ?? (() => new Audio());
}

interface Slot {
  controller: AbortController;
  promise: Promise<AudioSource>;
  source?: AudioSource;
  pending: boolean;
}

let playlist: PlaylistOptions | undefined;
let playlistSeq = 0, activePlaylistId = 0;
let gate: AbortController | undefined;
export function getPlaylistId(): number {
  return activePlaylistId;
}
export function getPlaylistSessionId(): string | null {
  return playlist?.sessionId ?? null;
}
const slots = new Map<string, Slot>();
let audio: HTMLAudioElement | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let gapUntil = 0, gapRemaining: number | undefined;
let revision = 0, playAttempt = 0;
let frame: number | undefined;

function cancelFrame(): void {
  if (frame !== undefined && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
  frame = undefined;
}

function syncTime(element: HTMLAudioElement) {
  state.currentTime = element.currentTime || 0;
  state.duration = Number.isFinite(element.duration) ? element.duration : 0;
}

function followAudio(element: HTMLAudioElement, attempt: number) {
  if (typeof requestAnimationFrame !== 'function') return;
  const tick = () => {
    if (attempt !== playAttempt || audio !== element || state.status !== 'playing') return;
    syncTime(element);
    if (attempt === playAttempt) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}

function refreshPrefetch(): void {
  state.prefetchingSegmentIds = [...slots].filter(([id, slot]) => id !== state.currentSegmentId && slot.pending).map(([id]) => id);
}

function release(source?: AudioSource) {
  if (source?.revokeOnDone) URL.revokeObjectURL(source.url);
}

function discard(id: string, slot: Slot): void {
  slots.delete(id);
  slot.controller.abort();
  release(slot.source);
}

export function invalidateSegmentAudio(segmentId: string, match?: Partial<Pick<PlaylistOptions, 'chatId' | 'messageId' | 'swipeId'>>): void {
  if (!playlist || (match?.chatId !== undefined && playlist.chatId !== match.chatId) ||
    (match?.messageId !== undefined && playlist.messageId !== match.messageId) ||
    (match?.swipeId !== undefined && playlist.swipeId !== match.swipeId)) return;
  const slot = slots.get(segmentId);
  if (!slot) return;
  if (segmentId === state.currentSegmentId && gapRemaining === undefined && state.status !== 'playing') {
    detach();
    state.status = 'paused';
    state.autoplayBlocked = false;
    state.currentTime = state.duration = 0;
  }
  discard(segmentId, slot);
  refreshPrefetch();
}

function request(list: PlaylistOptions, id: string): Slot {
  const existing = slots.get(id);
  if (existing) return existing;
  const controller = new AbortController();
  const { signal } = controller;
  async function resolve(): Promise<AudioSource> {
    const source = await list.resolveAudio(id, signal);
    // A resolver may finish after being cancelled, including after creating a Blob URL.
    if (signal.aborted) {
      release(source);
      signal.throwIfAborted();
    }
    slot.source = source;
    return source;
  }
  const slot: Slot = { controller, pending: true, promise: resolve() };
  slots.set(id, slot);
  const settled = () => {
    slot.pending = false;
    if (!signal.aborted) refreshPrefetch();
  };
  // Keep a failed prefetch for the foreground consumer. Never retry a paid request implicitly.
  void slot.promise.then(settled, settled);
  return slot;
}

function detach(): void {
  cancelFrame();
  revision++;
  playAttempt++;
  gate?.abort();
  gate = undefined;
  clearTimeout(timer);
  timer = undefined;
  gapRemaining = undefined;
  if (!audio) return;
  audio.onended = audio.onerror = audio.ontimeupdate = audio.onloadedmetadata = audio.ondurationchange = null;
  audio.pause();
  audio.removeAttribute('src');
  audio = undefined;
}

function teardown(): void {
  playlist = undefined;
  activePlaylistId = 0;
  detach();
  for (const [id, slot] of slots) discard(id, slot);
  state.prefetchingSegmentIds = [];
}

export function stop(): void {
  teardown();
  Object.assign(state, initialState());
}

function fail(error: unknown): void {
  teardown();
  state.activeIndex = -1;
  state.activeSegmentId = null;
  state.autoplayBlocked = false;
  state.errorMessage = error instanceof Error ? error.message : String(error);
  state.status = 'error';
}

function validate(list: PlaylistOptions, propagate: boolean): boolean {
  try {
    list.validate?.();
    return true;
  } catch (error) {
    stop();
    if (propagate) throw error;
    return false;
  }
}

export function stopIfPlaylistInvalid(): void {
  if (playlist) validate(playlist, false);
}

async function startAudio(propagate: boolean): Promise<void> {
  if (!audio || !playlist) return;
  const attempt = ++playAttempt;
  state.autoplayBlocked = false;
  state.status = 'loading';
  if (!validate(playlist, propagate)) return;
  try {
    await audio.play();
    if (attempt === playAttempt) {
      state.status = 'playing';
      state.activeIndex = state.currentIndex;
      state.activeSegmentId = state.currentSegmentId;
      playlist.onSegmentPlaying?.(state.activeSegmentId!, state.activeIndex);
      if (attempt === playAttempt) followAudio(audio, attempt);
    }
  } catch (error) {
    if (attempt !== playAttempt) return;
    if ((error as { name?: string })?.name !== 'NotAllowedError') {
      fail(error);
      if (propagate) throw error;
      return;
    }
    state.autoplayBlocked = true;
    state.status = 'paused';
    playlist.onAutoplayBlocked?.();
  }
}

function canAdvance(list: PlaylistOptions): boolean {
  if (playlist !== list) return false;
  if (state.currentIndex + 1 < list.segments.length && list.shouldAdvance?.() !== false) return true;
  const finished = list.onFinished;
  stop();
  finished?.();
  return false;
}

function waitForNext(list: PlaylistOptions, delay: number): void {
  gapRemaining = delay;
  gapUntil = Date.now() + delay;
  timer = setTimeout(() => {
    if (canAdvance(list)) void next();
  }, delay);
}

function ended(): void {
  const list = playlist;
  if (!list || !canAdvance(list)) return;
  const delay = list.segments[state.currentIndex]!.pauseAfterMs ?? 0;
  detach();
  if (delay > 0) waitForNext(list, delay);
  else void next();
}

async function switchTo(index: number, propagate = false): Promise<void> {
  const list = playlist, segment = list?.segments[index];
  if (!list || !segment || !validate(list, propagate)) return;
  detach();
  const token = revision;
  Object.assign(state, { status: 'loading', currentIndex: index, currentSegmentId: segment.id, currentSpeaker: segment.speaker,
    currentText: segment.text, currentEmotion: segment.emotion, currentTime: 0, duration: 0, autoplayBlocked: false });
  const window = list.segments.slice(index, index + 1 + Math.max(0, list.prefetchCount ?? 1));
  const needed = new Set(window.map(item => item.id));
  for (const [id, slot] of slots) if (!needed.has(id)) discard(id, slot);
  const handleError = (error: unknown) => {
    if (token !== revision) return;
    fail(error);
    if (propagate) throw error;
  };
  let source: AudioSource;
  try {
    const current = request(list, segment.id);
    for (const item of window.slice(1)) request(list, item.id);
    refreshPrefetch();
    source = await current.promise;
  } catch (error) { return handleError(error); }
  if (token !== revision || !validate(list, propagate)) return;
  if (list.beforeSegmentPlay) {
    const controller = gate = new AbortController();
    try {
      await list.beforeSegmentPlay(segment.id, index, controller.signal);
    } catch (error) {
      if (controller.signal.aborted || token !== revision) return;
      if ((error as { name?: string })?.name === 'AbortError') return stop();
      return handleError(error);
    } finally {
      if (gate === controller) gate = undefined;
    }
    if (controller.signal.aborted || token !== revision || !validate(list, propagate)) return;
  }
  try {
    const element = audio = factory();
    element.ontimeupdate = element.onloadedmetadata = element.ondurationchange = () => {
      if (token === revision) syncTime(element);
    };
    element.onended = () => { if (token === revision) ended(); };
    element.onerror = () => { if (token === revision) fail(new Error('音频加载或解码失败')); };
    element.src = source.url;
    element.playbackRate = state.playbackRate;
    syncTime(element);
  } catch (error) { return handleError(error); }
  if (state.status !== 'paused') await startAudio(propagate);
}

export async function playPlaylist(options: PlaylistOptions): Promise<void> {
  stop();
  if (!options.segments.length) return;
  playlist = options;
  activePlaylistId = ++playlistSeq;
  Object.assign(state, { chatId: options.chatId, messageId: options.messageId, swipeId: options.swipeId,
    segmentIds: options.segments.map(item => item.id) });
  setPlaybackRate(options.playbackRate ?? 1);
  await switchTo(Math.min(options.segments.length - 1, Math.max(0, Math.trunc(options.startIndex ?? 0))), true);
}

export function pause(): void {
  if (!playlist || state.status === 'paused') return;
  cancelFrame();
  playAttempt++;
  if ((!audio && timer === undefined) || (audio && state.currentSegmentId && !slots.has(state.currentSegmentId))) detach();
  else audio?.pause();
  if (timer !== undefined) {
    clearTimeout(timer);
    timer = undefined;
    gapRemaining = Math.max(0, gapUntil - Date.now());
  }
  state.status = 'paused';
}

export async function resume(): Promise<void> {
  const list = playlist;
  if (!list || state.status !== 'paused' || !validate(list, true)) return;
  if (gapRemaining !== undefined) {
    if (!canAdvance(list)) return;
    state.status = 'playing';
    waitForNext(list, gapRemaining);
  } else if (audio) {
    await startAudio(false);
  } else if (state.currentSegmentId) {
    await switchTo(state.currentIndex);
  }
}

export function seek(seconds: number): void {
  if (!audio || !Number.isFinite(seconds)) return;
  audio.currentTime = Math.max(0, Math.min(state.duration || Infinity, seconds));
  state.currentTime = audio.currentTime;
}

export async function jumpToSegment(index: number,
  callbacks?: Pick<PlaylistOptions, 'beforeSegmentPlay' | 'onSegmentPlaying' | 'shouldAdvance' | 'onFinished'>): Promise<void> {
  if (playlist && callbacks) Object.assign(playlist, callbacks);
  await switchTo(index, true);
}

export async function next(): Promise<void> {
  if (!playlist) return;
  if (state.currentIndex + 1 >= playlist.segments.length) return stop();
  await switchTo(state.currentIndex + 1);
}

export async function prev(): Promise<void> {
  if (!playlist) return;
  await switchTo(Math.max(0, state.currentIndex - 1));
}

export function setPlaybackRate(rate: number): void {
  if (!Number.isFinite(rate)) return;
  state.playbackRate = Math.max(0.5, Math.min(2, rate));
  if (audio) audio.playbackRate = state.playbackRate;
}
