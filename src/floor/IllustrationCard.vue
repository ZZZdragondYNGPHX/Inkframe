<script lang="ts">
import type { DriftedUnit } from '../core/anchor';

export interface SemanticDriftInfo {
  matchedText: string;
  retentionScore: number;
  driftedUnits: DriftedUnit[];
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  AnnotationImpact,
  AnnotationRuntimeEntry,
  ImpactDetail,
  ModelProfile,
  SemanticUnitRole,
  SentenceAnnotation,
  SizePreset,
  StylePreset,
  VisualFactCategory,
} from '../core/types';
import { findBoundStylePreset } from '../core/presets';
import { resolveDimensions } from '../core/promptAssemble';
import { summarizeShotSpec } from '../core/director';
import { InkButton, SvgIcon, useConfirm } from '../ui/components';
import type {
  IllustrationStudioAdvancedSection,
  IllustrationStudioTabId,
} from '../ui/studioState';

type CardRuntimeEntry = AnnotationRuntimeEntry & {
  pendingImage?: unknown;
  pendingCandidate?: unknown;
};

const props = withDefaults(
  defineProps<{
    annotation: SentenceAnnotation;
    runtime?: CardRuntimeEntry;
    isOrphaned?: boolean;
    driftInfo?: SemanticDriftInfo | null;
    impact?: AnnotationImpact | null;
    profiles: ModelProfile[];
    stylePresets: StylePreset[];
  }>(),
  {
    isOrphaned: false,
    driftInfo: null,
    impact: null,
  },
);

const emit = defineEmits<{
  generate: [options?: { retrySave?: boolean }];
  'rerun-prompt': [options?: { retrySave?: boolean }];
  'sync-and-rerun': [];
  'dismiss-drift': [];
  cancel: [];
  delete: [];
  'select-candidate': [candidateId: string | null];
  'open-lightbox': [candidateId?: string | null];
  'open-studio': [
    options?: {
      initialTab?: IllustrationStudioTabId;
      openSection?: IllustrationStudioAdvancedSection;
    },
  ];
  'set-scene-anchor': [imagePath: string];
  'start-edit-candidate': [candidateId: string];
  'open-storyboard': [candidateId?: string];
  'open-continuity': [];
  'jump-to-message': [messageId: number];
}>();

const SEMANTIC_ROLE_LABELS: Record<SemanticUnitRole, string> = {
  subject: '主体',
  action: '动作',
  object: '客体',
  state: '状态',
  setting: '环境',
};

const FACT_FIELD_LABELS: Record<VisualFactCategory | 'owner' | 'reference', string> = {
  wardrobe: '服装',
  hair: '发型',
  condition: '状态',
  held_item: '持有物',
  location: '地点',
  time_of_day: '时间',
  weather: '天气',
  lighting: '光线',
  atmosphere: '氛围',
  prop: '道具',
  owner: '归属',
  reference: '参考图',
};

const SIZE_LABELS: Record<SizePreset, string> = {
  portrait: '竖',
  landscape: '横',
  square: '方',
  custom: '自定义',
};

const showDriftBanner = computed(() => Boolean(props.driftInfo && !props.isOrphaned));

const { confirm } = useConfirm();
const controlsVisible = ref(false);
const moreMenuOpen = ref(false);
const galleryImgRef = ref<HTMLImageElement | null>(null);
const moreTriggerRef = ref<HTMLButtonElement | null>(null);
const moreMenuRef = ref<HTMLDivElement | null>(null);

const activeProfile = computed<ModelProfile | undefined>(() =>
  props.profiles.find((profile) => profile.id === props.annotation.draft.profileId),
);

const boundStyle = computed<StylePreset | undefined>(() =>
  activeProfile.value
    ? findBoundStylePreset({ stylePresets: props.stylePresets }, activeProfile.value)
    : undefined,
);

