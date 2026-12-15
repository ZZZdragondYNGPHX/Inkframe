import { reactive, toRaw } from 'vue';
import { audioPlayerState } from '../audio/player';
import { isVisibleMessage } from '../core/continuity';
import type { FloorStageViewMode, InkframeSettings, SpeechEmotion, SpeechSegmentKind, TtsScriptMode } from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import { settings } from './settings';

export interface VoiceSegmentEditDraft {
  segmentId: string;
  kind: SpeechSegmentKind;
  speaker: string;
  emotion: SpeechEmotion;
  direction: string;
  pauseAfterMs: number;
  spokenText: string;
  expressiveText: string;
  expressiveTextEdited?: boolean;
  expressiveTextEditVersion?: number;
}
export interface VoicePregenError { message: string; token: number }
type Position = { left: number; top: number };
type LocateTarget = { chatId: string; messageId: number; swipeId: string; segmentId: string | null };
export interface FloorStageState {
  viewModeByFloor: Record<string, FloorStageViewMode>;
  scriptModeByFloor: Record<string, TtsScriptMode>;
  drafts: Record<string, VoiceSegmentEditDraft>;
  pregenErrors: Record<string, VoicePregenError>;
  pregenTokens: Record<string, number>;
  karaokeFollowing: boolean;
  locateRequest: (LocateTarget & { seq: number }) | null;
  miniPlayerView: 'mini' | 'button';
  miniPlayerPosition: Position | null;
  quickAvatarModal: { open: boolean; speakerName: string; messageId: number | null; existingCardId?: string };
  revision: number;
}

const prefix = 'inkframe:voice-workbench:mini-';
function read(key: string) {
  try { return localStorage.getItem(prefix + key); }
  catch { return null; }
}
function save(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(prefix + key);
    else localStorage.setItem(prefix + key, value);
  } catch { /* Storage may be disabled. Keep this device preference in memory. */ }
}
function position(pos: Position | null): Position | null {
  return pos && Number.isFinite(pos.left) && Number.isFinite(pos.top) ? { left: pos.left, top: pos.top } : null;
}
function readPosition() {
  try { return position(JSON.parse(read('pos') ?? 'null')); }
  catch { return null; }
}
const emptyModal = () => ({ open: false, speakerName: '', messageId: null });
export const floorStageState = reactive<FloorStageState>({
  viewModeByFloor: {}, scriptModeByFloor: {}, drafts: {}, pregenErrors: {}, pregenTokens: {},
  karaokeFollowing: true, locateRequest: null, quickAvatarModal: emptyModal(), revision: 0,
  miniPlayerView: read('view') === 'button' ? 'button' : 'mini', miniPlayerPosition: readPosition(),
});
const state = floorStageState;
const identities = new WeakMap<STMessage, string>();
let nextIdentity = 0, pregenToken = 0, locateSeq = 0;
let locateMessage: STMessage | undefined;
let modalTarget: { message: STMessage; chatId: string; swipeId: string } | undefined;

