import { readonly, ref } from 'vue';
import type { ResolvedTheme, ThemeMode } from '../core/types';
import tokensCss from './styles/tokens.css?inline';
import componentsCss from './styles/components.css?inline';
import floorCss from './styles/floor.css?inline';
import hostCss from './styles/host.css?inline';

export const HOST_STYLE_ELEMENT_ID = 'inkframe-host-styles';

interface SharedSheetEntry {
  id: string;
  css: string;
}

const BASE_STYLES: readonly SharedSheetEntry[] = [
  { id: 'tokens', css: tokensCss },
  { id: 'components', css: `${componentsCss}\n${floorCss}` },
];

let cachedBaseSheets: CSSStyleSheet[] | null = null;
const cachedExtraSheets = new Map<string, CSSStyleSheet>();

function supportsConstructableStyleSheets(): boolean {
  return (
    typeof CSSStyleSheet !== 'undefined' &&
    typeof CSSStyleSheet.prototype?.replaceSync === 'function'
  );
}

function createConstructableSheet(css: string): CSSStyleSheet {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  return sheet;
}

/**
 * Returns lazily-initialized shared CSSStyleSheet instances for Inkframe's
 * design tokens and unified component styles, or null when unsupported.
 */
export function getSharedStyleSheets(): CSSStyleSheet[] | null {
  if (!supportsConstructableStyleSheets()) return null;
  if (!cachedBaseSheets) {
    try {
      cachedBaseSheets = BASE_STYLES.map((entry) => createConstructableSheet(entry.css));
    } catch {
      cachedBaseSheets = null;
      return null;
    }
  }
  return cachedBaseSheets;
}

function getExtraStyleSheet(css: string): CSSStyleSheet | null {
  if (!supportsConstructableStyleSheets()) return null;
  const existing = cachedExtraSheets.get(css);
  if (existing) return existing;
  try {
    const sheet = createConstructableSheet(css);
    cachedExtraSheets.set(css, sheet);
    return sheet;
  } catch {
    return null;
  }
}

function injectFallbackStyleTag(shadowRoot: ShadowRoot, id: string, css: string): void {
  const existing = shadowRoot.querySelector(`style[data-inkframe-style="${id}"]`);
  if (existing) return;
  const styleEl = (shadowRoot.ownerDocument ?? document).createElement('style');
  styleEl.setAttribute('data-inkframe-style', id);
  styleEl.textContent = css;
  shadowRoot.prepend(styleEl);
}

/**
 * Attaches Inkframe's shared stylesheets to a ShadowRoot.
 * Uses adoptedStyleSheets with shared CSSStyleSheet instances when supported,
 * and falls back cleanly to deduplicated <style> elements otherwise.
 */
export function applySharedStyles(
  shadowRoot: ShadowRoot,
  extraCss?: string | string[],
): 'adopted' | 'fallback' {
  const extras = extraCss
    ? (Array.isArray(extraCss) ? extraCss : [extraCss]).filter((s) => s.length > 0)
    : [];

  const baseSheets = getSharedStyleSheets();
  const canAdopt =
    baseSheets !== null &&
    'adoptedStyleSheets' in shadowRoot &&
    Array.isArray(shadowRoot.adoptedStyleSheets);

  if (canAdopt) {
    try {
      const targetSheets: CSSStyleSheet[] = [...baseSheets];
      for (const css of extras) {
        const extraSheet = getExtraStyleSheet(css);
        if (extraSheet) targetSheets.push(extraSheet);
      }

      const current = Array.from(shadowRoot.adoptedStyleSheets);
      let changed = false;
      for (const sheet of targetSheets) {
        if (!current.includes(sheet)) {
          current.push(sheet);
          changed = true;
        }
      }
      if (changed) {
        shadowRoot.adoptedStyleSheets = current;
      }
      return 'adopted';
    } catch {
      // Fall through to <style> tag fallback when adoptedStyleSheets is read-only or incompatible.
    }
  }

  for (let i = BASE_STYLES.length - 1; i >= 0; i -= 1) {
    const entry = BASE_STYLES[i];
    if (entry) {
      injectFallbackStyleTag(shadowRoot, entry.id, entry.css);
    }
  }
  extras.forEach((css, index) => {
    injectFallbackStyleTag(shadowRoot, `extra-${index}`, css);
  });
  return 'fallback';
}

/**
 * Injects the single minimal host stylesheet (<style id="inkframe-host-styles">)
 * into document.head. Idempotent across repeated calls.
 */
