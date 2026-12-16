import { isProxy } from 'vue';
import { isGalScenePlan } from '../core/galTimeline';
import { createLedgerNode } from '../core/continuity';
import type { AudioCandidate, GalScenePlan, SpeechSegment, VoiceScript, ImageCandidate, LedgerNode, MessageInkframeData, SentenceAnnotation, StoryboardPage, SwipeInkframeBucket, VisualCritique } from '../core/types';
import { getStContext } from './context';
import { getMessageInkframe, isInkframeData } from './messageData';
import { assertNoInlineAudio, isServerAudioPath, isServerImagePath } from './files';
import type { STContext, STMessage } from './types';

export { getMessageInkframe, getMessageInkframe as getMessageSceneWeave };

// These values cross the host's structuredClone and JSONL boundaries. Nested Vue proxies must also be detached.
function plainCopy<T>(value: T, fields?: string[]): T {
  return JSON.parse(JSON.stringify(value, fields)) as T;
}

export function getSwipeId(message: STMessage): string { return String(message.swipe_id ?? 0); }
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

export function ensureMessageUid(message: STMessage): string {
  return getMessageInkframe(message, true)!.messageUid ??= crypto.randomUUID();
}
export function ensureSwipeUid(message: STMessage, swipeId = getSwipeId(message)): string {
  return getMessageBucket(message, swipeId, true)!.swipeUid ??= crypto.randomUUID();
}
function upsertById<T extends { id: string }>(items: T[], item: T): void {
  const index = items.findIndex(existing => existing.id === item.id);
  if (index < 0) items.push(item);
  else items[index] = item;
}
export function appendLedgerNode(message: STMessage, node: LedgerNode, swipeId = getSwipeId(message)): void {
  const data = getMessageInkframe(message, true)!;
  if (data.messageUid && data.messageUid !== node.messageUid) throw new Error('账本节点与消息不匹配');
  const bucket = getMessageBucket(message, swipeId, true)!;
  if (bucket.swipeUid && bucket.swipeUid !== node.swipeUid) throw new Error('账本节点与 swipe 不匹配');
  data.messageUid ??= node.messageUid;
  bucket.swipeUid ??= node.swipeUid;
  upsertById(bucket.ledger ??= [], plainCopy(node));
}
export function removeLedgerEvent(message: STMessage, eventId: string, swipeId = getSwipeId(message)): boolean {
  const bucket = getMessageBucket(message, swipeId);
  if (!bucket?.ledger) return false;
  let changed = false;
  const nodes = new Map<string, LedgerNode>();
  for (const node of bucket.ledger) {
    const events = node.events.filter(event => event.id !== eventId);
    // Node identities include their events. Preserve coverage even when the last event is removed.
    const next = events.length === node.events.length ? node : createLedgerNode({ ...node, events });
    if (next !== node) changed = true;
    nodes.set(next.id, next);
  }
  if (changed) bucket.ledger = [...nodes.values()];
  return changed;
}
export function upsertStoryboardPage(message: STMessage, page: StoryboardPage, swipeId = getSwipeId(message)): void {
  const paths = [page.exportedPath, ...page.panels.map(panel => panel.imagePath)];
  if (paths.some(path => path !== undefined && path !== '' && !isServerImagePath(path))) {
    throw new Error('分镜页及画格必须使用酒馆服务端图片路径，禁止 Base64');
  }
  const bucket = getMessageBucket(message, swipeId, true)!;
  upsertById(bucket.storyboards ??= [], plainCopy(page));
}
export function removeStoryboardPage(message: STMessage, pageId: string, swipeId = getSwipeId(message)): boolean {
  const pages = getMessageBucket(message, swipeId)?.storyboards;
  if (!pages) return false;
  const index = pages.findIndex(page => page.id === pageId);
  if (index < 0) return false;
  pages.splice(index, 1);
  return true;
}
export function setSceneAnchorImage(message: STMessage, imagePath: string | undefined, swipeId = getSwipeId(message),
  meta?: SwipeInkframeBucket['sceneAnchorMeta']): void {
  if (imagePath === undefined) {
    const bucket = getMessageBucket(message, swipeId);
    if (bucket) {
      delete bucket.sceneAnchorImage;
      delete bucket.sceneAnchorMeta;
    }
    return;
  }
  if (!isServerImagePath(imagePath)) throw new Error('场景基准图必须使用酒馆服务端图片路径，禁止 Base64');
  const bucket = getMessageBucket(message, swipeId, true)!;
  bucket.sceneAnchorImage = imagePath;
  if (meta) bucket.sceneAnchorMeta = plainCopy(meta);
  else delete bucket.sceneAnchorMeta;
}
export function setCandidateCritique(annotation: SentenceAnnotation, candidateId: string, critique: VisualCritique): void {
  const candidate = annotation.candidates.find(item => item.id === candidateId);
  if (!candidate) throw new Error('候选图片不存在');
  if (critique.candidateId !== candidateId) throw new Error('质检结果与候选图片不匹配');
  candidate.critique = plainCopy(critique);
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
export function reindexBucketsAfterSwipeDelete(message: STMessage, deletedSwipeId: number): boolean {
  if (!Number.isSafeInteger(deletedSwipeId) || deletedSwipeId < 0) return false;
  const seen = new Set<MessageInkframeData['bySwipe']>();
  let changed = false;
  function reindex(extra: STMessage['extra']) {
    const stored = extra?.sceneweave;
    if (!isInkframeData(stored) || seen.has(stored.bySwipe)) return;
    seen.add(stored.bySwipe);
    changed = reindexInkframeData(stored, deletedSwipeId) || changed;
  }
  reindex(message.extra);
  if (Array.isArray(message.swipe_info)) {
    for (const info of message.swipe_info) reindex(info?.extra);
  }
  return changed;
}
function containsProxy(value: unknown, seen = new WeakSet<object>()): boolean {
  if (!value || typeof value !== 'object') return false;
  if (isProxy(value)) return true;
  if (seen.has(value)) return false;
  seen.add(value);
  const items = Array.isArray(value) ? value : Object.values(value);
  return items.some(item => containsProxy(item, seen));
}

export function addAnnotation(message: STMessage, annotation: SentenceAnnotation, swipeId = getSwipeId(message)): SentenceAnnotation {
  const bucket = getMessageBucket(message, swipeId, true)!;
  if (bucket.annotations.some(item => item.id === annotation.id)) throw new Error('标注 id 已存在');
  for (const candidate of annotation.candidates) if (!isServerImagePath(candidate.path)) throw new Error('候选图片必须使用酒馆服务端相对路径');
  const stored = containsProxy(annotation) ? plainCopy(annotation) : annotation;
  bucket.annotations.push(stored);
  return stored;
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
  annotation.candidates.push(plainCopy(candidate));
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

// Whitelist metadata so transient synthesis results (bytes, payloadSent, etc.) cannot reach chat JSONL.
const audioFields = ['id', 'createdAt', 'path', 'cacheKey', 'storage', 'mimeType', 'extension', 'byteLength',
  'durationMs', 'profileId', 'backendType', 'voiceId', 'emotion', 'spokenTextSnapshot'] satisfies (keyof AudioCandidate)[];
const scriptFields = ['version', 'mode', 'sourceHash', 'createdAt', 'updatedAt', 'segments',
  'id', 'index', 'kind', 'speaker', 'characterId', 'rawText', 'spokenText', 'expressiveText', 'expressiveDialect', 'emotion', 'direction',
  'pauseAfterMs', 'startOffset', 'endOffset', 'candidates', 'selectedCandidateId', ...audioFields];

function validateAudioCandidate(candidate: AudioCandidate): void {
  if (candidate.storage !== 'server' && candidate.storage !== 'cache') throw new Error('音频存储类型无效');
  if ((candidate.storage === 'server' || candidate.path !== undefined) && !isServerAudioPath(candidate.path!)) {
    throw new Error('候选音频必须使用酒馆服务端音频路径');
  }
  if (candidate.storage === 'cache' || candidate.cacheKey !== undefined) {
    if (typeof candidate.cacheKey !== 'string' || !candidate.cacheKey.trim() || /^[a-z0-9+/]+={1,2}$/i.test(candidate.cacheKey)) {
      throw new Error('缓存音频缺少有效的 cacheKey');
    }
  }
  assertNoInlineAudio(candidate);
}

// Only stable text and image references belong in a persisted plan.
const galFields = ['version', 'sourceHash', 'beats', 'id', 'title', 'summary', 'startAnchor', 'annotationId', 'candidateId',
  'exact', 'prefix', 'suffix', 'occurrenceIndex', 'paragraphIndex', 'semanticUnits', 'semanticDismissedQuote',
  'role', 'text', 'weight', 'aliases', 'negated'];

export function setMessageGalPlan(message: STMessage, plan: GalScenePlan | undefined, swipeId = getSwipeId(message)): void {
  if (plan === undefined) {
    const bucket = getMessageBucket(message, swipeId);
    if (bucket) delete bucket.gal;
    return;
  }
  const copy = plainCopy(plan, galFields);
  if (!isGalScenePlan(copy)) throw new Error('GAL 分幕计划格式无效');
  getMessageBucket(message, swipeId, true)!.gal = copy;
}

export function setMessageVoiceScript(message: STMessage, script: VoiceScript, swipeId = getSwipeId(message)): void {
  const copy: VoiceScript = JSON.parse(JSON.stringify(script, scriptFields));
  const { segments, ...header } = copy;
  assertNoInlineAudio(header);
  for (const { candidates, ...segment } of segments) {
    assertNoInlineAudio(segment);
    for (const candidate of candidates) validateAudioCandidate(candidate);
    if (segment.selectedCandidateId !== null && !candidates.some(item => item.id === segment.selectedCandidateId)) {
      throw new Error('候选音频不存在');
    }
  }
  getMessageBucket(message, swipeId, true)!.voice = copy;
}

export function clearMessageVoiceScript(message: STMessage, swipeId = getSwipeId(message)): void {
  const bucket = getMessageBucket(message, swipeId);
  if (bucket) delete bucket.voice;
}

export function appendAudioCandidate(segment: SpeechSegment, candidate: AudioCandidate): void {
  const copy: AudioCandidate = JSON.parse(JSON.stringify(candidate, audioFields));
  validateAudioCandidate(copy);
  if (segment.candidates.some(item => item.id === copy.id)) return;
  segment.candidates.push(copy);
  segment.selectedCandidateId ??= copy.id;
}

export function selectAudioCandidate(segment: SpeechSegment, candidateId: string | null): void {
  if (candidateId !== null) {
    const candidate = segment.candidates.find(item => item.id === candidateId);
    if (!candidate) throw new Error('候选音频不存在');
    validateAudioCandidate(candidate);
  }
  segment.selectedCandidateId = candidateId;
}
