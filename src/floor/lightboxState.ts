import { reactive, watch } from 'vue';
import type {
  AnnotationTargetKey,
  ImageCandidate,
  ImageHistoryEntry,
  SentenceAnnotation,
} from '../core/types';
import { imageHistoryEntries, imageHistoryLoaded } from '../state/imageHistory';

export type LightboxMode = 'annotation' | 'history';

export interface LightboxTargetFilter {
  chatId?: string;
  messageId?: number;
  swipeId?: string;
  annotationId?: string;
}

export interface LightboxState {
  open: boolean;
  mode: LightboxMode;
  target: AnnotationTargetKey | null;
  annotation: SentenceAnnotation | null;
  candidateId: string | null;
  compareMode: boolean;
  compareRightCandidateId: string | null;
  historyEntries: ImageHistoryEntry[];
  historyEntryId: string | null;
}

export const lightboxState = reactive<LightboxState>({
  open: false,
  mode: 'annotation',
  target: null,
  annotation: null,
  candidateId: null,
  compareMode: false,
  compareRightCandidateId: null,
  historyEntries: [],
  historyEntryId: null,
});

export function resolveDefaultCompareRightId(
  candidates: readonly ImageCandidate[],
  leftCandidateId: string | null,
): string | null {
  if (candidates.length < 2) return null;
  const leftIdx = Math.max(
    0,
    candidates.findIndex((item) => item.id === leftCandidateId),
  );
  const left = candidates[leftIdx]!;
  const parentId = left.lineage?.parentCandidateId;
  if (parentId && parentId !== left.id && candidates.some((item) => item.id === parentId)) {
    return parentId;
  }
  const prevIdx = (leftIdx - 1 + candidates.length) % candidates.length;
  return candidates[prevIdx]!.id;
}

export function setLightboxCompareMode(enabled: boolean): void {
  const candidates = lightboxState.annotation?.candidates ?? [];
  if (!enabled || lightboxState.mode !== 'annotation' || candidates.length < 2) {
    lightboxState.compareMode = false;
    lightboxState.compareRightCandidateId = null;
    return;
  }
  lightboxState.compareMode = true;
  const currentRight = lightboxState.compareRightCandidateId;
  const validRight =
    currentRight &&
    currentRight !== lightboxState.candidateId &&
    candidates.some((item) => item.id === currentRight);
  if (!validRight) {
    lightboxState.compareRightCandidateId = resolveDefaultCompareRightId(
      candidates,
      lightboxState.candidateId,
    );
  }
}

export function setLightboxLeftCandidate(candidateId: string): void {
  const candidates = lightboxState.annotation?.candidates ?? [];
  if (!candidates.some((item) => item.id === candidateId)) return;
  const prevLeft = lightboxState.candidateId;
  lightboxState.candidateId = candidateId;
  if (lightboxState.compareMode && lightboxState.compareRightCandidateId === candidateId) {
    lightboxState.compareRightCandidateId =
      prevLeft && prevLeft !== candidateId && candidates.some((item) => item.id === prevLeft)
        ? prevLeft
        : resolveDefaultCompareRightId(candidates, candidateId);
  }
}

export function setLightboxCompareRightCandidate(candidateId: string): void {
  const candidates = lightboxState.annotation?.candidates ?? [];
  if (!candidates.some((item) => item.id === candidateId)) return;
  const prevRight = lightboxState.compareRightCandidateId;
  lightboxState.compareRightCandidateId = candidateId;
  if (lightboxState.compareMode && lightboxState.candidateId === candidateId) {
    lightboxState.candidateId =
      prevRight && prevRight !== candidateId && candidates.some((item) => item.id === prevRight)
        ? prevRight
        : resolveDefaultCompareRightId(candidates, candidateId);
  }
}

export function openLightbox(
  annotation: SentenceAnnotation,
  candidateId?: string | null,
  target?: AnnotationTargetKey | null,
): void {
  const candidates = annotation.candidates;
  if (candidates.length === 0) return;

  const preferredId = candidateId ?? annotation.selectedCandidateId;
  const resolved =
    (preferredId && candidates.some((item) => item.id === preferredId) ? preferredId : null) ??
    candidates[0]!.id;

  lightboxState.mode = 'annotation';
  lightboxState.historyEntries = [];
  lightboxState.historyEntryId = null;
  lightboxState.target = target ? { ...target } : null;
  lightboxState.annotation = annotation;
  lightboxState.candidateId = resolved;
  lightboxState.compareMode = false;
  lightboxState.compareRightCandidateId = null;
  lightboxState.open = true;
}

