<script setup lang="ts">
import { computed } from 'vue';
import { findBoundStylePreset } from '../core/presets';
import { renderStoryboardSvg, storyboardImageSize } from '../core/storyboard';
import type {
  AnnotationRuntimeEntry,
  ImageDimensions,
  ModelProfile,
  SentenceAnnotation,
  StoryboardPage,
  StoryboardTemplateId,
  StylePreset,
} from '../core/types';
import type { PendingComicPlanMeta } from '../state/runtime';
import { InkButton, SvgIcon, useConfirm } from '../ui/components';
import { resolvedThemeRef } from '../ui/shadow';

const TEMPLATE_LABELS: Record<StoryboardTemplateId, string> = {
  'ln-spread': '轻小说插页',
  'duet-split': '双镜对照',
  'hero-inset': '主镜加细节',
  'comic-triptych': '上二下通栏',
  'comic-quad': '经典四格页',
  'four-koma': '四格条漫',
};

type PanelRuntimeEntry = AnnotationRuntimeEntry & {
  storyboardPageId?: string;
  pendingImage?: unknown;
  pendingCandidate?: unknown;
};

const props = withDefaults(
  defineProps<{
    planningMeta?: PendingComicPlanMeta | null;
    planningPhase?: 'queued' | 'prompting' | 'saving' | null;
    page?: StoryboardPage | null;
    panelAnnotations?: SentenceAnnotation[];
    panelRuntimes?: Readonly<Record<string, PanelRuntimeEntry | undefined>>;
    batchActive?: boolean;
    profiles?: ModelProfile[];
    stylePresets?: StylePreset[];
  }>(),
  {
    planningMeta: null,
    planningPhase: null,
    page: null,
    panelAnnotations: () => [],
    panelRuntimes: () => ({}),
    batchActive: false,
    profiles: () => [],
    stylePresets: () => [],
  },
);

const emit = defineEmits<{
  'cancel-planning': [];
  'open-studio': [];
  'view-fullscreen': [];
  'open-panel-lightbox': [annotationId: string, candidateId?: string | null];
  'generate-next-panel': [];
  'cancel-storyboard': [];
  'generate-missing': [];
  'delete-page': [];
}>();

const { confirm } = useConfirm();

const planningTitleText = computed(() => {
  if (props.planningPhase === 'saving') return '保存中…';
  if (props.planningPhase === 'queued') return '排队拆镜中…';
  return '拆镜中…';
});

const templateLabel = computed(() =>
  props.page ? TEMPLATE_LABELS[props.page.template] ?? props.page.template : '',
);

const resolvedProfileAndStyle = computed(() => {
  const firstAnn = props.panelAnnotations[0];
  const profileId = props.page?.profileId ?? firstAnn?.draft.profileId ?? '';
  const matchedProfile = props.profiles.find((p) => p.id === profileId);
  const profileName = matchedProfile?.name ?? profileId;
  const styleName = matchedProfile
    ? findBoundStylePreset({ stylePresets: props.stylePresets }, matchedProfile)?.name ?? ''
    : '';
  return { profileName, styleName };
});

const configBadgeText = computed(() => {
  const { profileName, styleName } = resolvedProfileAndStyle.value;
  if (profileName && styleName) return `${profileName} · ${styleName}`;
  return profileName || styleName || '';
});

const planningConfigText = computed(() => {
  const meta = props.planningMeta;
  if (!meta) return '';
  if (meta.profileName && meta.styleName) return `${meta.profileName} · ${meta.styleName}`;
  return meta.profileName || meta.styleName || '';
});

const planningExcerptPreview = computed(() => {
  const raw = props.planningMeta?.excerpt?.replace(/\s+/g, ' ').trim() ?? '';
  if (!raw) return '';
  return raw.length > 120 ? `${raw.slice(0, 120)}…` : raw;
});

const annotationById = computed(() => {
  const map = new Map<string, SentenceAnnotation>();
  for (const ann of props.panelAnnotations) {
    map.set(ann.id, ann);
  }
  return map;
});

const totalPanels = computed(() => props.page?.panels.length ?? 0);
const donePanels = computed(
  () => props.page?.panels.filter((panel) => Boolean(panel.imagePath)).length ?? 0,
);
const missingCount = computed(
  () =>
    props.page?.panels.filter((panel) =>
      Boolean(panel.annotationId && !panel.imagePath && annotationById.value.has(panel.annotationId)),
    ).length ?? 0,
);

function busyPhaseFor(
  annotationId: string,
): 'prompting' | 'queued' | 'generating' | 'saving' | null {
  const entry = props.panelRuntimes[annotationId];
  if (!entry) return null;
  const phase = entry.phase;
  if (phase === 'saving') return 'saving';
  if (phase === 'prompting') return 'prompting';
  if (phase === 'queued' || phase === 'generating') {
    if (entry.pendingImage || entry.pendingCandidate) return 'saving';
    return phase;
  }
  return null;
}

