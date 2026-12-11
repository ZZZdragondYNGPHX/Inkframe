import type { ImageCandidate, MessageInkframeData, SentenceAnnotation, SwipeInkframeBucket } from '../core/types';
import { getStContext } from './context';
import { isServerImagePath } from './files';
import type { STContext, STMessage } from './types';

export function getSwipeId(message: STMessage): string { return String(message.swipe_id ?? 0); }
export function getMessageInkframe(message: STMessage, create = false): MessageInkframeData | undefined {
  const stored = message.extra?.inkframe;
  if (stored !== undefined) {
    const data = stored as MessageInkframeData;
    if (!data || data.version !== 1 || !data.bySwipe || typeof data.bySwipe !== 'object' || Array.isArray(data.bySwipe)) throw new Error('消息 Inkframe 数据格式无效');
    return data;
  }
  if (!create) return undefined;
  const data: MessageInkframeData = { version: 1, bySwipe: Object.create(null) as Record<string, SwipeInkframeBucket> };
  message.extra ??= {};
  message.extra.inkframe = data;
  return data;
}
export function getMessageBucket(message: STMessage, swipeId = getSwipeId(message), create = false): SwipeInkframeBucket | undefined {
  const data = getMessageInkframe(message, create);
  if (!data) return undefined;
  if (Object.hasOwn(data.bySwipe, swipeId)) {
    const bucket = data.bySwipe[swipeId];
    if (!bucket || !Array.isArray(bucket.annotations)) throw new Error('消息 swipe 标注桶格式无效');
    return bucket;
  }
  if (!create) return undefined;
  const bucket: SwipeInkframeBucket = { annotations: [] };
  Object.defineProperty(data.bySwipe, swipeId, { value: bucket, enumerable: true, configurable: true, writable: true });
  return bucket;
}
function reindexInkframeData(data: MessageInkframeData, deletedSwipeId: number): boolean {
  const buckets = data.bySwipe;
  let changed = Object.hasOwn(buckets, String(deletedSwipeId));
  delete buckets[String(deletedSwipeId)];
  const shifted = Object.keys(buckets).filter(key => /^(?:0|[1-9]\d*)$/.test(key) && Number.isSafeInteger(Number(key)) && Number(key) > deletedSwipeId)
    .sort((left, right) => Number(left) - Number(right));
  for (const key of shifted) {
    const bucket = buckets[key]!;
    delete buckets[key];
    Object.defineProperty(buckets, String(Number(key) - 1), { value: bucket, enumerable: true, configurable: true, writable: true });
    changed = true;
  }
  return changed;
}
function isInkframeData(stored: unknown): stored is MessageInkframeData {
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return false;
  const data = stored as MessageInkframeData;
  return data.version === 1 && !!data.bySwipe && typeof data.bySwipe === 'object' && !Array.isArray(data.bySwipe);
}
export function reindexBucketsAfterSwipeDelete(message: STMessage, deletedSwipeId: number): boolean {
  if (!Number.isSafeInteger(deletedSwipeId) || deletedSwipeId < 0) return false;
  const seen = new Set<MessageInkframeData>();
  let changed = false;
  const current = getMessageInkframe(message);
  if (current) {
    seen.add(current);
    changed = reindexInkframeData(current, deletedSwipeId) || changed;
  }
  if (Array.isArray(message.swipe_info)) {
    for (const info of message.swipe_info) {
      const stored = info?.extra?.inkframe;
      if (isInkframeData(stored) && !seen.has(stored)) {
        seen.add(stored);
        changed = reindexInkframeData(stored, deletedSwipeId) || changed;
      }
    }
  }
  return changed;
}
export function addAnnotation(message: STMessage, annotation: SentenceAnnotation, swipeId = getSwipeId(message)): void {
  const bucket = getMessageBucket(message, swipeId, true)!;
  if (bucket.annotations.some(item => item.id === annotation.id)) throw new Error('标注 id 已存在');
  for (const candidate of annotation.candidates) if (!isServerImagePath(candidate.path)) throw new Error('候选图片必须使用酒馆服务端相对路径');
  bucket.annotations.push(annotation);
}
export function removeAnnotation(message: STMessage, annotationId: string, swipeId = getSwipeId(message)): boolean {
  const bucket = getMessageBucket(message, swipeId);
  if (!bucket) return false;
  const index = bucket.annotations.findIndex(item => item.id === annotationId);
  if (index < 0) return false;
  bucket.annotations.splice(index, 1);
  return true;
}
export function appendCandidate(annotation: SentenceAnnotation, candidate: ImageCandidate): void {
  if (!isServerImagePath(candidate.path)) throw new Error('候选图片必须先保存到酒馆服务端，禁止 Base64');
  if (annotation.candidates.some(item => item.id === candidate.id)) return;
  annotation.candidates.push(candidate);
  if (!annotation.selectedCandidateId && !annotation.manuallyHidden) annotation.selectedCandidateId = candidate.id;
}
export function selectCandidate(annotation: SentenceAnnotation, candidateId: string | null): void {
  if (candidateId !== null && !annotation.candidates.some(item => item.id === candidateId)) throw new Error('候选图片不存在');
  annotation.selectedCandidateId = candidateId;
  annotation.manuallyHidden = candidateId === null;
}
export async function saveMessageData(context: STContext = getStContext()): Promise<void> {
  if (context.saveChatConditional) await context.saveChatConditional();
  else if (context.saveChat) await context.saveChat();
  else throw new Error('酒馆未提供聊天保存接口');
}
