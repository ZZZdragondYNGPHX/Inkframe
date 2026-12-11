import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, reactive, ref } from 'vue';
import annotationBarRaw from '../../src/annotation/AnnotationBar.vue?raw';
import illustrationCardRaw from '../../src/floor/IllustrationCard.vue?raw';
import lightboxRaw from '../../src/floor/Lightbox.vue?raw';
import AnnotationBar from '../../src/annotation/AnnotationBar.vue';
import IllustrationCard from '../../src/floor/IllustrationCard.vue';
import Lightbox from '../../src/floor/Lightbox.vue';
import {
  closeLightbox,
  closeLightboxIfMatches,
  lightboxState,
  openLightbox,
  syncLightboxAnnotation,
} from '../../src/floor/lightboxState';
import { ensureMessageActionButtons } from '../../src/floor/actionButton';
import { createFloorHydrator } from '../../src/floor/hydrate';
import type { AnnotationSessionState } from '../../src/annotation/types';
import { createAnchor } from '../../src/core/anchor';
import { extractBlockAwareDomText } from '../../src/core/domText';
import { createDefaultSettings } from '../../src/core/presets';
import type {
  AnnotationRuntimeEntry,
  CharacterCard,
  ImageCandidate,
  PromptDraft,
  SentenceAnnotation,
} from '../../src/core/types';
import { addAnnotation, appendCandidate, removeAnnotation } from '../../src/st/storage';
import type { STMessage } from '../../src/st/types';
import type { FloorActionHandlers } from '../../src/state/pipelineContract';
import { beginRuntime, cancelAllRuntime } from '../../src/state/runtime';
import { chatSettings, settings } from '../../src/state/settings';
import {
  HOST_STYLE_ELEMENT_ID,
  createShadowHost,
} from '../../src/ui/shadow';
import {
  InkConfirm,
  InkToast,
  clearToasts,
  resetConfirmState,
  useToast,
} from '../../src/ui/components';

function makeCandidate(overrides: Partial<ImageCandidate> = {}): ImageCandidate {
  return {
    id: overrides.id ?? 'cand-1',
    path: overrides.path ?? 'user/images/Inkframe/sample-1.png',
    createdAt: overrides.createdAt ?? 1000,
    profileId: overrides.profileId ?? 'nai-5',
    backendType: overrides.backendType ?? 'nai',
    modelOrWorkflow: overrides.modelOrWorkflow ?? 'nai-diffusion-5-full',
    seed: overrides.seed ?? 424242,
    width: overrides.width ?? 832,
    height: overrides.height ?? 1216,
    finalPromptSnapshot: overrides.finalPromptSnapshot ?? {
      positive: 'very aesthetic, masterpiece, moonlit lake, no text',
      negative: 'lowres, bad quality',
      charCaptions: [{ positive: 'silver hair, rain-soaked cloak', negative: '' }],
    },
  };
}

function makeAnnotation(overrides: Partial<SentenceAnnotation> = {}): SentenceAnnotation {
  return {
    id: overrides.id ?? 'ann-1',
    source: overrides.source ?? 'manual',
    createdAt: overrides.createdAt ?? 1000,
    anchor: overrides.anchor ?? {
      exact: '月光照在平静的湖面上。',
      prefix: '',
      suffix: '',
      occurrenceIndex: 0,
      paragraphIndex: 0,
    },
    draft: overrides.draft ?? {
      profileId: 'nai-5',
      stylePresetId: 'default-style',
      sizePreset: 'portrait',
      basePrompt: 'moonlit lake, soft mist, reflective water',
      characters: [
        {
          cardId: 'char-bailu',
          name: '白露',
          dynamicOverride: 'wearing wet raincoat, holding lantern',
        },
      ],
    },
    candidates: overrides.candidates ?? [],
    selectedCandidateId: overrides.selectedCandidateId ?? null,
    manuallyHidden: overrides.manuallyHidden,
  };
}

function makeCharacterCard(): CharacterCard {
  return {
    id: 'char-bailu',
    name: '白露',
    aliases: ['露儿'],
    staticTraits: {
      tags: '1girl, silver long hair, amber eyes',
      natural: 'a young woman with long silver hair and amber eyes',
    },
    defaultDynamic: {
      tags: 'white school uniform, ribbon',
      natural: 'wearing a white school uniform with a ribbon',
    },
  };
}

function makeFloorHandlers(): FloorActionHandlers {
  return {
    onEnterAnnotation: vi.fn(),
    onAutoSelectMessage: vi.fn(),
    onGenerateImage: vi.fn(),
    onRerunPrompt: vi.fn(),
    onCancelTask: vi.fn(),
    onUpdateDraft: vi.fn(),
    onDeleteAnnotation: vi.fn(),
    onSelectCandidate: vi.fn(),
    onOpenLightbox: vi.fn(),
  };
}

describe('Floor SFC constraints (zero <style> blocks)', () => {
  it('contains zero <style> blocks across AnnotationBar, IllustrationCard, and Lightbox', () => {
    for (const source of [annotationBarRaw, illustrationCardRaw, lightboxRaw]) {
      expect(source.length).toBeGreaterThan(0);
      expect(source).not.toMatch(/<style[\s>]/i);
    }
  });
});