export function ensureHostStyles(doc: Document = document): HTMLStyleElement {
  const existing = doc.getElementById(HOST_STYLE_ELEMENT_ID);
  if (existing && existing.tagName === 'STYLE') {
    return existing as HTMLStyleElement;
  }
  const styleEl = doc.createElement('style');
  styleEl.id = HOST_STYLE_ELEMENT_ID;
  styleEl.textContent = hostCss;
  (doc.head ?? doc.documentElement).appendChild(styleEl);
  return styleEl;
}

export function removeHostStyles(doc: Document = document): void {
  doc.getElementById(HOST_STYLE_ELEMENT_ID)?.remove();
}

// ============================================================================
// Theme Detection & Reactive Synchronization
// ============================================================================

export interface ThemeDetectEnv {
  doc?: Document;
  win?: Window;
}

interface ParsedRgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

function parseRgbColor(raw: string | null | undefined): ParsedRgba | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'transparent' || trimmed === 'none') return null;

  // Matches rgb(r, g, b), rgba(r, g, b, a), and CSS Color 4 rgb(r g b / a)
  const match = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/,
  );
  if (!match) return null;

  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  let a = 1;
  if (match[4] !== undefined) {
    a = match[4].endsWith('%') ? Number(match[4].slice(0, -1)) / 100 : Number(match[4]);
  }

  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) || Number.isNaN(a)) {
    return null;
  }
  if (a <= 0.05) return null;
  return { r, g, b, a };
}

function getPerceivedBrightness({ r, g, b }: ParsedRgba): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function detectHostBackgroundTheme(doc: Document, win: Window): ResolvedTheme | null {
  const candidates: Array<Element | null> = [
    doc.querySelector('#chat'),
    doc.body,
    doc.documentElement,
  ];

  for (const el of candidates) {
    if (!el) continue;
    try {
      const bg = win.getComputedStyle(el).backgroundColor;
      const parsed = parseRgbColor(bg);
      if (parsed) {
        return getPerceivedBrightness(parsed) >= 0.55 ? 'light' : 'dark';
      }
    } catch {
      // Ignore environments where getComputedStyle is unavailable for a node.
    }
  }
  return null;
}

/**
 * Resolves a ThemeMode ('auto' | 'dark' | 'light') to a concrete ResolvedTheme.
 * In 'auto' mode, probes SillyTavern host background luminance first, then falls
 * back to prefers-color-scheme, defaulting to 'dark'.
 */
