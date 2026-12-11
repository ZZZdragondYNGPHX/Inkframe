import type { AnnotationToken, TokenSelectorContext } from './selectorDesktop';

export interface MobileSelectorOptions { longPressMs?: number; rangeMode?: boolean }

export function attachMobileSelector(context: TokenSelectorContext, options: MobileSelectorOptions = {}): () => void {
  let gesture: { id: number; x: number; y: number; token: AnnotationToken; moved: boolean; long: boolean } | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clearTimer = () => { clearTimeout(timer); timer = undefined; };
  const suppress = (event: Event) => event.preventDefault();
  const down = (event: TouchEvent) => {
    clearTimer();
    gesture = undefined;
    if (event.touches.length !== 1) return;
    const touch = event.touches[0]!;
    const token = context.tokenAt(event.target);
    if (!token) return;
    gesture = { id: touch.identifier, x: touch.clientX, y: touch.clientY, token, moved: false, long: false };
    timer = setTimeout(() => {
      if (!gesture || gesture.moved) return;
      gesture.long = true;
      if (context.selectExisting(token)) return;
      context.setRangeAnchor(token.index);
      context.preview(token.index, token.index);
      navigator.vibrate?.(15);
    }, options.longPressMs ?? 200);
  };
  const move = (event: TouchEvent) => {
    if (!gesture) return;
    const touch = Array.from(event.touches).find(item => item.identifier === gesture!.id);
    if (!touch || event.touches.length !== 1 || Math.hypot(touch.clientX - gesture.x, touch.clientY - gesture.y) > 10) {
      gesture.moved = true;
      clearTimer();
      if (gesture.long) { context.setRangeAnchor(null); context.preview(null); }
    }
    // No preventDefault: vertical movement always retains native scrolling.
  };
  const up = (event: TouchEvent) => {
    clearTimer();
    const current = gesture;
    gesture = undefined;
    if (!current || current.moved || !Array.from(event.changedTouches).some(touch => touch.identifier === current.id)) return;
    event.preventDefault(); // Avoid the synthetic mouse click after a tap.
    if (current.long || context.selectExisting(current.token)) return;
    const anchor = context.getRangeAnchor();
    if (anchor !== null) {
      context.addRange(anchor, current.token.index);
      context.setRangeAnchor(null);
      context.preview(null);
    } else if (options.rangeMode) {
      context.setRangeAnchor(current.token.index);
      context.preview(current.token.index, current.token.index);
    } else {
      const sentence = context.tokens.filter(token => token.sentIndex === current.token.sentIndex);
      context.addRange(sentence[0]!.index, sentence.at(-1)!.index, true);
    }
  };
  const cancel = () => { clearTimer(); gesture = undefined; context.setRangeAnchor(null); context.preview(null); };
  context.root.addEventListener('contextmenu', suppress);
  context.root.addEventListener('selectstart', suppress);
  context.root.addEventListener('touchstart', down, { passive: true });
  context.root.addEventListener('touchmove', move, { passive: true });
  context.root.addEventListener('touchend', up, { passive: false });
  context.root.addEventListener('touchcancel', cancel);
  return () => {
    cancel();
    context.root.removeEventListener('contextmenu', suppress);
    context.root.removeEventListener('selectstart', suppress);
    context.root.removeEventListener('touchstart', down);
    context.root.removeEventListener('touchmove', move);
    context.root.removeEventListener('touchend', up);
    context.root.removeEventListener('touchcancel', cancel);
  };
}