describe('AnnotationBar.vue', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders frosted pending queue, removes single chip, clears, cancels, confirms, and shows mobile range anchor hint', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const session = reactive<AnnotationSessionState>({
      active: true,
      chatId: 'chat-1',
      messageId: 0,
      swipeId: '0',
      inputMode: 'mobile',
      selections: [
        {
          id: 'sel-1',
          start: 0,
          end: 8,
          tokenStart: 0,
          tokenEnd: 2,
          anchor: {
            exact: '月光照在湖面上。',
            prefix: '',
            suffix: '',
            occurrenceIndex: 0,
            paragraphIndex: 0,
          },
          preview: '月光照在湖面上。',
        },
        {
          id: 'sel-2',
          start: 10,
          end: 18,
          tokenStart: 3,
          tokenEnd: 5,
          anchor: {
            exact: '微风吹过芦苇丛。',
            prefix: '',
            suffix: '',
            occurrenceIndex: 0,
            paragraphIndex: 1,
          },
          preview: '微风吹过芦苇丛。',
        },
      ],
      rangeAnchorToken: 4,
    });

    const onRemove = vi.fn();
    const onClear = vi.fn();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onClearRangeAnchor = vi.fn();

    const app = createApp(
      defineComponent({
        setup() {
          return () =>
            h(AnnotationBar, {
              session,
              onRemove,
              onClear,
              onConfirm,
              onCancel,
              onClearRangeAnchor,
            });
        },
      }),
    );
    app.mount(handle.mountTarget);

    const root = handle.shadowRoot;
    expect(root.textContent).toContain('已选 2 处');
    expect(root.textContent).toContain('已选起点，请轻点结束位置');
    expect(root.textContent).toContain('生成提示词 (2)');
    expect(root.querySelectorAll('.ink-ann-chip').length).toBe(2);

    root.querySelector<HTMLButtonElement>('[data-ink-remove-id="sel-1"]')!.click();
    expect(onRemove).toHaveBeenCalledWith('sel-1');

    root.querySelector<HTMLButtonElement>('[data-ink-action="clear-range-anchor"]')!.click();
    expect(onClearRangeAnchor).toHaveBeenCalledTimes(1);

    root.querySelector<HTMLButtonElement>('[data-ink-action="clear"]')!.click();
    expect(onClear).toHaveBeenCalledTimes(1);

    root.querySelector<HTMLButtonElement>('[data-ink-action="cancel"]')!.click();
    expect(onCancel).toHaveBeenCalledTimes(1);

    root.querySelector<HTMLButtonElement>('[data-ink-action="confirm"]')!.click();
    expect(onConfirm).toHaveBeenCalledTimes(1);

    // Empty selections disables confirm & clear
    session.selections = [];
    session.rangeAnchorToken = null;
    await nextTick();
    expect(root.textContent).toContain('已选 0 处');
    expect(root.querySelector('[data-ink-action="confirm"]')?.hasAttribute('disabled')).toBe(true);
    expect(root.querySelector('[data-ink-action="clear"]')?.hasAttribute('disabled')).toBe(true);

    app.unmount();
    handle.dispose();
  });
});

