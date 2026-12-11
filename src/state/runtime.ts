import { reactive } from 'vue';
import type { AnnotationRuntimeEntry, AnnotationTargetKey, ImageCandidate } from '../core/types';
import type { PromptProtocolItem } from '../core/promptProtocol';

interface RuntimeEntry extends AnnotationRuntimeEntry {
  pendingCandidate?: ImageCandidate;
  pendingDraft?: PromptProtocolItem;
  pendingAnchorSync?: { domText?: string };
}
export const runtimeEntries = reactive(new Map<string, RuntimeEntry>());
export function runtimeKey(target: AnnotationTargetKey): string { return JSON.stringify([target.chatId, target.messageId, target.swipeId, target.annotationId]); }
export function beginRuntime(target: AnnotationTargetKey, phase: AnnotationRuntimeEntry['phase'], cancel?: () => void,
  options: { reusePending?: boolean } = {}): RuntimeEntry | undefined {
  const key = runtimeKey(target);
  const old = runtimeEntries.get(key);
  if (old && old.phase !== 'error') return undefined;
  const entry: RuntimeEntry = { key, target: { ...target }, phase, runToken: crypto.randomUUID(), startedAt: Date.now(), cancel,
    ...(options.reusePending ? { pendingCandidate: old?.pendingCandidate, pendingDraft: old?.pendingDraft, pendingAnchorSync: old?.pendingAnchorSync } : {}) };
  runtimeEntries.set(key, entry);
  return entry;
}
export function isCurrentRun(target: AnnotationTargetKey, runToken: string): boolean { return runtimeEntries.get(runtimeKey(target))?.runToken === runToken; }
export function transitionRuntime(target: AnnotationTargetKey, fromToken: string, nextPhase: AnnotationRuntimeEntry['phase'], cancel?: () => void): RuntimeEntry | undefined {
  const key = runtimeKey(target), old = runtimeEntries.get(key);
  if (!old || old.runToken !== fromToken) return;
  const entry: RuntimeEntry = { key, target: { ...target }, phase: nextPhase, runToken: crypto.randomUUID(), startedAt: Date.now(), cancel,
    pendingCandidate: old.pendingCandidate, pendingDraft: old.pendingDraft, pendingAnchorSync: old.pendingAnchorSync };
  runtimeEntries.set(key, entry);
  return entry;
}
export function updateRuntime(target: AnnotationTargetKey, runToken: string, patch: Partial<Pick<RuntimeEntry, 'phase' | 'failedPhase' | 'queuePosition' | 'errorMessage' | 'cancel' | 'pendingCandidate' | 'pendingDraft' | 'pendingAnchorSync'>>): boolean {
  const entry = runtimeEntries.get(runtimeKey(target));
  if (!entry || entry.runToken !== runToken) return false;
  Object.assign(entry, patch);
  return true;
}
export function clearPendingRuntime(target: AnnotationTargetKey): void {
  const key = runtimeKey(target);
  const entry = runtimeEntries.get(key);
  if (!entry) return;
  entry.pendingCandidate = undefined;
  entry.pendingDraft = undefined;
  entry.pendingAnchorSync = undefined;
  if (entry.phase === 'error' && entry.failedPhase === 'saving') runtimeEntries.delete(key);
}
export function finishRuntime(target: AnnotationTargetKey, runToken: string): boolean {
  if (!isCurrentRun(target, runToken)) return false;
  return runtimeEntries.delete(runtimeKey(target));
}
export function cancelRuntime(target: AnnotationTargetKey): void {
  const entry = runtimeEntries.get(runtimeKey(target));
  if (!entry) return;
  runtimeEntries.delete(entry.key);
  entry.cancel?.();
}
export function cancelAllRuntime(chatId?: string): void {
  for (const entry of [...runtimeEntries.values()]) if (chatId === undefined || entry.target.chatId === chatId) cancelRuntime(entry.target);
}