function identity(message: STMessage) {
  const raw = toRaw(message);
  let id = identities.get(raw);
  if (!id) {
    id = String(++nextIdentity);
    identities.set(raw, id);
  }
  return id;
}
type Key = [chatId: string, identity: string, swipeId: string, segmentId?: string];
export function floorStageKey(chatId: string, message: STMessage, swipeId: string) {
  return JSON.stringify([chatId, identity(message), swipeId]);
}
export function floorSegmentDraftKey(chatId: string, message: STMessage, swipeId: string, segmentId: string) {
  return JSON.stringify([chatId, identity(message), swipeId, segmentId]);
}
type StageSettings = Pick<InkframeSettings, 'floorStageEnabled' | 'floorStageTheaterByDefault' | 'ttsEnabled'>;
export interface FloorViewResolveOptions {
  hasVoiceScript?: boolean;
  isPlayingFloor?: boolean;
}
export function resolveDefaultFloorViewMode(config: StageSettings, options?: FloorViewResolveOptions): FloorStageViewMode {
  if (config.floorStageEnabled === false) return 'raw';
  if (config.ttsEnabled === false) return 'story';
  if (config.floorStageTheaterByDefault || options?.hasVoiceScript || options?.isPlayingFloor) return 'theater';
  return 'story';
}
export function getFloorViewMode(
  chatId: string,
  message: STMessage,
  swipeId: string,
  config: StageSettings = settings,
  options?: FloorViewResolveOptions,
): FloorStageViewMode {
  if (config.floorStageEnabled === false) return 'raw';
  const manual = state.viewModeByFloor[floorStageKey(chatId, message, swipeId)];
  if (manual) return manual === 'theater' && config.ttsEnabled === false ? 'story' : manual;
  return resolveDefaultFloorViewMode(config, options);
}
export function setFloorViewMode(chatId: string, message: STMessage, swipeId: string, mode: FloorStageViewMode | null) {
  const key = floorStageKey(chatId, message, swipeId);
  if (mode) state.viewModeByFloor[key] = mode;
  else delete state.viewModeByFloor[key];
}
export function setFloorStageScriptMode(chatId: string, message: STMessage, swipeId: string, mode: TtsScriptMode) {
  state.scriptModeByFloor[floorStageKey(chatId, message, swipeId)] = mode;
}
export function setFloorSegmentDraft(key: string, draft: VoiceSegmentEditDraft | null) {
  if (draft) state.drafts[key] = draft;
  else delete state.drafts[key];
}
export function clearFloorStageDrafts(chatId: string, message: STMessage, swipeId: string, keep?: ReadonlySet<string>) {
  const id = identity(message);
  for (const key of Object.keys(state.drafts)) {
    const [owner, floor, swipe, segmentId] = JSON.parse(key) as Key;
    if (owner === chatId && floor === id && swipe === swipeId && !keep?.has(segmentId!)) delete state.drafts[key];
  }
}
export function beginFloorStagePregen(chatId: string, message: STMessage, swipeId: string): number {
  const key = floorStageKey(chatId, message, swipeId);
  delete state.pregenErrors[key];
  const token = ++pregenToken;
  state.pregenTokens[key] = token;
  return token;
}
function takePregen(token: number) {
  const key = Object.keys(state.pregenTokens).find(key => state.pregenTokens[key] === token);
  if (key) delete state.pregenTokens[key];
  return key;
}
export function finishFloorStagePregen(token: number) {
  const key = takePregen(token);
  if (key) delete state.pregenErrors[key];
}
export function failFloorStagePregen(token: number, message: string): string | null {
  const key = takePregen(token);
  if (!key) return null;
  state.pregenErrors[key] = { message, token };
  return key;
}
export function setKaraokeFollowing(enabled: boolean) { state.karaokeFollowing = enabled; }
export function requestLocatePlayingSegment(target?: LocateTarget) {
  const { chatId, messageId, swipeId } = target ?? audioPlayerState;
  const segmentId = target ? target.segmentId : audioPlayerState.currentSegmentId;
  if (messageId === null || messageId < 0) return;
  const context = tryGetStContext();
  const message = context?.chat?.[messageId];
  if (!context || getChatId(context) !== chatId || !isVisibleMessage(message) || getSwipeId(message) !== swipeId) return;
  locateMessage = message;
  state.locateRequest = { seq: ++locateSeq, chatId, messageId, swipeId, segmentId };
}
export function openQuickAvatarModal(speakerName: string, messageId: number | null = null, existingCardId?: string) {
  const context = tryGetStContext();
  const message = messageId === null ? undefined : context?.chat?.[messageId];
  modalTarget = context && message ? { chatId: getChatId(context), message, swipeId: getSwipeId(message) } : undefined;
  state.quickAvatarModal = { open: true, speakerName, messageId, existingCardId };
}
export function closeQuickAvatarModal() {
  modalTarget = undefined;
  state.quickAvatarModal = emptyModal();
}
export function setStageMiniPlayerView(view: FloorStageState['miniPlayerView']) {
  state.miniPlayerView = view;
  save('view', view);
}
export function setStageMiniPlayerPosition(pos: Position | null) {
  state.miniPlayerPosition = position(pos);
  save('pos', state.miniPlayerPosition && JSON.stringify(state.miniPlayerPosition));
}
function entriesByFloor() {
  return [state.viewModeByFloor, state.scriptModeByFloor, state.drafts, state.pregenErrors, state.pregenTokens];
}
function clearLocate() {
  locateMessage = undefined;
  state.locateRequest = null;
}
export function syncFloorStageOnFloorChange(chatId: string, _messageId?: number) {
  const context = tryGetStContext();
  if (!context || getChatId(context) !== chatId) return;
  const visible = new Map<string, number>();
  context.chat?.forEach((message, index) => { if (isVisibleMessage(message)) visible.set(identity(message), index); });
  for (const entries of entriesByFloor()) {
    for (const key of Object.keys(entries)) {
      const [owner, id] = JSON.parse(key) as Key;
      if (owner === chatId && !visible.has(id)) delete entries[key];
    }
  }
  if (modalTarget) {
    const index = visible.get(identity(modalTarget.message));
    if (index === undefined || modalTarget.chatId !== chatId || getSwipeId(modalTarget.message) !== modalTarget.swipeId) closeQuickAvatarModal();
    else state.quickAvatarModal.messageId = index;
  }
  if (locateMessage && state.locateRequest) {
    const index = visible.get(identity(locateMessage));
    if (index === undefined || state.locateRequest.chatId !== chatId || getSwipeId(locateMessage) !== state.locateRequest.swipeId) clearLocate();
    else state.locateRequest.messageId = index;
  }
  state.revision++;
}
export function syncFloorStageOnSwipeDeleted(chatId: string, message: STMessage, deletedSwipeId: number, newSwipeId: number) {
  const id = identity(message);
  const shifted = (swipe: string) => Number(swipe) === deletedSwipeId ? null :
    Number(swipe) > deletedSwipeId ? String(Number(swipe) - 1) : swipe;
  for (const entries of entriesByFloor()) {
    // Remove all old keys before inserting moved entries, regardless of insertion order.
    const moves: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(entries)) {
      const parts = JSON.parse(key) as Key;
      if (parts[0] !== chatId || parts[1] !== id || !/^(0|[1-9]\d*)$/.test(parts[2])) continue;
      const next = shifted(parts[2]);
      if (next === parts[2]) continue;
      delete entries[key];
      if (next !== null) {
        parts[2] = next;
        moves[JSON.stringify(parts)] = value;
      }
    }
    Object.assign(entries, moves);
  }
  if (modalTarget?.chatId === chatId && identity(modalTarget.message) === id) {
    if (shifted(modalTarget.swipeId) !== String(newSwipeId)) closeQuickAvatarModal();
    else modalTarget.swipeId = String(newSwipeId);
  }
  if (state.locateRequest?.chatId === chatId && locateMessage && identity(locateMessage) === id) {
    if (shifted(state.locateRequest.swipeId) !== String(newSwipeId)) clearLocate();
    else state.locateRequest.swipeId = String(newSwipeId);
  }
  state.revision++;
}
export function resetFloorStageState() {
  clearLocate();
  closeQuickAvatarModal();
  Object.assign(state, { viewModeByFloor: {}, scriptModeByFloor: {}, drafts: {}, pregenErrors: {}, pregenTokens: {}, karaokeFollowing: true });
  state.revision++;
}
