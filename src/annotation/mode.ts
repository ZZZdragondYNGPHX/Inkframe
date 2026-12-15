import { reactive } from 'vue';
import { createAnchor, resolveAnchor } from '../core/anchor';
import { resolveAnchorInCleanedText } from '../core/floorLayout';
import { cleanMessageText } from '../core/textCleaner';
import { mergeCharacterCards } from '../core/charExpand';
import { extractBlockAwareDomText, type DomTextSegment } from '../core/domText';
import { missingProfileMessage, resolveProfileForMode } from '../core/presets';
import type { ModelProfile, WorkflowMode } from '../core/types';
import { getChatId, getStContext } from '../st/context';
import type { STMessage } from '../st/types';
import { getMessageBucket, getSwipeId } from '../st/storage';
import { chatSettings, settings } from '../state/settings';
import {
  clampAgainstSaved,
  createSelectionOverlay,
  isIgnoredEvent,
  pointToOffset as resolveDomPointToOffset,
  type OffsetRange,
  type PointToOffsetFn,
  type SavedOffsetRange,
  type SelectionOverlayHandle,
} from './selectionOverlay';
import { attachDesktopSelector, type AnnotationSelectorContext } from './selectorDesktop';
import { attachMobileSelector } from './selectorMobile';
import type { AnnotationInputMode, AnnotationModeCallbacks, AnnotationSessionState, PendingSelection } from './types';

const initialConfig = { mode: 'illustration', profileId: '' } as const;

export const annotationSession: AnnotationSessionState = reactive({
  ...initialConfig,
  active: false,
  chatId: '',
  messageId: null,
  swipeId: '',
  inputMode: 'desktop',
  selections: [],
  activeSelectionId: null,
});

interface LazyTokenSpan {
  index: number;
  start: number;
  end: number;
}

interface Session {
  message: STMessage;
  options: EnterAnnotationOptions;
  root: HTMLElement;
  fullText: string;
  expectedMessageText: string;
  segments: DomTextSegment[];
  saved: SavedOffsetRange[];
  callbacks: AnnotationModeCallbacks;
  overlay: SelectionOverlayHandle;
  previewRange: OffsetRange | null;
  cleanup: () => void;
  style: string | null;
  hadClass: boolean;
  lazyTokens?: LazyTokenSpan[];
}

let session: Session | undefined;

const overlaps = (a: OffsetRange, b: OffsetRange) => a.start < b.end && b.start < a.end;