const profileStyleBadgeText = computed(() => {
  const profileName = activeProfile.value?.name || props.annotation.draft.profileId;
  return boundStyle.value ? `${profileName} · ${boundStyle.value.name}` : profileName;
});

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

const sizePresetLabel = computed(() => SIZE_LABELS[props.annotation.draft.sizePreset] ?? '竖');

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
const isEmptyDraft = computed<boolean>(
  () =>
    !props.annotation.draft.basePrompt.trim() &&
    !(props.annotation.draft.nlPrompt ?? '').trim(),
);
const isRetryPromptSave = computed<boolean>(
  () =>
    props.runtime?.phase === 'error' &&
    props.runtime?.failedPhase === 'prompting' &&
    props.runtime?.retryPromptSave === true,
);

const busyPhase = computed<'prompting' | 'queued' | 'generating' | 'saving' | null>(() => {
  const entry = props.runtime;
  if (!entry) return null;
  const phase = entry.phase;
  if (phase === 'saving') return 'saving';
  if (phase === 'prompting') return 'prompting';
  if (phase === 'queued' || phase === 'generating') {
    if (entry.pendingImage || entry.pendingCandidate) return 'saving';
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
  if (busyPhase.value === 'saving') return '保存中…';
  return '';
});

const shotSummary = computed(() =>
  props.annotation.draft.shot ? summarizeShotSpec(props.annotation.draft.shot) : '',
);

const selectedCritiqueHasFail = computed<boolean>(() =>
  Boolean(selectedCandidate.value?.critique?.findings.some((item) => item.status === 'fail')),
);

function formatFactField(field: string): string {
  if (Object.hasOwn(FACT_FIELD_LABELS, field)) {
    return FACT_FIELD_LABELS[field as keyof typeof FACT_FIELD_LABELS];
  }
  return field;
}

function formatImpactReasonText(reason: ImpactDetail): string {
  if (reason.reason === 'fact_cleared') return '已清除';
  if (reason.reason === 'fact_transferred') return `转交给 ${reason.currentValue ?? '他人'}`;
  if (reason.reason === 'reference_missing') return '参考图失效';
  if (reason.reason === 'history_diverged') return '分支变动';
  if (reason.currentValue) return `${reason.previousValue} → ${reason.currentValue}`;
  return reason.previousValue;
}

function closeMoreMenu(): void {
  moreMenuOpen.value = false;
}

function toggleMoreMenu(): void {
  moreMenuOpen.value = !moreMenuOpen.value;
}

function handleImageClick(): void {
  if (moreMenuOpen.value) {
    moreMenuOpen.value = false;
    return;
  }
  controlsVisible.value = !controlsVisible.value;
}

function isEventInsideElement(event: Event, el: HTMLElement | null): boolean {
  if (!el) return false;
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.includes(el)) return true;
  const target = event.target as Node | null;
  return target !== null && el.contains(target);
}

function handleDocumentPointerDown(event: Event): void {
  if (!moreMenuOpen.value) return;
  if (
    isEventInsideElement(event, moreMenuRef.value) ||
    isEventInsideElement(event, moreTriggerRef.value) ||
    isEventInsideElement(event, galleryImgRef.value)
  ) {
    return;
  }
  moreMenuOpen.value = false;
}

function handleDocumentClick(event: Event): void {
  if (!moreMenuOpen.value) return;
  if (
    isEventInsideElement(event, moreMenuRef.value) ||
    isEventInsideElement(event, moreTriggerRef.value)
  ) {
    return;
  }
  moreMenuOpen.value = false;
}

function handleDocumentKeyDown(event: KeyboardEvent): void {
  if (!moreMenuOpen.value) return;
  if (event.key === 'Escape') {
    moreMenuOpen.value = false;
    moreTriggerRef.value?.focus();
  }
}

let docListenersAttached = false;

