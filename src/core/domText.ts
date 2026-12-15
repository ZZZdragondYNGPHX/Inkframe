/**
 * Single source of truth for block-aware text extraction from SillyTavern `.mes_text` DOM.
 * Shared by annotation mode tokenization (`src/annotation/mode.ts`) and floor hydration
 * (`src/floor/hydrate.ts`) so DOM selections and persisted anchors always share the same
 * paragraph and offset coordinate space.
 */

export interface DomTextSegment {
  node: Text;
  start: number;
  end: number;
  paragraphIndex: number;
}

export interface ExtractedDomText {
  text: string;
  segments: DomTextSegment[];
}

const BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'BLOCKQUOTE',
  'LI',
  'PRE',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'SECTION',
  'ARTICLE',
  'HEADER',
  'FOOTER',
  'FIGURE',
  'FIGCAPTION',
  'TABLE',
  'TR',
  'UL',
  'OL',
]);

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);

export function isIgnoredDomElement(el: Element): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.hasAttribute('data-inkframe-ignore')) return true;
  if (el.matches('.ink-floor-card-host, .ink-orphaned-zone, .ink-stage-toolbar, .ink-stage-chrome, .ink-stage-card')) {
    return true;
  }
  return false;
}

function isInterBlockWhitespace(node: Text): boolean {
  if (/\S/.test(node.data)) return false;
  const parent = node.parentElement;
  if (!parent) return false;
  for (const child of Array.from(parent.children)) {
    if (!isIgnoredDomElement(child) && BLOCK_TAGS.has(child.tagName)) {
      return true;
    }
  }
  return false;
}

export function extractBlockAwareDomText(root: Element): ExtractedDomText {
  let text = '';
  const segments: DomTextSegment[] = [];
  let paragraphIndex = 0;
  let pendingParagraphBreak = false;

  const flushParagraphBreak = () => {
    if (!pendingParagraphBreak) return;
    pendingParagraphBreak = false;
    if (!text.length) return;
    if (text.endsWith('\n\n')) return;
    text += text.endsWith('\n') ? '\n' : '\n\n';
    paragraphIndex += 1;
  };

  const walk = (node: Node, isRoot: boolean): void => {
    if (node.nodeType === 3) {
      const textNode = node as Text;
      if (!textNode.data.length || isInterBlockWhitespace(textNode)) return;
      flushParagraphBreak();
      const start = text.length;
      text += textNode.data;
      segments.push({
        node: textNode,
        start,
        end: text.length,
        paragraphIndex,
      });
      return;
    }

    if (node.nodeType !== 1) return;
    const el = node as Element;
    if (!isRoot && isIgnoredDomElement(el)) return;

    if (!isRoot && el.tagName === 'BR') {
      flushParagraphBreak();
      text += '\n';
      return;
    }

    const isBlock = !isRoot && BLOCK_TAGS.has(el.tagName);
    if (isBlock && text.length > 0) {
      pendingParagraphBreak = true;
    }

    for (const child of Array.from(el.childNodes)) {
      walk(child, false);
    }

    if (isBlock && text.length > 0) {
      pendingParagraphBreak = true;
    }
  };

  walk(root, true);
  return { text, segments };
}