const SENTENCE_END_CHAR = /[.!?。！？]/u;
const CLOSING_PUNCT_CHAR = /[”’"'」』）)\]】]/u;
const LATIN_WORD_CHAR = /[\p{Script=Latin}\p{N}_]/u;
const LATIN_WORD_INNER = /[\p{Script=Latin}\p{N}_'’-]/u;
const CJK_CHAR = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const LEGACY_TOKEN_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{Script=Latin}\p{N}_]+(?:['’][\p{Script=Latin}\p{N}_]+)*|\s+|[^\s]/gu;

function charIndexFromCaret(fullText: string, offset: number): number {
  if (!fullText.length) return 0;
  if (offset <= 0) return 0;
  if (offset >= fullText.length) return fullText.length - 1;
  if (fullText[offset] === '\n' && offset > 0 && fullText[offset - 1] !== '\n') {
    return offset - 1;
  }
  return offset;
}

/** Splits the enclosing line into sentence spans and returns the span at/nearest to offset. */
export function findSentenceRange(fullText: string, rawOffset: number): OffsetRange | null {
  if (!fullText.length) return null;
  const idx = charIndexFromCaret(fullText, rawOffset);

  let lineStart = idx;
  while (lineStart > 0 && fullText[lineStart - 1] !== '\n') lineStart--;
  let lineEnd = idx;
  while (lineEnd < fullText.length && fullText[lineEnd] !== '\n') lineEnd++;

  if (!fullText.slice(lineStart, lineEnd).trim()) return null;

  const sentences: OffsetRange[] = [];
  let segStart = lineStart;
  let i = lineStart;

  const pushTrimmed = (rawStart: number, rawEnd: number) => {
    let s = rawStart;
    let e = rawEnd;
    while (s < e && /\s/.test(fullText[s]!)) s++;
    while (e > s && /\s/.test(fullText[e - 1]!)) e--;
    if (e > s) sentences.push({ start: s, end: e });
  };

  while (i < lineEnd) {
    if (SENTENCE_END_CHAR.test(fullText[i]!)) {
      while (i < lineEnd && SENTENCE_END_CHAR.test(fullText[i]!)) i++;
      while (i < lineEnd && CLOSING_PUNCT_CHAR.test(fullText[i]!)) i++;
      pushTrimmed(segStart, i);
      segStart = i;
    } else {
      i++;
    }
  }
  if (segStart < lineEnd) {
    pushTrimmed(segStart, lineEnd);
  }
  if (!sentences.length) return null;

  for (const span of sentences) {
    if (idx >= span.start && idx < span.end) return span;
  }

  let best = sentences[0]!;
  let bestDist = Infinity;
  for (const span of sentences) {
    const dist = idx < span.start ? span.start - idx : idx - (span.end - 1);
    if (dist < bestDist) {
      bestDist = dist;
      best = span;
    }
  }
  return best;
}

/** Returns a natural word (English) or 2~4 char short phrase (CJK) around offset without crossing saved ranges. */
export function findWordRange(
  fullText: string,
  rawOffset: number,
  saved: readonly OffsetRange[] = [],
): OffsetRange | null {
  if (!fullText.length) return null;
  let idx = charIndexFromCaret(fullText, rawOffset);

  let lineStart = idx;
  while (lineStart > 0 && fullText[lineStart - 1] !== '\n') lineStart--;
  let lineEnd = idx;
  while (lineEnd < fullText.length && fullText[lineEnd] !== '\n') lineEnd++;

  if (/\s/.test(fullText[idx]!)) {
    if (idx > lineStart && !/\s/.test(fullText[idx - 1]!)) {
      idx = idx - 1;
    } else {
      let forward = idx;
      while (forward < lineEnd && /\s/.test(fullText[forward]!)) forward++;
      if (forward < lineEnd) {
        idx = forward;
      } else {
        let backward = idx;
        while (backward > lineStart && /\s/.test(fullText[backward - 1]!)) backward--;
        if (backward > lineStart) idx = backward - 1;
        else return null;
      }
    }
  }

  let minBound = lineStart;
  let maxBound = lineEnd;
  for (const range of saved) {
    if (idx >= range.start && idx < range.end) return null;
    if (range.end <= idx && range.end > minBound) minBound = range.end;
    if (range.start > idx && range.start < maxBound) maxBound = range.start;
  }
  if (minBound >= maxBound) return null;

  const ch = fullText[idx]!;

  if (LATIN_WORD_CHAR.test(ch)) {
    let start = idx;
    let end = idx + 1;
    while (start > minBound && LATIN_WORD_INNER.test(fullText[start - 1]!)) start--;
    while (end < maxBound && LATIN_WORD_INNER.test(fullText[end]!)) end++;
    while (start < idx && !LATIN_WORD_CHAR.test(fullText[start]!)) start++;
    while (end > idx + 1 && !LATIN_WORD_CHAR.test(fullText[end - 1]!)) end--;
    return { start, end };
  }

  if (CJK_CHAR.test(ch)) {
    let runStart = idx;
    let runEnd = idx + 1;
    while (runStart > minBound && CJK_CHAR.test(fullText[runStart - 1]!)) runStart--;
    while (runEnd < maxBound && CJK_CHAR.test(fullText[runEnd]!)) runEnd++;

    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const segmenter = new Intl.Segmenter('zh', { granularity: 'word' });
      const runText = fullText.slice(runStart, runEnd);
      const localIdx = idx - runStart;
      for (const seg of segmenter.segment(runText)) {
        const segStart = seg.index;
        const segEnd = seg.index + seg.segment.length;
        if (localIdx >= segStart && localIdx < segEnd) {
          const len = segEnd - segStart;
          if (len >= 2 && len <= 4) {
            return { start: runStart + segStart, end: runStart + segEnd };
          }
          if (len > 4) {
            const winStart = Math.max(segStart, Math.min(localIdx - 1, segEnd - 3));
            const winEnd = Math.min(segEnd, winStart + 3);
            return { start: runStart + winStart, end: runStart + winEnd };
          }
          break;
        }
      }
    }

    const runLen = runEnd - runStart;
    if (runLen <= 3) return { start: runStart, end: runEnd };
    const start = idx === runEnd - 1 ? runEnd - 2 : idx;
    const end = Math.min(runEnd, start + 2);
    return { start, end };
  }

  return { start: idx, end: Math.min(maxBound, idx + 1) };
}

function getLazyTokens(current: Session): LazyTokenSpan[] {
  if (current.lazyTokens) return current.lazyTokens;
  const list: LazyTokenSpan[] = [];
  for (const segment of current.segments) {
    let offset = segment.start;
    const parts = segment.node.data.match(LEGACY_TOKEN_RE) ?? [];
    for (const part of parts) {
      list.push({ index: list.length, start: offset, end: offset + part.length });
      offset += part.length;
    }
  }
  current.lazyTokens = list;
  return list;
}

function syncOverlay(): void {
  if (!session) return;
  session.overlay.render({
    saved: session.saved,
    pending: annotationSession.selections,
    activeSelectionId: annotationSession.activeSelectionId ?? null,
    preview: session.previewRange,
  });
}

function findSavedAtOffset(current: Session, rawOffset: number): string | undefined {
  const idx = charIndexFromCaret(current.fullText, rawOffset);
  return current.saved.find(item => idx >= item.start && idx < item.end)?.id;
}

function findPendingAtOffset(current: Session, rawOffset: number): PendingSelection | undefined {
  const idx = charIndexFromCaret(current.fullText, rawOffset);
  return annotationSession.selections.find(item => idx >= item.start && idx < item.end);
}

/** Single write path for adding/merging a character-offset pending selection. */
export function addCharSelection(
  rawStart: number,
  rawEnd: number,
  options: { mergeAdjacent?: boolean; activate?: boolean; allowSavedOverlap?: boolean } = {},
): PendingSelection | undefined {
  if (!session || !Number.isInteger(rawStart) || !Number.isInteger(rawEnd)) return;
  let start = Math.min(rawStart, rawEnd);
  let end = Math.max(rawStart, rawEnd);
  if (start < 0 || end > session.fullText.length || end <= start) return;
  if (!session.fullText.slice(start, end).trim()) return;

  const mergeAdjacent = options.mergeAdjacent === true;
  const merged = new Set<PendingSelection>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const selection of annotationSession.selections) {
      if (merged.has(selection)) continue;
      const adjacent = mergeAdjacent && (
        (selection.end <= start && !session.fullText.slice(selection.end, start).trim()) ||
        (end <= selection.start && !session.fullText.slice(end, selection.start).trim())
      );
      if (overlaps({ start, end }, selection) || adjacent) {
        start = Math.min(start, selection.start);
        end = Math.max(end, selection.end);
        merged.add(selection);
        changed = true;
      }
    }
  }

  if (!options.allowSavedOverlap && session.saved.some(saved => overlaps({ start, end }, saved))) {
    session.callbacks.onNotice?.('这段文字已有标注，请选择其他片段。');
    return;
  }

  const selection: PendingSelection = {
    id: [...merged][0]?.id ?? crypto.randomUUID(),
    start,
    end,
    anchor: createAnchor(session.fullText, start, end),
    preview: session.fullText.slice(start, end),
  };

  annotationSession.selections = [
    ...annotationSession.selections.filter(item => !merged.has(item)),
    selection,
  ].sort((a, b) => a.start - b.start);

  if (options.activate !== false) {
    annotationSession.activeSelectionId = selection.id;
  }
  syncOverlay();
  return selection;
}