describe('IllustrationCard.vue — full state machine', () => {
  beforeEach(() => {
    resetConfirmState();
    clearToasts();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    resetConfirmState();
    clearToasts();
  });

  it('renders prompting, queued, and generating shimmer skeletons with target aspect ratio and cancel action', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const defaults = createDefaultSettings();
    const annotation = reactive(makeAnnotation({
      draft: {
        profileId: 'nai-5',
        stylePresetId: 'default-style',
        sizePreset: 'landscape',
        basePrompt: '',
        characters: [],
      },
    }));
    const runtime = ref<AnnotationRuntimeEntry | undefined>({
      key: 'k1',
      target: { chatId: 'c1', messageId: 0, swipeId: '0', annotationId: 'ann-1' },
      phase: 'prompting',
      runToken: 'tok-1',
      startedAt: Date.now(),
    });
    const onCancel = vi.fn();

    const app = createApp(
      defineComponent({
        setup() {
          return () =>
            h(IllustrationCard, {
              annotation,
              runtime: runtime.value,
              profiles: defaults.profiles,
              stylePresets: defaults.stylePresets,
              globalCharacters: [],
              chatCharacters: [],
              onCancel,
            });
        },
      }),
    );
    app.mount(handle.mountTarget);

    const root = handle.shadowRoot;
    let skeleton = root.querySelector<HTMLElement>('.ink-card-skeleton')!;
    expect(skeleton).not.toBeNull();
    expect(skeleton.style.aspectRatio).toBe('1216 / 832');
    expect(skeleton.textContent).toContain('正在生成提示词');

    // Queued state
    runtime.value = { ...runtime.value!, phase: 'queued', queuePosition: 2 };
    await nextTick();
    skeleton = root.querySelector<HTMLElement>('.ink-card-skeleton')!;
    expect(skeleton.textContent).toContain('排队第 2 位');

    // Generating state + cancel
    runtime.value = { ...runtime.value!, phase: 'generating', queuePosition: undefined };
    await nextTick();
    skeleton = root.querySelector<HTMLElement>('.ink-card-skeleton')!;
    expect(skeleton.textContent).toContain('绘图中');

    root.querySelector<HTMLButtonElement>('[data-ink-action="cancel"]')!.click();
    expect(onCancel).toHaveBeenCalledTimes(1);

    app.unmount();
    handle.dispose();
  });

  it('renders compact ink-slip draft by default, expands fine-tune editor with live assembled preview, and confirms deletion via InkConfirm', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const defaults = createDefaultSettings();
    const bailu = makeCharacterCard();
    const annotation = reactive(makeAnnotation());

    const onGenerate = vi.fn();
    const onRerunPrompt = vi.fn();
    const onDelete = vi.fn();
    const draftPatches: Partial<PromptDraft>[] = [];

    const app = createApp(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(IllustrationCard, {
                annotation,
                profiles: defaults.profiles,
                stylePresets: defaults.stylePresets,
                globalCharacters: [bailu],
                chatCharacters: [],
                onGenerate,
                onRerunPrompt,
                onDelete,
                onUpdateDraft: (patch: Partial<PromptDraft>) => {
                  draftPatches.push(patch);
                  Object.assign(annotation.draft, patch);
                },
              }),
              h(InkConfirm),
            ]);
        },
      }),
    );
    app.mount(handle.mountTarget);

    const root = handle.shadowRoot;
    // Compact draft mode by default — no open editor or native <select>
    expect(root.querySelector('[data-ink-state="draft"]')).not.toBeNull();
    expect(root.querySelector('[data-ink-editor]')).toBeNull();
    expect(root.querySelector('select')).toBeNull();
    expect(root.textContent).toContain('moonlit lake');

    // Primary generate CTA works in compact mode
    root.querySelector<HTMLButtonElement>('[data-ink-action="generate"]')!.click();
    expect(onGenerate).toHaveBeenCalledTimes(1);

    // Expand fine-tune editor
    root.querySelector<HTMLButtonElement>('[data-ink-action="toggle-editor"]')!.click();
    await nextTick();
    expect(root.querySelector('[data-ink-editor]')).not.toBeNull();
    expect(root.querySelector('select')).toBeNull();

    // Switch fixed size to custom & verify patch
    root.querySelector<HTMLButtonElement>('[data-ink-size="custom"]')!.click();
    await nextTick();
    expect(annotation.draft.sizePreset).toBe('custom');
    expect(draftPatches.some((p) => p.sizePreset === 'custom')).toBe(true);

    // Toggle collapsible final assembled prompt preview
    root.querySelector<HTMLButtonElement>('[data-ink-action="toggle-preview"]')!.click();
    await nextTick();
    const preview = root.querySelector<HTMLElement>('[data-ink-preview]')!;
    expect(preview).not.toBeNull();
    // Single source of truth: includes style prefix/suffix + staticTraits + dynamicOverride, NO defaultDynamic
    expect(preview.textContent).toContain('very aesthetic, masterpiece');
    expect(preview.textContent).toContain('moonlit lake, soft mist, reflective water');
    expect(preview.textContent).toContain('1girl, silver long hair, amber eyes');
    expect(preview.textContent).toContain('wearing wet raincoat, holding lantern');
    expect(preview.textContent).not.toContain('white school uniform');

    // Switch profile via custom InkSelect to ComfyUI Anima (hybrid) -> reveals nlPrompt field
    const profileTrigger = root.querySelectorAll<HTMLButtonElement>('[role="combobox"]')[0]!;
    profileTrigger.click();
    await nextTick();
    const animaOpt = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="option"]')).find(
      (btn) => btn.textContent?.includes('ComfyUI Anima'),
    )!;
    animaOpt.click();
    await nextTick();
    expect(annotation.draft.profileId).toBe('comfy-anima');
    expect(root.textContent).toContain('自然语言补充段 (nlPrompt)');

    // Clearing character dynamicOverride restores defaultDynamic in live assembled preview
    annotation.draft.characters = [{ cardId: 'char-bailu', name: '白露', dynamicOverride: '' }];
    await nextTick();
    expect(root.querySelector<HTMLElement>('[data-ink-preview]')?.textContent).toContain(
      'white school uniform, ribbon',
    );

    // Rerun prompt emits rerun-prompt
    root.querySelector<HTMLButtonElement>('[data-ink-action="rerun-prompt"]')!.click();
    expect(onRerunPrompt).toHaveBeenCalledTimes(1);

    // Delete uses InkConfirm (explaining disk image files are NOT deleted)
    root.querySelector<HTMLButtonElement>('[data-ink-action="delete"]')!.click();
    await nextTick();
    const confirmDialog = root.querySelector<HTMLElement>('[role="alertdialog"]')!;
    expect(confirmDialog).not.toBeNull();
    expect(confirmDialog.textContent).toContain('不会删除');
    confirmDialog.querySelector<HTMLButtonElement>('.ink-btn--danger')!.click();
    await nextTick();
    await Promise.resolve();
    expect(onDelete).toHaveBeenCalledTimes(1);

    app.unmount();
    handle.dispose();
  });

  it('renders ready gallery frame with candidate paging, hiding, lightbox trigger, and restores from hidden state', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const defaults = createDefaultSettings();
    const cand1 = makeCandidate({ id: 'c1', path: 'user/images/Inkframe/one.png' });
    const cand2 = makeCandidate({ id: 'c2', path: 'user/images/Inkframe/two.png' });
    const annotation = reactive(
      makeAnnotation({
        candidates: [cand1, cand2],
        selectedCandidateId: 'c1',
      }),
    );

    const onSelectCandidate = vi.fn((id: string | null) => {
      annotation.selectedCandidateId = id;
    });
    const onOpenLightbox = vi.fn();

    const app = createApp(
      defineComponent({
        setup() {
          return () =>
            h(IllustrationCard, {
              annotation,
              isOrphaned: true,
              profiles: defaults.profiles,
              stylePresets: defaults.stylePresets,
              globalCharacters: [],
              chatCharacters: [],
              onSelectCandidate,
              onOpenLightbox,
            });
        },
      }),
    );
    app.mount(handle.mountTarget);

    const root = handle.shadowRoot;
    expect(root.querySelector('[data-ink-state="ready"]')).not.toBeNull();
    expect(root.querySelector('img')?.getAttribute('src')).toBe('user/images/Inkframe/one.png');
    expect(root.querySelector('[data-ink-counter]')?.textContent?.trim()).toBe('1/2');
    expect(root.textContent).toContain('原文已变动（失锚）');

    // Page forward
    root.querySelector<HTMLButtonElement>('[data-ink-action="next-candidate"]')!.click();
    await nextTick();
    expect(onSelectCandidate).toHaveBeenLastCalledWith('c2');
    expect(root.querySelector('img')?.getAttribute('src')).toBe('user/images/Inkframe/two.png');
    expect(root.querySelector('[data-ink-counter]')?.textContent?.trim()).toBe('2/2');

    // Open lightbox
    root.querySelector<HTMLButtonElement>('[data-ink-action="open-lightbox"]')!.click();
    expect(onOpenLightbox).toHaveBeenCalledWith('c2');

    // Hide image -> quiet collapsed bar
    root.querySelector<HTMLButtonElement>('[data-ink-action="hide-image"]')!.click();
    await nextTick();
    expect(onSelectCandidate).toHaveBeenLastCalledWith(null);
    expect(root.querySelector('[data-ink-state="hidden"]')).not.toBeNull();
    expect(root.textContent).toContain('已隐藏 · 2 张候选');

    // Show image restores latest candidate
    root.querySelector<HTMLButtonElement>('[data-ink-action="show-image"]')!.click();
    await nextTick();
    expect(onSelectCandidate).toHaveBeenLastCalledWith('c2');
    expect(root.querySelector('[data-ink-state="ready"]')).not.toBeNull();

    app.unmount();
    handle.dispose();
  });

  it('renders error banner with retry while preserving draft and historical image', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const defaults = createDefaultSettings();
    const cand1 = makeCandidate({ id: 'c1', path: 'user/images/Inkframe/prev.png' });
    const annotation = reactive(
      makeAnnotation({
        candidates: [cand1],
        selectedCandidateId: 'c1',
      }),
    );
    const runtime: AnnotationRuntimeEntry = {
      key: 'k-err',
      target: { chatId: 'c1', messageId: 0, swipeId: '0', annotationId: 'ann-1' },
      phase: 'error',
      runToken: 'tok-err',
      errorMessage: 'NovelAI 返回 429，请 10 秒后重试',
      startedAt: Date.now(),
    };
    const onGenerate = vi.fn();

    const app = createApp(
      defineComponent({
        setup() {
          return () =>
            h(IllustrationCard, {
              annotation,
              runtime,
              profiles: defaults.profiles,
              stylePresets: defaults.stylePresets,
              globalCharacters: [],
              chatCharacters: [],
              onGenerate,
            });
        },
      }),
    );
    app.mount(handle.mountTarget);

    const root = handle.shadowRoot;
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('NovelAI 返回 429');
    // Historical image preserved underneath error banner
    expect(root.querySelector('img')?.getAttribute('src')).toBe('user/images/Inkframe/prev.png');

    root.querySelector<HTMLButtonElement>('[data-ink-action="retry"]')!.click();
    expect(onGenerate).toHaveBeenCalledTimes(1);

    app.unmount();
    handle.dispose();
  });

  it('emits rerun-prompt on retry when failedPhase is prompting even with existing draft and candidates, and clears negativeOverride to undefined', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const defaults = createDefaultSettings();
    const cand1 = makeCandidate({ id: 'c1', path: 'user/images/Inkframe/prev.png' });
    const annotation = reactive(
      makeAnnotation({
        draft: {
          profileId: 'nai-5',
          stylePresetId: 'default-style',
          sizePreset: 'portrait',
          basePrompt: 'existing draft prompt',
          negativeOverride: 'extra fingers',
          characters: [],
        },
        candidates: [cand1],
        selectedCandidateId: 'c1',
      }),
    );
    const runtime = ref<AnnotationRuntimeEntry>({
      key: 'k-prompt-err',
      target: { chatId: 'c1', messageId: 0, swipeId: '0', annotationId: 'ann-1' },
      phase: 'error',
      failedPhase: 'prompting',
      runToken: 'tok-prompt-err',
      errorMessage: 'LLM 请求超时',
      startedAt: Date.now(),
    });
    const onGenerate = vi.fn();
    const onRerunPrompt = vi.fn();
    const patches: Partial<PromptDraft>[] = [];

    const app = createApp(
      defineComponent({
        setup() {
          return () =>
            h(IllustrationCard, {
              annotation,
              runtime: runtime.value,
              profiles: defaults.profiles,
              stylePresets: defaults.stylePresets,
              globalCharacters: [],
              chatCharacters: [],
              onGenerate,
              onRerunPrompt,
              onUpdateDraft: (patch: Partial<PromptDraft>) => {
                patches.push(patch);
                Object.assign(annotation.draft, patch);
              },
            });
        },
      }),
    );
    app.mount(handle.mountTarget);

    const root = handle.shadowRoot;
    root.querySelector<HTMLButtonElement>('[data-ink-action="retry"]')!.click();
    expect(onRerunPrompt).toHaveBeenCalledTimes(1);
    expect(onGenerate).not.toHaveBeenCalled();

    // Switching failedPhase to generating/saving emits generate instead of rerun-prompt
    runtime.value = { ...runtime.value, failedPhase: 'saving' };
    await nextTick();
    root.querySelector<HTMLButtonElement>('[data-ink-action="retry"]')!.click();
    expect(onGenerate).toHaveBeenCalledTimes(1);
    expect(onRerunPrompt).toHaveBeenCalledTimes(1);

    // Clearing negativeOverride in editor emits { negativeOverride: undefined }
    root.querySelector<HTMLButtonElement>('[data-ink-action="toggle-editor"]')!.click();
    await nextTick();
    const textareas = root.querySelectorAll<HTMLTextAreaElement>('textarea.ink-textarea');
    const negTextarea = Array.from(textareas).find((el) => el.value === 'extra fingers')!;
    expect(negTextarea).not.toBeNull();
    negTextarea.value = '';
    negTextarea.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(patches).toContainEqual({ negativeOverride: undefined });

    app.unmount();
    handle.dispose();
  });
});

