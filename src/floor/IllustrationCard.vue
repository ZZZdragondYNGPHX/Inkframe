<script lang="ts">
import type { DriftedUnit } from '../core/anchor';

export interface SemanticDriftInfo {
  matchedText: string;
  retentionScore: number;
  driftedUnits: DriftedUnit[];
}
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type {
  AnnotationRuntimeEntry,
  CharacterCard,
  DraftCharacterSlot,
  FinalPromptSnapshot,
  ModelProfile,
  PromptDraft,
  SemanticUnitRole,
  SentenceAnnotation,
  SizePreset,
  StylePreset,
} from '../core/types';
import { assemblePrompt, resolveDimensions } from '../core/promptAssemble';
import { findCharacter, mergeCharacterCards } from '../core/charExpand';
import {
  InkButton,
  InkInput,
  InkSelect,
  InkTextarea,
  SvgIcon,
  useConfirm,
  type InkSelectOption,
} from '../ui/components';

const props = withDefaults(
  defineProps<{
    annotation: SentenceAnnotation;
    runtime?: AnnotationRuntimeEntry;
    isOrphaned?: boolean;
    driftInfo?: SemanticDriftInfo | null;
    profiles: ModelProfile[];
    stylePresets: StylePreset[];
    globalCharacters: CharacterCard[];
    chatCharacters: CharacterCard[];
  }>(),
  {
    isOrphaned: false,
    driftInfo: null,
  },
);

const emit = defineEmits<{
  generate: [options?: { retrySave?: boolean }];
  'rerun-prompt': [options?: { retrySave?: boolean }];
  'sync-and-rerun': [];
  'dismiss-drift': [];
  cancel: [];
  'update-draft': [patch: Partial<PromptDraft>];
  delete: [];
  'select-candidate': [candidateId: string | null];
  'open-lightbox': [candidateId?: string | null];
}>();

const SEMANTIC_ROLE_LABELS: Record<SemanticUnitRole, string> = {
  subject: '主体',
  action: '动作',
  object: '客体',
  state: '状态',
  setting: '环境',
};

const showDriftBanner = computed(() => Boolean(props.driftInfo && !props.isOrphaned));

const SIZE_OPTIONS: ReadonlyArray<{ value: SizePreset; label: string }> = [
  { value: 'portrait', label: '竖' },
  { value: 'landscape', label: '横' },
  { value: 'square', label: '方' },
  { value: 'custom', label: '自定义' },
];

const { confirm } = useConfirm();
const isEditorOpen = ref(false);
const isPreviewOpen = ref(false);
const controlsVisible = ref(false);

const activeProfile = computed<ModelProfile | undefined>(
  () =>
    props.profiles.find((profile) => profile.id === props.annotation.draft.profileId) ??
    props.profiles[0],
);

const effectiveStyleId = computed<string>(
  () =>
    props.annotation.draft.stylePresetId ??
    activeProfile.value?.defaultStylePresetId ??
    props.stylePresets[0]?.id ??
    '',
);

const activeStyle = computed<StylePreset>(
  () =>
    props.stylePresets.find((preset) => preset.id === effectiveStyleId.value) ??
    props.stylePresets[0] ?? {
      id: '__fallback__',
      name: '默认画风',
      positivePrefix: '',
      positiveSuffix: '',
      negativePrompt: '',
    },
);

const isNaiMedium = computed<boolean>(
  () =>
    activeProfile.value?.backendType === 'nai' &&
    activeProfile.value.naiParams?.model === 'nai-diffusion-5-full-medium',
);

const showNlPrompt = computed<boolean>(
  () =>
    activeProfile.value?.promptMode === 'hybrid' ||
    activeProfile.value?.backendType === 'comfyui' ||
    props.annotation.draft.nlPrompt !== undefined,
);

const showCharNegative = computed<boolean>(
  () =>
    activeProfile.value?.backendType === 'nai' &&
    Boolean(activeProfile.value.naiParams?.useCharCaptions) &&
    !isNaiMedium.value,
);

const dimensions = computed(() =>
  resolveDimensions(
    props.annotation.draft.sizePreset,
    props.annotation.draft.customWidth ?? activeProfile.value?.defaultCustomWidth,
    props.annotation.draft.customHeight ?? activeProfile.value?.defaultCustomHeight,
  ),
);