/** Backward-compatible token-index selection API (computes logical token spans lazily, zero DOM). */
export function addSelectionRange(
  tokenStart: number,
  tokenEnd: number,
  mergeAdjacent = false,
): PendingSelection | undefined {
  if (!session || !Number.isInteger(tokenStart) || !Number.isInteger(tokenEnd)) return;
  const tokens = getLazyTokens(session);
  const first = tokens[Math.min(tokenStart, tokenEnd)];
  const last = tokens[Math.max(tokenStart, tokenEnd)];
  if (!first || !last) return;
  return addCharSelection(first.start, last.end, { mergeAdjacent, activate: true });
}

/** Updates an existing pending selection's character bounds (used by handles and long-press drag). */
export function updatePendingSelection(
  id: string,
  rawStart: number,
  rawEnd: number,
  options: { commit?: boolean } = {},
): PendingSelection | undefined {
  if (!session || !Number.isInteger(rawStart) || !Number.isInteger(rawEnd)) return;
  const current = annotationSession.selections.find(item => item.id === id);
  if (!current) return;

  const start = Math.max(0, Math.min(rawStart, rawEnd));
  const end = Math.min(session.fullText.length, Math.max(rawStart, rawEnd));
  if (end <= start || !session.fullText.slice(start, end).trim()) return;
  if (session.saved.some(saved => overlaps({ start, end }, saved))) return;

  current.start = start;
  current.end = end;
  current.preview = session.fullText.slice(start, end);
  current.anchor = createAnchor(session.fullText, start, end);
  annotationSession.activeSelectionId = current.id;

  if (options.commit) {
    return commitPendingSelection(current.id);
  }
  syncOverlay();
  return current;
}