describe('Lightbox.vue & lightboxState', () => {
  beforeEach(() => {
    closeLightbox();
    clearToasts();
  });

  afterEach(() => {
    closeLightbox();
    clearToasts();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('supports keyboard navigation (ArrowRight/ArrowLeft/Escape), snapshot drawer, and clipboard copy with toast', async () => {
    const handle = createShadowHost();
    document.body.append(handle.host);

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const app = createApp(
      defineComponent({
        setup() {
          return () => h('div', [h(Lightbox), h(InkToast)]);
        },
      }),
    );
    app.mount(handle.mountTarget);

    const cand1 = makeCandidate({
      id: 'c1',
      path: 'user/images/Inkframe/lb-1.png',
      seed: 1001,
      finalPromptSnapshot: {
        positive: 'masterpiece, misty pier',
        nl: 'A lantern glows softly by the pier.',
        negative: 'lowres',
        charCaptions: [{ positive: 'silver hair, lantern', negative: 'blurry' }],
      },
    });
    const cand2 = makeCandidate({
      id: 'c2',
      path: 'user/images/Inkframe/lb-2.png',
      seed: 2002,
      finalPromptSnapshot: {
        positive: 'masterpiece, rainy forest',
        negative: 'lowres',
      },
    });

    openLightbox(makeAnnotation({ candidates: [cand1, cand2], selectedCandidateId: 'c1' }), 'c1');
    await nextTick();

    const root = handle.shadowRoot;
    expect(root.querySelector('[data-ink-lightbox]')).not.toBeNull();
    expect(root.querySelector('[data-ink-lightbox-counter]')?.textContent?.trim()).toBe('1 / 2');
    expect(root.querySelector('img.ink-lightbox-img')?.getAttribute('src')).toBe(
      'user/images/Inkframe/lb-1.png',
    );

    // Open prompt snapshot drawer
    root.querySelector<HTMLButtonElement>('[data-ink-action="toggle-drawer"]')!.click();
    await nextTick();
    const drawer = root.querySelector<HTMLElement>('[data-ink-lightbox-drawer]')!;
    expect(drawer).not.toBeNull();
    expect(drawer.textContent).toContain('masterpiece, misty pier');
    expect(drawer.textContent).toContain('A lantern glows softly by the pier.');
    expect(drawer.textContent).toContain('silver hair, lantern');
    expect(drawer.textContent).toContain('1001');
    expect(drawer.textContent).toContain('832 × 1216');

    // Copy prompt snapshot -> toast feedback
    root.querySelector<HTMLButtonElement>('[data-ink-action="copy-prompt"]')!.click();
    await Promise.resolve();
    await nextTick();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]?.[0]).toContain('masterpiece, misty pier');
    expect(useToast().toasts.value.some((t) => t.type === 'success')).toBe(true);

    // ArrowRight -> cand2
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await nextTick();
    expect(lightboxState.candidateId).toBe('c2');
    expect(root.querySelector('[data-ink-lightbox-counter]')?.textContent?.trim()).toBe('2 / 2');

    // ArrowLeft -> cand1
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await nextTick();
    expect(lightboxState.candidateId).toBe('c1');

    // Mobile touch swipe left -> next candidate (cand2)
    const stage = root.querySelector<HTMLElement>('[data-ink-lightbox-stage]')!;
    stage.dispatchEvent(
      new TouchEvent('touchstart', {
        touches: [{ clientX: 240, clientY: 120 } as Touch],
      }),
    );
    stage.dispatchEvent(
      new TouchEvent('touchend', {
        changedTouches: [{ clientX: 140, clientY: 125 } as Touch],
      }),
    );
    await nextTick();
    expect(lightboxState.candidateId).toBe('c2');

    // IME composing Escape must NOT close
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }),
    );
    await nextTick();
    expect(lightboxState.open).toBe(true);

    // Normal Escape closes lightbox
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(lightboxState.open).toBe(false);
    expect(root.querySelector('[data-ink-lightbox]')).toBeNull();

    app.unmount();
    handle.dispose();
  });
});

