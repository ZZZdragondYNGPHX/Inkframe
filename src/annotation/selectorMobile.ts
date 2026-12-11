import type { AnnotationSelectorContext } from './selectorDesktop';

export interface MobileSelectorOptions {
  longPressMs?: number;
}

const DEFAULT_LONG_PRESS_MS = 300;
const MOVE_CANCEL_THRESHOLD_PX = 10;

interface MobileGesture {
  id: number;
  startX: number;
  startY: number;
  startOffset: number;
  moved: boolean;
  long: boolean;
  selectionId: string | null;
  anchorStart: number;
  anchorEnd: number;
  notifiedBlocked: boolean;
}

export function attachMobileSelector(
  context: AnnotationSelectorContext,
  options: MobileSelectorOptions = {},
): () => void {
  const longPressMs = options.longPressMs ?? DEFAULT_LONG_PRESS_MS;
  let gesture: MobileGesture | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const suppress = (event: Event) => {
    if (context.isIgnoredTarget(event)) return;
    event.preventDefault();
  };

  const down = (event: TouchEvent) => {
    if (context.isIgnoredTarget(event)) return;
    clearTimer();
    gesture = undefined;
    if (event.touches.length !== 1) return;
    const touch = event.touches[0]!;
    const offset = context.pointToOffset(touch.clientX, touch.clientY);
    if (offset === null) return;

    gesture = {
      id: touch.identifier,
      startX: touch.clientX,
      startY: touch.clientY,
      startOffset: offset,
      moved: false,
      long: false,
      selectionId: null,
      anchorStart: offset,
      anchorEnd: offset,
      notifiedBlocked: false,
    };

    timer = setTimeout(() => {
      timer = undefined;
      if (!gesture || gesture.moved) return;
      gesture.long = true;

      const savedId = context.findSavedAt(gesture.startOffset);
      if (savedId) {
        context.selectExisting(savedId);
        return;
      }

      const word = context.findWordRange(gesture.startOffset);
      if (!word) return;

      const created = context.addRange(word.start, word.end, { mergeAdjacent: false, activate: true });
      if (!created) return;

      navigator.vibrate?.(15);
      gesture.selectionId = created.id;
      gesture.anchorStart = created.start;
      gesture.anchorEnd = created.end;
    }, longPressMs);
  };

  const move = (event: TouchEvent) => {
    if (!gesture) return;
    const touch = Array.from(event.touches).find(item => item.identifier === gesture!.id);

    if (!gesture.long) {
      // Before long-press activates: never call preventDefault so native scrolling is untouched.
      if (!touch || event.touches.length !== 1 || Math.hypot(touch.clientX - gesture.startX, touch.clientY - gesture.startY) > MOVE_CANCEL_THRESHOLD_PX) {
        gesture.moved = true;
        clearTimer();
      }
      return;
    }

    // Long-press already activated: finger drag extends the selection without scrolling.
    if (!touch || event.touches.length !== 1) return;
    event.preventDefault();
    if (!gesture.selectionId) return;

    const moveOffset = context.pointToOffset(touch.clientX, touch.clientY, { allowFallbackOnIgnored: true });
    if (moveOffset === null) return;

    const fixed = moveOffset >= gesture.anchorStart ? gesture.anchorStart : gesture.anchorEnd;
    const desired = moveOffset >= gesture.anchorStart
      ? Math.max(gesture.anchorEnd, moveOffset)
      : moveOffset;

    const { offset: clamped, blocked } = context.clampAgainstSaved(fixed, desired);
    if (blocked) {
      if (!gesture.notifiedBlocked) {
        gesture.notifiedBlocked = true;
        context.notify('不能越过已有标注。');
      }
    } else {
      gesture.notifiedBlocked = false;
    }

    const nextStart = Math.min(fixed, clamped);
    const nextEnd = Math.max(fixed, clamped);
    if (nextEnd > nextStart) {
      context.updateRange(gesture.selectionId, nextStart, nextEnd, { commit: false });
    }
  };

  const up = (event: TouchEvent) => {
    clearTimer();
    const current = gesture;
    gesture = undefined;
    if (!current) return;
    if (!Array.from(event.changedTouches).some(touch => touch.identifier === current.id)) return;

    if (current.long) {
      event.preventDefault();
      if (current.selectionId) {
        context.commitSelection(current.selectionId);
      }
      return;
    }

    if (current.moved) return;

    event.preventDefault(); // Prevent synthetic click after tap.

    const savedId = context.findSavedAt(current.startOffset);
    if (savedId) {
      context.selectExisting(savedId);
      return;
    }

    const pending = context.findPendingAt(current.startOffset);
    if (pending) {
      context.activateSelection(pending.id);
      return;
    }

    const sentence = context.findSentenceRange(current.startOffset);
    if (sentence) {
      context.addRange(sentence.start, sentence.end, { mergeAdjacent: true, activate: true });
    }
  };

  // Never clear active selection or handles on touchcancel — only clean up the in-flight gesture.
  const cancel = () => {
    clearTimer();
    const current = gesture;
    gesture = undefined;
    if (current?.long && current.selectionId) {
      context.commitSelection(current.selectionId);
    }
  };

  context.root.addEventListener('contextmenu', suppress);
  context.root.addEventListener('selectstart', suppress);
  context.root.addEventListener('touchstart', down, { passive: true });
  context.root.addEventListener('touchmove', move, { passive: false });
  context.root.addEventListener('touchend', up, { passive: false });
  context.root.addEventListener('touchcancel', cancel);

  return () => {
    clearTimer();
    gesture = undefined;
    context.root.removeEventListener('contextmenu', suppress);
    context.root.removeEventListener('selectstart', suppress);
    context.root.removeEventListener('touchstart', down);
    context.root.removeEventListener('touchmove', move);
    context.root.removeEventListener('touchend', up);
    context.root.removeEventListener('touchcancel', cancel);
  };
}
