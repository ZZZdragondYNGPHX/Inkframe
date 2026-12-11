import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, h, nextTick, reactive, type App as VueApp, type Component } from 'vue';
import appRaw from '../../src/ui/App.vue?raw';
import connectionsRaw from '../../src/ui/ConnectionsPage.vue?raw';
import profilesRaw from '../../src/ui/ProfilesPage.vue?raw';
import presetsRaw from '../../src/ui/PresetsPage.vue?raw';
import charactersRaw from '../../src/ui/CharactersPage.vue?raw';
import debugLogRaw from '../../src/ui/DebugLogPage.vue?raw';
import settingsRaw from '../../src/ui/SettingsPage.vue?raw';

import App from '../../src/ui/App.vue';
import ConnectionsPage from '../../src/ui/ConnectionsPage.vue';
import ProfilesPage from '../../src/ui/ProfilesPage.vue';
import PresetsPage from '../../src/ui/PresetsPage.vue';
import CharactersPage from '../../src/ui/CharactersPage.vue';
import DebugLogPage from '../../src/ui/DebugLogPage.vue';
import SettingsPage from '../../src/ui/SettingsPage.vue';
import {
  appCss,
  closeSettings,
  openSettings,
  toggleSettings,
  uiState,
} from '../../src/ui/uiState';
import { createShadowHost, resolvedThemeRef, setThemeMode, themeModeRef } from '../../src/ui/shadow';
import {
  InkConfirm,
  InkToast,
  clearToasts,
  resetConfirmState,
  useToast,
} from '../../src/ui/components';
import { createDefaultSettings } from '../../src/core/presets';
import { getPromptProtocolPreview } from '../../src/core/promptContext';
import { NAI_MODEL_IDS } from '../../src/core/types';
import { addDebugLog, clearDebugLogs, debugLogs } from '../../src/state/debugLog';
import { comfySecretKey, llmSecretKey, naiSecretKey } from '../../src/state/pipelineContract';
import { getSecret, setSecret } from '../../src/state/secrets';
import { chatSettings, exportSettings, settings } from '../../src/state/settings';
import type { AnnotationSessionState } from '../../src/annotation/types';

interface MountedHarness {
  root: HTMLElement;
  app: VueApp;
  unmount: () => void;
}

const activeMounts: MountedHarness[] = [];

function mountWithOverlays(
  component: Component,
  props: Record<string, unknown> = {},
): MountedHarness {
  const root = document.createElement('div');
  document.body.appendChild(root);
  const app = createApp({
    render: () => [h(component, props), h(InkConfirm), h(InkToast)],
  });
  app.mount(root);
  const harness: MountedHarness = {
    root,
    app,
    unmount() {
      app.unmount();
      root.remove();
    },
  };
  activeMounts.push(harness);
  return harness;
}

async function flushUi(): Promise<void> {
  await nextTick();
  await new Promise<void>((r) => setTimeout(r, 10));
  await nextTick();
}

function setInputValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function installMockStContext() {
  const saveSettingsDebounced = vi.fn();
  const saveMetadata = vi.fn().mockResolvedValue(undefined);
  const context = {
    extensionSettings: {} as Record<string, unknown>,
    chatMetadata: {} as Record<string, unknown>,
    saveSettingsDebounced,
    saveMetadata,
    getRequestHeaders: () => ({ 'X-CSRF-Token': 'test-token' }),
  };
  (window as unknown as { SillyTavern?: { getContext: () => typeof context } }).SillyTavern = {
    getContext: () => context,
  };
  return { context, saveSettingsDebounced, saveMetadata };
}

function clearMockStContext() {
  delete (window as unknown as { SillyTavern?: unknown }).SillyTavern;
}

beforeEach(() => {
  localStorage.clear();
  Object.assign(settings, createDefaultSettings());
  delete chatSettings.autoSelectOverride;
  delete chatSettings.autoGenerateOverride;
  chatSettings.characters.splice(0);
  clearDebugLogs();
  clearToasts();
  resetConfirmState();
  closeSettings();
  uiState.activeTab = 'connections';
  setThemeMode('dark');
  clearMockStContext();
});

afterEach(() => {
  while (activeMounts.length > 0) {
    activeMounts.pop()?.unmount();
  }
  document.body.innerHTML = '';
  clearToasts();
  resetConfirmState();
  clearMockStContext();
  vi.restoreAllMocks();
});

