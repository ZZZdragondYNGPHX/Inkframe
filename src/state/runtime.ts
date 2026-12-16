import { markRaw, reactive, toRaw } from 'vue';
import type { GenerateImageResult } from '../backends/types';
import type { AnnotationRuntimeEntry, AnnotationTargetKey, ImageCandidate, TextAnchor } from '../core/types';
import type { PromptProtocolItem } from '../core/promptProtocol';

export type PendingImage = Pick<GenerateImageResult, 'bytes' | 'mimeType' | 'extension' | 'seed' | 'width' | 'height'>
  & Required<Pick<ImageCandidate, 'quoteSnapshot' | 'lineage' | 'finalPromptSnapshot' | 'paramsSnapshot' | 'profileId' | 'backendType' | 'modelOrWorkflow'>>;

export interface PendingGalBinding {
  galBeatId: string;
  pinGalBeatCandidateOnly?: boolean;
  expectedSelectedCandidateId?: string | null;
  expectedManuallyHidden?: boolean;
}

export interface PendingTargetPanel {
  pageId: string;
  panelId: string;
  expectedCandidateId?: string;
  expectedImagePath?: string;
}

export interface PendingComicPlanMeta {
  excerpt: string;
  profileName: string;
  styleName?: string;
  anchor?: TextAnchor;
  paragraphAnchorText?: string;
}

interface RuntimeEntry extends AnnotationRuntimeEntry {
  storyboardPageId?: string;
  savingStoryboardPageId?: string;
  galBeatId?: string;
  pendingComicPlan?: PendingComicPlanMeta;
  pendingImage?: PendingImage;
  pendingCandidate?: ImageCandidate;
  pendingSelectCandidate?: boolean;
  pendingTargetPanel?: PendingTargetPanel;
  pendingGalBinding?: PendingGalBinding;
  pendingDraft?: PromptProtocolItem;
  pendingAutoGenerate?: boolean;
  pendingAnchorSync?: { domText?: string };
}
export const runtimeEntries = reactive(new Map<string, RuntimeEntry>());
export function runtimeKey(target: AnnotationTargetKey): string { return JSON.stringify([target.chatId, target.messageId, target.swipeId, target.annotationId]); }
export function beginRuntime(target: AnnotationTargetKey, phase: AnnotationRuntimeEntry['phase'], cancel?: () => void,
  options: { reusePending?: boolean; storyboardPageId?: string; galBeatId?: string } = {}): RuntimeEntry | undefined {
  const key = runtimeKey(target);
  const old = runtimeEntries.get(key);
  if (old && old.phase !== 'error') return undefined;
  const entry: RuntimeEntry = { key, target: { ...target }, phase, runToken: crypto.randomUUID(), startedAt: Date.now(), cancel,
    storyboardPageId: options.storyboardPageId,
    galBeatId: options.galBeatId ?? (options.reusePending ? (old?.galBeatId ?? old?.pendingGalBinding?.galBeatId) : undefined),
    ...(options.reusePending ? { pendingImage: old?.pendingImage, pendingCandidate: old?.pendingCandidate,
      pendingSelectCandidate: old?.pendingSelectCandidate, pendingTargetPanel: old?.pendingTargetPanel, pendingGalBinding: old?.pendingGalBinding,
      pendingDraft: old?.pendingDraft, pendingAutoGenerate: old?.pendingAutoGenerate, pendingAnchorSync: old?.pendingAnchorSync, retryPromptSave: old?.retryPromptSave } : {}) };
  runtimeEntries.set(key, entry);
  return entry;
}
export function isCurrentRun(target: AnnotationTargetKey, runToken: string): boolean { return runtimeEntries.get(runtimeKey(target))?.runToken === runToken; }
export function transitionRuntime(target: AnnotationTargetKey, fromToken: string, nextPhase: AnnotationRuntimeEntry['phase'], cancel?: () => void,
  options: { storyboardPageId?: string; galBeatId?: string } = {}): RuntimeEntry | undefined {
  const key = runtimeKey(target), old = runtimeEntries.get(key);
  if (!old || old.runToken !== fromToken) return;
  const entry: RuntimeEntry = { key, target: { ...target }, phase: nextPhase, runToken: crypto.randomUUID(), startedAt: Date.now(), cancel,
    storyboardPageId: options.storyboardPageId ?? old.storyboardPageId,
    galBeatId: options.galBeatId ?? old.galBeatId,
    pendingImage: old.pendingImage, pendingCandidate: old.pendingCandidate, pendingGalBinding: old.pendingGalBinding,
    pendingDraft: old.pendingDraft, pendingAnchorSync: old.pendingAnchorSync };
  runtimeEntries.set(key, entry);
  return entry;
}
export function updateRuntime(target: AnnotationTargetKey, runToken: string, patch: Partial<Pick<RuntimeEntry, 'phase' | 'failedPhase' | 'retryPromptSave' | 'queuePosition' | 'errorMessage' | 'cancel' | 'storyboardPageId' | 'savingStoryboardPageId' | 'pendingComicPlan' | 'pendingImage' | 'pendingCandidate' | 'pendingSelectCandidate' | 'pendingTargetPanel' | 'pendingGalBinding' | 'pendingDraft' | 'pendingAutoGenerate' | 'pendingAnchorSync'>>): boolean {
  const entry = runtimeEntries.get(runtimeKey(target));
  if (!entry || entry.runToken !== runToken) return false;
  const changes = { ...patch };
  if (patch.pendingImage) changes.pendingImage = markRaw(toRaw(patch.pendingImage));
  if (patch.pendingCandidate) changes.pendingCandidate = markRaw(toRaw(patch.pendingCandidate));
  if (patch.pendingDraft) changes.pendingDraft = markRaw(toRaw(patch.pendingDraft));
  Object.assign(entry, changes);
  return true;
}
export function clearPendingRuntime(target: AnnotationTargetKey): void {
  const key = runtimeKey(target);
  const entry = runtimeEntries.get(key);
  if (!entry) return;
  entry.savingStoryboardPageId = undefined;
  entry.pendingComicPlan = undefined;
  entry.pendingImage = undefined;
  entry.pendingCandidate = undefined;
  entry.pendingSelectCandidate = undefined;
  entry.pendingTargetPanel = undefined;
  entry.pendingGalBinding = undefined;
  entry.pendingDraft = undefined;
  entry.pendingAutoGenerate = undefined;
  entry.pendingAnchorSync = undefined;
  entry.retryPromptSave = undefined;
  if (entry.phase === 'error' && (entry.failedPhase === 'saving' || entry.failedPhase === 'prompting')) runtimeEntries.delete(key);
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
