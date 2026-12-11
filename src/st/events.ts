import { getStContext } from './context';
import type { STContext } from './types';

export const MESSAGE_SWIPE_DELETED = 'MESSAGE_SWIPE_DELETED';
export interface SwipeDeletedEvent { messageId: number; swipeId: number; newSwipeId: number }
export function parseSwipeDeletedEvent(value: unknown): SwipeDeletedEvent | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const { messageId, swipeId, newSwipeId } = value as Record<string, unknown>;
  const isIndex = (index: unknown): index is number => typeof index === 'number' && Number.isSafeInteger(index) && index >= 0;
  return isIndex(messageId) && isIndex(swipeId) && isIndex(newSwipeId) ? { messageId, swipeId, newSwipeId } : undefined;
}

export function onStEvent(name: string, listener: (...args: unknown[]) => void, context: STContext = getStContext()): () => void {
  const source = context.eventSource;
  if (!source) throw new Error('酒馆事件总线尚未就绪');
  const event = context.event_types?.[name] ?? (context as STContext & { eventTypes?: Record<string, string> }).eventTypes?.[name] ?? name;
  if (!source.off && !source.removeListener) throw new Error('酒馆事件总线缺少取消订阅接口');
  source.on(event, listener);
  return () => { if (source.off) source.off(event, listener); else source.removeListener!(event, listener); };
}
export function subscribeStEvents(listeners: Record<string, (...args: unknown[]) => void>, context: STContext = getStContext()): () => void {
  const cleanups: Array<() => void> = [];
  try { for (const [event, listener] of Object.entries(listeners)) cleanups.push(onStEvent(event, listener, context)); }
  catch (error) { for (const cleanup of cleanups) cleanup(); throw error; }
  return () => { for (const cleanup of cleanups.splice(0)) cleanup(); };
}

/** Completion gating only; rendering and history events cannot create a generation. */
export function createGenerationGate() {
  let active = false;
  let stopped = false;
  const completed = new Set<string>();
  return {
    start(options: { type?: string; quiet?: boolean; dryRun?: boolean } = {}) {
      active = !options.quiet && !options.dryRun && !['quiet', 'dry-run', 'impersonate'].includes(options.type ?? '');
      stopped = false;
    },
    stop() { stopped = true; active = false; },
    complete(key: string, options: { isUser?: boolean; isSystem?: boolean; alreadyPlanned?: boolean } = {}): boolean {
      if (!active || stopped || options.isUser || options.isSystem || options.alreadyPlanned || completed.has(key)) { active = false; return false; }
      active = false;
      completed.add(key);
      return true;
    },
    reset() { active = false; stopped = false; completed.clear(); },
  };
}
