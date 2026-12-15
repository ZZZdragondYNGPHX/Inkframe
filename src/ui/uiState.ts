import { reactive, toRaw } from 'vue';
import {
  BACKEND_TYPES,
  WORKFLOW_MODES,
  type BackendType,
  type CharacterCard,
  type InkframeChatMetadata,
  type LlmConnection,
  type SpeechEmotion,
  type StyleModeScope,
  type TtsBackendType,
  type WorkflowMode,
} from '../core/types';
import type { IconName, InkSelectOption } from './components';
import { getChatId, tryGetStContext } from '../st/context';
import {
  activeChatIdRef,
  chatSettings,
  enqueueChatMetadataTransaction,
  saveChatSettings,
  saveSettings,
} from '../state/settings';
import { uploadImage } from '../st/files';
import appCss from './styles/app.css?inline';

export { appCss };

export function formatBackendLabel(backend: BackendType): string {
  if (backend === 'nai') return 'NovelAI';
  if (backend === 'openai') return 'OpenAI 兼容';
  return 'ComfyUI';
}

export function formatTtsBackendLabel(backend: TtsBackendType): string {
  if (backend === 'openai_tts') return 'OpenAI 兼容 TTS';
  if (backend === 'fish_audio') return 'Fish Audio';
  if (backend === 'mimo_tts') return 'MiMo TTS';
  if (backend === 'minimax') return 'MiniMax Speech';
  return 'GPT-SoVITS';
}

const SPEECH_EMOTION_LABELS: Record<SpeechEmotion, string> = {
  neutral: '中性',
  happy: '开心',
  sad: '悲伤',
  angry: '愤怒',
  fear: '恐惧',
  whisper: '低语',
  excited: '激动',
  tender: '温柔',
  sarcastic: '讽刺',
};

export function formatSpeechEmotionLabel(emotion: SpeechEmotion): string {
  return SPEECH_EMOTION_LABELS[emotion] ?? emotion;
}

export function formatWorkflowModeLabel(mode: WorkflowMode): string {
  return mode === 'comic' ? '分镜漫画' : '单图';
}

export function formatStyleModeScopeLabel(scope: StyleModeScope): string {
  if (scope === 'illustration') return '仅单图';
  if (scope === 'comic') return '仅分镜漫画';
  return '通用';
}

export function buildVoiceLlmConnectionOptions(
  connections: readonly LlmConnection[],
  activeLlmConnectionId: string,
): InkSelectOption<string>[] {
  const activeImageLlm = connections.find((conn) => conn.id === activeLlmConnectionId);
  return [
    {
      value: '',
      label: '跟随生图 LLM',
      subtitle: activeImageLlm
        ? `当前：${activeImageLlm.name}${activeImageLlm.model ? ` · ${activeImageLlm.model}` : ''}`
        : '尚未设置生图默认 LLM',
    },
    ...connections.map((conn) => ({
      value: conn.id,
      label: conn.name,
      subtitle:
        conn.mode === 'st_main'
          ? '跟随酒馆主 API'
          : conn.model || conn.baseUrl || '未配置模型',
    })),
  ];
}

export function isBackendType(value: unknown): value is BackendType {
  return typeof value === 'string' && (BACKEND_TYPES as readonly string[]).includes(value);
}

export function isWorkflowMode(value: unknown): value is WorkflowMode {
  return typeof value === 'string' && (WORKFLOW_MODES as readonly string[]).includes(value);
}

export function isStyleModeScope(value: unknown): value is StyleModeScope {
  return value === 'all' || isWorkflowMode(value);
}

export type SettingsPrimaryTabId =
  | 'settings'
  | 'connections'
  | 'profiles'
  | 'voice'
  | 'characters'
  | 'gallery'
  | 'cleaning';

export type SettingsTabId =
  | SettingsPrimaryTabId
  | 'presets'
  | 'continuity'
  | 'debug';

export type ProfilesSubTab = 'profiles' | 'llm-presets' | 'style-presets';
export type GallerySubTab = 'gallery' | 'continuity';
export type CleaningSubTab = 'cleaning' | 'debug';
export type VoiceSubTab = 'profiles' | 'strategy' | 'storage';
export type ConnectionsFilter = 'all' | 'llm' | 'image' | 'tts';

export interface SettingsNavItem {
  id: SettingsPrimaryTabId;
  label: string;
  mobileLabel: string;
  icon: IconName;
}