function isRuntimeRetrySave(runtime?: PanelRuntimeEntry): boolean {
  return Boolean(
    runtime?.phase === 'error' &&
      (runtime.failedPhase === 'saving' || runtime.pendingImage || runtime.pendingCandidate),
  );
}

function isOwnedRuntime(entry: PanelRuntimeEntry, annotation: SentenceAnnotation): boolean {
  const pageId = props.page?.id;
  if (!pageId) return false;
  if (entry.storyboardPageId !== undefined) {
    return entry.storyboardPageId === pageId;
  }
  return annotation.comicPageId === pageId;
}

const anyPanelBusy = computed(
  () =>
    props.batchActive ||
    props.panelAnnotations.some((ann) => {
      const entry = props.panelRuntimes[ann.id];
      return Boolean(entry && isOwnedRuntime(entry, ann) && busyPhaseFor(ann.id) !== null);
    }),
);

const hasCancellableBusy = computed(
  () =>
    props.batchActive ||
    props.panelAnnotations.some((ann) => {
      const entry = props.panelRuntimes[ann.id];
      if (!entry || !isOwnedRuntime(entry, ann)) return false;
      const p = busyPhaseFor(ann.id);
      return p === 'prompting' || p === 'queued' || p === 'generating';
    }),
);

const nextMissingPanel = computed<{
  panelIndex: number;
  annotationId: string;
  retrySave: boolean;
} | null>(() => {
  const panels = props.page?.panels;
  if (!panels) return null;
  for (let panelIndex = 0; panelIndex < panels.length; panelIndex += 1) {
    const panel = panels[panelIndex]!;
    if (!panel.annotationId || panel.imagePath) continue;
    if (!annotationById.value.has(panel.annotationId)) continue;
    const runtime = props.panelRuntimes[panel.annotationId];
    if (runtime && runtime.phase !== 'error') continue;
    return {
      panelIndex,
      annotationId: panel.annotationId,
      retrySave: isRuntimeRetrySave(runtime),
    };
  }
  return null;
});

const progressState = computed<'busy' | 'done' | 'pending'>(() => {
  if (anyPanelBusy.value) return 'busy';
  if (totalPanels.value > 0 && donePanels.value >= totalPanels.value) return 'done';
  return 'pending';
});

const progressLabel = computed(() => {
  if (anyPanelBusy.value) return `生图中… (${donePanels.value}/${totalPanels.value})`;
  if (totalPanels.value > 0 && donePanels.value >= totalPanels.value) {
    return `${donePanels.value}/${totalPanels.value} 已完成`;
  }
  return `${donePanels.value}/${totalPanels.value} 待生图`;
});

const generateMissingLabel = computed(() =>
  donePanels.value === 0
    ? `生成 (${missingCount.value})`
    : `补图 (${missingCount.value})`,
);

const imageSizesMap = computed<Record<string, ImageDimensions>>(() => {
  const map: Record<string, ImageDimensions> = {};
  for (const ann of props.panelAnnotations) {
    for (const cand of ann.candidates) {
      if (!cand.path || map[cand.path]) continue;
      const size = storyboardImageSize(cand);
      if (size) map[cand.path] = size;
    }
  }
  for (const panel of props.page?.panels ?? []) {
    if (!panel.imagePath || map[panel.imagePath]) continue;
    const size = storyboardImageSize(panel.imageSize);
    if (size) map[panel.imagePath] = size;
  }
  return map;
});

const previewSvg = computed(() => {
  if (!props.page) return '';
  return renderStoryboardSvg(props.page, {
    theme: resolvedThemeRef.value === 'dark' ? 'ink' : 'paper',
    imageSizes: imageSizesMap.value,
  });
});

function handlePreviewClick(event: MouseEvent): void {
  const target = event.target as Element | null;
  const panelGroup = target?.closest?.('[data-panel-index]');
  if (panelGroup && props.page) {
    const idx = Number(panelGroup.getAttribute('data-panel-index'));
    if (Number.isSafeInteger(idx) && idx >= 0 && idx < props.page.panels.length) {
      const panel = props.page.panels[idx];
      if (panel?.imagePath && panel.annotationId && annotationById.value.has(panel.annotationId)) {
        emit('open-panel-lightbox', panel.annotationId, panel.candidateId ?? null);
        return;
      }
    }
  }
  emit('view-fullscreen');
}

async function handleDeletePage(): Promise<void> {
  if (!props.page) return;
  const title = props.page.title || '漫画页';
  const accepted = await confirm({
    title: '删除漫画页',
    message: `确定删除「${title}」及其专属草稿？`,
    confirmText: '删除',
    cancelText: '取消',
    danger: true,
  });
  if (accepted) {
    emit('delete-page');
  }
}
</script>