const skeletonAspectStyle = computed(() => ({
  aspectRatio: `${dimensions.value.width} / ${dimensions.value.height}`,
}));

const sizePresetLabel = computed(() => {
  const found = SIZE_OPTIONS.find((item) => item.value === props.annotation.draft.sizePreset);
  return found?.label ?? '竖';
});

const selectedCandidate = computed(() => {
  const selectedId = props.annotation.selectedCandidateId;
  if (!selectedId) return null;
  return props.annotation.candidates.find((item) => item.id === selectedId) ?? null;
});

const selectedIndex = computed(() => {
  if (!selectedCandidate.value) return -1;
  return props.annotation.candidates.findIndex((item) => item.id === selectedCandidate.value!.id);
});

const hasCandidates = computed(() => props.annotation.candidates.length > 0);
const isHidden = computed(
  () => props.annotation.selectedCandidateId === null && hasCandidates.value,
);

const busyPhase = computed<'prompting' | 'queued' | 'generating' | null>(() => {
  const phase = props.runtime?.phase;
  if (phase === 'prompting' || phase === 'queued' || phase === 'generating') {
    return phase;
  }
  return null;
});

const isBusy = computed(() => busyPhase.value !== null);
const isError = computed(() => props.runtime?.phase === 'error');

const busyLabel = computed(() => {
  if (busyPhase.value === 'prompting') return '正在生成提示词…';
  if (busyPhase.value === 'queued') {
    const pos = props.runtime?.queuePosition;
    return pos !== undefined && pos > 0 ? `排队第 ${pos} 位` : '排队中…';
  }
  if (busyPhase.value === 'generating') return '绘图中…';
  return '';
});

const profileOptions = computed<InkSelectOption<string>[]>(() =>
  props.profiles.map((profile) => ({
    value: profile.id,
    label: profile.name,
    subtitle:
      profile.backendType === 'nai'
        ? profile.naiParams?.model ?? 'NovelAI'
        : profile.backendType === 'openai'
          ? profile.openaiParams?.model || 'OpenAI 兼容'
          : `ComfyUI · ${profile.promptMode}`,
    group:
      profile.backendType === 'nai'
        ? 'NovelAI'
        : profile.backendType === 'openai'
          ? 'OpenAI 兼容'
          : 'ComfyUI',
  })),
);

const styleOptions = computed<InkSelectOption<string>[]>(() =>
  props.stylePresets.map((preset) => ({
    value: preset.id,
    label: preset.name,
    thumbnail: preset.coverImage,
  })),
);

const mergedCharacters = computed(() =>
  mergeCharacterCards(props.globalCharacters, props.chatCharacters),
);

const assembledPreview = computed<FinalPromptSnapshot | null>(() => {
  if (!isEditorOpen.value || !isPreviewOpen.value || !activeProfile.value) return null;
  return assemblePrompt(
    props.annotation.draft,
    activeProfile.value,
    activeStyle.value,
    props.globalCharacters,
    props.chatCharacters,
  );
});

function getMatchedCard(slot: DraftCharacterSlot): CharacterCard | undefined {
  return findCharacter(mergedCharacters.value, slot.name, slot.cardId);
}

function hasDefaultDynamic(slot: DraftCharacterSlot): boolean {
  const card = getMatchedCard(slot);
  if (!card?.defaultDynamic) return false;
  return Boolean(card.defaultDynamic.tags?.trim() || card.defaultDynamic.natural?.trim());
}

function stepCandidate(delta: 1 | -1): void {
  const list = props.annotation.candidates;
  if (list.length <= 1 || selectedIndex.value < 0) return;
  const nextIndex = (selectedIndex.value + delta + list.length) % list.length;
  const nextCandidate = list[nextIndex];
  if (nextCandidate) {
    emit('select-candidate', nextCandidate.id);
  }
}

function showLatestCandidate(): void {
  const latest = props.annotation.candidates[props.annotation.candidates.length - 1];
  if (latest) {
    emit('select-candidate', latest.id);
  }
}

function hideImage(): void {
  controlsVisible.value = false;
  emit('select-candidate', null);
}

