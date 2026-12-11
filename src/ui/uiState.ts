import { reactive } from 'vue';
import type { IconName } from './components';
import {
  saveChatSettings,
  saveSettings,
  settings,
  validateSettings,
} from '../state/settings';
import appCss from './styles/app.css?inline';

export { appCss };

export type SettingsTabId =
  | 'connections'
  | 'profiles'
  | 'presets'
  | 'characters'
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
 * Always validates and invokes saveSettings(), catching missing ST context safely.
 */
export function persistSettings(notify?: PersistNotifier): boolean {
  try {
    validateSettings(settings);
  } catch (error) {
    notify?.error?.(error instanceof Error ? error.message : String(error));
    return false;
  }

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

export function downloadJsonFile(filename: string, content: string): boolean {
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return false;
  }
  try {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