describe('actionButton.ts — idempotent injection', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.head.querySelectorAll(`#${HOST_STYLE_ELEMENT_ID}`).forEach((el) => el.remove());
  });

  it('injects highlighter and sparkles buttons idempotently into .mes_buttons and updates handlers', () => {
    const mesEl = document.createElement('div');
    mesEl.innerHTML = '<div class="mes_block"><div class="mes_buttons"></div><div class="mes_text"><p>Hello</p></div></div>';
    document.body.append(mesEl);

    const h1 = { onAnnotate: vi.fn(), onAutoSelect: vi.fn() };
    const h2 = { onAnnotate: vi.fn(), onAutoSelect: vi.fn() };

    const first = ensureMessageActionButtons(mesEl, 3, h1);
    const second = ensureMessageActionButtons(mesEl, 7, h2);

    expect(first).toBe(second);
    expect(mesEl.querySelectorAll('.ink-floor-actions').length).toBe(1);
    expect(mesEl.querySelectorAll('.ink-floor-btn').length).toBe(2);
    expect(first.getAttribute('data-inkframe-ignore')).toBe('true');

    mesEl.querySelector<HTMLButtonElement>('[data-inkframe-action="annotate"]')!.click();
    mesEl.querySelector<HTMLButtonElement>('[data-inkframe-action="auto-select"]')!.click();

    expect(h1.onAnnotate).not.toHaveBeenCalled();
    expect(h2.onAnnotate).toHaveBeenCalledWith(7, mesEl);
    expect(h2.onAutoSelect).toHaveBeenCalledWith(7, mesEl);
  });

  it('falls back to .mes_block header when .mes_buttons is absent', () => {
    const mesEl = document.createElement('div');
    mesEl.innerHTML = '<div class="mes_block"><div class="ch_name">Alice</div><div class="mes_text"><p>Hi</p></div></div>';
    document.body.append(mesEl);

    const wrapper = ensureMessageActionButtons(mesEl, 0, {
      onAnnotate: vi.fn(),
      onAutoSelect: vi.fn(),
    });
    expect(wrapper.parentElement?.classList.contains('ch_name')).toBe(true);
  });
});

