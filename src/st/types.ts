/**
 * Typed boundary for SillyTavern host APIs.
 * Only src/st/* should touch window.SillyTavern directly.
 */

export interface STSwipeInfo {
  extra?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface STMessage {
  name?: string;
  is_user?: boolean;
  is_system?: boolean;
  mes: string;
  swipe_id?: number;
  swipes?: string[];
  swipe_info?: STSwipeInfo[];
  extra?: Record<string, unknown>;
}

export interface STEventSource {
  on(event: string, listener: (...args: unknown[]) => void): void;
  off?(event: string, listener: (...args: unknown[]) => void): void;
  removeListener?(event: string, listener: (...args: unknown[]) => void): void;
}

export interface STStreamingProcessor {
  isStopped?: boolean;
  isFinished?: boolean;
  abortController?: { signal?: { aborted?: boolean } };
}

export interface STAccountStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface STCharacter {
  avatar?: string;
  name?: string;
  description?: string;
  personality?: string;
  scenario?: string;
  first_mes?: string;
  data?: Record<string, unknown> & { extensions?: { world?: string; [key: string]: unknown } };
}

export interface STContext {
  accountStorage?: STAccountStorage;
  chat?: STMessage[];
  chatId?: string;
  characterId?: number | string;
  groupId?: string | null;
  readonly characters?: STCharacter[];
  readonly groups?: Array<{ id: string | number; name?: string; members?: string[] }>;
  readonly world_names?: string[];
  streamingProcessor?: STStreamingProcessor | null;
  getCurrentChatId?: () => string | undefined;
  extensionSettings: Record<string, unknown>;
  chatMetadata?: Record<string, unknown>;
  saveSettingsDebounced?: () => void;
  saveMetadata?: () => Promise<void> | void;
  saveChat?: () => Promise<void> | void;
  saveChatConditional?: () => Promise<void> | void;
  getRequestHeaders?: () => Record<string, string>;
  eventSource?: STEventSource;
  event_types?: Record<string, string>;
}

export interface STGlobal {
  getContext?: () => STContext;
}