export function resolveTheme(mode: ThemeMode, env?: ThemeDetectEnv): ResolvedTheme {
  if (mode === 'dark' || mode === 'light') return mode;

  const doc = env?.doc ?? (typeof document !== 'undefined' ? document : undefined);
  const win = env?.win ?? (typeof window !== 'undefined' ? window : undefined);

  if (doc && win) {
    const hostTheme = detectHostBackgroundTheme(doc, win);
    if (hostTheme) return hostTheme;
  }

  if (win && typeof win.matchMedia === 'function') {
    try {
      if (win.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
      }
      if (win.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // Ignore matchMedia errors in minimal environments.
    }
  }

  return 'dark';
}

const themeModeState = ref<ThemeMode>('auto');
const resolvedThemeState = ref<ResolvedTheme>('dark');
const registeredThemeHosts = new Set<HTMLElement>();

export const themeModeRef = readonly(themeModeState);
export const resolvedThemeRef = readonly(resolvedThemeState);

export function applyThemeToElement(el: HTMLElement, theme: ResolvedTheme): void {
  el.setAttribute('data-theme', theme);
}

/**
 * Updates the active theme mode and synchronously updates all registered Shadow hosts.
 */
export function setThemeMode(mode: ThemeMode, env?: ThemeDetectEnv): ResolvedTheme {
  themeModeState.value = mode;
  const resolved = resolveTheme(mode, env);
  resolvedThemeState.value = resolved;
  for (const host of registeredThemeHosts) {
    applyThemeToElement(host, resolved);
  }
  return resolved;
}

/**
 * Re-evaluates the current theme mode (useful when SillyTavern switches themes
 * while Inkframe is in 'auto' mode) and syncs all registered Shadow hosts.
 */
export function refreshResolvedTheme(env?: ThemeDetectEnv): ResolvedTheme {
  const resolved = resolveTheme(themeModeState.value, env);
  resolvedThemeState.value = resolved;
  for (const host of registeredThemeHosts) {
    applyThemeToElement(host, resolved);
  }
  return resolved;
}

/**
 * Registers a Shadow host element to stay synced with Inkframe's resolved theme.
 * Returns an unregister cleanup function.
 */
export function registerThemeHost(host: HTMLElement, env?: ThemeDetectEnv): () => void {
  const resolved = resolveTheme(themeModeState.value, env);
  resolvedThemeState.value = resolved;
  applyThemeToElement(host, resolved);
  registeredThemeHosts.add(host);
  return () => {
    registeredThemeHosts.delete(host);
  };
}

/**
 * Observes system color-scheme changes and host DOM class/style/data-theme
 * mutations so 'auto' theme stays reactive to SillyTavern theme switches.
 */
export function startAutoThemeSync(env?: ThemeDetectEnv): () => void {
  const doc = env?.doc ?? (typeof document !== 'undefined' ? document : undefined);
  const win = env?.win ?? (typeof window !== 'undefined' ? window : undefined);
  const cleanups: Array<() => void> = [];

  const handleUpdate = () => {
    if (themeModeState.value === 'auto') {
      refreshResolvedTheme({ doc, win });
    }
  };

  if (win && typeof win.matchMedia === 'function') {
    try {
      const mql = win.matchMedia('(prefers-color-scheme: light)');
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', handleUpdate);
        cleanups.push(() => mql.removeEventListener('change', handleUpdate));
      }
    } catch {
      // Ignore matchMedia subscription errors.
    }
  }

  if (doc && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(handleUpdate);
    const observeOpts: MutationObserverInit = {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme'],
    };
    if (doc.documentElement) observer.observe(doc.documentElement, observeOpts);
    if (doc.body) observer.observe(doc.body, observeOpts);
    const chat = doc.querySelector('#chat');
    if (chat) observer.observe(chat, observeOpts);
    cleanups.push(() => observer.disconnect());
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

// ============================================================================
// Keyboard Propagation Guard & IME Safety
// ============================================================================

const IME_KEY_CODE = 229;

/**
 * Detects whether a KeyboardEvent is part of an active IME composition session
 * (e.g., Chinese/Japanese/Korean candidate selection where Enter/Esc must not
 * be consumed by app shortcuts).
 */
export function isImeComposing(event: KeyboardEvent): boolean {
  return Boolean(event.isComposing || event.key === 'Process' || event.keyCode === IME_KEY_CODE);
}

/**
 * Checks whether an EventTarget is a text/form input element whose keyboard
 * events should be isolated from SillyTavern global hotkeys.
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as Partial<HTMLElement>;
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  if (el.isContentEditable) return true;
  if (typeof el.getAttribute === 'function') {
    const attr = el.getAttribute('contenteditable');
    if (attr !== null && attr !== 'false') return true;
  }
  return false;
}

export interface GuardKeyboardOptions {
  /** Called on Enter ONLY when IME is not composing. */
  onEnter?: (event: KeyboardEvent) => void;
  /** Called on Escape ONLY when IME is not composing. */
  onEscape?: (event: KeyboardEvent) => void;
  /** Whether to stop event propagation to outer host listeners (default: true). */
  stopPropagation?: boolean;
}

/**
 * Guards a keyboard event from bubbling to SillyTavern's global shortcuts while
 * strictly preserving IME composition (never calls preventDefault or invokes
 * Enter/Escape handlers while isComposing is active).
 *
 * Returns `false` when IME is composing (caller should let IME handle the key),
 * and `true` when it is safe to process normal key actions.
 */
export function guardKeyboardEvent(
  event: KeyboardEvent,
  options?: GuardKeyboardOptions,
): boolean {
  if (options?.stopPropagation !== false) {
    event.stopPropagation();
  }

  if (isImeComposing(event)) {
    return false;
  }

  if (event.key === 'Enter') {
    options?.onEnter?.(event);
  } else if (event.key === 'Escape') {
    options?.onEscape?.(event);
  }

  return true;
}

/**
 * Attaches a boundary keyboard guard on a ShadowRoot (or container element)
 * that stops `keydown`, `keyup`, and `keypress` events originating from editable
 * inputs from leaking out to SillyTavern's global shortcuts, without blocking
 * native typing or IME composition.
 */
export function attachShadowInputGuard(root: ShadowRoot | HTMLElement): () => void {
  const handleKeyEvent = (rawEvent: Event) => {
    const event = rawEvent as KeyboardEvent;
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const origin = path[0] ?? event.target;
    if (!isEditableTarget(origin)) return;

    // Stopping propagation at the Shadow boundary prevents leakage to host
    // document/window listeners while never calling preventDefault(), so
    // both regular input and IME composition remain intact.
    event.stopPropagation();
  };

  root.addEventListener('keydown', handleKeyEvent);
  root.addEventListener('keyup', handleKeyEvent);
  root.addEventListener('keypress', handleKeyEvent);

  return () => {
    root.removeEventListener('keydown', handleKeyEvent);
    root.removeEventListener('keyup', handleKeyEvent);
    root.removeEventListener('keypress', handleKeyEvent);
  };
}

const SHADOW_INTERACTION_BUBBLE_EVENTS = [
  'click',
  'dblclick',
  'mousedown',
  'mouseup',
  'pointerdown',
  'pointerup',
  'contextmenu',
] as const;

const SHADOW_INTERACTION_PASSIVE_EVENTS = [
  'touchstart',
  'touchmove',
  'touchend',
  'touchcancel',
] as const;

/**
 * Attaches a boundary interaction guard on a ShadowRoot (or container element)
 * that stops pointer/mouse/touch/click events from bubbling out to SillyTavern's
 * host DOM (e.g., `.mes_text` / `.mes` / `#chat` swipe/branch handlers) without
 * calling `preventDefault()`, keeping native vertical/horizontal scrolling intact.
 */
export function attachShadowInteractionGuard(root: ShadowRoot | HTMLElement): () => void {
  const stopPropagation = (event: Event) => {
    event.stopPropagation();
  };

  for (const type of SHADOW_INTERACTION_BUBBLE_EVENTS) {
    root.addEventListener(type, stopPropagation);
  }
  for (const type of SHADOW_INTERACTION_PASSIVE_EVENTS) {
    root.addEventListener(type, stopPropagation, { passive: true });
  }

  return () => {
    for (const type of SHADOW_INTERACTION_BUBBLE_EVENTS) {
      root.removeEventListener(type, stopPropagation);
    }
    for (const type of SHADOW_INTERACTION_PASSIVE_EVENTS) {
      root.removeEventListener(type, stopPropagation);
    }
  };
}

// ============================================================================
// Shadow Host Factory
// ============================================================================

export interface CreateShadowHostOptions {
  host?: HTMLElement;
  tagName?: string;
  id?: string;
  className?: string;
  theme?: ThemeMode;
  extraCss?: string | string[];
  guardInputs?: boolean;
  guardInteractions?: boolean;
  env?: ThemeDetectEnv;
}

export interface ShadowHostHandle {
  host: HTMLElement;
  shadowRoot: ShadowRoot;
  mountTarget: HTMLDivElement;
  dispose: () => void;
}

/**
 * Creates or hydrates a Shadow DOM host element with shared stylesheets,
 * reactive theme sync, an inner mount container, keyboard input isolation,
 * and host interaction event isolation.
 */
export function createShadowHost(options: CreateShadowHostOptions = {}): ShadowHostHandle {
  const doc = options.env?.doc ?? document;
  const host = options.host ?? doc.createElement(options.tagName ?? 'div');
  if (options.id) host.id = options.id;
  if (options.className) host.className = options.className;

  const shadowRoot = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  applySharedStyles(shadowRoot, options.extraCss);

  let mountTarget = shadowRoot.querySelector<HTMLDivElement>('[data-inkframe-mount]');
  if (!mountTarget) {
    mountTarget = doc.createElement('div');
    mountTarget.setAttribute('data-inkframe-mount', 'true');
    shadowRoot.appendChild(mountTarget);
  }

  let unregisterTheme: (() => void) | null = null;
  if (options.theme && options.theme !== 'auto') {
    applyThemeToElement(host, resolveTheme(options.theme, options.env));
  } else {
    unregisterTheme = registerThemeHost(host, options.env);
  }

  const detachGuard =
    options.guardInputs === false ? null : attachShadowInputGuard(shadowRoot);
  const detachInteractionGuard =
    options.guardInteractions === false ? null : attachShadowInteractionGuard(shadowRoot);

  return {
    host,
    shadowRoot,
    mountTarget,
    dispose() {
      unregisterTheme?.();
      detachGuard?.();
      detachInteractionGuard?.();
    },
  };
}
