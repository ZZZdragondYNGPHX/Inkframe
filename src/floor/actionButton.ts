import { ensureHostStyles } from '../ui/shadow';

export interface MessageActionButtonHandlers {
  onAnnotateImage: (messageId: number, mesEl: HTMLElement) => void;
  onAutoSelectPrompts: (messageId: number, mesEl: HTMLElement) => void;
  onAnnotateComic: (messageId: number, mesEl: HTMLElement) => void;
  onAutoComicPage: (messageId: number, mesEl: HTMLElement) => void;
  onOpenComicStudio?: (messageId: number, mesEl: HTMLElement) => void;
}

export interface MessageActionButtonOptions {
  comicPageCount?: number;
}

type MenuKind = 'image' | 'comic';
type MenuAction =
  | 'annotate-image'
  | 'auto-select'
  | 'open-comic-studio'
  | 'annotate-comic'
  | 'auto-comic';

interface ActionBinding {
  messageId: number;
  mesEl: HTMLElement;
  handlers: MessageActionButtonHandlers;
  comicPageCount: number;
}

interface ActiveMenuState {
  doc: Document;
  mesEl: HTMLElement;
  wrapper: HTMLElement;
  trigger: HTMLButtonElement;
  kind: MenuKind;
  popover: HTMLDivElement;
  cleanup: () => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const bindings = new WeakMap<HTMLElement, ActionBinding>();
let activeMenu: ActiveMenuState | null = null;

type SvgNodeSpec =
  | { tag: 'path'; d: string }
  | { tag: 'rect'; x: number; y: number; width: number; height: number; rx?: number; ry?: number }
  | { tag: 'circle'; cx: number; cy: number; r: number }
  | { tag: 'line'; x1: number; y1: number; x2: number; y2: number };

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

const HIGHLIGHTER_ICON_NODES: readonly SvgNodeSpec[] = [
  { tag: 'path', d: 'm9 11-6 6v3h9l3-3' },
  { tag: 'path', d: 'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4' },
];

const SPARKLES_ICON_NODES: readonly SvgNodeSpec[] = [
  {
    tag: 'path',
    d: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
  },
  { tag: 'path', d: 'M20 3v4' },
  { tag: 'path', d: 'M22 5h-4' },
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

function resolveActionContainer(mesEl: HTMLElement): {
  container: HTMLElement;
  prepend: boolean;
} {
  const mesButtons = mesEl.querySelector<HTMLElement>('.mes_buttons');
  if (mesButtons) {
    return { container: mesButtons, prepend: false };
  }

  const mesBlock = mesEl.querySelector<HTMLElement>('.mes_block');
  if (mesBlock) {
    const header = mesBlock.querySelector<HTMLElement>('.ch_name, .mes_header');
    if (header) {
      return { container: header, prepend: false };
    }
    return { container: mesBlock, prepend: true };
  }

  return { container: mesEl, prepend: false };
}

export function closeActiveFloorMenu(): void {
  const current = activeMenu;
  if (!current) return;
  activeMenu = null;
  current.cleanup();
  current.trigger.setAttribute('aria-expanded', 'false');
  current.trigger.classList.remove('ink-floor-btn--open');
  current.popover.remove();
}

export function closeFloorMenuForMessage(mesEl?: HTMLElement): void {
  const current = activeMenu;
  if (!current) return;
  if (
    !mesEl ||
    current.mesEl === mesEl ||
    mesEl.contains(current.wrapper) ||
    !current.wrapper.isConnected
  ) {
    closeActiveFloorMenu();
  }
}

function positionPopover(popover: HTMLDivElement, trigger: HTMLButtonElement): void {
  const win = trigger.ownerDocument?.defaultView ?? (typeof window !== 'undefined' ? window : null);
  const vw = win?.innerWidth ?? 1024;
  const vh = win?.innerHeight ?? 768;
  const rect = trigger.getBoundingClientRect();
  const menuRect = popover.getBoundingClientRect();
  const menuWidth = menuRect.width > 0 ? menuRect.width : 196;
  const menuHeight = menuRect.height > 0 ? menuRect.height : 120;
  const margin = 8;

  // Prefer right-aligning with trigger button, clamped strictly inside viewport bounds
  let left = rect.right - menuWidth;
  if (left < margin) {
    left = rect.left;
  }
  left = Math.max(margin, Math.min(left, Math.max(margin, vw - menuWidth - margin)));

  let top = rect.bottom + 6;
  if (top + menuHeight > vh - margin && rect.top - menuHeight - 6 >= margin) {
    top = rect.top - menuHeight - 6;
  }
  top = Math.max(margin, top);

  popover.style.left = `${Math.round(left)}px`;
  popover.style.top = `${Math.round(top)}px`;
}

function createMenuItem(
  doc: Document,
  action: MenuAction,
  label: string,
  iconNodes: readonly SvgNodeSpec[],
  options: { accent?: boolean } = {},
  onClick: () => void,
): HTMLButtonElement {
  const item = doc.createElement('button');
  item.type = 'button';
  item.className = options.accent
    ? 'ink-floor-menu-item ink-floor-menu-item--accent'
    : 'ink-floor-menu-item';
  item.setAttribute('role', 'menuitem');
  item.setAttribute('data-inkframe-menu-action', action);
  item.setAttribute('data-inkframe-ignore', 'true');

  item.appendChild(createLinearSvg(doc, iconNodes));

  const labelSpan = doc.createElement('span');
  labelSpan.className = 'ink-floor-menu-item-label';
  labelSpan.textContent = label;
  item.appendChild(labelSpan);

  item.addEventListener('click', (event) => {
    event.stopPropagation();
    closeActiveFloorMenu();
    onClick();
  });

  return item;
}

function openFloorMenu(wrapper: HTMLElement, trigger: HTMLButtonElement, kind: MenuKind): void {
  const isSameOpen =
    activeMenu !== null && activeMenu.wrapper === wrapper && activeMenu.kind === kind;
  closeActiveFloorMenu();
  if (isSameOpen) return;

  const binding = bindings.get(wrapper);
  if (!binding) return;

  const doc = wrapper.ownerDocument ?? document;
  const popover = doc.createElement('div');
  popover.className = 'ink-floor-popover';
  popover.setAttribute('role', 'menu');
  popover.setAttribute('data-inkframe-ignore', 'true');
  popover.setAttribute('data-inkframe-menu', kind);
  popover.setAttribute('aria-label', kind === 'image' ? '图片操作菜单' : '漫画操作菜单');

  if (kind === 'image') {
    popover.append(
      createMenuItem(
        doc,
        'annotate-image',
        '划词写词',
        HIGHLIGHTER_ICON_NODES,
        {},
        () => binding.handlers.onAnnotateImage(binding.messageId, binding.mesEl),
      ),
      createMenuItem(
        doc,
        'auto-select',
        'AI 选句',
        SPARKLES_ICON_NODES,
        {},
        () => binding.handlers.onAutoSelectPrompts(binding.messageId, binding.mesEl),
      ),
    );
  } else {
    if (binding.comicPageCount > 0) {
      popover.append(
        createMenuItem(
          doc,
          'open-comic-studio',
          `打开工坊 (${binding.comicPageCount})`,
          COMIC_ICON_NODES,
          { accent: true },
          () => binding.handlers.onOpenComicStudio?.(binding.messageId, binding.mesEl),
        ),
      );
      const divider = doc.createElement('div');
      divider.className = 'ink-floor-menu-sep';
      divider.setAttribute('role', 'separator');
      popover.append(divider);
    }

    popover.append(
      createMenuItem(
        doc,
        'annotate-comic',
        '划段拆镜',
        HIGHLIGHTER_ICON_NODES,
        {},
        () => binding.handlers.onAnnotateComic(binding.messageId, binding.mesEl),
      ),
      createMenuItem(
        doc,
        'auto-comic',
        '整楼拆镜',
        SPARKLES_ICON_NODES,
        {},
        () => binding.handlers.onAutoComicPage(binding.messageId, binding.mesEl),
      ),
    );
  }

  wrapper.appendChild(popover);
  trigger.setAttribute('aria-expanded', 'true');
  trigger.classList.add('ink-floor-btn--open');
  positionPopover(popover, trigger);

  const onOutsideEvent = (event: Event) => {
    if (!wrapper.isConnected || !popover.isConnected) {
      closeActiveFloorMenu();
      return;
    }
    const target = event.target as Node | null;
    if (target && (popover.contains(target) || trigger.contains(target))) {
      return;
    }
    closeActiveFloorMenu();
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      closeActiveFloorMenu();
      trigger.focus();
    }
  };

  const onViewportChange = () => {
    if (!wrapper.isConnected || !popover.isConnected) {
      closeActiveFloorMenu();
      return;
    }
    positionPopover(popover, trigger);
  };

  const win = doc.defaultView;
  doc.addEventListener('pointerdown', onOutsideEvent, true);
  doc.addEventListener('mousedown', onOutsideEvent, true);
  doc.addEventListener('click', onOutsideEvent, true);
  doc.addEventListener('keydown', onKeydown, true);
  win?.addEventListener('resize', onViewportChange);
  win?.addEventListener('scroll', onViewportChange, true);

  activeMenu = {
    doc,
    mesEl: binding.mesEl,
    wrapper,
    trigger,
    kind,
    popover,
    cleanup: () => {
      doc.removeEventListener('pointerdown', onOutsideEvent, true);
      doc.removeEventListener('mousedown', onOutsideEvent, true);
      doc.removeEventListener('click', onOutsideEvent, true);
      doc.removeEventListener('keydown', onKeydown, true);
      win?.removeEventListener('resize', onViewportChange);
      win?.removeEventListener('scroll', onViewportChange, true);
    },
  };
}

function updateComicBadge(wrapper: HTMLElement, comicPageCount: number): void {
  const comicBtn = wrapper.querySelector<HTMLButtonElement>(
    '.ink-floor-btn[data-inkframe-action="comic-menu"]',
  );
  if (!comicBtn) return;
  let badge = comicBtn.querySelector<HTMLSpanElement>('[data-inkframe-comic-badge]');
  if (comicPageCount > 0) {
    if (!badge) {
      badge = (wrapper.ownerDocument ?? document).createElement('span');
      badge.className = 'ink-floor-badge';
      badge.setAttribute('data-inkframe-comic-badge', 'true');
      comicBtn.appendChild(badge);
    }
    badge.textContent = String(comicPageCount);
    comicBtn.title = `漫画分镜（本楼 ${comicPageCount} 页）`;
    comicBtn.setAttribute('aria-label', `漫画分镜，本楼 ${comicPageCount} 页`);
  } else {
    badge?.remove();
    comicBtn.title = '漫画分镜';
    comicBtn.setAttribute('aria-label', '漫画分镜');
  }
}

function createTriggerButton(
  doc: Document,
  kind: MenuKind,
  label: string,
  title: string,
  iconNodes: readonly SvgNodeSpec[],
  wrapper: HTMLElement,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'ink-floor-btn ink-floor-btn--labeled';
  button.title = title;
  button.setAttribute('aria-label', title);
  button.setAttribute('aria-haspopup', 'menu');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('data-inkframe-action', kind === 'image' ? 'image-menu' : 'comic-menu');
  button.setAttribute('data-inkframe-ignore', 'true');

  button.appendChild(createLinearSvg(doc, iconNodes));

  const span = doc.createElement('span');
  span.className = 'ink-floor-btn-label';
  span.textContent = label;
  button.appendChild(span);

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    openFloorMenu(wrapper, button, kind);
  });

  return button;
}

