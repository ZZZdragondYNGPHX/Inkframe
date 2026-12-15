import { isIgnoredDomElement, type DomTextSegment } from '../core/domText';

export interface DomPoint {
  node: Text;
  offset: number;
}

export interface OffsetRange {
  start: number;
  end: number;
}

export interface SavedOffsetRange extends OffsetRange {
  id: string;
}

export interface PendingOffsetRange extends OffsetRange {
  id: string;
}

export interface PointToOffsetOptions {
  allowFallbackOnIgnored?: boolean;
}

export type PointToOffsetFn = (
  clientX: number,
  clientY: number,
  options?: PointToOffsetOptions,
) => number | null;

interface CaretApis {
  caretPositionFromPoint?: (x: number, y: number, options?: { shadowRoots: ShadowRoot[] }) => { readonly offsetNode: Node | null; readonly offset: number } | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
}

interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const DEFAULT_LINE_HEIGHT = 20;
const MIN_TOUCH_Y_OFFSET = 18;
const MAX_TOUCH_Y_OFFSET = 24;

const IGNORED_PLUGIN_CLASSES = [
  'ink-card-host',
  'ink-sel-overlay',
  'ink-sel-handle',
] as const;

function isIgnoredPluginElement(el: Element): boolean {
  if (isIgnoredDomElement(el)) return true;
  for (const cls of IGNORED_PLUGIN_CLASSES) {
    if (el.classList.contains(cls)) return true;
  }
  return false;
}

function nextParentNode(node: Node): Node | null {
  if (node.parentNode) return node.parentNode;
  if ('host' in node) {
    const host = (node as ShadowRoot).host;
    if (host instanceof Node) return host;
  }
  return null;
}

function isNodeInRoot(node: Node, root: HTMLElement): boolean {
  if (root.contains(node)) return true;
  let current: Node | null = node;
  while (current) {
    if (current === root) return true;
    current = nextParentNode(current);
  }
  return false;
}

/** Single source of truth for checking whether a DOM target belongs to ignored plugin UI inside root. */
export function isIgnoredTarget(target: EventTarget | null, root: HTMLElement): boolean {
  if (!(target instanceof Node)) return false;
  let current: Node | null = target.nodeType === 3
    ? (target.parentElement ?? nextParentNode(target))
    : target;
  while (current && current !== root) {
    if (current instanceof Element && isIgnoredPluginElement(current)) return true;
    current = nextParentNode(current);
  }
  return false;
}

/** Checks whether an Event originated inside ignored plugin UI (including across Shadow DOM boundaries). */
export function isIgnoredEvent(event: Event, root: HTMLElement): boolean {
  if (typeof event.composedPath === 'function') {
    for (const entry of event.composedPath()) {
      if (entry === root) break;
      if (entry instanceof Element && isIgnoredPluginElement(entry)) return true;
    }
  }
  return isIgnoredTarget(event.target, root);
}

/** Maps a fullText character offset to a real DOM (Text, offset) point. */
export function offsetToDomPoint(
  segments: readonly DomTextSegment[],
  offset: number,
  preferEnd = false,
): DomPoint | null {
  if (!segments.length) return null;
  const first = segments[0]!;
  const last = segments[segments.length - 1]!;
  if (offset <= first.start) return { node: first.node, offset: 0 };
  if (offset >= last.end) return { node: last.node, offset: last.node.data.length };

  let low = 0;
  let high = segments.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const seg = segments[mid]!;
    if (offset < seg.start) {
      high = mid - 1;
    } else if (offset > seg.end) {
      low = mid + 1;
    } else if (offset === seg.end && !preferEnd) {
      const next = segments[mid + 1];
      if (next) return { node: next.node, offset: 0 };
      return { node: seg.node, offset: seg.node.data.length };
    } else if (offset === seg.start && preferEnd) {
      const prev = segments[mid - 1];
      if (prev && prev.end === offset) return { node: prev.node, offset: prev.node.data.length };
      return { node: seg.node, offset: 0 };
    } else {
      return { node: seg.node, offset: offset - seg.start };
    }
  }

  // Offset falls inside a synthetic gap (e.g. \n or \n\n between blocks).
  // `high` is the segment immediately before the gap; `low` is immediately after.
  if (preferEnd) {
    const prev = segments[Math.max(0, high)]!;
    return { node: prev.node, offset: prev.node.data.length };
  }
  const next = segments[Math.min(segments.length - 1, low)]!;
  return { node: next.node, offset: 0 };
}

