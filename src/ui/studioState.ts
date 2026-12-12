import { reactive } from 'vue';
import type { StoryboardPage } from '../core/types';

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
  payload: StoryboardModalPayload | null;
}>({
  open: false,
  payload: null,
});

export const bookReaderState = reactive<{
  open: boolean;
  initialMessageId: number | null;
}>({
  open: false,
  initialMessageId: null,
});

export function openStoryboardModal(payload: StoryboardModalPayload): void {
  storyboardModalState.payload = { ...payload };
  storyboardModalState.open = true;
}

export function closeStoryboardModal(): void {
  storyboardModalState.open = false;
  storyboardModalState.payload = null;
}

export function openBookReaderModal(initialMessageId?: number): void {
  bookReaderState.initialMessageId = initialMessageId ?? null;
  bookReaderState.open = true;
}

export function closeBookReaderModal(): void {
  bookReaderState.open = false;
  bookReaderState.initialMessageId = null;
}

export function jumpToChatMessage(messageId: number, annotationId?: string): boolean {
  if (typeof document === 'undefined') return false;
  let targetEl: HTMLElement | null = null;
  if (annotationId) {
    const cards = document.querySelectorAll<HTMLElement>('[data-inkframe-card-id]');
    for (const el of cards) {
      if (el.getAttribute('data-inkframe-card-id') === annotationId) {
        targetEl = el;
        break;
      }
    }
  }
  if (!targetEl) {
    targetEl = document.querySelector<HTMLElement>(`#chat .mes[mesid="${messageId}"]`);
  }
  if (!targetEl) return false;
  if (typeof targetEl.scrollIntoView === 'function') {
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  const cardEl = targetEl.shadowRoot?.querySelector<HTMLElement>('.ink-card');
  if (cardEl) {
    cardEl.classList.remove('ink-card--flash');
    cardEl.classList.add('ink-card--flash');
    setTimeout(() => cardEl.classList.remove('ink-card--flash'), 1200);
  }
  return true;
}