export interface SettingsNavGroup {
  id: 'overview' | 'creation' | 'assets';
  label: string;
  items: readonly SettingsNavItem[];
}

export const SETTINGS_NAV_GROUPS: readonly SettingsNavGroup[] = [
  {
    id: 'overview',
    label: '总览',
    items: [
      { id: 'settings', label: '总览与通用', mobileLabel: '总览', icon: 'settings' },
      { id: 'connections', label: '连接管理', mobileLabel: '连接', icon: 'link' },
    ],
  },
  {
    id: 'creation',
    label: '创作',
    items: [
      { id: 'profiles', label: '生图与预设', mobileLabel: '生图', icon: 'layers' },
      { id: 'voice', label: '语音配音', mobileLabel: '语音', icon: 'headphones' },
      { id: 'characters', label: '角色名录', mobileLabel: '角色', icon: 'user' },
    ],
  },
  {
    id: 'assets',
    label: '资产与工具',
    items: [
      { id: 'gallery', label: '画廊与账本', mobileLabel: '画廊', icon: 'image' },
      { id: 'cleaning', label: '清洗与日志', mobileLabel: '工具', icon: 'sliders' },
    ],
  },
] as const;

export const SETTINGS_NAV_ITEMS: readonly SettingsNavItem[] = SETTINGS_NAV_GROUPS.flatMap(
  (group) => group.items,
);

export const uiState = reactive<{
  open: boolean;
  activeTab: SettingsTabId;
  profilesSubTab: ProfilesSubTab;
  gallerySubTab: GallerySubTab;
  cleaningSubTab: CleaningSubTab;
  voiceSubTab: VoiceSubTab;
  connectionsFilter: ConnectionsFilter;
}>({
  open: false,
  activeTab: 'settings',
  profilesSubTab: 'profiles',
  gallerySubTab: 'gallery',
  cleaningSubTab: 'cleaning',
  voiceSubTab: 'profiles',
  connectionsFilter: 'all',
});

export function resolvePrimarySettingsTab(tab: SettingsTabId): SettingsPrimaryTabId {
  if (tab === 'presets') return 'profiles';
  if (tab === 'continuity') return 'gallery';
  if (tab === 'debug') return 'cleaning';
  return tab;
}

export function navigateSettings(tab: SettingsTabId, subTab?: string): void {
  if (tab === 'presets') {
    uiState.activeTab = 'profiles';
    uiState.profilesSubTab =
      subTab === 'style-presets' || subTab === 'profiles' || subTab === 'llm-presets'
        ? subTab
        : 'llm-presets';
    return;
  }
  if (tab === 'continuity') {
    uiState.activeTab = 'gallery';
    uiState.gallerySubTab =
      subTab === 'gallery' || subTab === 'continuity' ? subTab : 'continuity';
    return;
  }
  if (tab === 'debug') {
    uiState.activeTab = 'cleaning';
    uiState.cleaningSubTab =
      subTab === 'cleaning' || subTab === 'debug' ? subTab : 'debug';
    return;
  }

  uiState.activeTab = tab;

  if (tab === 'profiles') {
    uiState.profilesSubTab =
      subTab === 'llm-presets' || subTab === 'style-presets' || subTab === 'profiles'
        ? subTab
        : 'profiles';
  } else if (tab === 'gallery') {
    uiState.gallerySubTab =
      subTab === 'continuity' || subTab === 'gallery' ? subTab : 'gallery';
  } else if (tab === 'cleaning') {
    uiState.cleaningSubTab =
      subTab === 'debug' || subTab === 'cleaning' ? subTab : 'cleaning';
  } else if (
    tab === 'voice' &&
    (subTab === 'profiles' || subTab === 'strategy' || subTab === 'storage')
  ) {
    uiState.voiceSubTab = subTab;
  } else if (
    tab === 'connections' &&
    (subTab === 'all' || subTab === 'llm' || subTab === 'image' || subTab === 'tts')
  ) {
    uiState.connectionsFilter = subTab;
  }
}