<template>
  <!-- View 1: Planning Skeleton Card -->
  <article
    v-if="planningMeta"
    class="ink-card ink-comic-card ink-comic-card--planning"
    data-ink-comic-state="planning"
    :data-ink-comic-planning-phase="planningPhase || 'prompting'"
    role="status"
    aria-live="polite"
  >
    <div class="ink-comic-planning-head">
      <div class="ink-comic-planning-title-wrap">
        <span class="ink-comic-planning-orb" aria-hidden="true">
          <SvgIcon name="layout" :size="16" />
        </span>
        <div class="ink-comic-planning-heading">
          <span class="ink-comic-planning-title">
            {{ planningTitleText }}
          </span>
          <span v-if="planningConfigText" class="ink-card-badge ink-card-badge--accent">
            {{ planningConfigText }}
          </span>
        </div>
      </div>
      <InkButton
        v-if="planningPhase !== 'saving'"
        variant="secondary"
        size="sm"
        data-ink-action="cancel-planning"
        @click="emit('cancel-planning')"
      >
        <SvgIcon name="x-circle" :size="13" />
        <span>取消</span>
      </InkButton>
    </div>

    <p v-if="planningExcerptPreview" class="ink-comic-planning-excerpt">
      {{ planningExcerptPreview }}
    </p>
  </article>

  <!-- View 2: Saved Comic Page Aggregate Card (Plan A: Wide Reading + Fullscreen + Panel Lightbox) -->
  <article
    v-else-if="page"
    class="ink-card ink-comic-card"
    data-ink-comic-state="ready"
    :data-ink-comic-page-id="page.id"
  >
    <header class="ink-comic-head">
      <div class="ink-comic-title-row">
        <span class="ink-comic-title-icon" aria-hidden="true">
          <SvgIcon name="layout" :size="15" />
        </span>
        <h3 class="ink-comic-title">{{ page.title || '漫画分镜页' }}</h3>
      </div>

      <div class="ink-comic-badges">
        <span class="ink-card-badge" data-ink-comic-template-badge>
          {{ totalPanels }}格 · {{ templateLabel }}
        </span>
        <span
          v-if="configBadgeText"
          class="ink-card-badge ink-card-badge--accent"
          data-ink-comic-config-badge
        >
          {{ configBadgeText }}
        </span>
        <span
          class="ink-card-badge ink-comic-progress"
          :class="`ink-comic-progress--${progressState}`"
          data-ink-comic-progress
        >
          {{ progressLabel }}
        </span>
      </div>
    </header>

    <div
      class="ink-comic-preview"
      role="button"
      tabindex="0"
      title="点击已出图画格看原图，点击其他区域全屏阅读"
      aria-label="全屏阅读漫画页"
      data-ink-comic-preview
      @click="handlePreviewClick"
      @keydown.enter.prevent="emit('view-fullscreen')"
      @keydown.space.prevent="emit('view-fullscreen')"
    >
      <div class="ink-comic-preview-svg" v-html="previewSvg" />
    </div>

    <div class="ink-comic-actions">
      <div class="ink-comic-actions-main">
        <InkButton
          variant="primary"
          size="sm"
          data-ink-action="open-comic-studio"
          @click="emit('open-studio')"
        >
          <SvgIcon name="layout" :size="13" />
          <span>打开工坊</span>
        </InkButton>

        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="view-comic-fullscreen"
          @click="emit('view-fullscreen')"
        >
          <SvgIcon name="expand" :size="13" />
          <span>全屏</span>
        </InkButton>

        <template v-if="anyPanelBusy">
          <InkButton
            v-if="hasCancellableBusy"
            variant="secondary"
            size="sm"
            data-ink-action="cancel-storyboard"
            @click="emit('cancel-storyboard')"
          >
            <SvgIcon name="x-circle" :size="13" />
            <span>停止</span>
          </InkButton>

          <InkButton
            v-else
            variant="secondary"
            size="sm"
            loading
            disabled
            data-ink-action="saving-storyboard"
          >
            <span>保存中…</span>
          </InkButton>
        </template>

        <template v-else-if="missingCount > 0">
          <InkButton
            v-if="nextMissingPanel"
            variant="secondary"
            size="sm"
            data-ink-action="generate-next-panel"
            @click="emit('generate-next-panel')"
          >
            <SvgIcon :name="nextMissingPanel.retrySave ? 'refresh' : 'sparkles'" :size="13" />
            <span>{{
              nextMissingPanel.retrySave
                ? `重试格 ${nextMissingPanel.panelIndex + 1}`
                : `生第 ${nextMissingPanel.panelIndex + 1} 格`
            }}</span>
          </InkButton>

          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="generate-missing"
            @click="emit('generate-missing')"
          >
            <SvgIcon name="sparkles" :size="13" />
            <span>{{ generateMissingLabel }}</span>
          </InkButton>
        </template>
      </div>

      <InkButton
        variant="ghost"
        size="sm"
        data-ink-action="delete-comic-page"
        @click="handleDeletePage"
      >
        <SvgIcon name="trash" :size="13" />
        <span>删除</span>
      </InkButton>
    </div>
  </article>
</template>
