import type { DomTextSegment } from '../core/domText';
import type { OffsetRange, PointToOffsetFn } from './selectionOverlay';
import type { PendingSelection } from './types';

/** Shared selector contract: selectors own input gestures; mode owns ranges, state & overlay. */
export interface AnnotationSelectorContext {
  root: HTMLElement;
  fullText: string;
  segments: readonly DomTextSegment[];
  pointToOffset: PointToOffsetFn;
  isIgnoredTarget: (event: Event) => boolean;
  findSavedAt: (offset: number) => string | undefined;
  findPendingAt: (offset: number) => PendingSelection | undefined;
  findSentenceRange: (offset: number) => OffsetRange | null;
  findWordRange: (offset: number) => OffsetRange | null;
  clampAgainstSaved: (fixedOffset: number, movingOffset: number) => { offset: number; blocked: boolean };
  preview: (start: number | null, end?: number | null) => void;
  addRange: (start: number, end: number, options?: { mergeAdjacent?: boolean; activate?: boolean }) => PendingSelection | undefined;
  updateRange: (id: string, start: number, end: number, options?: { commit?: boolean }) => PendingSelection | undefined;
  commitSelection: (id: string) => void;
  selectExisting: (annotationId: string) => void;
  activateSelection: (id: string | null) => void;
  notify: (message: string) => void;
}

export function attachDesktopSelector(context: AnnotationSelectorContext): () => void {
  let anchorOffset: number | null = null;
  let currentOffset: number | null = null;
  let clickedSavedId: string | null = null;
  let suppressNextClick = false;
  const doc = context.root.ownerDocument;

  const down = (event: MouseEvent) => {
    if (event.button !== 0) return;
    if (context.isIgnoredTarget(event)) return;
    const offset = context.pointToOffset(event.clientX, event.clientY);
    if (offset === null) return;
    event.preventDefault();
    const savedId = context.findSavedAt(offset);
    if (savedId) {
      clickedSavedId = savedId;
      anchorOffset = currentOffset = null;
      return;
    }
    clickedSavedId = null;
    anchorOffset = currentOffset = offset;
    context.preview(null);
  };

  const move = (event: MouseEvent) => {
    if (anchorOffset === null) return;
    const offset = context.pointToOffset(event.clientX, event.clientY, { allowFallbackOnIgnored: true });
    if (offset === null) return;
    currentOffset = offset;
    const low = Math.min(anchorOffset, currentOffset);
    const high = Math.max(anchorOffset, currentOffset);
    if (high > low) {
      context.preview(low, high);
    } else {
      context.preview(null);
    }
  };

  const up = () => {
    if (anchorOffset === null || currentOffset === null) return;
    const low = Math.min(anchorOffset, currentOffset);
    const high = Math.max(anchorOffset, currentOffset);
    anchorOffset = currentOffset = null;
    context.preview(null);
    if (high > low) {
      context.addRange(low, high, { mergeAdjacent: false, activate: true });
      suppressNextClick = true;
    } else {
      const pending = context.findPendingAt(low);
      if (pending) {
        context.activateSelection(pending.id);
        suppressNextClick = true;
      }
    }
  };

  const click = (event: MouseEvent) => {
    if (context.isIgnoredTarget(event)) return;
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    if (clickedSavedId) {
      const id = clickedSavedId;
      clickedSavedId = null;
      context.selectExisting(id);
      return;
    }
    const offset = context.pointToOffset(event.clientX, event.clientY);
    if (offset === null) return;
    const savedId = context.findSavedAt(offset);
    if (savedId) {
      context.selectExisting(savedId);
      return;
    }
    const pending = context.findPendingAt(offset);
    if (pending) {
      context.activateSelection(pending.id);
    }
  };

  context.root.addEventListener('mousedown', down);
  context.root.addEventListener('click', click);
  doc.addEventListener('mousemove', move);
  doc.addEventListener('mouseup', up, true);

  return () => {
    anchorOffset = currentOffset = null;
    clickedSavedId = null;
    context.root.removeEventListener('mousedown', down);
    context.root.removeEventListener('click', click);
    doc.removeEventListener('mousemove', move);
    doc.removeEventListener('mouseup', up, true);
  };
}
