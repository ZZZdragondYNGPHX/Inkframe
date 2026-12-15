import { reactive } from 'vue';
import { isVisibleMessage } from '../core/continuity';
import type { SpeechEmotion, SpeechSegmentKind, TtsScriptMode } from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';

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
export interface VoiceWorkbenchPosition { left: number; top: number }
export type MiniPlayerViewMode = 'mini' | 'button';
export type VoiceWorkbenchThemeMode = 'auto' | 'light' | 'dark';
export type VoiceWorkbenchMobileTab = 'preview' | 'script';
export interface VoicePregenError {
  message: string;
  token: number;
}
export interface VoiceWorkbenchState {
  open: boolean;
  chatId: string;
  messageId: number | null;
  swipeId: string;
  activeEditSegmentId: string | null;
  drafts: Record<string, VoiceSegmentEditDraft>;
  scriptModeByFloor: Record<string, TtsScriptMode>;
  pregenErrors: Record<string, VoicePregenError>;
  pregenTokens: Record<string, number>;
  floatingCaptionEnabled: boolean;
  themeOverride: VoiceWorkbenchThemeMode;
  position: VoiceWorkbenchPosition | null;
  miniPlayerView: MiniPlayerViewMode;
  miniPlayerPosition: VoiceWorkbenchPosition | null;
  mobileTab: VoiceWorkbenchMobileTab;
  revision: number;
}

const preferencePrefix = 'inkframe:voice-workbench:';
function readPreference(key: string): string | null {
  try { return localStorage.getItem(preferencePrefix + key); }
  catch { return null; }
}
function savePreference(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(preferencePrefix + key);
    else localStorage.setItem(preferencePrefix + key, value);
  } catch { /* Storage may be disabled. Keep the in-memory preference. */ }
}
function readPosition(key: string): VoiceWorkbenchPosition | null {
  try {
    const pos = JSON.parse(readPreference(key) ?? 'null');
    return Number.isFinite(pos?.left) && Number.isFinite(pos?.top) ? { left: pos.left, top: pos.top } : null;
  } catch { return null; }
}

const theme = readPreference('theme');
const miniView = readPreference('mini-view');
export const voiceWorkbenchState = reactive<VoiceWorkbenchState>({
  open: false, chatId: '', messageId: null, swipeId: '', activeEditSegmentId: null,
  drafts: {}, scriptModeByFloor: {}, pregenErrors: {}, pregenTokens: {},
  floatingCaptionEnabled: readPreference('caption') === 'true',
  themeOverride: theme === 'light' || theme === 'dark' ? theme : 'auto',
  position: readPosition('pos'),
  miniPlayerView: miniView === 'button' ? 'button' : 'mini',
  miniPlayerPosition: readPosition('mini-pos'),
  mobileTab: 'preview', revision: 0,
});
const state = voiceWorkbenchState;
let boundMessage: STMessage | undefined;
const messageIdentities = new WeakMap<STMessage, string>();
let nextMessageIdentity = 0;
let nextPregenToken = 0;
let nextExpressiveEditToken = 0;

export function nextExpressiveEditVersion(): number {
  return ++nextExpressiveEditToken;
}

// Floor indices can change. Keep the identity local to the workbench, outside the host's JSONL.
function getMessageIdentity(message: STMessage): string {
  let identity = messageIdentities.get(message);
  if (!identity) {
    identity = String(++nextMessageIdentity);
    messageIdentities.set(message, identity);
  }
  return identity;
}
type WorkbenchKey = [chatId: string, identity: string, swipeId: string, segmentId?: string];
function floorKey(chatId: string, message: STMessage, swipeId: string): WorkbenchKey {
  return [chatId, getMessageIdentity(message), swipeId];
}
export function voiceFloorKey(chatId: string, message: STMessage, swipeId: string): string {
  return JSON.stringify(floorKey(chatId, message, swipeId));
}
export function voiceDraftKey(chatId: string, message: STMessage, swipeId: string, segmentId: string): string {
  return JSON.stringify([...floorKey(chatId, message, swipeId), segmentId]);
}

export function openVoiceWorkbench(messageId: number, options: { chatId?: string; swipeId?: string } = {}): boolean {
  const context = tryGetStContext(), message = context?.chat?.[messageId];
  if (!context || !isVisibleMessage(message)) return false;
  const chatId = getChatId(context), swipeId = getSwipeId(message);
  if ((options.chatId !== undefined && options.chatId !== chatId) ||
    (options.swipeId !== undefined && options.swipeId !== swipeId)) return false;
  if (state.chatId && state.chatId !== chatId) resetVoiceWorkbench();
  if (boundMessage !== message || state.swipeId !== swipeId) state.activeEditSegmentId = null;
  boundMessage = message;
  Object.assign(state, { chatId, messageId, swipeId, open: true });
  state.revision++;
  return true;
}

export function minimizeVoiceWorkbench(targetView: MiniPlayerViewMode = 'mini'): void {
  state.open = false;
  setMiniPlayerView(targetView);
}

export function resetVoiceWorkbench(): void {
  boundMessage = undefined;
  Object.assign(state, { open: false, chatId: '', messageId: null, swipeId: '', activeEditSegmentId: null,
    drafts: {}, scriptModeByFloor: {}, pregenErrors: {}, pregenTokens: {} });
  state.revision++;
}

