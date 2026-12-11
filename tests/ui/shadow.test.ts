import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, ref } from 'vue';
import svgIconRaw from '../../src/ui/components/SvgIcon.vue?raw';
import inkButtonRaw from '../../src/ui/components/InkButton.vue?raw';
import inkSelectRaw from '../../src/ui/components/InkSelect.vue?raw';
import inkSwitchRaw from '../../src/ui/components/InkSwitch.vue?raw';
import inkInputRaw from '../../src/ui/components/InkInput.vue?raw';
import inkTextareaRaw from '../../src/ui/components/InkTextarea.vue?raw';
import inkModalRaw from '../../src/ui/components/InkModal.vue?raw';
import inkConfirmRaw from '../../src/ui/components/InkConfirm.vue?raw';
import inkToastRaw from '../../src/ui/components/InkToast.vue?raw';
import inkTabsRaw from '../../src/ui/components/InkTabs.vue?raw';
import inkEmptyStateRaw from '../../src/ui/components/InkEmptyState.vue?raw';

async function flushUiTransitions(): Promise<void> {
  await nextTick();
  await new Promise<void>((r) => setTimeout(r, 40));
  await nextTick();
}
import {
  HOST_STYLE_ELEMENT_ID,
  applySharedStyles,
  attachShadowInputGuard,
  createShadowHost,
  ensureHostStyles,
  guardKeyboardEvent,
  isImeComposing,
  registerThemeHost,
  resolveTheme,
  setThemeMode,
} from '../../src/ui/shadow';
import {
  InkButton,
  InkConfirm,
  InkEmptyState,
  InkInput,
  InkModal,
  InkSelect,
  InkSwitch,
  InkTabs,
  InkTextarea,
  InkToast,
  SvgIcon,
  clearToasts,
  resetConfirmState,
  useConfirm,
  useToast,
} from '../../src/ui/components';
import type { IconName } from '../../src/ui/components';

const ALL_REQUIRED_ICONS: readonly IconName[] = [
  'highlighter',
  'sparkles',
  'image',
  'refresh',
  'trash',
  'eye',
  'eye-off',
  'expand',
  'download',
  'chevron-left',
  'chevron-right',
  'chevron-down',
  'close',
  'settings',
  'check',
  'plus',
  'copy',
  'search',
  'alert',
  'terminal',
  'user',
  'sliders',
  'link',
  'palette',
  'edit',
  'upload',
  'layers',
  'info',
  'x-circle',
];

describe('Shadow DOM styles & host stylesheet', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.head.querySelectorAll(`#${HOST_STYLE_ELEMENT_ID}`).forEach((el) => el.remove());
  });

  it('shares stylesheets across ShadowRoots and is idempotent', () => {
    const hostA = document.createElement('div');
    const hostB = document.createElement('div');
    document.body.append(hostA, hostB);

    const shadowA = hostA.attachShadow({ mode: 'open' });
    const shadowB = hostB.attachShadow({ mode: 'open' });

    const modeA1 = applySharedStyles(shadowA);
    const modeA2 = applySharedStyles(shadowA);
    const modeB = applySharedStyles(shadowB);

    expect(modeA1).toBe(modeA2);
    expect(modeA1).toBe(modeB);

    if (modeA1 === 'adopted') {
      expect(shadowA.adoptedStyleSheets.length).toBe(2);
      expect(shadowB.adoptedStyleSheets.length).toBe(2);
      expect(shadowA.adoptedStyleSheets[0]).toBe(shadowB.adoptedStyleSheets[0]);
      expect(shadowA.adoptedStyleSheets[1]).toBe(shadowB.adoptedStyleSheets[1]);
    } else {
      expect(shadowA.querySelectorAll('style[data-inkframe-style]').length).toBe(2);
      expect(shadowB.querySelectorAll('style[data-inkframe-style]').length).toBe(2);
    }
  });

  it('falls back to deduplicated <style> tags when adoptedStyleSheets is unavailable', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const shadow = host.attachShadow({ mode: 'open' });

    Object.defineProperty(shadow, 'adoptedStyleSheets', {
      configurable: true,
      get() {
        return [];
      },
      set() {
        throw new Error('adoptedStyleSheets not supported');
      },
    });

    const mode1 = applySharedStyles(shadow, '.custom-extra { opacity: 1; }');
    const mode2 = applySharedStyles(shadow, '.custom-extra { opacity: 1; }');

    expect(mode1).toBe('fallback');
    expect(mode2).toBe('fallback');
    const styles = shadow.querySelectorAll('style[data-inkframe-style]');
    expect(styles.length).toBe(3);
    expect(shadow.querySelector('style[data-inkframe-style="tokens"]')).not.toBeNull();
    expect(shadow.querySelector('style[data-inkframe-style="components"]')).not.toBeNull();
    expect(shadow.querySelector('style[data-inkframe-style="extra-0"]')?.textContent).toContain(
      '.custom-extra',
    );
  });

  it('ensureHostStyles injects a single minimal <style id="inkframe-host-styles"> idempotently', () => {
    const first = ensureHostStyles(document);
    const second = ensureHostStyles(document);

    expect(first).toBe(second);
    expect(document.head.querySelectorAll(`#${HOST_STYLE_ELEMENT_ID}`).length).toBe(1);
    expect(first.tagName).toBe('STYLE');
  });

  it('ensures zero <style> blocks exist in any unified Vue component SFC', () => {
    const vueSources = [
      svgIconRaw,
      inkButtonRaw,
      inkSelectRaw,
      inkSwitchRaw,
      inkInputRaw,
      inkTextareaRaw,
      inkModalRaw,
      inkConfirmRaw,
      inkToastRaw,
      inkTabsRaw,
      inkEmptyStateRaw,
    ];
    expect(vueSources.length).toBe(11);
    for (const content of vueSources) {
      expect(content.length).toBeGreaterThan(0);
      expect(content).not.toMatch(/<style[\s>]/i);
    }
  });
});