/** Merges any overlapping pending selections after a handle or long-press drag finishes. */
export function commitPendingSelection(id: string): PendingSelection | undefined {
  if (!session) return;
  const target = annotationSession.selections.find(item => item.id === id);
  if (!target) {
    syncOverlay();
    return;
  }

  let start = target.start;
  let end = target.end;
  const merged = new Set<PendingSelection>([target]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const item of annotationSession.selections) {
      if (merged.has(item)) continue;
      if (overlaps({ start, end }, item)) {
        start = Math.min(start, item.start);
        end = Math.max(end, item.end);
        merged.add(item);
        changed = true;
      }
    }
  }

  if (merged.size > 1 && !session.saved.some(saved => overlaps({ start, end }, saved))) {
    const combined: PendingSelection = {
      id: target.id,
      start,
      end,
      anchor: createAnchor(session.fullText, start, end),
      preview: session.fullText.slice(start, end),
    };
    annotationSession.selections = [
      ...annotationSession.selections.filter(item => !merged.has(item)),
      combined,
    ].sort((a, b) => a.start - b.start);
    annotationSession.activeSelectionId = combined.id;
    syncOverlay();
    return combined;
  }

  annotationSession.selections = [...annotationSession.selections].sort((a, b) => a.start - b.start);
  annotationSession.activeSelectionId = target.id;
  syncOverlay();
  return target;
}

export function selectPendingSelection(id: string | null): void {
  if (id === null) {
    annotationSession.activeSelectionId = null;
  } else if (annotationSession.selections.some(item => item.id === id)) {
    annotationSession.activeSelectionId = id;
  }
  syncOverlay();
}

export function removePendingSelection(id: string): void {
  annotationSession.selections = annotationSession.selections.filter(item => item.id !== id);
  if (annotationSession.activeSelectionId === id) {
    annotationSession.activeSelectionId = null;
  }
  syncOverlay();
}

export function clearPendingSelections(): void {
  annotationSession.selections = [];
  annotationSession.activeSelectionId = null;
  if (session) session.previewRange = null;
  syncOverlay();
}

export function resolveLiveAnnotationProfile(mode: WorkflowMode, profileId?: string): ModelProfile | undefined {
  if (profileId) {
    const selected = settings.profiles.find(profile => profile.id === profileId && profile.mode === mode);
    if (selected) return selected;
  }
  if (!settings.profiles.some(profile => profile.mode === mode)) return undefined;
  return resolveProfileForMode(settings, mode);
}

export function setAnnotationProfile(profileId: string): boolean {
  if (!settings.profiles.some(profile => profile.id === profileId && profile.mode === annotationSession.mode)) return false;
  annotationSession.profileId = profileId;
  return true;
}

export interface EnterAnnotationOptions {
  profileId?: string;
  mode?: WorkflowMode;
  chatId?: string;
  swipeId?: string;
  initialSelections?: readonly PendingSelection[];
  preserveSelections?: boolean;
  inputMode?: AnnotationInputMode;
  longPressMs?: number;
  pointToOffset?: PointToOffsetFn;
  touchHandleYOffset?: number;
}

export function getActiveAnnotationRoot(): HTMLElement | null {
  return session?.root ?? null;
}

export function resolveAnnotationRoot(mesEl: HTMLElement): HTMLElement | null {
  if (mesEl.matches('[data-ink-stage-text]')) return mesEl;
  if (mesEl.matches('.mes_text')) {
    return mesEl.classList.contains('ink-floor-underlying--hidden') ? null : mesEl;
  }
  const host = mesEl.querySelector<HTMLElement>('.ink-stage-host');
  if (host && !host.hidden) {
    const style = host.ownerDocument.defaultView?.getComputedStyle(host);
    const hostVisible = style?.display !== 'none' && style?.visibility !== 'hidden';
    if (hostVisible) {
      const stage = host.shadowRoot?.querySelector<HTMLElement>('[data-ink-stage-text]');
      if (stage && (!mesEl.isConnected || stage.isConnected)) return stage;
    }
  }
  const mesText = mesEl.querySelector<HTMLElement>('.mes_text');
  if (!mesText || mesText.classList.contains('ink-floor-underlying--hidden')) return null;
  return mesText;
}

