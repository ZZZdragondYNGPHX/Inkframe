import { ensureHostStyles } from '../ui/shadow';

export interface MessageActionButtonHandlers {
  onAnnotateImage: (messageId: number, mesEl: HTMLElement) => void;
  onAnnotateComic: (messageId: number, mesEl: HTMLElement) => void;
  onSwitchToStory?: (messageId: number, mesEl: HTMLElement) => void;
  onSwitchToTheater?: (messageId: number, mesEl: HTMLElement) => void;
  onOpenGal?: (messageId: number, mesEl: HTMLElement) => void;
}

interface ActionBinding {
  messageId: number;
  mesEl: HTMLElement;
  handlers: MessageActionButtonHandlers;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const bindings = new WeakMap<HTMLElement, ActionBinding>();

type SvgNodeSpec =
  | { tag: 'path'; d: string }
  | { tag: 'rect'; x: number; y: number; width: number; height: number; rx?: number; ry?: number }
  | { tag: 'circle'; cx: number; cy: number; r: number }
  | { tag: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { tag: 'polygon'; points: string };

const STORY_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'path', d: 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20' },
];

const THEATER_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'path', d: 'M3 18v-6a9 9 0 0 1 18 0v6' },
  { tag: 'path', d: 'M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z' },
  { tag: 'path', d: 'M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z' },
];

const GAL_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'rect', x: 2, y: 4, width: 20, height: 14, rx: 2, ry: 2 },
  { tag: 'polygon', points: '10 8.5 15 11 10 13.5 10 8.5' },
  { tag: 'line', x1: 6, y1: 21, x2: 18, y2: 21 },
];

const IMAGE_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 },
  { tag: 'circle', cx: 9, cy: 9, r: 2 },
  { tag: 'path', d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' },
];

const COMIC_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 },
  { tag: 'line', x1: 3, y1: 11, x2: 21, y2: 11 },
  { tag: 'line', x1: 12, y1: 3, x2: 12, y2: 11 },
];

function createLinearSvg(doc: Document, nodes: readonly SvgNodeSpec[]): SVGSVGElement {
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const spec of nodes) {
    const el = doc.createElementNS(SVG_NS, spec.tag);
    for (const [k, v] of Object.entries(spec)) {
      if (k === 'tag' || v === undefined) continue;
      el.setAttribute(k, String(v));
    }
    svg.appendChild(el);
  }
  return svg;
}

function resolveActionPlacement(mesEl: HTMLElement): {
  parent: HTMLElement;
  before: ChildNode | null;
} {
  const mesBlock = mesEl.querySelector<HTMLElement>('.mes_block');
  if (mesBlock) {
    const directText = Array.from(mesBlock.children).find(
      (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains('mes_text'),
    );
    if (directText) {
      return { parent: mesBlock, before: directText };
    }
    const nestedText = mesBlock.querySelector<HTMLElement>('.mes_text');
    if (nestedText?.parentElement) {
      return { parent: nestedText.parentElement, before: nestedText };
    }
    return { parent: mesBlock, before: mesBlock.firstChild };
  }

  const mesText = mesEl.querySelector<HTMLElement>('.mes_text');
  if (mesText?.parentElement) {
    return { parent: mesText.parentElement, before: mesText };
  }

  return { parent: mesEl, before: null };
}

type FloorActionName =
  | 'enter-story'
  | 'enter-theater'
  | 'enter-gal'
  | 'annotate-image'
  | 'annotate-comic';

function createActionButton(
  doc: Document,
  action: FloorActionName,
  title: string,
  iconNodes: readonly SvgNodeSpec[],
  wrapper: HTMLElement,
  label?: string,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = label ? 'ink-floor-btn ink-floor-btn--pill' : 'ink-floor-btn';
  button.title = title;
  button.setAttribute('aria-label', title);
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('data-inkframe-action', action);
  button.setAttribute('data-inkframe-ignore', 'true');

  button.appendChild(createLinearSvg(doc, iconNodes));
  if (label) {
    const span = doc.createElement('span');
    span.textContent = label;
    button.appendChild(span);
  }

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const binding = bindings.get(wrapper);
    if (!binding) return;
    if (action === 'enter-story') {
      binding.handlers.onSwitchToStory?.(binding.messageId, binding.mesEl);
    } else if (action === 'enter-theater') {
      binding.handlers.onSwitchToTheater?.(binding.messageId, binding.mesEl);
    } else if (action === 'enter-gal') {
      binding.handlers.onOpenGal?.(binding.messageId, binding.mesEl);
    } else if (action === 'annotate-image') {
      binding.handlers.onAnnotateImage(binding.messageId, binding.mesEl);
    } else {
      binding.handlers.onAnnotateComic(binding.messageId, binding.mesEl);
    }
  });

  return button;
}