describe('Theme detection & reactive synchronization', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.backgroundColor = '';
    document.documentElement.style.backgroundColor = '';
    setThemeMode('dark');
  });

  it('returns explicit dark and light modes directly', () => {
    expect(resolveTheme('dark')).toBe('dark');
    expect(resolveTheme('light')).toBe('light');
  });

  it('detects SillyTavern #chat background luminance in auto mode', () => {
    const chat = document.createElement('div');
    chat.id = 'chat';
    chat.style.backgroundColor = 'rgb(250, 248, 244)';
    document.body.append(chat);

    expect(resolveTheme('auto')).toBe('light');

    chat.style.backgroundColor = 'rgb(22, 23, 28)';
    expect(resolveTheme('auto')).toBe('dark');
  });

  it('falls back to prefers-color-scheme when host backgrounds are transparent', () => {
    const fakeWin = {
      getComputedStyle: () => ({ backgroundColor: 'rgba(0, 0, 0, 0)' }),
      matchMedia: (query: string) => ({
        matches: query.includes('light'),
      }),
    } as unknown as Window;

    expect(resolveTheme('auto', { doc: document, win: fakeWin })).toBe('light');
  });

  it('syncs registered Shadow hosts reactively and cleans up on dispose', () => {
    const hostA = document.createElement('div');
    const hostB = document.createElement('div');
    const unregisterA = registerThemeHost(hostA);
    const unregisterB = registerThemeHost(hostB);

    setThemeMode('light');
    expect(hostA.getAttribute('data-theme')).toBe('light');
    expect(hostB.getAttribute('data-theme')).toBe('light');

    unregisterB();
    setThemeMode('dark');
    expect(hostA.getAttribute('data-theme')).toBe('dark');
    expect(hostB.getAttribute('data-theme')).toBe('light');

    unregisterA();
  });
});