// Paragraph wrappers can insert synthetic blank lines into the DOM. Keep stage
// offsets on the cleaned source, including gaps occupied by speaker labels and quotes.
function annotationText(root: HTMLElement, message: STMessage) {
  const { text, segments } = extractBlockAwareDomText(root);
  if (!root.hasAttribute('data-ink-stage-text')) return { text, segments };
  const { cleanedText, sourceOffsets } = cleanMessageText(message.mes, settings.textCleaning);
  let cursor = 0;
  for (const segment of segments) {
    const start = cleanedText.indexOf(segment.node.data, cursor);
    if (start < 0) return;
    segment.start = start;
    cursor = segment.end = start + segment.node.data.length;
  }
  return { text: cleanedText, segments, sourceOffsets };
}

function resolveSavedRanges(
  message: STMessage,
  swipeId: string,
  fullText: string,
  expectedMessageText: string,
  sourceOffsets?: number[],
): SavedOffsetRange[] {
  const characters = mergeCharacterCards(settings.globalCharacters, chatSettings.characters);
  const saved: SavedOffsetRange[] = [];
  for (const annotation of getMessageBucket(message, swipeId)?.annotations ?? []) {
    if (sourceOffsets) {
      const range = resolveAnchorInCleanedText(fullText, expectedMessageText, sourceOffsets, annotation.anchor, characters);
      if (range) saved.push({ start: range.startOffset, end: range.endOffset, id: annotation.id });
      continue;
    }
    const domRange = resolveAnchor(fullText, annotation.anchor, { characters });
    const range = domRange.status === 'orphaned'
      ? resolveAnchor(expectedMessageText, annotation.anchor, { characters })
      : domRange;
    if (range.status === 'orphaned') continue;
    const clampedStart = Math.max(0, Math.min(fullText.length, range.start));
    const clampedEnd = Math.max(clampedStart, Math.min(fullText.length, range.end));
    if (clampedEnd > clampedStart) {
      saved.push({ start: clampedStart, end: clampedEnd, id: annotation.id });
    }
  }
  return saved;
}

