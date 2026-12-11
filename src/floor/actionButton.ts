import { ensureHostStyles } from '../ui/shadow';

export interface MessageActionButtonHandlers {
  onAnnotate: (messageId: number, mesEl: HTMLElement) => void;
  onAutoSelect: (messageId: number, mesEl: HTMLElement) => void;
}

interface ActionBinding {
  messageId: number;
  mesEl: HTMLElement;
  handlers: MessageActionButtonHandlers;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const bindings = new WeakMap<HTMLElement, ActionBinding>();

function createLinearSvg(doc: Document, paths: readonly string[]): SVGSVGElement {
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.65');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const d of paths) {
    const path = doc.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

const HIGHLIGHTER_PATHS = [
  'm9 11-6 6v3h9l3-3',
  'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4',
] as const;

const SPARKLES_PATHS = [
  'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
  'M20 3v4',
  'M22 5h-4',
  'M4 17v2',
  'M5 18H3',
] as const;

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

function createActionButton(
  doc: Document,
  action: 'annotate' | 'auto-select',
  title: string,
  paths: readonly string[],
  wrapper: HTMLElement,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'ink-floor-btn';
  button.title = title;
  button.setAttribute('aria-label', title);
  button.setAttribute('data-inkframe-action', action);
  button.setAttribute('data-inkframe-ignore', 'true');
  button.appendChild(createLinearSvg(doc, paths));

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const binding = bindings.get(wrapper);
    if (!binding) return;
    if (action === 'annotate') {
      binding.handlers.onAnnotate(binding.messageId, binding.mesEl);
    } else {
      binding.handlers.onAutoSelect(binding.messageId, binding.mesEl);
    }
  });

  return button;
}

/**
 * Idempotently injects minimalist linear icon buttons ("标注" & "AI 选句")
 * into a message's `.mes_buttons` (or `.mes_block` header fallback).
 */
export function ensureMessageActionButtons(
  mesEl: HTMLElement,
  messageId: number,
  handlers: MessageActionButtonHandlers,
): HTMLElement {
  const doc = mesEl.ownerDocument ?? document;
  ensureHostStyles(doc);

  const { container, prepend } = resolveActionContainer(mesEl);
  const existing = mesEl.querySelector<HTMLElement>(
    '.ink-floor-actions[data-inkframe-ignore="true"]',
  );

  if (existing) {
    bindings.set(existing, { messageId, mesEl, handlers });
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
  bindings.set(wrapper, { messageId, mesEl, handlers });

  const annotateBtn = createActionButton(
    doc,
    'annotate',
    '标注选句配图',
    HIGHLIGHTER_PATHS,
    wrapper,
  );
  const autoSelectBtn = createActionButton(
    doc,
    'auto-select',
    'AI 选句配图',
    SPARKLES_PATHS,
    wrapper,
  );

  wrapper.append(annotateBtn, autoSelectBtn);

  if (prepend) {
    container.prepend(wrapper);
  } else {
    container.appendChild(wrapper);
  }

  return wrapper;
}

export function setAnnotateButtonActive(mesEl: HTMLElement, active: boolean): void {
  const btn = mesEl.querySelector<HTMLElement>(
    '.ink-floor-btn[data-inkframe-action="annotate"]',
  );
  if (!btn) return;
  btn.classList.toggle('ink-floor-btn--active', active);
  btn.setAttribute('aria-pressed', active ? 'true' : 'false');
}