describe('Keyboard propagation guard & IME composition safety', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('blocks keydown/keyup/keypress from Shadow DOM inputs from reaching document without preventDefault', () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const input = document.createElement('input');
    handle.mountTarget.append(input);

    const hostReceived: string[] = [];
    const onDocKey = (e: KeyboardEvent) => hostReceived.push(`${e.type}:${e.key}`);
    document.addEventListener('keydown', onDocKey);
    document.addEventListener('keyup', onDocKey);
    document.addEventListener('keypress', onDocKey);

    try {
      const kd = new KeyboardEvent('keydown', { key: 'a', bubbles: true, composed: true, cancelable: true });
      const ku = new KeyboardEvent('keyup', { key: 'a', bubbles: true, composed: true, cancelable: true });
      const kp = new KeyboardEvent('keypress', { key: 'a', bubbles: true, composed: true, cancelable: true });

      input.dispatchEvent(kd);
      input.dispatchEvent(ku);
      input.dispatchEvent(kp);

      expect(hostReceived).toEqual([]);
      expect(kd.defaultPrevented).toBe(false);
    } finally {
      document.removeEventListener('keydown', onDocKey);
      document.removeEventListener('keyup', onDocKey);
      document.removeEventListener('keypress', onDocKey);
      handle.dispose();
    }
  });

  it('allows normal keys to trigger Enter/Escape handlers while ignoring IME isComposing state', () => {
    const onEnter = vi.fn();
    const onEscape = vi.fn();

    const composingEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      isComposing: true,
      bubbles: true,
      cancelable: true,
    });
    expect(isImeComposing(composingEnter)).toBe(true);
    expect(guardKeyboardEvent(composingEnter, { onEnter, onEscape })).toBe(false);
    expect(onEnter).not.toHaveBeenCalled();
    expect(composingEnter.defaultPrevented).toBe(false);

    const composingEsc = new KeyboardEvent('keydown', {
      key: 'Escape',
      isComposing: true,
      bubbles: true,
      cancelable: true,
    });
    expect(guardKeyboardEvent(composingEsc, { onEnter, onEscape })).toBe(false);
    expect(onEscape).not.toHaveBeenCalled();

    const processKey = new KeyboardEvent('keydown', { key: 'Process', bubbles: true });
    expect(isImeComposing(processKey)).toBe(true);

    const normalEnter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    expect(guardKeyboardEvent(normalEnter, { onEnter, onEscape })).toBe(true);
    expect(onEnter).toHaveBeenCalledTimes(1);

    const normalEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    expect(guardKeyboardEvent(normalEsc, { onEnter, onEscape })).toBe(true);
    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it('detaches Shadow input guard cleanly on dispose', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const shadow = host.attachShadow({ mode: 'open' });
    const input = document.createElement('input');
    shadow.append(input);

    const detach = attachShadowInputGuard(shadow);
    const seen: string[] = [];
    const listener = (e: KeyboardEvent) => seen.push(e.key);
    document.addEventListener('keydown', listener);

    try {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true, composed: true }));
      expect(seen).toEqual([]);

      detach();
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'y', bubbles: true, composed: true }));
      expect(seen).toEqual(['y']);
    } finally {
      document.removeEventListener('keydown', listener);
    }
  });
});