function syncOptionalPillButton(
  doc: Document,
  wrapper: HTMLElement,
  action: 'enter-story' | 'enter-theater' | 'enter-gal',
  title: string,
  label: string,
  iconNodes: readonly SvgNodeSpec[],
  enabled: boolean,
  beforeNode: ChildNode | null,
): void {
  const existing = wrapper.querySelector<HTMLButtonElement>(
    `.ink-floor-btn[data-inkframe-action="${action}"]`,
  );
  if (enabled) {
    if (!existing) {
      wrapper.insertBefore(
        createActionButton(doc, action, title, iconNodes, wrapper, label),
        beforeNode,
      );
    } else if (beforeNode && existing.nextSibling !== beforeNode) {
      wrapper.insertBefore(existing, beforeNode);
    }
  } else if (existing) {
    existing.remove();
  }
}

/**
 * Idempotently injects minimalist floor action buttons for native `.mes_text` mode
 * (Story / Theater view re-entry + direct Image / Comic annotation triggers) above `.mes_text`.
 */
export function ensureMessageActionButtons(
  mesEl: HTMLElement,
  messageId: number,
  handlers: MessageActionButtonHandlers,
): HTMLElement {
  const doc = mesEl.ownerDocument ?? document;
  ensureHostStyles(doc);

  const { parent, before } = resolveActionPlacement(mesEl);
  let wrapper = mesEl.querySelector<HTMLElement>(
    '.ink-floor-actions[data-inkframe-ignore="true"]',
  );

  if (!wrapper) {
    wrapper = doc.createElement('div');
    wrapper.className = 'ink-floor-actions';
    wrapper.setAttribute('data-inkframe-ignore', 'true');
    bindings.set(wrapper, { messageId, mesEl, handlers });

    const imageBtn = createActionButton(
      doc,
      'annotate-image',
      '单图划词',
      IMAGE_ICON_NODES,
      wrapper,
    );
    const comicBtn = createActionButton(
      doc,
      'annotate-comic',
      '分镜漫画划段',
      COMIC_ICON_NODES,
      wrapper,
    );
    wrapper.append(imageBtn, comicBtn);
  } else {
    bindings.set(wrapper, { messageId, mesEl, handlers });
    wrapper
      .querySelectorAll(
        '.ink-floor-btn[data-inkframe-action="play-voice"], .ink-floor-btn[data-inkframe-action="toggle-voice-theater"], .ink-floor-btn[data-inkframe-action="open-voice-workbench"]',
      )
      .forEach((btn) => btn.remove());
  }

  const imageBtn = wrapper.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="annotate-image"]',
  );
  syncOptionalPillButton(
    doc,
    wrapper,
    'enter-gal',
    '进入全屏 GAL 舞台',
    'GAL',
    GAL_ICON_NODES,
    Boolean(handlers.onOpenGal),
    imageBtn,
  );
  const galBtn = wrapper.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="enter-gal"]',
  );
  syncOptionalPillButton(
    doc,
    wrapper,
    'enter-theater',
    '切换到剧场视图',
    '剧场',
    THEATER_ICON_NODES,
    Boolean(handlers.onSwitchToTheater),
    galBtn ?? imageBtn,
  );
  const theaterBtn = wrapper.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="enter-theater"]',
  );
  syncOptionalPillButton(
    doc,
    wrapper,
    'enter-story',
    '切换到绘本视图',
    '绘本',
    STORY_ICON_NODES,
    Boolean(handlers.onSwitchToStory),
    theaterBtn ?? galBtn ?? imageBtn,
  );

  if (wrapper.parentElement !== parent || (before && wrapper.nextSibling !== before)) {
    parent.insertBefore(wrapper, before);
  }

  return wrapper;
}

export function removeMessageActionButtons(mesEl: HTMLElement): void {
  mesEl
    .querySelectorAll<HTMLElement>('.ink-floor-actions[data-inkframe-ignore="true"]')
    .forEach((el) => el.remove());
}

export function setAnnotateButtonActive(
  mesEl: HTMLElement,
  active: boolean,
  mode: 'illustration' | 'comic' = 'illustration',
): void {
  const imageBtn = mesEl.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="annotate-image"]',
  );
  const comicBtn = mesEl.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="annotate-comic"]',
  );
  if (imageBtn) {
    const isImageActive = active && mode === 'illustration';
    if (imageBtn.classList.contains('ink-floor-btn--active') !== isImageActive) {
      imageBtn.classList.toggle('ink-floor-btn--active', isImageActive);
    }
    const nextPressed = isImageActive ? 'true' : 'false';
    if (imageBtn.getAttribute('aria-pressed') !== nextPressed) {
      imageBtn.setAttribute('aria-pressed', nextPressed);
    }
  }
  if (comicBtn) {
    const isComicActive = active && mode === 'comic';
    if (comicBtn.classList.contains('ink-floor-btn--active') !== isComicActive) {
      comicBtn.classList.toggle('ink-floor-btn--active', isComicActive);
    }
    const nextPressed = isComicActive ? 'true' : 'false';
    if (comicBtn.getAttribute('aria-pressed') !== nextPressed) {
      comicBtn.setAttribute('aria-pressed', nextPressed);
    }
  }
}