export function getLiveHistoryLightboxEntries(): ImageHistoryEntry[] {
  if (!imageHistoryLoaded.value) {
    return lightboxState.historyEntries;
  }
  const byId = new Map<string, ImageHistoryEntry>(
    imageHistoryEntries.map((item) => [item.id, item]),
  );
  const live: ImageHistoryEntry[] = [];
  for (const item of lightboxState.historyEntries) {
    const latest = byId.get(item.id);
    if (latest) live.push(latest);
  }
  return live;
}

export function syncHistoryLightboxEntries(): void {
  if (!lightboxState.open || lightboxState.mode !== 'history') return;
  if (!imageHistoryLoaded.value) return;

  const byId = new Map<string, ImageHistoryEntry>(
    imageHistoryEntries.map((item) => [item.id, item]),
  );
  const prevEntries = lightboxState.historyEntries;
  const currentId = lightboxState.historyEntryId;
  const prevIdx = currentId ? prevEntries.findIndex((item) => item.id === currentId) : -1;

  const nextEntries: ImageHistoryEntry[] = [];
  for (const item of prevEntries) {
    const latest = byId.get(item.id);
    if (latest) nextEntries.push(latest);
  }

  if (nextEntries.length === 0) {
    closeLightbox();
    return;
  }

  lightboxState.historyEntries = nextEntries;

  if (!currentId || !byId.has(currentId)) {
    let nextId: string | null = null;
    if (prevIdx >= 0) {
      for (let i = prevIdx + 1; i < prevEntries.length; i += 1) {
        const candidateId = prevEntries[i]!.id;
        if (byId.has(candidateId)) {
          nextId = candidateId;
          break;
        }
      }
      if (!nextId) {
        for (let i = prevIdx - 1; i >= 0; i -= 1) {
          const candidateId = prevEntries[i]!.id;
          if (byId.has(candidateId)) {
            nextId = candidateId;
            break;
          }
        }
      }
    }
    lightboxState.historyEntryId = nextId ?? nextEntries[0]!.id;
  }
}

export function openHistoryLightbox(
  entries: readonly ImageHistoryEntry[],
  entryId: string,
): void {
  let source: ImageHistoryEntry[];
  if (imageHistoryLoaded.value) {
    const byId = new Map<string, ImageHistoryEntry>(
      imageHistoryEntries.map((item) => [item.id, item]),
    );
    source = [];
    for (const item of entries) {
      const latest = byId.get(item.id);
      if (latest) source.push(latest);
    }
  } else {
    source = [...entries];
  }
  if (source.length === 0) return;
  const resolved =
    source.some((item) => item.id === entryId) ? entryId : source[0]!.id;

  lightboxState.mode = 'history';
  lightboxState.target = null;
  lightboxState.annotation = null;
  lightboxState.candidateId = null;
  lightboxState.compareMode = false;
  lightboxState.compareRightCandidateId = null;
  lightboxState.historyEntries = source;
  lightboxState.historyEntryId = resolved;
  lightboxState.open = true;
}

export function closeLightbox(): void {
  lightboxState.open = false;
  lightboxState.mode = 'annotation';
  lightboxState.target = null;
  lightboxState.annotation = null;
  lightboxState.candidateId = null;
  lightboxState.compareMode = false;
  lightboxState.compareRightCandidateId = null;
  lightboxState.historyEntries = [];
  lightboxState.historyEntryId = null;
}

export function removeHistoryLightboxEntry(entryId: string): void {
  if (!lightboxState.open || lightboxState.mode !== 'history') return;
  const idx = lightboxState.historyEntries.findIndex((item) => item.id === entryId);
  if (idx < 0) return;

  const wasCurrent = lightboxState.historyEntryId === entryId;
  lightboxState.historyEntries.splice(idx, 1);

  if (lightboxState.historyEntries.length === 0) {
    closeLightbox();
    return;
  }

  if (wasCurrent) {
    const nextIdx = Math.min(idx, lightboxState.historyEntries.length - 1);
    lightboxState.historyEntryId = lightboxState.historyEntries[nextIdx]!.id;
  }
}

