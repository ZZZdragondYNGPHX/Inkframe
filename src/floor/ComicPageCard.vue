<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { findBoundStylePreset } from '../core/presets';
import { renderStoryboardSvg, storyboardImageSize } from '../core/storyboard';
import type {
  AnnotationRuntimeEntry,
  ImageDimensions,
  ModelProfile,
  PromptDraft,
  SentenceAnnotation,
  StoryboardPage,
  StoryboardTemplateId,
  StylePreset,
} from '../core/types';
import type { PendingComicPlanMeta } from '../state/runtime';
import { InkButton, InkTextarea, SvgIcon, useConfirm, useToast } from '../ui/components';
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
    planningPhase?: 'prompting' | 'saving' | null;
    page?: StoryboardPage | null;
    panelAnnotations?: SentenceAnnotation[];
    panelRuntimes?: Readonly<Record<string, PanelRuntimeEntry | undefined>>;
    batchActive?: boolean;
    profiles?: ModelProfile[];
    stylePresets?: StylePreset[];
    onSavePanelDraft?: (annotationId: string, patch: Partial<PromptDraft>) => Promise<void> | void;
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
    onSavePanelDraft: undefined,
  },
);

const emit = defineEmits<{
  'cancel-planning': [];
  'open-studio': [];
  'generate-next-panel': [];
  'cancel-storyboard': [];
  'generate-missing': [];
  'generate-panel': [annotationId: string, options?: { retrySave?: boolean }];
  'rerun-panel-prompt': [annotationId: string];
  'update-panel-draft': [annotationId: string, patch: Partial<PromptDraft>];
  'cancel-panel': [annotationId: string];
  'delete-page': [];
}>();

const { confirm } = useConfirm();
const toast = useToast();
const panelsOpen = ref(false);
const localPrompts = reactive<Record<string, string>>({});
const dirtyPrompts = reactive<Record<string, boolean>>({});
const savingPrompts = reactive<Record<string, boolean>>({});

watch(
  () => props.panelAnnotations.map((ann) => `${ann.id}::${ann.draft.basePrompt}`).join('\0'),
  () => {
    const activeIds = new Set<string>();
    for (const ann of props.panelAnnotations) {
      activeIds.add(ann.id);
      if (!dirtyPrompts[ann.id]) {
        localPrompts[ann.id] = ann.draft.basePrompt;
      }
    }
    for (const id of Object.keys(localPrompts)) {
      if (!activeIds.has(id)) {
        delete localPrompts[id];
        delete dirtyPrompts[id];
        delete savingPrompts[id];
      }
    }
  },
  { immediate: true },
);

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

interface PanelRowItem {
  panelId: string;
  panelIndex: number;
  annotation: SentenceAnnotation;
  quote: string;
  hasImage: boolean;
  runtime?: PanelRuntimeEntry;
  busyPhase: 'prompting' | 'queued' | 'generating' | 'saving' | null;
  isForeignBusy: boolean;
}

const panelRows = computed<PanelRowItem[]>(() => {
  if (!props.page) return [];
  const rows: PanelRowItem[] = [];
  const seen = new Set<string>();
  props.page.panels.forEach((panel, idx) => {
    if (!panel.annotationId) return;
    const ann = annotationById.value.get(panel.annotationId);
    if (!ann || seen.has(ann.id)) return;
    seen.add(ann.id);
    const runtime = props.panelRuntimes[ann.id];
    const busyPhase = busyPhaseFor(ann.id);
    rows.push({
      panelId: panel.id,
      panelIndex: idx,
      annotation: ann,
      quote: panel.quote || ann.anchor.exact,
      hasImage: Boolean(panel.imagePath),
      runtime,
      busyPhase,
      isForeignBusy: busyPhase !== null && Boolean(runtime && !isOwnedRuntime(runtime, ann)),
    });
  });
  return rows;
});

function isPanelRetrySave(item: PanelRowItem): boolean {
  return isRuntimeRetrySave(item.runtime);
}

function panelStatusLabel(item: PanelRowItem): string {
  if (item.isForeignBusy) return '他页生图中…';
  if (item.busyPhase === 'prompting') return '写词中…';
  if (item.busyPhase === 'queued') {
    const pos = item.runtime?.queuePosition;
    return typeof pos === 'number' && pos > 0 ? `排队 #${pos}` : '排队中…';
  }
  if (item.busyPhase === 'generating') return '生图中…';
  if (item.busyPhase === 'saving') return '保存中…';
  if (item.runtime?.phase === 'error') return '失败';
  return item.hasImage ? '已出图' : '待生图';
}

function handlePromptInput(annotation: SentenceAnnotation, value: string): void {
  localPrompts[annotation.id] = value;
  dirtyPrompts[annotation.id] = value !== annotation.draft.basePrompt;
}

async function handleSavePanelPrompt(annotation: SentenceAnnotation): Promise<void> {
  const id = annotation.id;
  if (savingPrompts[id]) return;
  const nextPrompt = localPrompts[id] ?? annotation.draft.basePrompt;
  if (!props.onSavePanelDraft) {
    dirtyPrompts[id] = false;
    emit('update-panel-draft', id, { basePrompt: nextPrompt });
    return;
  }
  savingPrompts[id] = true;
  try {
    await props.onSavePanelDraft(id, { basePrompt: nextPrompt });
    if ((localPrompts[id] ?? annotation.draft.basePrompt) === nextPrompt) {
      dirtyPrompts[id] = false;
    }
  } catch (error) {
    dirtyPrompts[id] = true;
    toast.error(error instanceof Error ? error.message : String(error));
  } finally {
    savingPrompts[id] = false;
  }
}

