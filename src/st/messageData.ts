import type { MessageInkframeData, SwipeInkframeBucket } from '../core/types';
import type { STMessage } from './types';

export function isInkframeData(stored: unknown): stored is MessageInkframeData {
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return false;
  const data = stored as MessageInkframeData;
  return data.version === 1 && !!data.bySwipe && typeof data.bySwipe === 'object' && !Array.isArray(data.bySwipe);
}

export function getMessageInkframe(message: STMessage, create = false): MessageInkframeData | undefined {
  const stored = message.extra?.sceneweave;
  if (stored !== undefined) {
    if (!isInkframeData(stored)) throw new Error('消息 SceneWeave 数据格式无效');
    return stored;
  }
  if (!create) return undefined;
  const data: MessageInkframeData = { version: 1, bySwipe: Object.create(null) as Record<string, SwipeInkframeBucket> };
  message.extra ??= {};
  message.extra.sceneweave = data;
  return data;
}
