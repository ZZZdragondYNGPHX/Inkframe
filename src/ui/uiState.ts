import { reactive } from 'vue';
import {
  BACKEND_TYPES,
  WORKFLOW_MODES,
  type BackendType,
  type StyleModeScope,
  type WorkflowMode,
} from '../core/types';
import type { IconName } from './components';
import {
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

export function formatWorkflowModeLabel(mode: WorkflowMode): string {
  return mode === 'comic' ? '分镜漫画' : '单图';
}

export function formatStyleModeScopeLabel(scope: StyleModeScope): string {
  if (scope === 'illustration') return '仅单图';
  if (scope === 'comic') return '仅分镜漫画';
  return '通用';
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

export type SettingsTabId =
  | 'connections'
  | 'profiles'
  | 'presets'
  | 'characters'
  | 'continuity'
  | 'cleaning'
  | 'gallery'
  | 'debug'
  | 'settings';

export interface SettingsNavItem {
  id: SettingsTabId;
  label: string;
  icon: IconName;
}

export const SETTINGS_NAV_ITEMS: readonly SettingsNavItem[] = [
  { id: 'connections', label: 'API 连接', icon: 'link' },
  { id: 'profiles', label: '模型方案', icon: 'layers' },
  { id: 'presets', label: '预设库', icon: 'palette' },
  { id: 'characters', label: '角色卡', icon: 'user' },
  { id: 'continuity', label: '视觉账本', icon: 'git-branch' },
  { id: 'cleaning', label: '标签清洗', icon: 'sliders' },
  { id: 'gallery', label: '历史画廊', icon: 'image' },
  { id: 'debug', label: '调试日志', icon: 'terminal' },
  { id: 'settings', label: '通用设置', icon: 'settings' },
] as const;

export const uiState = reactive<{
  open: boolean;
  activeTab: SettingsTabId;
}>({
  open: false,
  activeTab: 'connections',
});

export function openSettings(tab?: SettingsTabId): void {
  if (tab) {
    uiState.activeTab = tab;
  }
  uiState.open = true;
}

export function closeSettings(): void {
  uiState.open = false;
}

export function toggleSettings(tab?: SettingsTabId): void {
  if (uiState.open && (!tab || uiState.activeTab === tab)) {
    closeSettings();
    return;
  }
  openSettings(tab);
}

export interface PersistNotifier {
  warning?: (message: string) => void;
  error?: (message: string) => void;
}

/**
 * Single source of truth for persisting global settings from UI pages.
 * Delegates validation and persistence to saveSettings(), catching missing ST context safely.
 */
export function persistSettings(notify?: PersistNotifier): boolean {
  try {
    saveSettings();
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('SillyTavern 尚未就绪')) {
      return true;
    }
    notify?.error?.(message);
    return false;
  }
}

/**
 * Single source of truth for persisting per-chat overrides from UI pages.
 */
export async function persistChatSettings(notify?: PersistNotifier): Promise<boolean> {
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