export function enterAnnotationMode(
  messageId: number,
  mesElement: HTMLElement,
  callbacks: AnnotationModeCallbacks,
  options: EnterAnnotationOptions = {},
): void {
  const initialSelections = options.initialSelections ? [...options.initialSelections] : undefined;
  const context = getStContext();
  const message = context.chat?.[messageId];
  if (!message) {
    exitAnnotationMode();
    throw new Error('消息不存在');
  }
  const root = resolveAnnotationRoot(mesElement);
  if (!root) {
    exitAnnotationMode();
    throw new Error('消息正文容器不存在');
  }
  const chatId = getChatId(context);
  const swipeId = getSwipeId(message);
  if ((options.chatId !== undefined && options.chatId !== chatId) || (options.swipeId !== undefined && options.swipeId !== swipeId)) {
    exitAnnotationMode();
    return;
  }

  const mode = options.mode ?? 'illustration';
  let profileId: string;
  try {
    // A restored selection (DOM refresh or batch failure recovery) preserves selections even if its previous profile was deleted.
    if (options.preserveSelections || initialSelections?.length) {
      profileId = resolveLiveAnnotationProfile(mode, options.profileId)?.id ?? '';
    } else {
      profileId = resolveProfileForMode(settings, mode, options.profileId).id;
    }
  } catch (error) {
    exitAnnotationMode();
    callbacks.onNotice?.(error instanceof Error ? error.message : String(error));
    return;
  }
  // Tear down only the prior DOM bindings so same-session rebinds / mode switches never emit a spurious active=false transition.
  teardownSessionOnly();
  // Zero-DOM-mutation extraction: original Text nodes & rich markup remain 100% untouched.
  const content = annotationText(root, message);
  if (!content) {
    exitAnnotationMode();
    return callbacks.onNotice?.('舞台正文已变化，请刷新楼层后重新标注');
  }
  const { text: fullText, segments, sourceOffsets } = content;
  const expectedMessageText = message.mes;

  const characters = mergeCharacterCards(settings.globalCharacters, chatSettings.characters);
  const saved = resolveSavedRanges(message, swipeId, fullText, expectedMessageText, sourceOffsets);

  const savedStyle = root.getAttribute('style');
  const hadClass = root.classList.contains('ink-annotating');
  root.classList.add('ink-annotating');
  root.style.setProperty('user-select', 'none');
  root.style.setProperty('-webkit-user-select', 'none');
  root.style.setProperty('-webkit-touch-callout', 'none');

  const resolvePoint: PointToOffsetFn = (x, y, pointOptions) =>
    options.pointToOffset
      ? options.pointToOffset(x, y, pointOptions)
      : resolveDomPointToOffset(root, segments, x, y, pointOptions);

  const overlay = createSelectionOverlay({
    root,
    fullText,
    segments,
    saved,
    pointToOffset: resolvePoint,
    touchHandleYOffset: options.touchHandleYOffset,
    getActiveRange: () => {
      const activeId = annotationSession.activeSelectionId;
      if (!activeId) return null;
      return annotationSession.selections.find(item => item.id === activeId) ?? null;
    },
    onHandleChange: (selectionId, start, end) => {
      updatePendingSelection(selectionId, start, end, { commit: false });
    },
    onHandleCommit: selectionId => {
      commitPendingSelection(selectionId);
    },
    onBlockedBySaved: () => {
      callbacks.onNotice?.('不能越过已有标注。');
    },
  });

  const inputMode: AnnotationInputMode = options.inputMode
    ?? (window.matchMedia?.('(pointer: coarse)').matches ? 'mobile' : 'desktop');

  session = {
    message, options,
    root,
    fullText,
    expectedMessageText,
    segments,
    saved,
    callbacks,
    overlay,
    previewRange: null,
    cleanup: () => {},
    style: savedStyle,
    hadClass,
  };

  Object.assign(annotationSession, {
    mode, profileId,
    active: true,
    chatId,
    messageId,
    swipeId,
    inputMode,
    selections: [],
    activeSelectionId: null,
  });

  const preserveSelections = options.preserveSelections === true;
  for (const item of initialSelections ?? []) {
    const range = fullText.slice(item.start, item.end) === item.anchor.exact
      ? { status: 'exact' as const, start: item.start, end: item.end }
      : resolveAnchor(fullText, item.anchor, { characters });
    if (range.status === 'orphaned' || (!preserveSelections && saved.some(existing => overlaps(existing, range)))) continue;
    addCharSelection(range.start, range.end, { mergeAdjacent: false, activate: false, allowSavedOverlap: preserveSelections });
  }
  if (!annotationSession.selections.length) syncOverlay();

  const selectorContext: AnnotationSelectorContext = {
    root,
    fullText,
    segments,
    pointToOffset: resolvePoint,
    isIgnoredTarget: event => overlay.isHandleTarget(event.target) || isIgnoredEvent(event, root),
    findSavedAt: offset => (session ? findSavedAtOffset(session, offset) : undefined),
    findPendingAt: offset => (session ? findPendingAtOffset(session, offset) : undefined),
    findSentenceRange: offset => findSentenceRange(fullText, offset),
    findWordRange: offset => findWordRange(fullText, offset, saved),
    clampAgainstSaved: (fixedOffset, movingOffset) => clampAgainstSaved(saved, fixedOffset, movingOffset),
    preview: (start, end) => {
      if (!session) return;
      if (start === null || end === null || end === undefined || end <= start) {
        session.previewRange = null;
      } else {
        session.previewRange = { start, end };
      }
      syncOverlay();
    },
    addRange: (start, end, addOptions) => addCharSelection(start, end, addOptions),
    updateRange: (id, start, end, updateOptions) => updatePendingSelection(id, start, end, updateOptions),
    commitSelection: id => { commitPendingSelection(id); },
    selectExisting: annotationId => { callbacks.onSelectExisting?.(annotationId); },
    activateSelection: id => { selectPendingSelection(id); },
    notify: messageText => { callbacks.onNotice?.(messageText); },
  };

  const cleanupSelector = inputMode === 'mobile'
    ? attachMobileSelector(selectorContext, { longPressMs: options.longPressMs })
    : attachDesktopSelector(selectorContext);

  const keydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      exitAnnotationMode();
    }
  };
  root.ownerDocument.addEventListener('keydown', keydown);
  session.cleanup = () => {
    cleanupSelector();
    root.ownerDocument.removeEventListener('keydown', keydown);
  };
}