function isCurrentTabMatch(tab: SettingsTabId, subTab?: string): boolean {
  const primary = resolvePrimarySettingsTab(uiState.activeTab);
  if (tab === 'presets') {
    const expectedSub: ProfilesSubTab =
      subTab === 'style-presets' || subTab === 'profiles' || subTab === 'llm-presets'
        ? subTab
        : 'llm-presets';
    const currentSub: ProfilesSubTab =
      uiState.activeTab === 'presets' ? 'llm-presets' : uiState.profilesSubTab;
    return primary === 'profiles' && currentSub === expectedSub;
  }
  if (tab === 'continuity') {
    const expectedSub: GallerySubTab =
      subTab === 'gallery' || subTab === 'continuity' ? subTab : 'continuity';
    const currentSub: GallerySubTab =
      uiState.activeTab === 'continuity' ? 'continuity' : uiState.gallerySubTab;
    return primary === 'gallery' && currentSub === expectedSub;
  }
  if (tab === 'debug') {
    const expectedSub: CleaningSubTab =
      subTab === 'cleaning' || subTab === 'debug' ? subTab : 'debug';
    const currentSub: CleaningSubTab =
      uiState.activeTab === 'debug' ? 'debug' : uiState.cleaningSubTab;
    return primary === 'cleaning' && currentSub === expectedSub;
  }
  if (primary !== tab) return false;
  if (tab === 'profiles') {
    const expectedSub = subTab ?? 'profiles';
    const currentSub = uiState.activeTab === 'presets' ? 'llm-presets' : uiState.profilesSubTab;
    return currentSub === expectedSub;
  }
  if (tab === 'gallery') {
    const expectedSub = subTab ?? 'gallery';
    const currentSub = uiState.activeTab === 'continuity' ? 'continuity' : uiState.gallerySubTab;
    return currentSub === expectedSub;
  }
  if (tab === 'cleaning') {
    const expectedSub = subTab ?? 'cleaning';
    const currentSub = uiState.activeTab === 'debug' ? 'debug' : uiState.cleaningSubTab;
    return currentSub === expectedSub;
  }
  if (tab === 'voice' && subTab) {
    return uiState.voiceSubTab === subTab;
  }
  if (tab === 'connections' && subTab) {
    return uiState.connectionsFilter === subTab;
  }
  return true;
}

export function openSettings(tab?: SettingsTabId, subTab?: string): void {
  if (tab) {
    navigateSettings(tab, subTab);
  }
  uiState.open = true;
}

export function closeSettings(): void {
  uiState.open = false;
}

export function toggleSettings(tab?: SettingsTabId, subTab?: string): void {
  if (uiState.open && (!tab || isCurrentTabMatch(tab, subTab))) {
    closeSettings();
    return;
  }
  openSettings(tab, subTab);
}

export interface PersistNotifier {
  warning?: (message: string) => void;
  error?: (message: string) => void;
}

/**
 * Single source of truth for persisting global settings from UI pages.
 * Delegates validation and persistence to saveSettings(), catching missing ST context safely.
 */
export function persistSettings(
  notify?: PersistNotifier,
  options?: { requireHost?: boolean },
): boolean {
  try {
    saveSettings();
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!options?.requireHost && message.includes('SillyTavern 尚未就绪')) {
      return true;
    }
    notify?.error?.(message);
    return false;
  }
}

async function persistChatSettingsDirect(notify?: PersistNotifier): Promise<boolean> {
  try {
    await saveChatSettings();
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (
      message.includes('SillyTavern 尚未就绪') ||
      message.includes('当前没有可保存的聊天元数据')
    ) {
      notify?.warning?.('当前未连接到聊天会话，本聊天覆盖仅暂存于内存');
      return false;
    }
    notify?.error?.(message);
    return false;
  }
}

export type ChatOverrideField =
  | 'autoSelectOverride'
  | 'autoGenerateOverride'
  | 'continuityOverride'
  | 'ttsReadingModeOverride'
  | 'ttsScriptModeOverride'
  | 'autoTtsOverride';

export type ChatOverridePatch = {
  [K in ChatOverrideField]?: InkframeChatMetadata[K] | undefined;
};

export interface CommitChatOverridesOptions {
  onCommitted?: (committedFields: readonly ChatOverrideField[]) => void;
}

interface ChatSessionSnapshot {
  chatId: string;
  metadataRef: Record<string, unknown> | undefined;
}

function captureChatSession(): ChatSessionSnapshot {
  const ctx = tryGetStContext();
  return {
    chatId: ctx ? getChatId(ctx) : activeChatIdRef.value,
    metadataRef: ctx?.chatMetadata ? toRaw(ctx.chatMetadata) : undefined,
  };
}

function isSameChatSession(session: ChatSessionSnapshot): boolean {
  const ctx = tryGetStContext();
  const liveChatId = ctx ? getChatId(ctx) : activeChatIdRef.value;
  if (liveChatId !== session.chatId) return false;
  const liveMeta = ctx?.chatMetadata ? toRaw(ctx.chatMetadata) : undefined;
  if (session.metadataRef !== undefined && liveMeta !== session.metadataRef) return false;
  return true;
}