function detachMoreMenuListeners(): void {
  if (!docListenersAttached || typeof document === 'undefined') return;
  document.removeEventListener('pointerdown', handleDocumentPointerDown, true);
  document.removeEventListener('click', handleDocumentClick, false);
  document.removeEventListener('keydown', handleDocumentKeyDown);
  docListenersAttached = false;
}

function attachMoreMenuListeners(): void {
  if (docListenersAttached || typeof document === 'undefined') return;
  document.addEventListener('pointerdown', handleDocumentPointerDown, true);
  document.addEventListener('click', handleDocumentClick, false);
  document.addEventListener('keydown', handleDocumentKeyDown);
  docListenersAttached = true;
}

watch(moreMenuOpen, (open) => {
  if (open) {
    attachMoreMenuListeners();
  } else {
    detachMoreMenuListeners();
  }
});

watch(
  () => selectedCandidate.value?.id ?? null,
  (candidateId) => {
    if (!candidateId) {
      moreMenuOpen.value = false;
    }
  },
);

onBeforeUnmount(() => {
  detachMoreMenuListeners();
});

function openCritiqueStudio(): void {
  closeMoreMenu();
  emit('open-studio', { initialTab: 'advanced', openSection: 'critique' });
}

function handleOpenStoryboard(): void {
  if (!selectedCandidate.value) return;
  closeMoreMenu();
  emit('open-storyboard', selectedCandidate.value.id);
}

function handleStartEditCandidate(): void {
  if (!selectedCandidate.value) return;
  closeMoreMenu();
  emit('start-edit-candidate', selectedCandidate.value.id);
}

function handleSetSceneAnchor(): void {
  if (!selectedCandidate.value) return;
  closeMoreMenu();
  emit('set-scene-anchor', selectedCandidate.value.path);
}

function handleRegenerate(): void {
  closeMoreMenu();
  emit('generate');
}

function handleOpenStudioFromToolbar(): void {
  closeMoreMenu();
  emit('open-studio');
}

function handleOpenLightbox(): void {
  if (!selectedCandidate.value) return;
  closeMoreMenu();
  emit('open-lightbox', selectedCandidate.value.id);
}

function stepCandidate(delta: 1 | -1): void {
  closeMoreMenu();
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
  closeMoreMenu();
  controlsVisible.value = false;
  emit('select-candidate', null);
}