describe('hydrate.ts — idempotent paragraph placement, orphaned zone, and swipe/chat isolation', () => {
  beforeEach(() => {
    Object.assign(settings, createDefaultSettings());
    chatSettings.characters = [];
    cancelAllRuntime();
    closeLightbox();
  });

  afterEach(() => {
    cancelAllRuntime();
    closeLightbox();
    document.body.innerHTML = '';
    document.head.querySelectorAll(`#${HOST_STYLE_ELEMENT_ID}`).forEach((el) => el.remove());
  });

  function buildMessageEl(paragraphs: string[]): HTMLElement {
    const mesEl = document.createElement('div');
    mesEl.className = 'mes';
    mesEl.innerHTML = `
      <div class="mes_block">
        <div class="mes_buttons"></div>
        <div class="mes_text">${paragraphs.map((p) => `<p>${p}</p>`).join('')}</div>
      </div>
    `;
    document.body.append(mesEl);
    return mesEl;
  }

  it('mounts duplicate identical sentences directly beneath their respective paragraphs, collects orphaned cards at bottom, and updates idempotently', async () => {
    const p0Text = '前文引入。月光照在湖面上。';
    const p1Text = '另一段里，月光照在湖面上。尾声结束。';
    const fullText = `${p0Text}\n\n${p1Text}`;
    const quote = '月光照在湖面上。';

    const firstStart = fullText.indexOf(quote);
    const secondStart = fullText.indexOf(quote, firstStart + 1);

    const message: STMessage = { mes: fullText, swipe_id: 0 };
    const annFirst = makeAnnotation({
      id: 'ann-p0',
      anchor: createAnchor(fullText, firstStart, firstStart + quote.length),
      draft: {
        profileId: 'nai-5',
        stylePresetId: 'default-style',
        sizePreset: 'portrait',
        basePrompt: 'first paragraph prompt',
        characters: [],
      },
    });
    const annSecond = makeAnnotation({
      id: 'ann-p1',
      anchor: createAnchor(fullText, secondStart, secondStart + quote.length),
      draft: {
        profileId: 'nai-5',
        stylePresetId: 'default-style',
        sizePreset: 'portrait',
        basePrompt: 'second paragraph prompt',
        characters: [],
      },
    });
    const annOrphan = makeAnnotation({
      id: 'ann-orphan',
      anchor: {
        exact: '早已被编辑删掉的旧台词。',
        prefix: '不存在的前文',
        suffix: '不存在的后文',
        occurrenceIndex: 0,
        paragraphIndex: 0,
      },
      draft: {
        profileId: 'nai-5',
        stylePresetId: 'default-style',
        sizePreset: 'portrait',
        basePrompt: 'orphaned prompt',
        characters: [],
      },
    });

    addAnnotation(message, annSecond);
    addAnnotation(message, annFirst);
    addAnnotation(message, annOrphan);

    const mesEl = buildMessageEl([p0Text, p1Text]);
    const handlers = makeFloorHandlers();
    const hydrator = createFloorHydrator(handlers);

    hydrator.hydrateMessage(mesEl, 'chat-A', 0, message);
    await nextTick();

    const mesText = mesEl.querySelector<HTMLElement>('.mes_text')!;
    const children = Array.from(mesText.children) as HTMLElement[];

    // Expected exact DOM order:
    // [0] <p>p0</p>
    // [1] <div data-inkframe-card-id="ann-p0">
    // [2] <p>p1</p>
    // [3] <div data-inkframe-card-id="ann-p1">
    // [4] <div class="ink-orphaned-zone"> containing <div data-inkframe-card-id="ann-orphan">
    expect(children[0]?.tagName).toBe('P');
    expect(children[1]?.getAttribute('data-inkframe-card-id')).toBe('ann-p0');
    expect(children[1]?.getAttribute('data-inkframe-ignore')).toBe('true');
    expect(children[2]?.tagName).toBe('P');
    expect(children[3]?.getAttribute('data-inkframe-card-id')).toBe('ann-p1');
    expect(children[4]?.classList.contains('ink-orphaned-zone')).toBe(true);
    expect(children[4]?.getAttribute('data-inkframe-ignore')).toBe('true');

    const orphanHost = children[4]!.querySelector<HTMLElement>(
      '[data-inkframe-card-id="ann-orphan"]',
    )!;
    expect(orphanHost).not.toBeNull();
    expect(orphanHost.shadowRoot?.textContent).toContain('原文已变动（失锚）');

    // Idempotent re-hydrate updates props without destroying/recreating Shadow Host
    const hostP0Before = children[1]!;
    annFirst.draft.basePrompt = 'updated first prompt';
    hydrator.hydrateMessage(mesEl, 'chat-A', 0, message);
    await nextTick();

    const hostP0After = mesText.querySelector<HTMLElement>('[data-inkframe-card-id="ann-p0"]')!;
    expect(hostP0After).toBe(hostP0Before);
    expect(hostP0After.shadowRoot?.textContent).toContain('updated first prompt');

    // Runtime store updates flow reactively into mounted card
    beginRuntime(
      { chatId: 'chat-A', messageId: 0, swipeId: '0', annotationId: 'ann-p0' },
      'generating',
    );
    await nextTick();
    expect(hostP0After.shadowRoot?.textContent).toContain('绘图中');

    // scrollToAnnotation locates existing card
    const scrollSpy = vi.fn();
    hostP0After.scrollIntoView = scrollSpy;
    expect(hydrator.scrollToAnnotation('ann-p0')).toBe(true);
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(hydrator.scrollToAnnotation('non-existent')).toBe(false);

    hydrator.disposeAll();
  });

  it('cleans up cleanly on swipe switch and chat switch with zero cross-floor leakage', async () => {
    const mesEl = buildMessageEl(['第一段内容。']);
    const message: STMessage = { mes: '第一段内容。', swipe_id: 0 };
    addAnnotation(
      message,
      makeAnnotation({
        id: 'swipe0-ann',
        anchor: createAnchor('第一段内容。', 0, 6),
        draft: {
          profileId: 'nai-5',
          stylePresetId: 'default-style',
          sizePreset: 'portrait',
          basePrompt: 'swipe zero art',
          characters: [],
        },
      }),
      '0',
    );
    addAnnotation(
      message,
      makeAnnotation({
        id: 'swipe1-ann',
        anchor: createAnchor('第一段内容。', 0, 6),
        draft: {
          profileId: 'nai-5',
          stylePresetId: 'default-style',
          sizePreset: 'portrait',
          basePrompt: 'swipe one art',
          characters: [],
        },
      }),
      '1',
    );

    const hydrator = createFloorHydrator(makeFloorHandlers());

    // Hydrate swipe 0
    hydrator.hydrateMessage(mesEl, 'chat-1', 0, message);
    await nextTick();
    expect(mesEl.querySelectorAll('[data-inkframe-card-id]').length).toBe(1);
    expect(mesEl.querySelector('[data-inkframe-card-id="swipe0-ann"]')).not.toBeNull();

    // Switch to swipe 1 -> swipe 0 card removed, swipe 1 card mounted
    message.swipe_id = 1;
    hydrator.hydrateMessage(mesEl, 'chat-1', 0, message);
    await nextTick();
    expect(mesEl.querySelectorAll('[data-inkframe-card-id]').length).toBe(1);
    expect(mesEl.querySelector('[data-inkframe-card-id="swipe0-ann"]')).toBeNull();
    expect(mesEl.querySelector('[data-inkframe-card-id="swipe1-ann"]')).not.toBeNull();

    // Switch to swipe 2 (empty bucket) -> all cards removed
    message.swipe_id = 2;
    hydrator.hydrateMessage(mesEl, 'chat-1', 0, message);
    await nextTick();
    expect(mesEl.querySelectorAll('[data-inkframe-card-id]').length).toBe(0);

    // Re-hydrate chat-1 message 0 with swipe 1, then switch to chat-2 message 0 (different chat)
    message.swipe_id = 1;
    hydrator.hydrateMessage(mesEl, 'chat-1', 0, message);
    await nextTick();
    expect(mesEl.querySelector('[data-inkframe-card-id="swipe1-ann"]')).not.toBeNull();

    const mesElChat2 = buildMessageEl(['新聊天的消息。']);
    const msgChat2: STMessage = { mes: '新聊天的消息。', swipe_id: 0 };
    hydrator.hydrateMessage(mesElChat2, 'chat-2', 0, msgChat2);
    await nextTick();

    // Old chat's mounted card is cleanly disposed and removed
    expect(mesEl.querySelectorAll('[data-inkframe-card-id]').length).toBe(0);
    expect(mesElChat2.querySelectorAll('[data-inkframe-card-id]').length).toBe(0);

    hydrator.disposeAll();
  });

  it('orders multiple annotations in the same paragraph by original text start and handles blockless .mes_text fallback', async () => {
    const pText = '第一句清晨的雾气。第二句正午的阳光。';
    const message: STMessage = { mes: pText, swipe_id: 0 };
    const laterStart = pText.indexOf('第二句正午的阳光。');
    const earlierStart = pText.indexOf('第一句清晨的雾气。');

    // Deliberately insert later annotation first
    addAnnotation(
      message,
      makeAnnotation({
        id: 'ann-later',
        anchor: createAnchor(pText, laterStart, laterStart + 9),
      }),
    );
    addAnnotation(
      message,
      makeAnnotation({
        id: 'ann-earlier',
        anchor: createAnchor(pText, earlierStart, earlierStart + 9),
      }),
    );

    const mesEl = buildMessageEl([pText]);
    const hydrator = createFloorHydrator(makeFloorHandlers());
    hydrator.hydrateMessage(mesEl, 'chat-order', 0, message);
    await nextTick();

    const mesText = mesEl.querySelector<HTMLElement>('.mes_text')!;
    const cardIds = Array.from(mesText.querySelectorAll<HTMLElement>('[data-inkframe-card-id]')).map(
      (el) => el.getAttribute('data-inkframe-card-id'),
    );
    expect(cardIds).toEqual(['ann-earlier', 'ann-later']);

    // Blockless .mes_text fallback (plain text without <p>)
    const plainMesEl = document.createElement('div');
    plainMesEl.innerHTML = `<div class="mes_block"><div class="mes_buttons"></div><div class="mes_text">${pText}</div></div>`;
    document.body.append(plainMesEl);

    hydrator.hydrateMessage(plainMesEl, 'chat-order', 1, message);
    await nextTick();

    const plainTextEl = plainMesEl.querySelector<HTMLElement>('.mes_text')!;
    const plainCardIds = Array.from(
      plainTextEl.querySelectorAll<HTMLElement>('[data-inkframe-card-id]'),
    ).map((el) => el.getAttribute('data-inkframe-card-id'));
    expect(plainCardIds).toEqual(['ann-earlier', 'ann-later']);

    hydrator.disposeAll();
  });

  it('resolves DOM block-aware anchors on dual-paragraph <p>甲。</p><p>乙。</p> and falls back to message.mes for Markdown auto-select anchors', async () => {
    const mesEl = document.createElement('div');
    mesEl.className = 'mes';
    mesEl.innerHTML = `
      <div class="mes_block">
        <div class="mes_buttons"></div>
        <div class="mes_text"><p><em>甲。</em></p><p>乙。</p></div>
      </div>
    `;
    document.body.append(mesEl);

    const mesText = mesEl.querySelector<HTMLElement>('.mes_text')!;
    const domExtracted = extractBlockAwareDomText(mesText);
    expect(domExtracted.text).toBe('甲。\n\n乙。');

    // DOM selection anchor for second paragraph ("乙。") while message.mes uses Markdown & single newline
    const p2Start = domExtracted.text.indexOf('乙。');
    const domAnchor = createAnchor(domExtracted.text, p2Start, p2Start + '乙。'.length);
    const rawMes = '*甲。*\n\n乙。';
    const mdAutoAnchor = createAnchor(rawMes, 0, '*甲。*'.length);

    const message: STMessage = { mes: rawMes, swipe_id: 0 };
    addAnnotation(
      message,
      makeAnnotation({
        id: 'ann-p2-dom',
        anchor: domAnchor,
      }),
    );
    addAnnotation(
      message,
      makeAnnotation({
        id: 'ann-p1-md',
        source: 'auto',
        anchor: mdAutoAnchor,
      }),
    );

    const hydrator = createFloorHydrator(makeFloorHandlers());
    hydrator.hydrateMessage(mesEl, 'chat-dom-sync', 0, message);
    await nextTick();

    const children = Array.from(mesText.children) as HTMLElement[];
    expect(children[0]?.tagName).toBe('P');
    expect(children[0]?.textContent).toBe('甲。');
    expect(children[1]?.getAttribute('data-inkframe-card-id')).toBe('ann-p1-md');
    expect(children[2]?.tagName).toBe('P');
    expect(children[2]?.textContent).toBe('乙。');
    expect(children[3]?.getAttribute('data-inkframe-card-id')).toBe('ann-p2-dom');
    expect(mesText.querySelector('.ink-orphaned-zone')).toBeNull();

    hydrator.disposeAll();
  });

  it('live-syncs newly arrived candidates into an open Lightbox and auto-closes Lightbox on annotation deletion, swipe switch, or disposeAll', async () => {
    const lbHandle = createShadowHost();
    document.body.append(lbHandle.host);
    const lbApp = createApp(Lightbox);
    lbApp.mount(lbHandle.mountTarget);

    const cand1 = makeCandidate({ id: 'cand-1', path: 'user/images/Inkframe/live-1.png' });
    const cand2 = makeCandidate({ id: 'cand-2', path: 'user/images/Inkframe/live-2.png' });

    const mesEl = buildMessageEl(['第一段正文。', '第二段正文。']);
    const fullText = '第一段正文。\n\n第二段正文。';
    const message: STMessage = { mes: fullText, swipe_id: 0 };

    const ann1 = makeAnnotation({
      id: 'ann-live',
      anchor: createAnchor(fullText, 0, 6),
      candidates: [cand1],
      selectedCandidateId: 'cand-1',
    });
    const ann2 = makeAnnotation({
      id: 'ann-other',
      anchor: createAnchor(fullText, 8, 14),
      candidates: [makeCandidate({ id: 'cand-other', path: 'user/images/Inkframe/other.png' })],
      selectedCandidateId: 'cand-other',
    });
    addAnnotation(message, ann1);
    addAnnotation(message, ann2);

    const handlers: FloorActionHandlers = {
      ...makeFloorHandlers(),
      // Use a 2-arg wrapper to verify FloorActionHandlers compatibility AND target binding
      onOpenLightbox: (annotation, candidateId) => openLightbox(annotation, candidateId),
    };
    const hydrator = createFloorHydrator(handlers);
    hydrator.hydrateMessage(mesEl, 'chat-lb', 0, message);
    await nextTick();

    // Open lightbox from mounted card
    const cardHost = mesEl.querySelector<HTMLElement>('[data-inkframe-card-id="ann-live"]')!;
    cardHost.shadowRoot!.querySelector<HTMLButtonElement>('[data-ink-action="open-lightbox"]')!.click();
    await nextTick();

    expect(lightboxState.open).toBe(true);
    expect(lightboxState.target).toEqual({
      chatId: 'chat-lb',
      messageId: 0,
      swipeId: '0',
      annotationId: 'ann-live',
    });
    expect(lbHandle.shadowRoot.querySelector('[data-ink-lightbox-counter]')?.textContent?.trim()).toBe(
      '1 / 1',
    );

    // Background generation appends cand-2 and re-hydrates while lightbox stays open
    appendCandidate(ann1, cand2);
    hydrator.hydrateMessage(mesEl, 'chat-lb', 0, message);
    await nextTick();

    expect(lightboxState.open).toBe(true);
    expect(lightboxState.candidateId).toBe('cand-1');
    expect(lbHandle.shadowRoot.querySelector('[data-ink-lightbox-counter]')?.textContent?.trim()).toBe(
      '1 / 2',
    );

    // User can immediately page right to the newly arrived candidate without reopening
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await nextTick();
    expect(lightboxState.candidateId).toBe('cand-2');
    expect(lbHandle.shadowRoot.querySelector('img.ink-lightbox-img')?.getAttribute('src')).toBe(
      'user/images/Inkframe/live-2.png',
    );

    // Deleting an unrelated annotation keeps the open lightbox intact
    removeAnnotation(message, 'ann-other', '0');
    hydrator.hydrateMessage(mesEl, 'chat-lb', 0, message);
    await nextTick();
    expect(lightboxState.open).toBe(true);

    // Deleting the currently open annotation automatically closes the lightbox
    removeAnnotation(message, 'ann-live', '0');
    hydrator.hydrateMessage(mesEl, 'chat-lb', 0, message);
    await nextTick();
    expect(lightboxState.open).toBe(false);
    expect(lightboxState.target).toBeNull();
    expect(lbHandle.shadowRoot.querySelector('[data-ink-lightbox]')).toBeNull();

    // Re-add, reopen, and verify swipe switch auto-closes lightbox
    addAnnotation(message, ann1);
    hydrator.hydrateMessage(mesEl, 'chat-lb', 0, message);
    await nextTick();
    openLightbox(ann1, 'cand-1', {
      chatId: 'chat-lb',
      messageId: 0,
      swipeId: '0',
      annotationId: 'ann-live',
    });
    await nextTick();
    expect(lightboxState.open).toBe(true);

    message.swipe_id = 1;
    hydrator.hydrateMessage(mesEl, 'chat-lb', 0, message);
    await nextTick();
    expect(lightboxState.open).toBe(false);
    expect(lightboxState.target).toBeNull();

    // Switch back to swipe 0, reopen with explicit target, and verify disposeAll() auto-closes lightbox
    message.swipe_id = 0;
    hydrator.hydrateMessage(mesEl, 'chat-lb', 0, message);
    await nextTick();
    openLightbox(ann1, 'cand-1', {
      chatId: 'chat-lb',
      messageId: 0,
      swipeId: '0',
      annotationId: 'ann-live',
    });
    await nextTick();
    expect(lightboxState.open).toBe(true);

    // Direct syncLightboxAnnotation ignores mismatched target & closes when candidates empty
    expect(
      syncLightboxAnnotation(
        { chatId: 'other-chat', messageId: 0, swipeId: '0', annotationId: 'ann-live' },
        makeAnnotation({ id: 'ann-live', candidates: [] }),
      ),
    ).toBe(false);
    expect(lightboxState.open).toBe(true);

    // closeLightboxIfMatches ignores mismatched filter
    expect(closeLightboxIfMatches({ chatId: 'other-chat' })).toBe(false);
    expect(lightboxState.open).toBe(true);

    hydrator.disposeAll();
    await nextTick();
    expect(lightboxState.open).toBe(false);
    expect(lightboxState.target).toBeNull();

    lbApp.unmount();
    lbHandle.dispose();
  });
});