export function syncLightboxAnnotation(
  target: AnnotationTargetKey,
  updated: SentenceAnnotation,
): boolean {
  if (!lightboxState.open || lightboxState.mode !== 'annotation') return false;
  const currentTarget = lightboxState.target;
  if (
    !currentTarget ||
    currentTarget.chatId !== target.chatId ||
    currentTarget.messageId !== target.messageId ||
    currentTarget.swipeId !== target.swipeId ||
    currentTarget.annotationId !== target.annotationId
  ) {
    return false;
  }

  if (updated.candidates.length === 0) {
    closeLightbox();
    return true;
  }

  lightboxState.annotation = updated;
  const stillExists =
    lightboxState.candidateId !== null &&
    updated.candidates.some((item) => item.id === lightboxState.candidateId);
  if (!stillExists) {
    const preferredId = updated.selectedCandidateId;
    lightboxState.candidateId =
      (preferredId && updated.candidates.some((item) => item.id === preferredId)
        ? preferredId
        : null) ?? updated.candidates[0]!.id;
  }
  if (updated.candidates.length < 2) {
    lightboxState.compareMode = false;
    lightboxState.compareRightCandidateId = null;
  } else if (lightboxState.compareMode) {
    const rightStillExists =
      lightboxState.compareRightCandidateId !== null &&
      lightboxState.compareRightCandidateId !== lightboxState.candidateId &&
      updated.candidates.some((item) => item.id === lightboxState.compareRightCandidateId);
    if (!rightStillExists) {
      lightboxState.compareRightCandidateId = resolveDefaultCompareRightId(
        updated.candidates,
        lightboxState.candidateId,
      );
    }
  }
  return true;
}

export function closeLightboxIfMatches(filter: LightboxTargetFilter): boolean {
  if (!lightboxState.open || lightboxState.mode !== 'annotation') return false;

  const hasContextFilter =
    filter.chatId !== undefined ||
    filter.messageId !== undefined ||
    filter.swipeId !== undefined;
  const currentTarget = lightboxState.target;

  if (!currentTarget) {
    if (hasContextFilter) return false;
    if (
      filter.annotationId !== undefined &&
      lightboxState.annotation?.id !== filter.annotationId
    ) {
      return false;
    }
    closeLightbox();
    return true;
  }

  if (filter.chatId !== undefined && currentTarget.chatId !== filter.chatId) return false;
  if (filter.messageId !== undefined && currentTarget.messageId !== filter.messageId) return false;
  if (filter.swipeId !== undefined && currentTarget.swipeId !== filter.swipeId) return false;
  if (
    filter.annotationId !== undefined &&
    currentTarget.annotationId !== filter.annotationId
  ) {
    return false;
  }

  closeLightbox();
  return true;
}

export function stepLightboxCandidate(delta: 1 | -1): void {
  if (lightboxState.mode === 'history') {
    syncHistoryLightboxEntries();
    const entries = getLiveHistoryLightboxEntries();
    if (entries.length <= 1) return;
    const currentIdx = entries.findIndex((item) => item.id === lightboxState.historyEntryId);
    const safeIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextIdx = (safeIdx + delta + entries.length) % entries.length;
    lightboxState.historyEntryId = entries[nextIdx]!.id;
    return;
  }

  const candidates = lightboxState.annotation?.candidates;
  if (!candidates || candidates.length <= 1) return;

  const currentIdx = candidates.findIndex((item) => item.id === lightboxState.candidateId);
  const safeIdx = currentIdx >= 0 ? currentIdx : 0;
  const nextIdx = (safeIdx + delta + candidates.length) % candidates.length;
  const nextId = candidates[nextIdx]!.id;
  lightboxState.candidateId = nextId;
  if (lightboxState.compareMode && lightboxState.compareRightCandidateId === nextId) {
    lightboxState.compareRightCandidateId = resolveDefaultCompareRightId(candidates, nextId);
  }
}

watch(
  () => [imageHistoryLoaded.value, ...imageHistoryEntries],
  () => {
    syncHistoryLightboxEntries();
  },
);