/** Maps a DOM (Node, offset) point back into the fullText coordinate space. */
export function domPointToOffset(
  segments: readonly DomTextSegment[],
  node: Node,
  offset: number,
): number | null {
  if (!segments.length) return null;
  if (node.nodeType === 3) {
    for (const seg of segments) {
      if (seg.node === node) {
        const clamped = Math.max(0, Math.min(seg.node.data.length, offset));
        return seg.start + clamped;
      }
    }
    return null;
  }

  if (node.nodeType === 1) {
    const element = node as Element;
    const childCount = element.childNodes.length;
    if (offset < childCount) {
      for (let idx = offset; idx < childCount; idx++) {
        const child = element.childNodes[idx]!;
        for (const seg of segments) {
          if (seg.node === child || (child.nodeType === 1 && child.contains(seg.node))) {
            return seg.start;
          }
        }
      }
    }
    // Past last child or after trailing non-text child: snap to last segment inside element.
    for (let i = segments.length - 1; i >= 0; i--) {
      const seg = segments[i]!;
      if (element.contains(seg.node)) return seg.end;
    }
  }

  return null;
}

function rectDistanceSquared(rect: RectLike, x: number, y: number): number {
  const dx = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
  const dy = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
  // Weight vertical distance heavily so points to the left/right of a line stay on that line.
  return dx * dx + dy * dy * 16;
}

function getSafeRangeRects(range: Range): RectLike[] {
  const list: RectLike[] = [];
  if (typeof range.getClientRects === 'function') {
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width > 0 && rect.height > 0) list.push(rect);
    }
  }
  if (!list.length && typeof range.getBoundingClientRect === 'function') {
    const rect = range.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) list.push(rect);
  }
  return list;
}

function pointToOffsetByGeometry(
  doc: Document,
  segments: readonly DomTextSegment[],
  clientX: number,
  clientY: number,
): number | null {
  let bestSegment: DomTextSegment | null = null;
  let bestSegmentDist = Infinity;
  const range = doc.createRange();

  for (const seg of segments) {
    if (!seg.node.data.length) continue;
    range.setStart(seg.node, 0);
    range.setEnd(seg.node, seg.node.data.length);
    const rects = getSafeRangeRects(range);
    for (const rect of rects) {
      const dist = rectDistanceSquared(rect, clientX, clientY);
      if (dist < bestSegmentDist) {
        bestSegmentDist = dist;
        bestSegment = seg;
      }
    }
  }

  if (!bestSegment) return null;

  const len = bestSegment.node.data.length;
  let bestOffset = bestSegment.start;
  let bestCharDist = Infinity;

  // Find closest character in the winning segment, then pick left or right edge.
  for (let i = 0; i < len; i++) {
    range.setStart(bestSegment.node, i);
    range.setEnd(bestSegment.node, i + 1);
    const rects = getSafeRangeRects(range);
    for (const rect of rects) {
      const dist = rectDistanceSquared(rect, clientX, clientY);
      if (dist < bestCharDist) {
        bestCharDist = dist;
        const midX = rect.left + rect.width / 2;
        bestOffset = bestSegment.start + (clientX >= midX ? i + 1 : i);
      }
    }
  }

  return bestCharDist < Infinity ? bestOffset : null;
}