export function syncVoiceWorkbenchOnFloorChange(chatId: string, _messageId?: number): void {
  if (state.chatId && state.chatId !== chatId) return resetVoiceWorkbench();
  const chat = tryGetStContext()?.chat ?? [];
  if (boundMessage) {
    const index = chat.indexOf(boundMessage);
    if (index < 0 || !isVisibleMessage(boundMessage)) {
      boundMessage = undefined;
      Object.assign(state, { open: false, messageId: null, swipeId: '', activeEditSegmentId: null });
    } else {
      state.messageId = index;
      const swipeId = getSwipeId(boundMessage);
      if (state.swipeId !== swipeId) {
        state.swipeId = swipeId;
        state.activeEditSegmentId = null;
      }
    }
  }
  const visible = new Set<string>();
  for (const message of chat) if (isVisibleMessage(message)) visible.add(getMessageIdentity(message));
  for (const entries of [state.drafts, state.scriptModeByFloor, state.pregenErrors, state.pregenTokens]) {
    for (const key of Object.keys(entries)) {
      const [owner, identity] = JSON.parse(key) as WorkbenchKey;
      if (owner === chatId && !visible.has(identity)) delete entries[key];
    }
  }
  state.revision++;
}

export function syncVoiceWorkbenchOnSwipeDeleted(chatId: string, message: STMessage, deletedSwipeId: number, newSwipeId: number): void {
  if (state.chatId && state.chatId !== chatId) return resetVoiceWorkbench();
  const identity = getMessageIdentity(message);
  for (const entries of [state.drafts, state.scriptModeByFloor, state.pregenErrors, state.pregenTokens]) {
    // Stage moves so a later deletion cannot erase an already shifted entry.
    const moved: Record<string, VoiceSegmentEditDraft | TtsScriptMode | VoicePregenError | number> = {};
    for (const [key, value] of Object.entries(entries)) {
      const parts = JSON.parse(key) as WorkbenchKey;
      if (parts[0] !== chatId || parts[1] !== identity) continue;
      const index = Number(parts[2]);
      if (!Number.isSafeInteger(index) || String(index) !== parts[2] || index < deletedSwipeId) continue;
      delete entries[key];
      if (index > deletedSwipeId) {
        parts[2] = String(index - 1);
        moved[JSON.stringify(parts)] = value;
      }
    }
    Object.assign(entries, moved);
  }
  if (boundMessage === message) {
    if (state.swipeId === String(deletedSwipeId)) state.activeEditSegmentId = null;
    state.swipeId = String(newSwipeId);
  }
  state.revision++;
}

export function setVoiceSegmentDraft(key: string, draft: VoiceSegmentEditDraft | null): void {
  if (draft) state.drafts[key] = draft;
  else delete state.drafts[key];
}
export function clearFloorVoiceDrafts(chatId: string, message: STMessage, swipeId: string,
  preserveSegmentIds?: ReadonlySet<string>): void {
  const identity = getMessageIdentity(message);
  for (const key of Object.keys(state.drafts)) {
    const [chat, id, swipe, segmentId] = JSON.parse(key) as WorkbenchKey;
    if (chat === chatId && id === identity && swipe === swipeId && (!segmentId || !preserveSegmentIds?.has(segmentId))) {
      delete state.drafts[key];
    }
  }
  if (state.chatId === chatId && boundMessage === message && state.swipeId === swipeId &&
    (!state.activeEditSegmentId || !preserveSegmentIds?.has(state.activeEditSegmentId))) {
    state.activeEditSegmentId = null;
  }
}
export function setFloorScriptMode(chatId: string, message: STMessage, swipeId: string, mode: TtsScriptMode): void {
  state.scriptModeByFloor[voiceFloorKey(chatId, message, swipeId)] = mode;
}
function findPregenKeyByToken(token: number): string | undefined {
  for (const [key, activeToken] of Object.entries(state.pregenTokens)) {
    if (activeToken === token) return key;
  }
  return undefined;
}
export function beginFloorPregen(chatId: string, message: STMessage, swipeId: string): number {
  const key = voiceFloorKey(chatId, message, swipeId);
  const token = ++nextPregenToken;
  state.pregenTokens[key] = token;
  delete state.pregenErrors[key];
  return token;
}
export function finishFloorPregen(token: number): void {
  const key = findPregenKeyByToken(token);
  if (!key) return;
  if ((state.pregenErrors[key]?.token ?? 0) <= token) delete state.pregenErrors[key];
}
export function failFloorPregen(token: number, message: string): string | null {
  const key = findPregenKeyByToken(token);
  if (!key) return null;
  state.pregenErrors[key] = { message, token };
  return key;
}
export function setVoiceWorkbenchCaptionEnabled(enabled: boolean): void {
  state.floatingCaptionEnabled = enabled;
  savePreference('caption', String(enabled));
}
export function setVoiceWorkbenchTheme(mode: VoiceWorkbenchThemeMode): void {
  state.themeOverride = mode;
  savePreference('theme', mode);
}
export function setVoiceWorkbenchPosition(pos: VoiceWorkbenchPosition | null): void {
  state.position = pos && Number.isFinite(pos.left) && Number.isFinite(pos.top) ? { left: pos.left, top: pos.top } : null;
  savePreference('pos', state.position && JSON.stringify(state.position));
}
export function setMiniPlayerView(view: MiniPlayerViewMode): void {
  state.miniPlayerView = view;
  savePreference('mini-view', view);
}
export function setMiniPlayerPosition(pos: VoiceWorkbenchPosition | null): void {
  state.miniPlayerPosition = pos && Number.isFinite(pos.left) && Number.isFinite(pos.top) ? { left: pos.left, top: pos.top } : null;
  savePreference('mini-pos', state.miniPlayerPosition && JSON.stringify(state.miniPlayerPosition));
}
export function setVoiceWorkbenchMobileTab(tab: VoiceWorkbenchMobileTab): void {
  state.mobileTab = tab;
}
