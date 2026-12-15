import { ensureHostStyles } from '../ui/shadow';

export interface MessageActionButtonHandlers {
  onAnnotateImage: (messageId: number, mesEl: HTMLElement) => void;
  onAnnotateComic: (messageId: number, mesEl: HTMLElement) => void;
  onPlayVoice?: (messageId: number, mesEl: HTMLElement) => void;
  onToggleVoiceTheater?: (messageId: number, mesEl: HTMLElement) => void;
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

const VOICE_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'polygon', points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' },
  { tag: 'path', d: 'M15.54 8.46a5 5 0 0 1 0 7.07' },
  { tag: 'path', d: 'M19.07 4.93a10 10 0 0 1 0 14.14' },
];

const THEATER_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'path', d: 'M3 18v-6a9 9 0 0 1 18 0v6' },
  { tag: 'path', d: 'M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z' },
  { tag: 'path', d: 'M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z' },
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
  | 'annotate-image'
  | 'annotate-comic'
  | 'play-voice'
  | 'toggle-voice-theater';

function createActionButton(
  doc: Document,
  action: FloorActionName,
  title: string,
  iconNodes: readonly SvgNodeSpec[],
  wrapper: HTMLElement,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'ink-floor-btn';
  button.title = title;
  button.setAttribute('aria-label', title);
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('data-inkframe-action', action);
  button.setAttribute('data-inkframe-ignore', 'true');

  button.appendChild(createLinearSvg(doc, iconNodes));

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const binding = bindings.get(wrapper);
    if (!binding) return;
    if (action === 'annotate-image') {
      binding.handlers.onAnnotateImage(binding.messageId, binding.mesEl);
    } else if (action === 'annotate-comic') {
      binding.handlers.onAnnotateComic(binding.messageId, binding.mesEl);
    } else if (action === 'play-voice') {
      binding.handlers.onPlayVoice?.(binding.messageId, binding.mesEl);
    } else {
      binding.handlers.onToggleVoiceTheater?.(binding.messageId, binding.mesEl);
    }
  });

  return button;
}

function syncOptionalActionButton(
  doc: Document,
  wrapper: HTMLElement,
  action: 'play-voice' | 'toggle-voice-theater',
  title: string,
  iconNodes: readonly SvgNodeSpec[],
  enabled: boolean,
): void {
  const existing = wrapper.querySelector<HTMLButtonElement>(
    `.ink-floor-btn[data-inkframe-action="${action}"]`,
  );
  if (enabled) {
    if (!existing) {
      wrapper.appendChild(createActionButton(doc, action, title, iconNodes, wrapper));
    }
  } else if (existing) {
    existing.remove();
  }
}

/**
 * Idempotently injects compact icon-only floor buttons (image, comic, and
 * optional voice playback / theater toggle) on their own right-aligned row
 * above `.mes_text` so native ST header buttons in `.mes_buttons` are never squeezed.
 */
export function ensureMessageActionButtons(
  mesEl: HTMLElement,
  messageId: number,
  handlers: MessageActionButtonHandlers,
): HTMLElement {
  const doc = mesEl.ownerDocument ?? document;
  ensureHostStyles(doc);

  const { parent, before } = resolveActionPlacement(mesEl);
  const existing = mesEl.querySelector<HTMLElement>(
    '.ink-floor-actions[data-inkframe-ignore="true"]',
  );

  if (existing) {
    bindings.set(existing, { messageId, mesEl, handlers });
    syncOptionalActionButton(
      doc,
      existing,
      'play-voice',
      '朗读配音',
      VOICE_ICON_NODES,
      Boolean(handlers.onPlayVoice),
    );
    syncOptionalActionButton(
      doc,
      existing,
      'toggle-voice-theater',
      '配音剧场',
      THEATER_ICON_NODES,
      Boolean(handlers.onToggleVoiceTheater),
    );
    if (existing.parentElement !== parent || (before && existing.nextSibling !== before)) {
      parent.insertBefore(existing, before);
    }
    return existing;
  }

  const wrapper = doc.createElement('div');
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
  syncOptionalActionButton(
    doc,
    wrapper,
    'play-voice',
    '朗读配音',
    VOICE_ICON_NODES,
    Boolean(handlers.onPlayVoice),
  );
  syncOptionalActionButton(
    doc,
    wrapper,
    'toggle-voice-theater',
    '配音剧场',
    THEATER_ICON_NODES,
    Boolean(handlers.onToggleVoiceTheater),
  );
  parent.insertBefore(wrapper, before);

  return wrapper;
}

export function setVoiceButtonActive(mesEl: HTMLElement, active: boolean): void {
  const btn = mesEl.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="play-voice"]',
  );
  if (!btn) return;
  btn.classList.toggle('ink-floor-btn--active', active);
  btn.setAttribute('aria-pressed', active ? 'true' : 'false');
}

export function setVoiceTheaterButtonActive(mesEl: HTMLElement, active: boolean): void {
  const btn = mesEl.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="toggle-voice-theater"]',
  );
  if (!btn) return;
  btn.classList.toggle('ink-floor-btn--active', active);
  btn.setAttribute('aria-pressed', active ? 'true' : 'false');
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
    imageBtn.classList.toggle('ink-floor-btn--active', isImageActive);
    imageBtn.setAttribute('aria-pressed', isImageActive ? 'true' : 'false');
  }
  if (comicBtn) {
    const isComicActive = active && mode === 'comic';
    comicBtn.classList.toggle('ink-floor-btn--active', isComicActive);
    comicBtn.setAttribute('aria-pressed', isComicActive ? 'true' : 'false');
  }
}