/** Resolves viewport coordinates (clientX, clientY) to a fullText character offset. */
export function pointToOffset(
  root: HTMLElement,
  segments: readonly DomTextSegment[],
  clientX: number,
  clientY: number,
  options: PointToOffsetOptions = {},
): number | null {
  if (!segments.length) return null;
  const minOffset = segments[0]!.start;
  const maxOffset = segments[segments.length - 1]!.end;
  const doc = root.ownerDocument;
  const caretDoc = doc as unknown as CaretApis;
  const allowFallbackOnIgnored = options.allowFallbackOnIgnored === true;
  let hitIgnored = false;

  if (typeof caretDoc.caretPositionFromPoint === 'function') {
    const tree = root.getRootNode();
    let pos;
    if (tree instanceof ShadowRoot) {
      try { pos = caretDoc.caretPositionFromPoint(clientX, clientY, { shadowRoots: [tree] }); }
      catch { /* Older engines only accept the two-coordinate form. */ }
    }
    if (!pos?.offsetNode || !isNodeInRoot(pos.offsetNode, root)) {
      try { pos = caretDoc.caretPositionFromPoint(clientX, clientY); }
      catch { /* Fall through to Range and geometry. */ }
    }
    if (pos?.offsetNode && isNodeInRoot(pos.offsetNode, root)) {
      if (isIgnoredTarget(pos.offsetNode, root)) {
        hitIgnored = true;
      } else {
        const resolved = domPointToOffset(segments, pos.offsetNode, pos.offset);
        if (resolved !== null) return Math.max(minOffset, Math.min(maxOffset, resolved));
      }
    }
  }

  if (typeof caretDoc.caretRangeFromPoint === 'function') {
    const range = caretDoc.caretRangeFromPoint(clientX, clientY);
    if (range?.startContainer && isNodeInRoot(range.startContainer, root)) {
      if (isIgnoredTarget(range.startContainer, root)) {
        hitIgnored = true;
      } else {
        const resolved = domPointToOffset(segments, range.startContainer, range.startOffset);
        if (resolved !== null) return Math.max(minOffset, Math.min(maxOffset, resolved));
      }
    }
  }

  if (hitIgnored && !allowFallbackOnIgnored) return null;

  const fallback = pointToOffsetByGeometry(doc, segments, clientX, clientY);
  if (fallback === null) return null;
  return Math.max(minOffset, Math.min(maxOffset, fallback));
}

/** Clamps a moving drag endpoint so it never crosses any saved annotation interval. */
export function clampAgainstSaved(
  saved: readonly OffsetRange[],
  fixedOffset: number,
  movingOffset: number,
): { offset: number; blocked: boolean } {
  if (movingOffset > fixedOffset) {
    let barrier = movingOffset;
    let blocked = false;
    for (const range of saved) {
      if (range.start < movingOffset && range.end > fixedOffset) {
        barrier = Math.min(barrier, Math.max(fixedOffset, range.start));
        blocked = true;
      }
    }
    return { offset: barrier, blocked };
  }
  if (movingOffset < fixedOffset) {
    let barrier = movingOffset;
    let blocked = false;
    for (const range of saved) {
      if (range.start < fixedOffset && range.end > movingOffset) {
        barrier = Math.max(barrier, Math.min(fixedOffset, range.end));
        blocked = true;
      }
    }
    return { offset: barrier, blocked };
  }
  return { offset: movingOffset, blocked: false };
}

/** Collects tight per-segment client rects for a [start, end) character range. */
export function getRangeClientRects(
  doc: Document,
  segments: readonly DomTextSegment[],
  start: number,
  end: number,
): RectLike[] {
  if (end <= start || !segments.length) return [];
  const rects: RectLike[] = [];
  const range = doc.createRange();

  for (const seg of segments) {
    if (seg.end <= start) continue;
    if (seg.start >= end) break;
    const localStart = Math.max(0, start - seg.start);
    const localEnd = Math.min(seg.node.data.length, end - seg.start);
    if (localEnd <= localStart) continue;
    range.setStart(seg.node, localStart);
    range.setEnd(seg.node, localEnd);
    rects.push(...getSafeRangeRects(range));
  }

  return rects;
}

export interface OverlayRenderState {
  saved: readonly SavedOffsetRange[];
  pending: readonly PendingOffsetRange[];
  activeSelectionId: string | null;
  preview: OffsetRange | null;
}

export interface SelectionOverlayOptions {
  root: HTMLElement;
  fullText: string;
  segments: readonly DomTextSegment[];
  saved: readonly SavedOffsetRange[];
  pointToOffset?: PointToOffsetFn;
  touchHandleYOffset?: number;
  getActiveRange: () => PendingOffsetRange | null;
  onHandleChange: (selectionId: string, start: number, end: number) => void;
  onHandleCommit: (selectionId: string) => void;
  onBlockedBySaved: () => void;
}

export interface SelectionOverlayHandle {
  element: HTMLDivElement;
  startHandle: HTMLDivElement;
  endHandle: HTMLDivElement;
  render: (state: OverlayRenderState) => void;
  sync: () => void;
  isHandleTarget: (target: EventTarget | null) => boolean;
  dispose: () => void;
}