/**
 * Serializes any read-modify-persist-rollback transaction on `chatSettings` per chat session.
 * Shared across overrides and chat-scoped characters so no two UI
 * surfaces can interleave `chatSettings` mutations with `saveChatSettings()` rollbacks.
 */
export function enqueueChatSettingsMutation<T>(
  task: (persistDirect: (notify?: PersistNotifier) => Promise<boolean>) => Promise<T> | T,
): Promise<T> {
  return enqueueChatMetadataTransaction(async () => task(persistChatSettingsDirect));
}

export function commitChatCharacterImage(
  card: CharacterCard,
  field: 'avatarImage' | 'referenceImage',
  path: string,
  notify?: PersistNotifier,
): Promise<boolean> {
  const session = captureChatSession();
  return enqueueChatSettingsMutation(async (persistDirect) => {
    if (!isSameChatSession(session) || !chatSettings.characters.includes(card)) {
      notify?.warning?.('聊天或角色卡已变化，请重新选择');
      return false;
    }
    const present = Object.hasOwn(card, field), previous = card[field];
    card[field] = path;
    if (await persistDirect(notify)) return true;
    if (present) card[field] = previous;
    else delete card[field];
    return false;
  });
}

/**
 * Single source of truth for writing, persisting, and atomically rolling back
 * per-chat overrides across all UI entry points (SettingsPage, VoicePage, FloorStage).
 * Serializes mutations per chat session in FIFO order so concurrent edits or late failures
 * can never desynchronize reactive `chatSettings` and host `chatMetadata`.
 */
export function commitChatOverrides(
  patch: ChatOverridePatch,
  notify?: PersistNotifier,
  options?: CommitChatOverridesOptions,
): Promise<boolean> {
  const fields = (Object.keys(patch) as ChatOverrideField[]).filter((key) =>
    Object.hasOwn(patch, key),
  );
  if (fields.length === 0) return Promise.resolve(true);

  const session = captureChatSession();
  return enqueueChatSettingsMutation(async (persistDirect) => {
    if (!isSameChatSession(session)) {
      return false;
    }

    const previousValues = fields.map((key) => ({
      key,
      present: Object.hasOwn(chatSettings, key),
      value: chatSettings[key],
    }));

    for (const key of fields) {
      const nextValue = patch[key];
      if (nextValue === undefined) {
        delete chatSettings[key];
      } else {
        (chatSettings as Record<string, unknown>)[key] = nextValue;
      }
    }

    const saved = await persistDirect(notify);
    const sameSession = isSameChatSession(session);

    if (saved) {
      if (sameSession) {
        try {
          options?.onCommitted?.(fields);
        } catch {
          // Side-effect errors must never break persistence resolution or leave callers hanging.
        }
      }
      return true;
    }

    if (sameSession) {
      for (const prev of previousValues) {
        if (prev.present && prev.value !== undefined) {
          (chatSettings as Record<string, unknown>)[prev.key] = prev.value;
        } else {
          delete chatSettings[prev.key];
        }
      }
    }
    return false;
  });
}

export function createUid(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      textarea.remove();
      return ok;
    }
    return false;
  } catch {
    return false;
  }
}

export function downloadBlobFile(filename: string, blob: Blob): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return false;
  }
  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL?.(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function downloadJsonFile(filename: string, content: string): boolean {
  if (typeof Blob === 'undefined') {
    return false;
  }
  return downloadBlobFile(filename, new Blob([content], { type: 'application/json;charset=utf-8' }));
}

function resolveImageExtension(file: File): 'png' | 'jpg' | 'webp' | null {
  const mime = file.type.toLowerCase();
  if (mime === 'image/png') return 'png';
  if (mime === 'image/jpeg' || mime === 'image/jpg') return 'jpg';
  if (mime === 'image/webp') return 'webp';
  const name = file.name.toLowerCase();
  if (name.endsWith('.png')) return 'png';
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'jpg';
  if (name.endsWith('.webp')) return 'webp';
  return null;
}

export async function uploadLocalImageFile(file: File): Promise<string> {
  const extension = resolveImageExtension(file);
  if (!extension) {
    throw new Error('仅支持 PNG、JPG、WebP 图片');
  }
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes.length === 0) {
    throw new Error('图片文件为空');
  }
  return uploadImage({ bytes, extension });
}
