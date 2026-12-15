import { reactive } from 'vue';
import type { StoryboardPage } from '../core/types';

export type IllustrationStudioTabId =
  | 'basic'
  | 'characters'
  | 'director'
  | 'critique'
  | 'negative'
  | 'advanced';
export type IllustrationStudioAdvancedSection = 'director' | 'critique' | 'preview';

export interface IllustrationStudioPayload {
  chatId?: string;
  messageId: number;
  swipeId: string;
  annotationId: string;
  initialTab?: IllustrationStudioTabId;
  openSection?: IllustrationStudioAdvancedSection;
}

export const illustrationStudioState = reactive<{
  open: boolean;
  payload: IllustrationStudioPayload | null;
}>({
  open: false,
  payload: null,
});

export function openIllustrationStudioModal(payload: IllustrationStudioPayload): void {
  closeComicViewerModal();
  closeStoryboardModal();
  illustrationStudioState.payload = { ...payload };
  illustrationStudioState.open = true;
}

export function closeIllustrationStudioModal(): void {
  illustrationStudioState.open = false;
  illustrationStudioState.payload = null;
}

export interface ComicViewerPayload {
  chatId?: string;
  messageId: number;
  swipeId: string;
  pageId: string;
}

export const comicViewerState = reactive<{
  open: boolean;
  payload: ComicViewerPayload | null;
}>({
  open: false,
  payload: null,
});

export function openComicViewerModal(payload: ComicViewerPayload): void {
  closeIllustrationStudioModal();
  comicViewerState.payload = { ...payload };
  comicViewerState.open = true;
}

export function closeComicViewerModal(): void {
  comicViewerState.open = false;
  comicViewerState.payload = null;
}

export interface StoryboardModalPayload {
  chatId?: string;
  messageId: number;
  swipeId: string;
  annotationId?: string;
  candidateId?: string;
  pageId?: string;
  initialPage?: StoryboardPage;
}

export const storyboardModalState = reactive<{
  open: boolean;
  hasUnsavedDraft: boolean;
  payload: StoryboardModalPayload | null;
}>({
  open: false,
  hasUnsavedDraft: false,
  payload: null,
});

export function openStoryboardModal(payload: StoryboardModalPayload): void {
  closeComicViewerModal();
  closeIllustrationStudioModal();
  storyboardModalState.hasUnsavedDraft = false;
  storyboardModalState.payload = { ...payload };
  storyboardModalState.open = true;
}

export function closeStoryboardModal(): void {
  storyboardModalState.open = false;
  storyboardModalState.hasUnsavedDraft = false;
  storyboardModalState.payload = null;
}

export function setStoryboardHasUnsavedDraft(dirty: boolean): void {
  storyboardModalState.hasUnsavedDraft = dirty;
}

function findCardInStageHosts(annotationId: string, preferredMesEl?: HTMLElement | null): HTMLElement | null {
  const hosts: HTMLElement[] = [];
  if (preferredMesEl) {
    const preferred = preferredMesEl.querySelector<HTMLElement>('.ink-stage-host');
    if (preferred) hosts.push(preferred);
  }
  for (const host of document.querySelectorAll<HTMLElement>('.ink-stage-host')) {
    if (!hosts.includes(host)) hosts.push(host);
  }
  for (const host of hosts) {
    const shadow = host.shadowRoot;
    if (!shadow) continue;
    const cards = shadow.querySelectorAll<HTMLElement>('[data-inkframe-card-id]');
    for (const card of cards) {
      if (card.getAttribute('data-inkframe-card-id') === annotationId) return card;
    }
  }
  return null;
}

export function jumpToChatMessage(messageId: number, annotationId?: string): boolean {
  if (typeof document === 'undefined') return false;
  const mesEl = document.querySelector<HTMLElement>(`#chat .mes[mesid="${messageId}"]`);
  let targetEl: HTMLElement | null = null;
  if (annotationId) {
    targetEl = findCardInStageHosts(annotationId, mesEl);
    if (!targetEl) {
      const cards = document.querySelectorAll<HTMLElement>('[data-inkframe-card-id]');
      for (const el of cards) {
        if (el.getAttribute('data-inkframe-card-id') === annotationId) {
          targetEl = el;
          break;
        }
      }
    }
  }
  if (!targetEl) {
    targetEl = mesEl;
  }
  if (!targetEl) return false;
  if (typeof targetEl.scrollIntoView === 'function') {
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  const cardEl = targetEl.shadowRoot?.querySelector<HTMLElement>('.ink-card')
    ?? targetEl.querySelector<HTMLElement>('.ink-card')
    ?? (targetEl.classList.contains('ink-card') ? targetEl : null);
  if (cardEl) {
    cardEl.classList.remove('ink-card--flash');
    cardEl.classList.add('ink-card--flash');
    setTimeout(() => cardEl.classList.remove('ink-card--flash'), 1200);
  }
  return true;
}