function createHandleElement(doc: Document, side: 'start' | 'end'): HTMLDivElement {
  const handle = doc.createElement('div');
  handle.className = `ink-sel-handle ink-sel-handle--${side}`;
  handle.dataset.inkHandle = side;
  handle.setAttribute('data-inkframe-ignore', 'true');
  handle.setAttribute('role', 'slider');
  handle.setAttribute('aria-label', side === 'start' ? '调整选区起点' : '调整选区终点');
  handle.hidden = true;

  const pin = doc.createElement('span');
  pin.className = 'ink-sel-handle-pin';
  const drop = doc.createElement('span');
  drop.className = 'ink-sel-handle-drop';
  handle.append(pin, drop);
  return handle;
}

export function createSelectionOverlay(options: SelectionOverlayOptions): SelectionOverlayHandle {
  const { root, fullText, segments, saved } = options;
  const doc = root.ownerDocument;
  const win = doc.defaultView ?? window;

  const overlay = doc.createElement('div');
  overlay.className = 'ink-sel-overlay';
  overlay.setAttribute('data-inkframe-ignore', 'true');
  overlay.setAttribute('aria-hidden', 'true');

  const savedLayer = doc.createElement('div');
  savedLayer.className = 'ink-hl-layer ink-hl-layer--saved';

  const pendingLayer = doc.createElement('div');
  pendingLayer.className = 'ink-hl-layer ink-hl-layer--pending';

  const handlesLayer = doc.createElement('div');
  handlesLayer.className = 'ink-sel-handles';

  const startHandle = createHandleElement(doc, 'start');
  const endHandle = createHandleElement(doc, 'end');
  handlesLayer.append(startHandle, endHandle);
  overlay.append(savedLayer, pendingLayer, handlesLayer);
  root.append(overlay);

  let lastState: OverlayRenderState = { saved, pending: [], activeSelectionId: null, preview: null };
  let activeLineHeight = DEFAULT_LINE_HEIGHT;
  let rafId: number | undefined;
  let disposed = false;

  const resolvePoint: PointToOffsetFn = (x, y, pointOptions) =>
    options.pointToOffset ? options.pointToOffset(x, y, pointOptions) : pointToOffset(root, segments, x, y, pointOptions);

  function computeRangeRects(start: number, end: number, rootRect: RectLike): RectLike[] {
    const rects = getRangeClientRects(doc, segments, start, end);
    if (rects.length) return rects;
    // In layout-less test environments (jsdom) where root has 0x0 box, emit a single logical rect
    // when the range actually covers text segments so overlay state & handles remain inspectable.
    const hasOverlap = segments.some(seg => seg.start < end && seg.end > start);
    if (hasOverlap && rootRect.width === 0 && rootRect.height === 0) {
      return [{
        left: rootRect.left,
        top: rootRect.top,
        right: rootRect.left,
        bottom: rootRect.top + DEFAULT_LINE_HEIGHT,
        width: 0,
        height: DEFAULT_LINE_HEIGHT,
      }];
    }
    return [];
  }

  function appendRects(
    container: HTMLElement,
    rects: readonly RectLike[],
    rootRect: RectLike,
    className: string,
    attrs: Record<string, string>,
  ): void {
    for (const rect of rects) {
      const box = doc.createElement('div');
      box.className = className;
      box.style.left = `${rect.left - rootRect.left}px`;
      box.style.top = `${rect.top - rootRect.top}px`;
      box.style.width = `${rect.width}px`;
      box.style.height = `${rect.height}px`;
      for (const [key, value] of Object.entries(attrs)) {
        box.setAttribute(key, value);
      }
      container.append(box);
    }
  }

  function renderHandles(activeRects: readonly RectLike[], rootRect: RectLike): void {
    if (!activeRects.length) {
      startHandle.hidden = true;
      endHandle.hidden = true;
      return;
    }
    const first = activeRects[0]!;
    const last = activeRects[activeRects.length - 1]!;
    const startH = first.height > 0 ? first.height : DEFAULT_LINE_HEIGHT;
    const endH = last.height > 0 ? last.height : DEFAULT_LINE_HEIGHT;
    activeLineHeight = Math.round((startH + endH) / 2);

    startHandle.hidden = false;
    startHandle.style.left = `${first.left - rootRect.left}px`;
    startHandle.style.top = `${first.bottom - rootRect.top}px`;
    startHandle.style.setProperty('--ink-handle-line-h', `${startH}px`);

    endHandle.hidden = false;
    endHandle.style.left = `${last.right - rootRect.left}px`;
    endHandle.style.top = `${last.bottom - rootRect.top}px`;
    endHandle.style.setProperty('--ink-handle-line-h', `${endH}px`);
  }

  function paint(state: OverlayRenderState): void {
    if (disposed) return;
    const rect = root.getBoundingClientRect();
    const rootRect = { left: rect.left - root.scrollLeft, top: rect.top - root.scrollTop,
      width: rect.width, height: rect.height, bottom: rect.bottom, right: rect.right };

    savedLayer.replaceChildren();
    for (const item of state.saved) {
      const rects = computeRangeRects(item.start, item.end, rootRect);
      appendRects(savedLayer, rects, rootRect, 'ink-hl-rect ink-hl-rect--saved', {
        'data-ink-ann-id': item.id,
        'data-ink-start': String(item.start),
        'data-ink-end': String(item.end),
      });
    }

    pendingLayer.replaceChildren();
    let activeRects: RectLike[] = [];
    for (const item of state.pending) {
      const isActive = state.activeSelectionId === item.id;
      const rects = computeRangeRects(item.start, item.end, rootRect);
      if (isActive) activeRects = rects;
      appendRects(
        pendingLayer,
        rects,
        rootRect,
        isActive ? 'ink-hl-rect ink-hl-rect--pending ink-hl-rect--active' : 'ink-hl-rect ink-hl-rect--pending',
        {
          'data-ink-sel-id': item.id,
          'data-ink-start': String(item.start),
          'data-ink-end': String(item.end),
        },
      );
    }

    if (state.preview && state.preview.end > state.preview.start) {
      const previewRects = computeRangeRects(state.preview.start, state.preview.end, rootRect);
      appendRects(pendingLayer, previewRects, rootRect, 'ink-hl-rect ink-hl-rect--pending ink-hl-rect--active', {
        'data-ink-preview': 'true',
        'data-ink-start': String(state.preview.start),
        'data-ink-end': String(state.preview.end),
      });
      renderHandles([], rootRect);
      return;
    }

    renderHandles(activeRects, rootRect);
  }

  function scheduleSync(): void {
    if (disposed || rafId !== undefined) return;
    rafId = win.requestAnimationFrame(() => {
      rafId = undefined;
      paint(lastState);
    });
  }

  // Handle drag state (supports both touch and mouse)
  interface DragState {
    selectionId: string;
    side: 'start' | 'end';
    fixedOffset: number;
    touchId: number | null;
    isTouch: boolean;
    notifiedBlocked: boolean;
  }
  let drag: DragState | null = null;

  function applyHandleDrag(clientX: number, clientY: number): void {
    if (!drag) return;
    const yOffset = drag.isTouch
      ? (options.touchHandleYOffset ?? Math.max(MIN_TOUCH_Y_OFFSET, Math.min(MAX_TOUCH_Y_OFFSET, Math.round(activeLineHeight))))
      : 0;
    const rawOffset = resolvePoint(clientX, clientY - yOffset, { allowFallbackOnIgnored: true });
    if (rawOffset === null) return;

    const { offset: clampedOffset, blocked } = clampAgainstSaved(lastState.saved, drag.fixedOffset, rawOffset);
    if (blocked) {
      if (!drag.notifiedBlocked) {
        drag.notifiedBlocked = true;
        options.onBlockedBySaved();
      }
    } else {
      drag.notifiedBlocked = false;
    }

    if (clampedOffset === drag.fixedOffset) return;

    let nextStart: number;
    let nextEnd: number;
    if (clampedOffset < drag.fixedOffset) {
      nextStart = clampedOffset;
      nextEnd = drag.fixedOffset;
      drag.side = 'start';
    } else {
      nextStart = drag.fixedOffset;
      nextEnd = clampedOffset;
      drag.side = 'end';
    }

    if (!fullText.slice(nextStart, nextEnd).trim()) return;
    options.onHandleChange(drag.selectionId, nextStart, nextEnd);
  }

  function setDraggingVisual(dragging: boolean, side?: 'start' | 'end'): void {
    startHandle.classList.toggle('ink-sel-handle--dragging', dragging && side === 'start');
    endHandle.classList.toggle('ink-sel-handle--dragging', dragging && side === 'end');
  }

  function finishDrag(): void {
    if (!drag) return;
    const selectionId = drag.selectionId;
    drag = null;
    setDraggingVisual(false);
    options.onHandleCommit(selectionId);
  }

  function startDrag(side: 'start' | 'end', isTouch: boolean, touchId: number | null): void {
    const active = options.getActiveRange();
    if (!active) return;
    drag = {
      selectionId: active.id,
      side,
      fixedOffset: side === 'start' ? active.end : active.start,
      touchId,
      isTouch,
      notifiedBlocked: false,
    };
    setDraggingVisual(true, side);
  }

  const onHandleTouchStart = (side: 'start' | 'end') => (event: TouchEvent) => {
    if (event.touches.length !== 1) return;
    event.preventDefault();
    event.stopPropagation();
    const touch = event.touches[0]!;
    startDrag(side, true, touch.identifier);
  };

  const onHandleMouseDown = (side: 'start' | 'end') => (event: MouseEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    startDrag(side, false, null);
  };

  const onDocTouchMove = (event: TouchEvent) => {
    if (!drag || !drag.isTouch) return;
    const touch = Array.from(event.touches).find(item => item.identifier === drag!.touchId);
    if (!touch) return;
    event.preventDefault();
    applyHandleDrag(touch.clientX, touch.clientY);
    if (drag) setDraggingVisual(true, drag.side);
  };

  const onDocTouchEnd = (event: TouchEvent) => {
    if (!drag || !drag.isTouch) return;
    if (!Array.from(event.changedTouches).some(item => item.identifier === drag!.touchId)) return;
    event.preventDefault();
    finishDrag();
  };

  const onDocMouseMove = (event: MouseEvent) => {
    if (!drag || drag.isTouch) return;
    event.preventDefault();
    applyHandleDrag(event.clientX, event.clientY);
    if (drag) setDraggingVisual(true, drag.side);
  };

  const onDocMouseUp = () => {
    if (!drag || drag.isTouch) return;
    finishDrag();
  };

  const startTouchHandler = onHandleTouchStart('start');
  const endTouchHandler = onHandleTouchStart('end');
  const startMouseHandler = onHandleMouseDown('start');
  const endMouseHandler = onHandleMouseDown('end');

  startHandle.addEventListener('touchstart', startTouchHandler, { passive: false });
  endHandle.addEventListener('touchstart', endTouchHandler, { passive: false });
  startHandle.addEventListener('mousedown', startMouseHandler);
  endHandle.addEventListener('mousedown', endMouseHandler);

  doc.addEventListener('touchmove', onDocTouchMove, { capture: true, passive: false });
  doc.addEventListener('touchend', onDocTouchEnd, { capture: true, passive: false });
  doc.addEventListener('touchcancel', onDocTouchEnd, { capture: true, passive: false });
  doc.addEventListener('mousemove', onDocMouseMove);
  doc.addEventListener('mouseup', onDocMouseUp, true);

  win.addEventListener('resize', scheduleSync);
  doc.addEventListener('scroll', scheduleSync, true);
  // Scroll events from within a shadow tree do not cross its boundary.
  const tree = root.getRootNode();
  if (tree instanceof ShadowRoot) tree.addEventListener('scroll', scheduleSync, true);

  let resizeObserver: ResizeObserver | undefined;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => scheduleSync());
    resizeObserver.observe(root);
  }

  return {
    element: overlay,
    startHandle,
    endHandle,
    render(state) {
      lastState = state;
      paint(state);
    },
    sync() {
      paint(lastState);
    },
    isHandleTarget(target) {
      return target instanceof Node && (startHandle.contains(target) || endHandle.contains(target));
    },
    dispose() {
      disposed = true;
      drag = null;
      if (rafId !== undefined) {
        win.cancelAnimationFrame(rafId);
        rafId = undefined;
      }
      resizeObserver?.disconnect();
      win.removeEventListener('resize', scheduleSync);
      doc.removeEventListener('scroll', scheduleSync, true);
      if (tree instanceof ShadowRoot) tree.removeEventListener('scroll', scheduleSync, true);
      startHandle.removeEventListener('touchstart', startTouchHandler);
      endHandle.removeEventListener('touchstart', endTouchHandler);
      startHandle.removeEventListener('mousedown', startMouseHandler);
      endHandle.removeEventListener('mousedown', endMouseHandler);
      doc.removeEventListener('touchmove', onDocTouchMove, true);
      doc.removeEventListener('touchend', onDocTouchEnd, true);
      doc.removeEventListener('touchcancel', onDocTouchEnd, true);
      doc.removeEventListener('mousemove', onDocMouseMove);
      doc.removeEventListener('mouseup', onDocMouseUp, true);
      overlay.remove();
    },
  };
}
