import { reactive } from 'vue';
import type { AnnotationTargetKey, SentenceAnnotation } from '../core/types';

export interface LightboxTargetFilter {
  chatId?: string;
  messageId?: number;
  swipeId?: string;
  annotationId?: string;
}

export interface LightboxState {
  open: boolean;
  target: AnnotationTargetKey | null;
  annotation: SentenceAnnotation | null;
  candidateId: string | null;
}

export const lightboxState = reactive<LightboxState>({
  open: false,
  target: null,
  annotation: null,
  candidateId: null,
});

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

  lightboxState.target = target ? { ...target } : null;
  lightboxState.annotation = annotation;
  lightboxState.candidateId = resolved;
  lightboxState.open = true;
}

export function closeLightbox(): void {
  lightboxState.open = false;
  lightboxState.target = null;
  lightboxState.annotation = null;
  lightboxState.candidateId = null;
}

export function syncLightboxAnnotation(
  target: AnnotationTargetKey,
  updated: SentenceAnnotation,
): boolean {
  if (!lightboxState.open) return false;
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
  return true;
}

export function closeLightboxIfMatches(filter: LightboxTargetFilter): boolean {
  if (!lightboxState.open) return false;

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
  const candidates = lightboxState.annotation?.candidates;
  if (!candidates || candidates.length <= 1) return;

  const currentIdx = candidates.findIndex((item) => item.id === lightboxState.candidateId);
  const safeIdx = currentIdx >= 0 ? currentIdx : 0;
  const nextIdx = (safeIdx + delta + candidates.length) % candidates.length;
  lightboxState.candidateId = candidates[nextIdx]!.id;
}