/** A host render or floor bucket change may replace text nodes or saved annotations without changing message text. */
export function refreshAnnotationMode(): void {
  const id = annotationSession.messageId;
  if (!session || id === null) return;
  const context = getStContext(), message = context.chat?.[id];
  const mes = session.root.ownerDocument.querySelector<HTMLElement>(`#chat .mes[mesid="${id}"]`);
  const root = mes && resolveAnnotationRoot(mes);
  if (!message || message !== session.message || getChatId(context) !== annotationSession.chatId || getSwipeId(message) !== annotationSession.swipeId ||
      message.mes !== session.expectedMessageText || !root) return exitAnnotationMode();
  annotationSession.profileId = resolveLiveAnnotationProfile(annotationSession.mode, annotationSession.profileId)?.id ?? '';
  const content = annotationText(root, message);
  if (!content) {
    const { callbacks } = session;
    exitAnnotationMode();
    return callbacks.onNotice?.('舞台正文已变化，请刷新楼层后重新标注');
  }
  const { text, segments, sourceOffsets } = content;
  const nextSaved = resolveSavedRanges(message, annotationSession.swipeId, text, session.expectedMessageText, sourceOffsets);
  const previous = session.segments;
  const sameDom = root === session.root && Boolean(root.querySelector('.ink-sel-overlay')) && text === session.fullText &&
      segments.length === previous.length && segments.every(({ node, start, end }, index) =>
        node === previous[index]?.node && start === previous[index]?.start && end === previous[index]?.end);
  if (sameDom) {
    const prevSaved = session.saved;
    const sameSaved = nextSaved.length === prevSaved.length && nextSaved.every((item, index) =>
      item.id === prevSaved[index]?.id && item.start === prevSaved[index]?.start && item.end === prevSaved[index]?.end);
    if (sameSaved) return;
    prevSaved.splice(0, prevSaved.length, ...nextSaved);
    syncOverlay();
    return;
  }
  enterAnnotationMode(id, root, session.callbacks, {
    ...session.options,
    mode: annotationSession.mode,
    profileId: annotationSession.profileId,
    initialSelections: annotationSession.selections,
    preserveSelections: true,
  });
}

function teardownSessionOnly(): void {
  const old = session;
  if (old) {
    old.cleanup();
    old.overlay.dispose();
    if (!old.hadClass) old.root.classList.remove('ink-annotating');
    if (!old.root.className) old.root.removeAttribute('class');
    if (old.style === null) old.root.removeAttribute('style');
    else old.root.setAttribute('style', old.style);
  }
  session = undefined;
}

export function exitAnnotationMode(): void {
  teardownSessionOnly();
  Object.assign(annotationSession, {
    ...initialConfig,
    active: false,
    chatId: '',
    messageId: null,
    swipeId: '',
    inputMode: 'desktop',
    selections: [],
    activeSelectionId: null,
  });
}

export async function confirmAnnotationMode(action?: 'prompt' | 'comic'): Promise<void> {
  if (!session || annotationSession.messageId === null) return;
  const context = getStContext();
  const current = context.chat?.[annotationSession.messageId];
  if (current !== session.message || getChatId(context) !== annotationSession.chatId ||
      getSwipeId(current) !== annotationSession.swipeId) {
    const { callbacks } = session;
    exitAnnotationMode();
    return callbacks.onNotice?.('楼层或分支已变化，请重新标注');
  }
  const mode = action === undefined ? annotationSession.mode : action === 'comic' ? 'comic' : 'illustration';
  const callback = mode === 'comic' ? session.callbacks.onConfirmComic : session.callbacks.onConfirm;
  if (!callback) throw new Error('当前标注模式不支持漫画拆镜');
  const profile = resolveLiveAnnotationProfile(mode, annotationSession.profileId);
  if (!profile) throw new Error(missingProfileMessage(mode));
  annotationSession.profileId = profile.id;
  const payload = {
    mode,
    profileId: profile.id,
    chatId: annotationSession.chatId,
    messageId: annotationSession.messageId,
    swipeId: annotationSession.swipeId,
    expectedMessageText: session.expectedMessageText,
    domText: session.fullText,
    selections: annotationSession.selections.map(selection => ({
      ...selection,
      anchor: { ...selection.anchor },
    })),
  };
  exitAnnotationMode();
  if (payload.selections.length) await callback(payload);
}
