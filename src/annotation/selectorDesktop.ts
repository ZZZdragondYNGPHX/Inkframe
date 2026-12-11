export interface AnnotationToken {
  element: HTMLSpanElement;
  index: number;
  start: number;
  end: number;
  sentIndex: number;
}

/** The selectors own gestures; mode owns ranges, persistence callbacks and DOM. */
export interface TokenSelectorContext {
  root: HTMLElement;
  tokens: AnnotationToken[];
  tokenAt: (target: EventTarget | null) => AnnotationToken | undefined;
  preview: (start: number | null, end?: number) => void;
  addRange: (start: number, end: number, mergeAdjacent?: boolean) => void;
  selectExisting: (token: AnnotationToken) => boolean;
  getRangeAnchor: () => number | null;
  setRangeAnchor: (index: number | null) => void;
}

export function attachDesktopSelector(context: TokenSelectorContext): () => void {
  let start: number | null = null;
  let end: number | null = null;
  const down = (event: MouseEvent) => {
    if (event.button !== 0) return;
    const token = context.tokenAt(event.target);
    if (!token) return;
    event.preventDefault();
    if (token.element.dataset.inkAnnId) return;
    start = end = token.index;
    context.preview(start, end);
  };
  const move = (event: MouseEvent) => {
    if (start === null) return;
    const token = context.tokenAt(event.target);
    if (!token) return;
    end = token.index;
    context.preview(start, end);
  };
  const up = () => {
    if (start !== null && end !== null) context.addRange(start, end);
    start = end = null;
    context.preview(null);
  };
  const click = (event: MouseEvent) => {
    const token = context.tokenAt(event.target);
    if (token) context.selectExisting(token);
  };
  context.root.addEventListener('mousedown', down);
  context.root.addEventListener('mouseover', move);
  context.root.addEventListener('mousemove', move);
  context.root.addEventListener('click', click);
  const document = context.root.ownerDocument;
  document.addEventListener('mouseup', up);
  return () => {
    context.root.removeEventListener('mousedown', down);
    context.root.removeEventListener('mouseover', move);
    context.root.removeEventListener('mousemove', move);
    context.root.removeEventListener('click', click);
    document.removeEventListener('mouseup', up);
  };
}
