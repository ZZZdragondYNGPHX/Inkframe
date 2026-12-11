import { reactive } from 'vue';
import { createAnchor, resolveAnchor } from '../core/anchor';
import { extractBlockAwareDomText, type DomTextSegment } from '../core/domText';
import { getChatId, getStContext } from '../st/context';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { AnnotationInputMode, AnnotationModeCallbacks, AnnotationSessionState, PendingSelection } from './types';
import { attachDesktopSelector, type AnnotationToken, type TokenSelectorContext } from './selectorDesktop';
import { attachMobileSelector } from './selectorMobile';

export const annotationSession: AnnotationSessionState = reactive({
  active: false, chatId: '', messageId: null, swipeId: '', inputMode: 'desktop', selections: [], rangeAnchorToken: null,
});

interface Session {
  root: HTMLElement;
  fullText: string;
  expectedMessageText: string;
  tokens: AnnotationToken[];
  originals: Array<DomTextSegment & { wrappers: HTMLSpanElement[] }>;
  saved: Array<{ start: number; end: number; id: string }>;
  callbacks: AnnotationModeCallbacks;
  cleanup: () => void;
  style: string | null;
  hadClass: boolean;
}
let session: Session | undefined;
const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }) => a.start < b.end && b.start < a.end;

function paint(start: number | null = null, end = start): void {
  if (!session) return;
  const low = start === null ? -1 : Math.min(start, end ?? start);
  const high = start === null ? -1 : Math.max(start, end ?? start);
  for (const token of session.tokens) {
    token.element.classList.toggle('ink-highlight-pending', annotationSession.selections.some(selection => overlaps(token, selection)) ||
      (token.index >= low && token.index <= high && !token.element.dataset.inkAnnId));
  }
}

export function addSelectionRange(tokenStart: number, tokenEnd: number, mergeAdjacent = false): PendingSelection | undefined {
  if (!session || !Number.isInteger(tokenStart) || !Number.isInteger(tokenEnd)) return;
  const first = session.tokens[Math.min(tokenStart, tokenEnd)];
  const last = session.tokens[Math.max(tokenStart, tokenEnd)];
  if (!first || !last) return;
  let start = first.start, end = last.end;
  // Whitespace is preserved in the index, but a selection cannot contain whitespace alone.
  if (!session.fullText.slice(start, end).trim()) return;
  const merged = new Set<PendingSelection>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const selection of annotationSession.selections) {
      if (merged.has(selection)) continue;
      const adjacent = mergeAdjacent && ((selection.end <= start && !session.fullText.slice(selection.end, start).trim()) ||
        (end <= selection.start && !session.fullText.slice(end, selection.start).trim()));
      if (overlaps({ start, end }, selection) || adjacent) {
        start = Math.min(start, selection.start); end = Math.max(end, selection.end);
        merged.add(selection); changed = true;
      }
    }
  }
  if (session.saved.some(saved => overlaps({ start, end }, saved))) {
    session.callbacks.onNotice?.('这段文字已有标注，请选择其他片段。');
    return;
  }
  const tokens = session.tokens.filter(token => overlaps(token, { start, end }));
  const selection: PendingSelection = { id: [...merged][0]?.id ?? crypto.randomUUID(), start, end,
    tokenStart: tokens[0]!.index, tokenEnd: tokens.at(-1)!.index, anchor: createAnchor(session.fullText, start, end), preview: session.fullText.slice(start, end) };
  annotationSession.selections = [...annotationSession.selections.filter(item => !merged.has(item)), selection].sort((a, b) => a.start - b.start);
  paint();
  return selection;
}

export function removePendingSelection(id: string): void {
  annotationSession.selections = annotationSession.selections.filter(item => item.id !== id);
  paint();
}
export function clearPendingSelections(): void { annotationSession.selections = []; annotationSession.rangeAnchorToken = null; paint(); }

export interface EnterAnnotationOptions { chatId?: string; swipeId?: string; inputMode?: AnnotationInputMode; rangeMode?: boolean }