// ============================================================================
// 1. Static SFC Hygiene & Shadow Stylesheet Guard
// ============================================================================

describe('M3 Vue SFC constraints & app.css', () => {
  const vueSources: Array<[string, string]> = [
    ['App.vue', appRaw],
    ['ConnectionsPage.vue', connectionsRaw],
    ['ProfilesPage.vue', profilesRaw],
    ['PresetsPage.vue', presetsRaw],
    ['CharactersPage.vue', charactersRaw],
    ['DebugLogPage.vue', debugLogRaw],
    ['SettingsPage.vue', settingsRaw],
  ];

  it('contains zero <style> blocks and zero native <select> / alert() / confirm() calls across all M3 .vue files', () => {
    for (const [name, source] of vueSources) {
      expect(source, `${name} must not have <style>`).not.toMatch(/<style\b/i);
      expect(source, `${name} must not use native <select>`).not.toMatch(/<select\b/i);
      expect(source, `${name} must not call window.alert`).not.toMatch(/\b(?:window\.)?alert\s*\(/);
      expect(source, `${name} must not call window.confirm`).not.toMatch(/\bwindow\.confirm\s*\(/);
    }
  });

  it('exports appCss string for Shadow DOM extraCss injection and leaks zero <style> tags to document.head', () => {
    expect(typeof appCss).toBe('string');
    expect(document.head.querySelectorAll('style').length).toBe(0);
  });
});

// ============================================================================
// 2. ConnectionsPage: Secret Isolation, Endpoint Preview, Proxy Test & Delete
// ============================================================================

describe('ConnectionsPage', () => {
  it('stores LLM, NAI and ComfyUI secrets ONLY in localStorage and never pollutes settings', async () => {
    const { saveSettingsDebounced } = installMockStContext();
    const { root } = mountWithOverlays(ConnectionsPage);
    await flushUi();

    // Edit default LLM connection and save secret
    const llmRow = root.querySelector('[data-ink-llm-id="llm-default"]')!;
    (llmRow.querySelector('[data-ink-action="edit-llm"]') as HTMLButtonElement).click();
    await flushUi();

    const baseUrlInput = root.querySelector(
      '[data-ink-input="llm-base-url"] input',
    ) as HTMLInputElement;
    const llmSecretInput = root.querySelector(
      '[data-ink-input="llm-secret"] input',
    ) as HTMLInputElement;
    const llmModelInput = root.querySelector(
      '[data-ink-input="llm-model"] input',
    ) as HTMLInputElement;

    setInputValue(baseUrlInput, 'https://proxy.example.com/v1');
    setInputValue(llmSecretInput, 'sk-super-secret-llm-key-999');
    setInputValue(llmModelInput, 'gpt-4o-mini');
    await flushUi();

    (root.querySelector('[data-ink-action="save-llm"]') as HTMLButtonElement).click();
    await flushUi();

    expect(getSecret(llmSecretKey('llm-default'))).toBe('sk-super-secret-llm-key-999');
    expect(JSON.stringify(settings)).not.toContain('sk-super-secret-llm-key-999');
    expect(saveSettingsDebounced).toHaveBeenCalled();

    // Edit NAI connection: check live resolveNaiEndpoint preview & save NAI secret
    const naiRow = root.querySelector('[data-ink-nai-id="nai-official"]')!;
    (naiRow.querySelector('[data-ink-action="edit-nai"]') as HTMLButtonElement).click();
    await flushUi();

    expect(root.querySelector('[data-ink-nai-resolved]')?.textContent).toContain(
      'https://image.novelai.net/ai/generate-image',
    );
    const naiSecretInput = root.querySelector(
      '[data-ink-input="nai-secret"] input',
    ) as HTMLInputElement;
    setInputValue(naiSecretInput, 'pst-super-secret-nai-key-777');
    (root.querySelector('[data-ink-action="save-nai"]') as HTMLButtonElement).click();
    await flushUi();

    expect(getSecret(naiSecretKey('nai-official'))).toBe('pst-super-secret-nai-key-777');
    expect(JSON.stringify(settings)).not.toContain('pst-super-secret-nai-key-777');

    // Edit ComfyUI connection: switch to direct channel & save auth header + local secret
    const comfyRow = root.querySelector('[data-ink-comfy-id="comfy-default"]')!;
    (comfyRow.querySelector('[data-ink-action="edit-comfy"]') as HTMLButtonElement).click();
    await flushUi();

    (root.querySelector('[data-ink-comfy-channel="direct"]') as HTMLButtonElement).click();
    await flushUi();
    expect(root.textContent).toContain('prompt_id');

    setInputValue(
      root.querySelector('[data-ink-input="comfy-auth-header"] input') as HTMLInputElement,
      'X-API-Key',
    );
    setInputValue(
      root.querySelector('[data-ink-input="comfy-secret"] input') as HTMLInputElement,
      'comfy-secret-val-888',
    );
    (root.querySelector('[data-ink-action="save-comfy"]') as HTMLButtonElement).click();
    await flushUi();

    expect(getSecret(comfySecretKey('comfy-default'))).toBe('comfy-secret-val-888');
    expect(JSON.stringify(settings)).not.toContain('comfy-secret-val-888');
  });

  it('deletes connection via InkConfirm and cleans up its localStorage secret', async () => {
    installMockStContext();
    setSecret(llmSecretKey('llm-default'), 'sk-delete-me-secret');
    const { root } = mountWithOverlays(ConnectionsPage);
    await flushUi();

    const deleteBtn = root.querySelector(
      '[data-ink-llm-id="llm-default"] [data-ink-action="delete-llm"]',
    ) as HTMLButtonElement;
    deleteBtn.click();
    await flushUi();

    // Confirm inside InkConfirm dialog
    const confirmBtn = root.querySelector('.ink-confirm-actions .ink-btn--danger') as HTMLButtonElement;
    expect(confirmBtn).not.toBeNull();
    confirmBtn.click();
    await flushUi();

    expect(settings.llmConnections.find((c) => c.id === 'llm-default')).toBeUndefined();
    expect(getSecret(llmSecretKey('llm-default'))).toBe('');
  });

  it('tests LLM connectivity and fetches models through llmProxy', async () => {
    installMockStContext();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ data: [{ id: 'gpt-4o-mini' }, { id: 'deepseek-chat' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const { root } = mountWithOverlays(ConnectionsPage);
    await flushUi();

    (root.querySelector('[data-ink-llm-id="llm-default"] [data-ink-action="edit-llm"]') as HTMLButtonElement).click();
    await flushUi();
    setInputValue(
      root.querySelector('[data-ink-input="llm-base-url"] input') as HTMLInputElement,
      'https://api.example.com/v1',
    );
    (root.querySelector('[data-ink-action="test-llm"]') as HTMLButtonElement).click();
    await flushUi();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(root.querySelector('[data-ink-llm-test-result]')?.textContent).toContain('发现 2 个模型');
  });
});

// ============================================================================
// 3. ProfilesPage: 5 NAI Models, V5 Medium Lock, ComfyUI Placeholders & Secret Warning
// ============================================================================

describe('ProfilesPage', () => {
  it('restricts NAI model choices strictly to the 5 V4.5/V5 models and enforces V5 Medium locked parameters', async () => {
    installMockStContext();
    const { root } = mountWithOverlays(ProfilesPage);
    await flushUi();

    (root.querySelector('[data-ink-profile-id="nai-5"] [data-ink-action="edit-profile"]') as HTMLButtonElement).click();
    await flushUi();

    // Open NAI model InkSelect dropdown
    const modelTrigger = root.querySelector(
      '[data-ink-select="nai-model"] .ink-select-trigger',
    ) as HTMLButtonElement;
    modelTrigger.click();
    await flushUi();

    const optionEls = Array.from(
      root.querySelectorAll('[data-ink-select="nai-model"] .ink-select-option'),
    );
    expect(optionEls.length).toBe(NAI_MODEL_IDS.length);
    expect(optionEls.length).toBe(5);
    const menuText = root.querySelector('[data-ink-select="nai-model"] .ink-select-menu')?.textContent ?? '';
    expect(menuText).not.toContain('nai-diffusion-3');

    // Select nai-diffusion-5-full-medium (index 1 in NAI_MODEL_IDS)
    const mediumOption = optionEls.find((el) =>
      el.textContent?.includes('nai-diffusion-5-full-medium'),
    ) as HTMLButtonElement;
    expect(mediumOption).toBeDefined();
    mediumOption.click();
    await flushUi();

    // Verify lock badge, callout notice, and disabled locked controls
    expect(root.querySelector('[data-ink-medium-badge]')?.textContent).toContain('性能版锁定参数');
    expect(root.querySelector('[data-ink-medium-lock-notice]')?.textContent).toContain('Heavy UC');

    const stepsInput = root.querySelector('[data-ink-input="nai-steps"] input') as HTMLInputElement;
    const cfgRescaleInput = root.querySelector(
      '[data-ink-input="nai-cfg-rescale"] input',
    ) as HTMLInputElement;
    const samplerTrigger = root.querySelector(
      '[data-ink-select="nai-sampler"] .ink-select-trigger',
    ) as HTMLButtonElement;
    const scheduleTrigger = root.querySelector(
      '[data-ink-select="nai-schedule"] .ink-select-trigger',
    ) as HTMLButtonElement;

    expect(stepsInput.value).toBe('14');
    expect(stepsInput.disabled).toBe(true);
    expect(cfgRescaleInput.value).toBe('0');
    expect(cfgRescaleInput.disabled).toBe(true);
    expect(samplerTrigger.disabled).toBe(true);
    expect(scheduleTrigger.disabled).toBe(true);

    // Save and verify persisted profile has locked params
    (root.querySelector('[data-ink-action="save-profile"]') as HTMLButtonElement).click();
    await flushUi();

    const saved = settings.profiles.find((p) => p.id === 'nai-5')!;
    expect(saved.naiParams?.model).toBe('nai-diffusion-5-full-medium');
    expect(saved.naiParams?.steps).toBe(14);
    expect(saved.naiParams?.sampler).toBe('k_euler_ancestral');
    expect(saved.naiParams?.cfgRescale).toBe(0);
    expect(saved.naiParams?.noiseSchedule).toBe('karras');
  });

  it('displays live ComfyUI placeholder badges and blocks saving workflows containing secrets', async () => {
    installMockStContext();
    const { root } = mountWithOverlays(ProfilesPage);
    await flushUi();

    (root.querySelector('[data-ink-profile-id="comfy-anima"] [data-ink-action="edit-profile"]') as HTMLButtonElement).click();
    await flushUi();

    const textarea = root.querySelector(
      '[data-ink-input="comfy-workflow"] textarea',
    ) as HTMLTextAreaElement;

    const validWorkflow = JSON.stringify({
      '1': { class_type: 'CLIPTextEncode', inputs: { text: '%prompt%' } },
      '2': { class_type: 'CLIPTextEncode', inputs: { text: '%nl%' } },
      '3': { class_type: 'CLIPTextEncode', inputs: { text: '%negative_prompt%' } },
      '4': { class_type: 'EmptyLatentImage', inputs: { width: '%width%', height: '%height%' } },
      '5': { class_type: 'KSampler', inputs: { seed: '%seed%' } },
    });
    setInputValue(textarea, validWorkflow);
    await flushUi();

    for (const token of ['%prompt%', '%nl%', '%negative_prompt%', '%width%', '%height%', '%seed%']) {
      const chip = root.querySelector(`[data-ink-placeholder="${token}"]`);
      expect(chip?.getAttribute('data-found')).toBe('true');
    }
    expect(root.querySelector('[data-ink-secret-warning]')).toBeNull();

    // Inject a secret field into workflow JSON
    const taintedWorkflow = JSON.stringify({
      '1': {
        class_type: 'CustomApiNode',
        inputs: { text: '%prompt%', api_key: 'sk-leaked-secret-12345' },
      },
    });
    setInputValue(textarea, taintedWorkflow);
    await flushUi();

    expect(root.querySelector('[data-ink-secret-warning]')).not.toBeNull();
    const saveBtn = root.querySelector('[data-ink-action="save-profile"]') as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
  });
});

// ============================================================================
// 4. PresetsPage: LLM Presets Protocol Preview & Style Presets
// ============================================================================

describe('PresetsPage', () => {
  it('renders collapsible read-only plugin JSON protocol preview for manual and auto modes', async () => {
    const { root } = mountWithOverlays(PresetsPage);
    await flushUi();

    expect(root.querySelector('[data-ink-protocol-preview]')).toBeNull();

    (root.querySelector('[data-ink-action="toggle-protocol-preview"]') as HTMLButtonElement).click();
    await flushUi();

    const previewEl = root.querySelector('[data-ink-protocol-preview]');
    expect(previewEl?.textContent).toBe(getPromptProtocolPreview('manual'));

    (root.querySelector('[data-ink-protocol-mode="auto"]') as HTMLButtonElement).click();
    await flushUi();

    expect(root.querySelector('[data-ink-protocol-preview]')?.textContent).toBe(
      getPromptProtocolPreview('auto'),
    );
  });

  it('supports duplicating LLM presets and editing style presets', async () => {
    installMockStContext();
    const { root } = mountWithOverlays(PresetsPage);
    await flushUi();

    const initialCount = settings.llmPresets.length;
    (root.querySelector('[data-ink-action="copy-llm-preset"]') as HTMLButtonElement).click();
    await flushUi();
    expect(settings.llmPresets.length).toBe(initialCount + 1);

    // Switch to Style Presets sub-tab
    const styleTab = Array.from(root.querySelectorAll('[role="tab"]')).find((el) =>
      el.textContent?.includes('画风与正负面预设'),
    ) as HTMLButtonElement;
    styleTab.click();
    await flushUi();

    expect(root.querySelector('[data-ink-subtab="style"]')?.textContent).toContain('base_caption');
    (root.querySelector('[data-ink-action="add-style-preset"]') as HTMLButtonElement).click();
    await flushUi();
    (root.querySelector('[data-ink-action="save-style-preset"]') as HTMLButtonElement).click();
    await flushUi();
    expect(settings.stylePresets.length).toBe(2);
  });
});

// ============================================================================
// 5. CharactersPage: Global & Per-Chat Character Card CRUD
// ============================================================================

describe('CharactersPage', () => {
  it('performs global and per-chat character card CRUD with empty state and static/dynamic fields', async () => {
    const { saveSettingsDebounced, saveMetadata } = installMockStContext();
    const { root } = mountWithOverlays(CharactersPage);
    await flushUi();

    // Empty state shown initially
    expect(root.querySelector('.ink-empty')).not.toBeNull();

    // Create global character
    (root.querySelector('[data-ink-action="add-character"]') as HTMLButtonElement).click();
    await flushUi();

    setInputValue(
      root.querySelector('[data-ink-input="char-name"] input') as HTMLInputElement,
      '@白露',
    );
    setInputValue(
      root.querySelector('[data-ink-input="char-aliases"] input') as HTMLInputElement,
      '小白，露露, Bailu',
    );
    setInputValue(
      root.querySelector('[data-ink-input="char-brief"] input') as HTMLInputElement,
      '主角的青梅竹马',
    );
    setInputValue(
      root.querySelector('[data-ink-input="char-static-tags"] textarea') as HTMLTextAreaElement,
      '1girl, silver hair, amber eyes',
    );
    setInputValue(
      root.querySelector('[data-ink-input="char-dynamic-tags"] textarea') as HTMLTextAreaElement,
      'white sweater',
    );
    (root.querySelector('[data-ink-action="save-character"]') as HTMLButtonElement).click();
    await flushUi();

    expect(settings.globalCharacters.length).toBe(1);
    expect(settings.globalCharacters[0]?.name).toBe('白露');
    expect(settings.globalCharacters[0]?.aliases).toEqual(['小白', '露露', 'Bailu']);
    expect(settings.globalCharacters[0]?.defaultDynamic?.tags).toBe('white sweater');
    expect(saveSettingsDebounced).toHaveBeenCalled();

    // Switch to per-chat override scope and create a chat override card without defaultDynamic
    (root.querySelector('[data-ink-char-scope="chat"]') as HTMLButtonElement).click();
    await flushUi();
    expect(root.querySelector('.ink-empty')).not.toBeNull();

    (root.querySelector('[data-ink-action="add-character"]') as HTMLButtonElement).click();
    await flushUi();
    setInputValue(
      root.querySelector('[data-ink-input="char-name"] input') as HTMLInputElement,
      '白露',
    );
    setInputValue(
      root.querySelector('[data-ink-input="char-static-tags"] textarea') as HTMLTextAreaElement,
      '1girl, silver short hair, amber eyes',
    );
    (root.querySelector('[data-ink-action="save-character"]') as HTMLButtonElement).click();
    await flushUi();

    expect(chatSettings.characters.length).toBe(1);
    expect(chatSettings.characters[0]?.defaultDynamic).toBeUndefined();
    expect(saveMetadata).toHaveBeenCalled();

    // Delete chat character via confirm dialog
    (root.querySelector('[data-ink-action="delete-character"]') as HTMLButtonElement).click();
    await flushUi();
    (root.querySelector('.ink-confirm-actions .ink-btn--danger') as HTMLButtonElement).click();
    await flushUi();
    expect(chatSettings.characters.length).toBe(0);
  });
});

// ============================================================================
// 6. DebugLogPage: Filtering, Think Highlight & Sanitized Clipboard Copy
// ============================================================================

describe('DebugLogPage', () => {
  it('filters logs by stage/error, displays <think> block, and copies secret-sanitized diagnostic JSON', async () => {
    setSecret(llmSecretKey('llm-default'), 'sk-topsecret-token-123456');

    addDebugLog({
      kind: 'llm',
      status: 'success',
      messageId: 7,
      swipeId: '0',
      durationMs: 1420,
      httpStatus: 200,
      llmDetail: {
        url: 'https://proxy.example.com/v1',
        model: 'deepseek-r1',
        stream: true,
        messages: [{ role: 'user', content: 'Authorization: Bearer sk-topsecret-token-123456' }],
        thinkContent: '先分析本句的光影与机位……',
        rawResponse: '<think>先分析本句的光影与机位……</think>\n[{"index":1}]',
        parsedDraft: [{ index: 1, basePrompt: 'sunset bookstore' }],
      },
    });
    addDebugLog({
      kind: 'image',
      status: 'error',
      messageId: 7,
      swipeId: '0',
      durationMs: 320,
      httpStatus: 401,
      errorSummary: '鉴权失败，请检查 API Key',
      imageDetail: {
        backendType: 'nai',
        endpoint: 'https://image.novelai.net/ai/generate-image',
        modelOrWorkflow: 'nai-diffusion-5-full',
        payload: { model: 'nai-diffusion-5-full', api_key: 'pst-raw-leak' },
        errorRaw: 'Unauthorized',
      },
    });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { root } = mountWithOverlays(DebugLogPage);
    await flushUi();

    expect(root.querySelectorAll('[data-ink-log-id]').length).toBe(2);

    // Filter: error only
    (root.querySelector('[data-ink-log-filter="error"]') as HTMLButtonElement).click();
    await flushUi();
    expect(root.querySelectorAll('[data-ink-log-id]').length).toBe(1);
    expect(root.querySelector('[data-ink-log-status="error"]')).not.toBeNull();

    // Filter: LLM only & expand detail to check <think> highlight + sanitized copy
    (root.querySelector('[data-ink-log-filter="llm"]') as HTMLButtonElement).click();
    await flushUi();
    expect(root.querySelectorAll('[data-ink-log-id]').length).toBe(1);

    (root.querySelector('[data-ink-action="toggle-log"]') as HTMLElement).click();
    await flushUi();
    expect(root.querySelector('[data-ink-think-block]')?.textContent).toContain(
      '先分析本句的光影与机位',
    );

    (root.querySelector('[data-ink-action="copy-log-json"]') as HTMLButtonElement).click();
    await flushUi();
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedText = String(writeText.mock.calls[0]?.[0] ?? '');
    expect(copiedText).not.toContain('sk-topsecret-token-123456');
    expect(copiedText).toContain('***');
    expect(useToast().toasts.value.some((t) => t.message.includes('已复制脱敏诊断 JSON'))).toBe(true);

    // Clear logs
    (root.querySelector('[data-ink-action="clear-logs"]') as HTMLButtonElement).click();
    await flushUi();
    expect(debugLogs.length).toBe(0);
  });
});

// ============================================================================
// 7. SettingsPage: Auto Switches, Overrides, Theme Sync & Secret-Free Import/Export
// ============================================================================

describe('SettingsPage', () => {
  it('syncs theme immediately, toggles global & chat auto overrides, and rejects secret-tainted config import', async () => {
    const { saveSettingsDebounced, saveMetadata } = installMockStContext();
    setSecret(llmSecretKey('llm-default'), 'sk-must-not-be-exported-999');

    const { root } = mountWithOverlays(SettingsPage);
    await flushUi();

    // Theme switch -> light
    (root.querySelector('[data-ink-theme-btn="light"]') as HTMLButtonElement).click();
    await flushUi();
    expect(settings.theme).toBe('light');
    expect(themeModeRef.value).toBe('light');
    expect(resolvedThemeRef.value).toBe('light');
    expect(saveSettingsDebounced).toHaveBeenCalled();

    // Toggle global auto-select & auto-generate switches
    (root.querySelector('[data-ink-switch="auto-select-global"]') as HTMLElement).click();
    (root.querySelector('[data-ink-switch="auto-generate-global"]') as HTMLElement).click();
    await flushUi();
    expect(settings.autoSelectOnAssistantMessage).toBe(true);
    expect(settings.autoGenerateAfterPrompt).toBe(true);

    // Per-chat tri-state overrides
    (root.querySelector('[data-ink-auto-select-override="off"]') as HTMLButtonElement).click();
    (root.querySelector('[data-ink-auto-generate-override="on"]') as HTMLButtonElement).click();
    await flushUi();
    expect(chatSettings.autoSelectOverride).toBe(false);
    expect(chatSettings.autoGenerateOverride).toBe(true);
    expect(saveMetadata).toHaveBeenCalled();

    // Reset override to inherit
    (root.querySelector('[data-ink-auto-select-override="inherit"]') as HTMLButtonElement).click();
    await flushUi();
    expect(chatSettings.autoSelectOverride).toBeUndefined();

    // Exported settings JSON must NEVER contain localStorage secrets
    const exportedJson = exportSettings();
    expect(exportedJson).not.toContain('sk-must-not-be-exported-999');

    // Open import panel & try importing JSON containing a secret key -> must fail safely with error toast
    (root.querySelector('[data-ink-action="toggle-import-settings"]') as HTMLButtonElement).click();
    await flushUi();
    const importTextarea = root.querySelector(
      '[data-ink-input="import-settings-json"] textarea',
    ) as HTMLTextAreaElement;
    setInputValue(
      importTextarea,
      JSON.stringify({ version: 1, api_key: 'sk-forbidden-import' }),
    );
    (root.querySelector('[data-ink-action="confirm-import-settings"]') as HTMLButtonElement).click();
    await flushUi();

    expect(
      useToast().toasts.value.some(
        (t) => t.type === 'error' && t.message.includes('导入配置失败'),
      ),
    ).toBe(true);

    // Valid import succeeds (even without ST context)
    clearMockStContext();
    const validPayload = JSON.parse(exportedJson) as Record<string, unknown>;
    validPayload.contextPreviousMessages = 3;
    setInputValue(importTextarea, JSON.stringify(validPayload));
    (root.querySelector('[data-ink-action="confirm-import-settings"]') as HTMLButtonElement).click();
    await flushUi();
    expect(settings.contextPreviousMessages).toBe(3);
  });
});

// ============================================================================
// 8. App.vue: Shadow Host Integration, Tab Navigation & AnnotationBar Forwarding
// ============================================================================

describe('App.vue shell', () => {
  it('mounts inside Shadow DOM with appCss, switches across all 6 tabs, and hosts AnnotationBar', async () => {
    const shadow = createShadowHost({ id: 'inkframe-test-host', extraCss: [appCss] });
    document.body.appendChild(shadow.host);

    const onConfirm = vi.fn();
    const session = reactive<AnnotationSessionState>({
      active: true,
      chatId: 'chat-1',
      messageId: 3,
      swipeId: '0',
      inputMode: 'desktop',
      rangeAnchorToken: null,
      selections: [
        {
          id: 'sel-1',
          start: 0,
          end: 6,
          tokenStart: 0,
          tokenEnd: 1,
          preview: '月光落在窗台',
          anchor: {
            exact: '月光落在窗台',
            prefix: '',
            suffix: '',
            occurrenceIndex: 0,
            paragraphIndex: 0,
          },
        },
      ],
    });

    const app = createApp(App, {
      annotationSession: session,
      onAnnotationConfirm: onConfirm,
    });
    app.mount(shadow.mountTarget);
    activeMounts.push({
      root: shadow.host,
      app,
      unmount() {
        app.unmount();
        shadow.dispose();
        shadow.host.remove();
      },
    });

    await flushUi();

    // AnnotationBar rendered and forwards confirm callback
    const confirmBtn = shadow.mountTarget.querySelector(
      '[data-ink-app-annotation-dock] [data-ink-action="confirm"]',
    ) as HTMLButtonElement;
    expect(confirmBtn).not.toBeNull();
    confirmBtn.click();
    expect(onConfirm).toHaveBeenCalledTimes(1);

    // Toggle settings modal open and navigate through all 6 tabs
    toggleSettings('connections');
    await flushUi();
    expect(shadow.mountTarget.querySelector('[data-ink-page="connections"]')).not.toBeNull();

    for (const tab of ['profiles', 'presets', 'characters', 'debug', 'settings'] as const) {
      openSettings(tab);
      await flushUi();
      expect(shadow.mountTarget.querySelector(`[data-ink-page="${tab}"]`)).not.toBeNull();
    }

    toggleSettings('settings');
    await flushUi();
    expect(uiState.open).toBe(false);
  });
});

describe('M3 Review Regression Guards', () => {
  it('ProfilesPage blocks saving broken ComfyUI workflow JSON and preserves NAI scale=0 & fixed seed', async () => {
    installMockStContext();
    settings.profiles[0]!.naiParams!.scale = 0;
    settings.profiles[0]!.naiParams!.seed = 123;

    const { root } = mountWithOverlays(ProfilesPage);
    await flushUi();

    // Edit NAI profile and save untouched -> scale=0 and seed=123 must be preserved
    const naiEditBtn = root.querySelector(
      '[data-ink-profile-id="nai-5"] [data-ink-action="edit-profile"]',
    ) as HTMLButtonElement;
    naiEditBtn.click();
    await flushUi();
    (root.querySelector('[data-ink-action="save-profile"]') as HTMLButtonElement).click();
    await flushUi();
    expect(settings.profiles[0]!.naiParams!.scale).toBe(0);
    expect(settings.profiles[0]!.naiParams!.seed).toBe(123);

    // Edit ComfyUI profile with valid workflow, then input truncated broken JSON -> must refuse saving
    settings.profiles[1]!.comfyParams!.workflowJson = JSON.stringify({
      '1': { class_type: 'CLIPTextEncode', inputs: { text: '%prompt%' } },
    });
    const comfyEditBtn = root.querySelector(
      '[data-ink-profile-id="comfy-anima"] [data-ink-action="edit-profile"]',
    ) as HTMLButtonElement;
    comfyEditBtn.click();
    await flushUi();
    const textarea = root.querySelector('[data-ink-input="comfy-workflow"] textarea') as HTMLTextAreaElement;
    textarea.value = '{"1": {"class_type": "CLIPTextEncode"';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    await flushUi();

    const saveBtn = root.querySelector('[data-ink-action="save-profile"]') as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
    saveBtn.click();
    await flushUi();
    expect(settings.profiles[1]!.comfyParams!.workflowJson).toContain('CLIPTextEncode');
    expect(settings.profiles[1]!.comfyParams!.workflowJson).toContain('%prompt%');
  });

  it('CharactersPage prevents saving an open Chat A character draft into Chat B after chat switch', async () => {
    const ctx = installMockStContext();
    const stContext = ctx.context as { chatId?: string };
    stContext.chatId = 'chat-A';
    const { root } = mountWithOverlays(CharactersPage);
    await flushUi();

    (root.querySelector('[data-ink-char-scope="chat"]') as HTMLButtonElement).click();
    await flushUi();
    (root.querySelector('[data-ink-action="add-character"]') as HTMLButtonElement).click();
    await flushUi();

    const nameInput = root.querySelector('[data-ink-input="char-name"] input') as HTMLInputElement;
    nameInput.value = '来自A的角色';
    nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    await flushUi();

    // Switch chat to Chat B before clicking Save
    stContext.chatId = 'chat-B';
    chatSettings.characters = [];

    (root.querySelector('[data-ink-action="save-character"]') as HTMLButtonElement).click();
    await flushUi();

    expect(chatSettings.characters).toHaveLength(0);
    expect(useToast().toasts.value.some((t) => t.message.includes('当前聊天已切换'))).toBe(true);
  });
});