describe('Unified Vue 3 UI component suite inside Shadow DOM', () => {
  beforeEach(() => {
    resetConfirmState();
    clearToasts();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    resetConfirmState();
    clearToasts();
    vi.useRealTimers();
  });

  it('renders all 29 linear SVG icons with stroke-width="1.65"', () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const App = defineComponent({
      setup() {
        return () =>
          h(
            'div',
            ALL_REQUIRED_ICONS.map((name) => h(SvgIcon, { name, key: name })),
          );
      },
    });

    const app = createApp(App);
    app.mount(handle.mountTarget);

    const svgs = handle.shadowRoot.querySelectorAll('svg.ink-icon');
    expect(svgs.length).toBe(ALL_REQUIRED_ICONS.length);
    for (const svg of svgs) {
      expect(svg.getAttribute('stroke-width')).toBe('1.65');
      expect(svg.getAttribute('stroke-linecap')).toBe('round');
      expect(svg.getAttribute('stroke-linejoin')).toBe('round');
      expect(svg.children.length).toBeGreaterThan(0);
    }

    app.unmount();
    handle.dispose();
  });

  it('InkSelect supports grouped options, keyboard navigation, and outside-click close inside Shadow DOM (no native <select>)', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const selected = ref<string | number>('nai-5');
    const options = [
      { value: 'nai-5', label: 'NAI V5 Full', subtitle: '支持 22 角色分栏', group: 'NovelAI' },
      { value: 'nai-45', label: 'NAI V4.5 Full', subtitle: '经典稳定版', group: 'NovelAI' },
      { value: 'anima', label: 'ComfyUI Anima', subtitle: 'Tag + 自然语言混合', group: 'ComfyUI' },
    ];

    const App = defineComponent({
      setup() {
        return () =>
          h('div', [
            h('button', { id: 'outside-btn', type: 'button' }, 'Outside'),
            h(InkSelect, {
              modelValue: selected.value,
              'onUpdate:modelValue': (v: string | number) => {
                selected.value = v;
              },
              options,
              label: '模型方案',
            }),
          ]);
      },
    });

    const app = createApp(App);
    app.mount(handle.mountTarget);

    // No native <select>
    expect(handle.shadowRoot.querySelector('select')).toBeNull();

    const trigger = handle.shadowRoot.querySelector<HTMLButtonElement>('[role="combobox"]')!;
    expect(trigger.textContent).toContain('NAI V5 Full');

    // Open with ArrowDown, move down twice to 'anima', select with Enter
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await nextTick();
    expect(handle.shadowRoot.querySelector('[role="listbox"]')).not.toBeNull();
    expect(handle.shadowRoot.querySelectorAll('.ink-select-group-label').length).toBe(2);

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushUiTransitions();

    expect(selected.value).toBe('anima');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(handle.shadowRoot.querySelector('[role="listbox"]')).toBeNull();

    // Open via click, then click outside inside Shadow DOM -> closes menu
    trigger.click();
    await nextTick();
    expect(handle.shadowRoot.querySelector('[role="listbox"]')).not.toBeNull();

    const outsideBtn = handle.shadowRoot.querySelector<HTMLButtonElement>('#outside-btn')!;
    outsideBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, composed: true }));
    await flushUiTransitions();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(handle.shadowRoot.querySelector('[role="listbox"]')).toBeNull();

    app.unmount();
    handle.dispose();
  });

  it('InkInput toggles password visibility and guards IME Enter without leaking to host document', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const value = ref('secret-key');
    const onEnter = vi.fn();
    const leakedKeys: string[] = [];
    const docListener = (e: KeyboardEvent) => leakedKeys.push(e.key);
    document.addEventListener('keydown', docListener);

    const App = defineComponent({
      setup() {
        return () =>
          h(InkInput, {
            modelValue: value.value,
            'onUpdate:modelValue': (v: string) => {
              value.value = v;
            },
            type: 'password',
            label: 'API Key',
            onEnter,
          });
      },
    });

    const app = createApp(App);
    app.mount(handle.mountTarget);

    try {
      const inputEl = handle.shadowRoot.querySelector<HTMLInputElement>('input.ink-input')!;
      const toggleBtn = handle.shadowRoot.querySelector<HTMLButtonElement>('.ink-input-toggle')!;
      expect(inputEl.type).toBe('password');

      toggleBtn.click();
      await nextTick();
      expect(inputEl.type).toBe('text');

      // IME composing Enter should NOT emit enter and should NOT leak to document
      inputEl.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          isComposing: true,
          bubbles: true,
          composed: true,
        }),
      );
      expect(onEnter).not.toHaveBeenCalled();
      expect(leakedKeys).toEqual([]);

      // Normal Enter emits enter and does NOT leak to document
      inputEl.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
      );
      expect(onEnter).toHaveBeenCalledTimes(1);
      expect(leakedKeys).toEqual([]);
    } finally {
      document.removeEventListener('keydown', docListener);
      app.unmount();
      handle.dispose();
    }
  });

  it('InkConfirm + useConfirm resolves Promise<boolean> for confirm, cancel, and Escape', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const app = createApp(InkConfirm);
    app.mount(handle.mountTarget);

    const { confirm } = useConfirm();

    // Case 1: danger confirm -> click confirm button -> resolves true
    const p1 = confirm({
      title: '删除标注',
      message: '仅移除关联，不删除磁盘图片文件。',
      danger: true,
    });
    await nextTick();

    const dialog = handle.shadowRoot.querySelector('[role="alertdialog"]');
    expect(dialog).not.toBeNull();
    const dangerBtn = handle.shadowRoot.querySelector<HTMLButtonElement>('.ink-btn--danger')!;
    expect(dangerBtn).not.toBeNull();
    dangerBtn.click();
    expect(await p1).toBe(true);
    await flushUiTransitions();
    expect(handle.shadowRoot.querySelector('[role="alertdialog"]')).toBeNull();

    // Case 2: Escape cancels -> resolves false
    const p2 = confirm({ title: '清空队列', message: '确认清空当前待选句子吗？' });
    await nextTick();
    const dialog2 = handle.shadowRoot.querySelector<HTMLElement>('[role="alertdialog"]')!;
    dialog2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await p2).toBe(false);

    app.unmount();
    handle.dispose();
  });

  it('InkToast + useToast displays notifications, supports manual dismiss and auto-dismiss', async () => {
    vi.useFakeTimers();
    const handle = createShadowHost();
    document.body.append(handle.host);

    const app = createApp(InkToast);
    app.mount(handle.mountTarget);

    const toast = useToast();
    toast.success('提示词草稿已就绪', 1500);
    toast.error('连接超时，请检查代理地址', 0);
    await nextTick();

    expect(handle.shadowRoot.querySelectorAll('.ink-toast').length).toBe(2);

    // Auto-dismiss first toast after 1500ms (+ rAF transition leave)
    vi.advanceTimersByTime(1600);
    await nextTick();
    vi.advanceTimersByTime(64);
    await nextTick();
    expect(toast.toasts.value.length).toBe(1);
    expect(handle.shadowRoot.querySelectorAll('.ink-toast').length).toBe(1);

    // Manual close second toast
    const closeBtn = handle.shadowRoot.querySelector<HTMLButtonElement>('.ink-toast-close')!;
    closeBtn.click();
    await nextTick();
    vi.advanceTimersByTime(64);
    await nextTick();
    expect(toast.toasts.value.length).toBe(0);
    expect(handle.shadowRoot.querySelectorAll('.ink-toast').length).toBe(0);

    app.unmount();
    handle.dispose();
  });

  it('renders InkModal, InkTabs, InkSwitch, InkTextarea, InkEmptyState, InkButton cleanly in Shadow DOM', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const open = ref(true);
    const activeTab = ref('connections');
    const enabled = ref(false);
    const text = ref('hello');

    const App = defineComponent({
      setup() {
        return () =>
          h(
            InkModal,
            {
              open: open.value,
              'onUpdate:open': (v: boolean) => {
                open.value = v;
              },
              title: 'Inkframe 设置',
            },
            {
              default: () =>
                h('div', [
                  h(InkTabs, {
                    modelValue: activeTab.value,
                    'onUpdate:modelValue': (id: string) => {
                      activeTab.value = id;
                    },
                    orientation: 'vertical',
                    tabs: [
                      { id: 'connections', label: '连接库', icon: 'link', badge: 2 },
                      { id: 'logs', label: '调试日志', icon: 'terminal', badge: 80 },
                    ],
                  }),
                  h(InkSwitch, {
                    modelValue: enabled.value,
                    'onUpdate:modelValue': (v: boolean) => {
                      enabled.value = v;
                    },
                    label: '写词后自动生图',
                    description: '默认关闭，避免未审核自动扣费',
                  }),
                  h(InkTextarea, {
                    modelValue: text.value,
                    'onUpdate:modelValue': (v: string) => {
                      text.value = v;
                    },
                    monospace: true,
                    showCount: true,
                  }),
                  h(
                    InkEmptyState,
                    {
                      icon: 'palette',
                      title: '尚未配置画风预设',
                      description: '创建一套画师串与负面词预设以便随时切换。',
                    },
                    {
                      default: () => h(InkButton, { variant: 'primary' }, () => '新建预设'),
                    },
                  ),
                ]),
            },
          );
      },
    });

    const app = createApp(App);
    app.mount(handle.mountTarget);

    // Switch tab
    const tabs = handle.shadowRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    expect(tabs.length).toBe(2);
    tabs[1]!.click();
    await nextTick();
    expect(activeTab.value).toBe('logs');

    // Toggle switch
    const sw = handle.shadowRoot.querySelector<HTMLButtonElement>('[role="switch"]')!;
    sw.click();
    await nextTick();
    expect(enabled.value).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');

    // Modal closes on Escape
    const modal = handle.shadowRoot.querySelector<HTMLElement>('[role="dialog"]')!;
    modal.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(open.value).toBe(false);

    // Ensure no component <style> leaked into document.head
    expect(document.head.querySelectorAll('style').length).toBe(0);

    app.unmount();
    handle.dispose();
  });
});