export function enterAnnotationMode(messageId: number, mesElement: HTMLElement, callbacks: AnnotationModeCallbacks, options: EnterAnnotationOptions = {}): void {
  exitAnnotationMode();
  const context = getStContext();
  const message = context.chat?.[messageId];
  if (!message) throw new Error('消息不存在');
  const root = mesElement.matches('.mes_text') ? mesElement : mesElement.querySelector<HTMLElement>('.mes_text');
  if (!root) throw new Error('消息正文容器不存在');
  const chatId = getChatId(context), swipeId = getSwipeId(message);
  if ((options.chatId !== undefined && options.chatId !== chatId) || (options.swipeId !== undefined && options.swipeId !== swipeId)) return;
  const { text: fullText, segments } = extractBlockAwareDomText(root);
  const expectedMessageText = message.mes;
  const originals: Session['originals'] = segments.map(segment => ({ ...segment, wrappers: [] }));
  const tokens: AnnotationToken[] = [];
  let sentIndex = 0, boundary = false, previousEnd = 0, paragraphIndex = 0;
  for (const original of originals) {
    if (original.paragraphIndex !== paragraphIndex || fullText.slice(previousEnd, original.start).includes('\n')) boundary = true;
    let offset = original.start;
    const fragment = root.ownerDocument.createDocumentFragment();
    const parts = original.node.data.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{Script=Latin}\p{N}_]+(?:['’][\p{Script=Latin}\p{N}_]+)*|\s+|[^\s]/gu) ?? [];
    for (const part of parts) {
      if (boundary && !/^[\s”’"'」』）)\]】]+$/.test(part)) { sentIndex++; boundary = false; }
      const element = root.ownerDocument.createElement('span');
      element.className = 'ink-token'; element.textContent = part;
      const token: AnnotationToken = { element, index: tokens.length, start: offset, end: offset + part.length, sentIndex };
      Object.assign(element.dataset, { inkTok: String(token.index), inkSent: String(sentIndex), inkStart: String(token.start), inkEnd: String(token.end) });
      tokens.push(token); original.wrappers.push(element); fragment.append(element); offset = token.end;
      if (/[.!?。！？\n]/u.test(part)) boundary = true;
    }
    original.node.replaceWith(fragment);
    previousEnd = original.end;
    paragraphIndex = original.paragraphIndex;
  }
  const saved: Session['saved'] = [];
  for (const annotation of getMessageBucket(message, swipeId)?.annotations ?? []) {
    const domRange = resolveAnchor(fullText, annotation.anchor);
    const range = domRange.status === 'orphaned' ? resolveAnchor(expectedMessageText, annotation.anchor) : domRange;
    if (range.status === 'orphaned') continue;
    saved.push({ ...range, id: annotation.id });
    for (const token of tokens.filter(token => overlaps(token, range))) {
      token.element.classList.add('ink-highlight-saved'); token.element.dataset.inkAnnId = annotation.id;
    }
  }
  session = { root, fullText, expectedMessageText, tokens, originals, saved, callbacks, cleanup: () => {}, style: root.getAttribute('style'), hadClass: root.classList.contains('ink-annotating') };
  root.classList.add('ink-annotating');
  root.style.setProperty('user-select', 'none'); root.style.setProperty('-webkit-user-select', 'none'); root.style.setProperty('-webkit-touch-callout', 'none');
  Object.assign(annotationSession, { active: true, chatId, messageId, swipeId, inputMode: options.inputMode ??
    (window.matchMedia?.('(pointer: coarse)').matches ? 'mobile' : 'desktop'), selections: [], rangeAnchorToken: null });
  const selector: TokenSelectorContext = {
    root, tokens,
    tokenAt: target => {
      const element = target instanceof Element ? target.closest<HTMLElement>('.ink-token') : null;
      return element && root.contains(element) ? tokens.find(token => token.element === element) : undefined;
    },
    preview: paint, addRange: addSelectionRange,
    selectExisting: token => { const id = token.element.dataset.inkAnnId; if (!id) return false; callbacks.onSelectExisting?.(id); return true; },
    getRangeAnchor: () => annotationSession.rangeAnchorToken,
    setRangeAnchor: index => { annotationSession.rangeAnchorToken = index; },
  };
  const cleanupSelector = annotationSession.inputMode === 'mobile' ? attachMobileSelector(selector, { rangeMode: options.rangeMode }) : attachDesktopSelector(selector);
  const keydown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !event.isComposing) { event.preventDefault(); exitAnnotationMode(); } };
  root.ownerDocument.addEventListener('keydown', keydown);
  session.cleanup = () => { cleanupSelector(); root.ownerDocument.removeEventListener('keydown', keydown); };
}

export function exitAnnotationMode(): void {
  const old = session;
  if (old) {
    old.cleanup();
    for (const { node, wrappers } of old.originals) {
      wrappers[0]?.replaceWith(node);
      for (const wrapper of wrappers.slice(1)) wrapper.remove();
    }
    if (!old.hadClass) old.root.classList.remove('ink-annotating');
    if (!old.root.className) old.root.removeAttribute('class');
    if (old.style === null) old.root.removeAttribute('style'); else old.root.setAttribute('style', old.style);
  }
  session = undefined;
  Object.assign(annotationSession, { active: false, chatId: '', messageId: null, swipeId: '', inputMode: 'desktop', selections: [], rangeAnchorToken: null });
}

export async function confirmAnnotationMode(): Promise<void> {
  if (!session || annotationSession.messageId === null) return;
  const callback = session.callbacks.onConfirm;
  const payload = { chatId: annotationSession.chatId, messageId: annotationSession.messageId, swipeId: annotationSession.swipeId,
    expectedMessageText: session.expectedMessageText, domText: session.fullText,
    selections: annotationSession.selections.map(selection => ({ ...selection, anchor: { ...selection.anchor } })) };
  exitAnnotationMode();
  if (payload.selections.length) await callback(payload);
}