function handleRetry(): void {
  const failedPhase = props.runtime?.failedPhase;
  if (failedPhase === 'prompting') {
    emit('rerun-prompt', { retrySave: true });
    return;
  }
  if (failedPhase === 'saving') {
    emit('generate', { retrySave: true });
    return;
  }
  if (failedPhase === 'generating') {
    emit('generate');
    return;
  }
  if (!props.annotation.draft.basePrompt.trim() && !hasCandidates.value) {
    emit('rerun-prompt');
  } else {
    emit('generate');
  }
}

async function handleDelete(): Promise<void> {
  const accepted = await confirm({
    title: '删除标注',
    message: '仅移除此句标注与卡片关联，不会删除已保存到磁盘的图片文件。',
    confirmText: '确认删除',
    cancelText: '取消',
    danger: true,
  });
  if (accepted) {
    emit('delete');
  }
}

function handleDownload(): void {
  const candidate = selectedCandidate.value;
  if (!candidate || typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = candidate.path;
  link.download = candidate.path.split('/').pop() || `inkframe-${candidate.id}.png`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function updateProfile(value: string | number): void {
  emit('update-draft', { profileId: String(value) });
}

function updateStyle(value: string | number): void {
  emit('update-draft', { stylePresetId: String(value) });
}

function updateSizePreset(preset: SizePreset): void {
  if (preset === 'custom') {
    emit('update-draft', {
      sizePreset: 'custom',
      customWidth: props.annotation.draft.customWidth ?? dimensions.value.width,
      customHeight: props.annotation.draft.customHeight ?? dimensions.value.height,
    });
    return;
  }
  emit('update-draft', { sizePreset: preset });
}

function parseDimensionInput(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : undefined;
}

function updateCustomWidth(raw: string): void {
  emit('update-draft', { customWidth: parseDimensionInput(raw) });
}

function updateCustomHeight(raw: string): void {
  emit('update-draft', { customHeight: parseDimensionInput(raw) });
}

function updateBasePrompt(value: string): void {
  emit('update-draft', { basePrompt: value });
}

function updateNlPrompt(value: string): void {
  emit('update-draft', { nlPrompt: value });
}

function updateNegativeOverride(value: string): void {
  emit('update-draft', { negativeOverride: value === '' ? undefined : value });
}

function updateCharacterField(
  index: number,
  field: 'dynamicOverride' | 'negative',
  value: string,
): void {
  const next = props.annotation.draft.characters.map((slot, idx) =>
    idx === index
      ? {
          ...slot,
          [field]: value,
        }
      : { ...slot },
  );
  emit('update-draft', { characters: next });
}
</script>

<template>
  <article
    class="ink-card"
    :class="{ 'ink-card--orphaned': isOrphaned }"
    :data-ink-card-id="annotation.id"
  >
    <!-- Error State Banner (Preserves draft & historical candidates) -->
    <div v-if="isError" class="ink-card-error" role="alert">
      <div class="ink-card-error-body">
        <SvgIcon name="alert" :size="16" class="ink-card-error-icon" />
        <div class="ink-card-error-content">
          <span class="ink-card-error-title">生成遇到问题</span>
          <span class="ink-card-error-message">
            {{ runtime?.errorMessage || '任务执行失败，请检查连接或稍后重试。' }}
          </span>
        </div>
      </div>
      <div class="ink-card-error-actions">
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="retry"
          @click="handleRetry"
        >
          <SvgIcon name="refresh" :size="13" />
          <span>重试</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="toggle-editor"
          @click="isEditorOpen = !isEditorOpen"
        >
          <span>{{ isEditorOpen ? '收起微调' : '展开微调' }}</span>
        </InkButton>
      </div>
    </div>

    <!-- Semantic Drift Banner (Only when core semantics drifted and not orphaned/dismissed) -->
    <div
      v-if="showDriftBanner"
      class="ink-card-drift-banner"
      data-ink-drift-banner
      role="status"
    >
      <div class="ink-card-drift-body">
        <SvgIcon name="info" :size="15" class="ink-card-drift-icon" />
        <div class="ink-card-drift-content">
          <span class="ink-card-drift-title">正文核心语义已变动，原插画可能不再适用</span>
          <div v-if="driftInfo!.driftedUnits.length > 0" class="ink-card-drift-tags">
            <span
              v-for="(unit, idx) in driftInfo!.driftedUnits"
              :key="`${unit.role}-${unit.text}-${idx}`"
              class="ink-card-drift-tag"
              :class="{ 'ink-card-drift-tag--negated': unit.reason === 'negated' }"
            >
              <span class="ink-card-drift-tag-role">{{ SEMANTIC_ROLE_LABELS[unit.role] }}</span>
              <span class="ink-card-drift-tag-text" :title="unit.text">{{ unit.text }}</span>
              <span v-if="unit.reason === 'negated'" class="ink-card-drift-tag-flag">极性反转</span>
            </span>
          </div>
        </div>
      </div>
      <div class="ink-card-drift-actions">
        <InkButton
          variant="secondary"
          size="sm"
          :disabled="isBusy"
          data-ink-action="sync-and-rerun"
          @click="emit('sync-and-rerun')"
        >
          <SvgIcon name="refresh" :size="13" />
          <span>按新正文重写词</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="dismiss-drift"
          @click="emit('dismiss-drift')"
        >
          <span>保持原图</span>
        </InkButton>
      </div>
    </div>

    <!-- Busy Skeleton State (prompting / queued / generating without active image) -->
    <div
      v-if="isBusy && !selectedCandidate"
      class="ink-card-skeleton"
      :style="skeletonAspectStyle"
      role="status"
      aria-live="polite"
      :data-ink-phase="busyPhase"
    >
      <div class="ink-card-skeleton-header">
        <div class="ink-card-quote">
          <span class="ink-card-quote-mark" aria-hidden="true" />
          <span class="ink-card-quote-text" :title="annotation.anchor.exact">
            {{ annotation.anchor.exact }}
          </span>
        </div>
        <span v-if="isOrphaned" class="ink-card-orphan-badge">原文已变动（失锚）</span>
      </div>

      <div class="ink-card-skeleton-center">
        <span class="ink-card-skeleton-orb" aria-hidden="true">
          <SvgIcon :name="busyPhase === 'prompting' ? 'sparkles' : 'image'" :size="18" />
        </span>
        <span class="ink-card-skeleton-status">{{ busyLabel }}</span>
        <span class="ink-card-skeleton-meta">
          {{ activeProfile?.name || annotation.draft.profileId }} · {{ dimensions.width }}×{{
            dimensions.height
          }}
        </span>
      </div>

      <div class="ink-card-skeleton-footer">
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="cancel"
          @click="emit('cancel')"
        >
          <SvgIcon name="x-circle" :size="13" />
          <span>取消</span>
        </InkButton>
      </div>
    </div>

    <!-- Ready Gallery Frame (Image-First Showcase) -->
    <div
      v-else-if="selectedCandidate"
      class="ink-card-gallery"
      :class="{ 'ink-card-gallery--controls-visible': controlsVisible }"
      data-ink-state="ready"
    >
      <figure class="ink-card-gallery-figure">
        <img
          class="ink-card-gallery-img"
          :src="selectedCandidate.path"
          :alt="annotation.anchor.exact"
          loading="lazy"
          @click="controlsVisible = !controlsVisible"
        />

        <!-- Restrained Top Quote Overlay -->
        <div class="ink-card-quote-overlay">
          <span class="ink-card-quote-pill" :title="annotation.anchor.exact">
            {{ annotation.anchor.exact }}
          </span>
          <span v-if="isOrphaned" class="ink-card-orphan-badge">原文已变动（失锚）</span>
        </div>

        <!-- Inline Busy Pill when regenerating over an existing image -->
        <div v-if="isBusy" class="ink-card-busy-pill" role="status" aria-live="polite">
          <span class="ink-spinner" aria-hidden="true" />
          <span>{{ busyLabel }}</span>
          <InkButton
            variant="ghost"
            size="sm"
            data-ink-action="cancel"
            @click.stop="emit('cancel')"
          >
            取消
          </InkButton>
        </div>

        <!-- Restrained Bottom-Right Candidate Counter -->
        <span class="ink-card-counter-pill" data-ink-counter>
          {{ selectedIndex + 1 }}/{{ annotation.candidates.length }}
        </span>

        <!-- Frosted Glass Hover / Tap Floating Toolbar -->
        <div class="ink-card-toolbar" role="toolbar" aria-label="插图操作栏">
          <template v-if="annotation.candidates.length > 1">
            <button
              type="button"
              class="ink-card-tool-btn"
              data-ink-action="prev-candidate"
              title="上一张候选"
              aria-label="上一张候选"
              @click.stop="stepCandidate(-1)"
            >
              <SvgIcon name="chevron-left" :size="15" />
            </button>
            <span class="ink-card-tool-count">
              {{ selectedIndex + 1 }}/{{ annotation.candidates.length }}
            </span>
            <button
              type="button"
              class="ink-card-tool-btn"
              data-ink-action="next-candidate"
              title="下一张候选"
              aria-label="下一张候选"
              @click.stop="stepCandidate(1)"
            >
              <SvgIcon name="chevron-right" :size="15" />
            </button>
            <span class="ink-card-tool-sep" aria-hidden="true" />
          </template>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="regenerate"
            title="再画一张"
            aria-label="再画一张"
            :disabled="isBusy"
            @click.stop="emit('generate')"
          >
            <SvgIcon name="refresh" :size="15" />
          </button>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="toggle-editor"
            :title="isEditorOpen ? '收起微调' : '改词与换画风'"
            :aria-label="isEditorOpen ? '收起微调' : '改词与换画风'"
            @click.stop="isEditorOpen = !isEditorOpen"
          >
            <SvgIcon name="sliders" :size="15" />
          </button>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="hide-image"
            title="隐藏图片（保留候选）"
            aria-label="隐藏图片"
            @click.stop="hideImage"
          >
            <SvgIcon name="eye-off" :size="15" />
          </button>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="open-lightbox"
            title="全屏灯箱"
            aria-label="全屏灯箱"
            @click.stop="emit('open-lightbox', selectedCandidate.id)"
          >
            <SvgIcon name="expand" :size="15" />
          </button>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="download"
            title="下载原图"
            aria-label="下载原图"
            @click.stop="handleDownload"
          >
            <SvgIcon name="download" :size="15" />
          </button>
        </div>
      </figure>
    </div>

    <!-- Hidden Collapsed State -->
    <div v-else-if="isHidden" class="ink-card-hidden" data-ink-state="hidden">
      <div class="ink-card-hidden-info">
        <div class="ink-card-quote">
          <span class="ink-card-quote-mark" aria-hidden="true" />
          <span class="ink-card-quote-text" :title="annotation.anchor.exact">
            {{ annotation.anchor.exact }}
          </span>
        </div>
        <span class="ink-card-hidden-meta">
          已隐藏 · {{ annotation.candidates.length }} 张候选
        </span>
        <span v-if="isOrphaned" class="ink-card-orphan-badge">原文已变动（失锚）</span>
      </div>
      <div class="ink-card-hidden-actions">
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="show-image"
          @click="showLatestCandidate"
        >
          <SvgIcon name="eye" :size="13" />
          <span>显示图片</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="toggle-editor"
          @click="isEditorOpen = !isEditorOpen"
        >
          <span>{{ isEditorOpen ? '收起草稿' : '展开草稿' }}</span>
        </InkButton>
      </div>
    </div>

    <!-- Compact Ink-Slip Draft State -->
    <div v-else class="ink-card-draft" data-ink-state="draft">
      <div class="ink-card-draft-head">
        <div class="ink-card-quote">
          <span class="ink-card-quote-mark" aria-hidden="true" />
          <span class="ink-card-quote-text" :title="annotation.anchor.exact">
            {{ annotation.anchor.exact }}
          </span>
        </div>
        <div class="ink-card-draft-meta">
          <span v-if="isOrphaned" class="ink-card-orphan-badge">原文已变动（失锚）</span>
          <span class="ink-card-badge ink-card-badge--accent">
            {{ activeProfile?.name || annotation.draft.profileId }}
          </span>
          <span class="ink-card-badge">
            {{ sizePresetLabel }} {{ dimensions.width }}×{{ dimensions.height }}
          </span>
        </div>
      </div>

      <p
        class="ink-card-draft-summary"
        :class="{ 'ink-card-draft-summary--empty': !annotation.draft.basePrompt.trim() }"
      >
        {{ annotation.draft.basePrompt.trim() || '提示词草稿为空，可点击「展开微调」手写或重写提示词。' }}
      </p>

      <div class="ink-card-draft-actions">
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="toggle-editor"
          @click="isEditorOpen = !isEditorOpen"
        >
          <SvgIcon name="sliders" :size="13" />
          <span>{{ isEditorOpen ? '收起微调' : '展开微调' }}</span>
        </InkButton>
        <InkButton
          variant="primary"
          size="sm"
          data-ink-action="generate"
          @click="emit('generate')"
        >
          <SvgIcon name="sparkles" :size="13" />
          <span>生成插图</span>
        </InkButton>
      </div>
    </div>

    <!-- Expandable Structured Fine-Tune Panel -->
    <section
      v-if="isEditorOpen"
      class="ink-card-editor"
      aria-label="插图提示词微调面板"
      data-ink-editor
    >
      <div class="ink-card-editor-grid">
        <InkSelect
          label="模型方案"
          size="sm"
          :model-value="annotation.draft.profileId"
          :options="profileOptions"
          @update:model-value="updateProfile"
        />
        <InkSelect
          label="画风预设"
          size="sm"
          :model-value="effectiveStyleId"
          :options="styleOptions"
          @update:model-value="updateStyle"
        />
      </div>

      <!-- Fixed Aspect Size Selector (Zero LLM size guessing) -->
      <div class="ink-card-size-group">
        <span class="ink-field-label">
          固定画幅（{{ dimensions.width }} × {{ dimensions.height }}）
        </span>
        <div class="ink-card-size-pills" role="group" aria-label="固定画幅">
          <button
            v-for="item in SIZE_OPTIONS"
            :key="item.value"
            type="button"
            class="ink-card-size-pill"
            :class="{
              'ink-card-size-pill--active': annotation.draft.sizePreset === item.value,
            }"
            :data-ink-size="item.value"
            :aria-pressed="annotation.draft.sizePreset === item.value ? 'true' : 'false'"
            @click="updateSizePreset(item.value)"
          >
            {{ item.label }}
          </button>
        </div>

        <div v-if="annotation.draft.sizePreset === 'custom'" class="ink-card-custom-dims">
          <InkInput
            type="number"
            size="sm"
            label="宽度 (px)"
            :min="64"
            :max="2048"
            :step="64"
            :model-value="annotation.draft.customWidth ?? dimensions.width"
            @update:model-value="updateCustomWidth"
          />
          <InkInput
            type="number"
            size="sm"
            label="高度 (px)"
            :min="64"
            :max="2048"
            :step="64"
            :model-value="annotation.draft.customHeight ?? dimensions.height"
            @update:model-value="updateCustomHeight"
          />
        </div>
      </div>

      <!-- Prompts -->
      <InkTextarea
        label="主提示词"
        :rows="3"
        monospace
        placeholder="场景、构图、光线与主体..."
        :model-value="annotation.draft.basePrompt"
        @update:model-value="updateBasePrompt"
      />

      <InkTextarea
        v-if="showNlPrompt"
        label="自然语言描述"
        :rows="2"
        placeholder="补充自然语言画面描述..."
        :model-value="annotation.draft.nlPrompt ?? ''"
        @update:model-value="updateNlPrompt"
      />

      <InkTextarea
        label="负面词覆盖"
        :rows="2"
        monospace
        :disabled="isNaiMedium"
        :hint="
          isNaiMedium
            ? '性能版已锁定官方 Heavy UC'
            : '留空沿用画风负面词'
        "
        placeholder="留空则沿用画风预设负面词..."
        :model-value="annotation.draft.negativeOverride ?? ''"
        @update:model-value="updateNegativeOverride"
      />

      <!-- Character Slots (Static Anchor + Dynamic Override Invariant) -->
      <div v-if="annotation.draft.characters.length > 0" class="ink-card-chars">
        <span class="ink-field-label">角色动态（固定外貌自动保留）</span>
        <div
          v-for="(slot, idx) in annotation.draft.characters"
          :key="`${slot.cardId ?? slot.name}-${idx}`"
          class="ink-card-char-row"
        >
          <div class="ink-card-char-head">
            <span class="ink-card-char-name">
              <SvgIcon name="user" :size="13" />
              <span>@{{ slot.name }}</span>
            </span>
            <span class="ink-card-char-note">
              {{ hasDefaultDynamic(slot) ? '留空回退默认常服' : '描述服装与动作' }}
            </span>
          </div>

          <InkInput
            size="sm"
            placeholder="服装、表情、姿态..."
            :model-value="slot.dynamicOverride ?? ''"
            @update:model-value="(val) => updateCharacterField(idx, 'dynamicOverride', val)"
          />

          <InkInput
            v-if="showCharNegative"
            size="sm"
            placeholder="单角色负面词（可选）"
            :model-value="slot.negative ?? ''"
            @update:model-value="(val) => updateCharacterField(idx, 'negative', val)"
          />
        </div>
      </div>

      <!-- Collapsible Readonly Final Assembled Prompt Preview (Single Source of Truth) -->
      <div class="ink-card-preview-box">
        <button
          type="button"
          class="ink-card-preview-toggle"
          data-ink-action="toggle-preview"
          :aria-expanded="isPreviewOpen ? 'true' : 'false'"
          @click="isPreviewOpen = !isPreviewOpen"
        >
          <span class="ink-card-preview-toggle-left">
            <SvgIcon name="layers" :size="14" />
            <span>最终展开预览（实际发给生图模型）</span>
          </span>
          <SvgIcon
            name="chevron-down"
            :size="14"
            class="ink-card-preview-chevron"
            :class="{ 'ink-card-preview-chevron--open': isPreviewOpen }"
          />
        </button>

        <div v-if="isPreviewOpen && assembledPreview" class="ink-card-preview-body" data-ink-preview>
          <div class="ink-card-preview-section">
            <span class="ink-card-preview-label">Positive</span>
            <pre class="ink-card-preview-code">{{ assembledPreview.positive || '（空）' }}</pre>
          </div>

          <div v-if="assembledPreview.nl !== undefined && assembledPreview.nl !== ''" class="ink-card-preview-section">
            <span class="ink-card-preview-label">NL</span>
            <pre class="ink-card-preview-code">{{ assembledPreview.nl }}</pre>
          </div>

          <div class="ink-card-preview-section">
            <span class="ink-card-preview-label">Negative</span>
            <pre class="ink-card-preview-code">{{ assembledPreview.negative || '（空）' }}</pre>
          </div>

          <div
            v-if="assembledPreview.charCaptions && assembledPreview.charCaptions.length > 0"
            class="ink-card-preview-section"
          >
            <span class="ink-card-preview-label">
              角色分栏 (charCaptions · {{ assembledPreview.charCaptions.length }})
            </span>
            <pre
              v-for="(caption, idx) in assembledPreview.charCaptions"
              :key="idx"
              class="ink-card-preview-code"
            >#{{ idx + 1 }} + {{ caption.positive || '（空）' }}{{ caption.negative ? `\n    - ${caption.negative}` : '' }}</pre>
          </div>
        </div>
      </div>

      <!-- Editor Footer Actions -->
      <div class="ink-card-editor-footer">
        <div class="ink-card-editor-footer-group">
          <InkButton
            variant="secondary"
            size="sm"
            :disabled="isBusy"
            data-ink-action="rerun-prompt"
            @click="emit('rerun-prompt')"
          >
            <SvgIcon name="refresh" :size="13" />
            <span>重写提示词</span>
          </InkButton>
          <InkButton
            variant="danger"
            size="sm"
            data-ink-action="delete"
            @click="handleDelete"
          >
            <SvgIcon name="trash" :size="13" />
            <span>删除标注</span>
          </InkButton>
        </div>

        <div class="ink-card-editor-footer-group">
          <InkButton
            variant="ghost"
            size="sm"
            @click="isEditorOpen = false"
          >
            收起
          </InkButton>
          <InkButton
            variant="primary"
            size="sm"
            :disabled="isBusy"
            data-ink-action="editor-generate"
            @click="emit('generate')"
          >
            <SvgIcon name="sparkles" :size="13" />
            <span>生成插图</span>
          </InkButton>
        </div>
      </div>
    </section>
  </article>
</template>