function handleGeneratePanelClick(item: PanelRowItem): void {
  if (props.batchActive) return;
  if (isPanelRetrySave(item)) {
    emit('generate-panel', item.annotation.id, { retrySave: true });
    return;
  }
  emit('generate-panel', item.annotation.id);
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
            {{ planningPhase === 'saving' ? '保存中…' : '拆镜中…' }}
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

  <!-- View 2: Saved Comic Page Aggregate Card -->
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
      title="打开工坊"
      aria-label="打开工坊"
      data-ink-action="preview-open-studio"
      @click="emit('open-studio')"
      @keydown.enter.prevent="emit('open-studio')"
      @keydown.space.prevent="emit('open-studio')"
    >
      <div class="ink-comic-preview-svg" v-html="previewSvg" />
      <span class="ink-comic-preview-cue">
        <SvgIcon name="expand" :size="12" />
        <span>打开工坊</span>
      </span>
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

        <InkButton
          v-if="panelRows.length > 0"
          variant="ghost"
          size="sm"
          data-ink-action="toggle-panels"
          :aria-expanded="panelsOpen ? 'true' : 'false'"
          @click="panelsOpen = !panelsOpen"
        >
          <SvgIcon name="sliders" :size="13" />
          <span>{{ panelsOpen ? '收起' : `微调 (${panelRows.length})` }}</span>
        </InkButton>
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

    <!-- Collapsible Per-Panel Fine-Tune Drawer -->
    <section
      v-if="panelsOpen && panelRows.length > 0"
      class="ink-comic-panels"
      aria-label="漫画单格提示词微调"
      data-ink-comic-panels
    >
      <div
        v-for="item in panelRows"
        :key="item.annotation.id"
        class="ink-comic-panel-row"
        :data-ink-comic-panel-id="item.annotation.id"
      >
        <div class="ink-comic-panel-head">
          <div class="ink-comic-panel-title">
            <span class="ink-card-badge ink-card-badge--accent">格 {{ item.panelIndex + 1 }}</span>
            <span class="ink-comic-panel-quote" :title="item.quote">{{ item.quote }}</span>
          </div>
          <span
            class="ink-card-badge"
            :class="{
              'ink-comic-progress--busy': item.busyPhase !== null,
              'ink-comic-progress--done': item.busyPhase === null && item.hasImage,
            }"
            data-ink-comic-panel-status
          >
            {{ panelStatusLabel(item) }}
          </span>
        </div>

        <InkTextarea
          :rows="2"
          monospace
          placeholder="本画格主提示词..."
          data-ink-comic-panel-prompt
          :model-value="localPrompts[item.annotation.id] ?? item.annotation.draft.basePrompt"
          @update:model-value="(val) => handlePromptInput(item.annotation, val)"
        />

        <p
          v-if="item.runtime?.phase === 'error' && item.runtime.errorMessage"
          class="ink-comic-panel-error"
          role="alert"
        >
          {{ item.runtime.errorMessage }}
        </p>

        <div class="ink-comic-panel-actions">
          <InkButton
            variant="ghost"
            size="sm"
            :loading="Boolean(savingPrompts[item.annotation.id])"
            :disabled="!dirtyPrompts[item.annotation.id] || Boolean(savingPrompts[item.annotation.id])"
            data-ink-action="panel-save"
            @click="handleSavePanelPrompt(item.annotation)"
          >
            <SvgIcon name="check" :size="12" />
            <span>保存</span>
          </InkButton>

          <InkButton
            variant="ghost"
            size="sm"
            :disabled="item.busyPhase !== null"
            data-ink-action="panel-rerun"
            @click="emit('rerun-panel-prompt', item.annotation.id)"
          >
            <SvgIcon name="refresh" :size="12" />
            <span>重写词</span>
          </InkButton>

          <InkButton
            v-if="item.isForeignBusy"
            variant="secondary"
            size="sm"
            disabled
            data-ink-action="panel-foreign-busy"
          >
            <span>他页生图中…</span>
          </InkButton>

          <InkButton
            v-else-if="item.busyPhase === 'saving'"
            variant="secondary"
            size="sm"
            loading
            disabled
            data-ink-action="panel-saving"
          >
            <span>保存中…</span>
          </InkButton>

          <InkButton
            v-else-if="item.busyPhase !== null"
            variant="secondary"
            size="sm"
            data-ink-action="panel-cancel"
            @click="emit('cancel-panel', item.annotation.id)"
          >
            <SvgIcon name="x-circle" :size="12" />
            <span>取消</span>
          </InkButton>

          <InkButton
            v-else
            variant="secondary"
            size="sm"
            :disabled="props.batchActive"
            data-ink-action="panel-generate"
            @click="handleGeneratePanelClick(item)"
          >
            <SvgIcon :name="isPanelRetrySave(item) || item.hasImage ? 'refresh' : 'sparkles'" :size="12" />
            <span>{{ isPanelRetrySave(item) ? '重试保存' : item.hasImage ? '重抽' : '生图' }}</span>
          </InkButton>
        </div>
      </div>
    </section>
  </article>
</template>