function handleRetry(): void {
  const failedPhase = props.runtime?.failedPhase;
  if (failedPhase === 'prompting') {
    if (props.runtime?.retryPromptSave === true) {
      emit('rerun-prompt', { retrySave: true });
    } else {
      emit('rerun-prompt');
    }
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
  if (isEmptyDraft.value && !hasCandidates.value) {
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
  closeMoreMenu();
  const candidate = selectedCandidate.value;
  if (!candidate || typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = candidate.path;
  link.download = candidate.path.split('/').pop() || `sceneweave-${candidate.id}.png`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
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
          data-ink-action="open-studio"
          @click="emit('open-studio')"
        >
          <SvgIcon name="sliders" :size="13" />
          <span>打开工坊</span>
        </InkButton>
      </div>
    </div>

    <!-- Cross-Floor Visual Ripple Impact Banner -->
    <div
      v-if="impact"
      class="ink-card-impact-banner"
      :class="{ 'ink-card-impact-banner--high': impact.severity === 'high' }"
      data-ink-impact-banner
      role="status"
    >
      <div class="ink-card-drift-body">
        <SvgIcon name="git-branch" :size="15" class="ink-card-drift-icon" />
        <div class="ink-card-drift-content">
          <span class="ink-card-drift-title">{{ impact.summary }}</span>
          <div v-if="impact.reasons.length > 0" class="ink-card-drift-tags">
            <span
              v-for="(reason, idx) in impact.reasons"
              :key="`${reason.factId}-${idx}`"
              class="ink-card-drift-tag ink-card-impact-tag"
              :class="{
                'ink-card-drift-tag--negated':
                  reason.reason === 'fact_cleared' || reason.reason === 'reference_missing',
              }"
            >
              <span class="ink-card-drift-tag-role">
                {{ reason.entityLabel }}·{{ formatFactField(reason.field) }}
              </span>
              <span class="ink-card-drift-tag-text" :title="formatImpactReasonText(reason)">
                {{ formatImpactReasonText(reason) }}
              </span>
              <button
                v-if="reason.sourceMessageId !== undefined"
                type="button"
                class="ink-card-impact-source-btn"
                data-ink-action="jump-to-message"
                :data-ink-source-message="reason.sourceMessageId"
                @click="emit('jump-to-message', reason.sourceMessageId!)"
              >
                查看第 {{ reason.sourceMessageId }} 楼来源
              </button>
            </span>
          </div>
        </div>
      </div>
      <div class="ink-card-drift-actions">
        <InkButton
          variant="secondary"
          size="sm"
          :disabled="isBusy"
          data-ink-action="impact-rerun"
          @click="emit('rerun-prompt')"
        >
          <SvgIcon name="refresh" :size="13" />
          <span>按最新视觉状态重写词</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="open-continuity"
          @click="emit('open-continuity')"
        >
          <SvgIcon name="book" :size="13" />
          <span>打开视觉账本</span>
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
          {{ profileStyleBadgeText }} · {{ dimensions.width }}×{{ dimensions.height }}
        </span>
      </div>

      <div class="ink-card-skeleton-footer">
        <InkButton
          v-if="busyPhase !== 'saving'"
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
      :class="{
        'ink-card-gallery--controls-visible': controlsVisible,
        'ink-card-gallery--menu-open': moreMenuOpen,
      }"
      data-ink-state="ready"
    >
      <figure class="ink-card-gallery-figure">
        <img
          ref="galleryImgRef"
          class="ink-card-gallery-img"
          :src="selectedCandidate.path"
          :alt="annotation.anchor.exact"
          loading="lazy"
          @click.stop="handleImageClick"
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
            v-if="busyPhase !== 'saving'"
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

        <!-- Frosted Glass Hover / Tap Floating Toolbar + Compact More Menu -->
        <div class="ink-card-toolbar-wrap" @click.stop>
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
              @click.stop="handleRegenerate"
            >
              <SvgIcon name="refresh" :size="15" />
            </button>

            <button
              type="button"
              class="ink-card-tool-btn"
              data-ink-action="open-studio"
              title="打开单图工坊"
              aria-label="打开单图工坊"
              @click.stop="handleOpenStudioFromToolbar"
            >
              <SvgIcon name="sliders" :size="15" />
            </button>

            <button
              type="button"
              class="ink-card-tool-btn"
              data-ink-action="open-lightbox"
              title="全屏灯箱"
              aria-label="全屏灯箱"
              @click.stop="handleOpenLightbox"
            >
              <SvgIcon name="expand" :size="15" />
            </button>

            <button
              ref="moreTriggerRef"
              type="button"
              class="ink-card-tool-btn"
              :class="{
                'ink-card-tool-btn--active': moreMenuOpen,
                'ink-card-tool-btn--alert': selectedCritiqueHasFail,
              }"
              data-ink-action="toggle-more-menu"
              title="更多操作"
              aria-label="更多操作"
              aria-haspopup="menu"
              :aria-expanded="moreMenuOpen ? 'true' : 'false'"
              @click.stop="toggleMoreMenu"
            >
              <SvgIcon name="more-horizontal" :size="15" />
            </button>
          </div>

          <div
            v-if="moreMenuOpen"
            ref="moreMenuRef"
            class="ink-card-more-menu"
            role="menu"
            aria-label="更多插图操作"
            @click.stop
          >
            <button
              type="button"
              class="ink-card-more-item"
              :class="{ 'ink-card-more-item--alert': selectedCritiqueHasFail }"
              role="menuitem"
              data-ink-action="open-critique"
              @click.stop="openCritiqueStudio"
            >
              <SvgIcon name="shield-check" :size="14" />
              <span class="ink-card-more-label">视觉质检</span>
              <span v-if="selectedCritiqueHasFail" class="ink-card-more-dot" aria-hidden="true" />
            </button>

            <button
              type="button"
              class="ink-card-more-item"
              role="menuitem"
              data-ink-action="open-storyboard"
              @click.stop="handleOpenStoryboard"
            >
              <SvgIcon name="layout" :size="14" />
              <span class="ink-card-more-label">编为分镜</span>
            </button>

            <button
              type="button"
              class="ink-card-more-item"
              role="menuitem"
              data-ink-action="start-edit-candidate"
              @click.stop="handleStartEditCandidate"
            >
              <SvgIcon name="wand" :size="14" />
              <span class="ink-card-more-label">基于此图修改</span>
            </button>

            <button
              type="button"
              class="ink-card-more-item"
              role="menuitem"
              data-ink-action="set-scene-anchor"
              @click.stop="handleSetSceneAnchor"
            >
              <SvgIcon name="pin" :size="14" />
              <span class="ink-card-more-label">设为本场基准</span>
            </button>

            <div class="ink-card-more-sep" role="separator" />

            <button
              type="button"
              class="ink-card-more-item"
              role="menuitem"
              data-ink-action="download"
              @click.stop="handleDownload"
            >
              <SvgIcon name="download" :size="14" />
              <span class="ink-card-more-label">下载原图</span>
            </button>

            <button
              type="button"
              class="ink-card-more-item"
              role="menuitem"
              data-ink-action="hide-image"
              @click.stop="hideImage"
            >
              <SvgIcon name="eye-off" :size="14" />
              <span class="ink-card-more-label">隐藏图片</span>
            </button>
          </div>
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
          data-ink-action="open-studio"
          @click="emit('open-studio')"
        >
          <SvgIcon name="sliders" :size="13" />
          <span>打开工坊</span>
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
          <span class="ink-card-badge ink-card-badge--accent" data-ink-draft-profile-style>
            {{ profileStyleBadgeText }}
          </span>
          <span class="ink-card-badge">
            {{ sizePresetLabel }} {{ dimensions.width }}×{{ dimensions.height }}
          </span>
        </div>
      </div>

      <div v-if="shotSummary" class="ink-card-shot-strip" data-ink-shot-summary>
        <SvgIcon name="compass" :size="12" />
        <span>{{ shotSummary }}</span>
      </div>

      <p
        class="ink-card-draft-summary"
        :class="{ 'ink-card-draft-summary--empty': isEmptyDraft }"
      >
        {{
          isEmptyDraft
            ? '提示词草稿为空，可直接重新生成提示词，或点击「打开工坊」手写。'
            : (annotation.draft.basePrompt.trim() || (annotation.draft.nlPrompt ?? '').trim())
        }}
      </p>

      <div class="ink-card-draft-actions">
        <InkButton
          v-if="isEmptyDraft"
          variant="ghost"
          size="sm"
          data-ink-action="draft-delete"
          @click="handleDelete"
        >
          <SvgIcon name="trash" :size="13" />
          <span>删除</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="open-studio"
          @click="emit('open-studio')"
        >
          <SvgIcon name="sliders" :size="13" />
          <span>打开工坊</span>
        </InkButton>
        <InkButton
          v-if="isEmptyDraft"
          variant="primary"
          size="sm"
          :disabled="isBusy"
          data-ink-action="draft-rerun-prompt"
          @click="isRetryPromptSave ? handleRetry() : emit('rerun-prompt')"
        >
          <SvgIcon name="refresh" :size="13" />
          <span>{{ isRetryPromptSave ? '重试保存' : '生成提示词' }}</span>
        </InkButton>
        <InkButton
          v-else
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
  </article>
</template>