/**
 * Idempotently injects two semantic floor menu buttons ("图片" & "漫画")
 * into a message's `.mes_buttons` (or `.mes_block` header fallback).
 */
export function ensureMessageActionButtons(
  mesEl: HTMLElement,
  messageId: number,
  handlers: MessageActionButtonHandlers,
  options: MessageActionButtonOptions = {},
): HTMLElement {
  const doc = mesEl.ownerDocument ?? document;
  ensureHostStyles(doc);

  const comicPageCount = Math.max(0, Math.floor(options.comicPageCount ?? 0));
  const { container, prepend } = resolveActionContainer(mesEl);
  const existing = mesEl.querySelector<HTMLElement>(
    '.ink-floor-actions[data-inkframe-ignore="true"]',
  );

  if (existing) {
    bindings.set(existing, { messageId, mesEl, handlers, comicPageCount });
    updateComicBadge(existing, comicPageCount);
    if (existing.parentElement !== container) {
      if (prepend) {
        container.prepend(existing);
      } else {
        container.appendChild(existing);
      }
    }
    return existing;
  }

  const wrapper = doc.createElement('span');
  wrapper.className = 'ink-floor-actions';
  wrapper.setAttribute('data-inkframe-ignore', 'true');
  bindings.set(wrapper, { messageId, mesEl, handlers, comicPageCount });

  const imageBtn = createTriggerButton(doc, 'image', '图片', '图片配图', IMAGE_ICON_NODES, wrapper);
  const comicBtn = createTriggerButton(doc, 'comic', '漫画', '漫画分镜', COMIC_ICON_NODES, wrapper);

  wrapper.append(imageBtn, comicBtn);
  updateComicBadge(wrapper, comicPageCount);

  if (prepend) {
    container.prepend(wrapper);
  } else {
    container.appendChild(wrapper);
  }

  return wrapper;
}

export function setAnnotateButtonActive(
  mesEl: HTMLElement,
  active: boolean,
  mode: 'illustration' | 'comic' = 'illustration',
): void {
  const imageBtn = mesEl.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="image-menu"]',
  );
  const comicBtn = mesEl.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="comic-menu"]',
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
