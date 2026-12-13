<script lang="ts">
import type { DriftedUnit } from '../core/anchor';

export interface SemanticDriftInfo {
  matchedText: string;
  retentionScore: number;
  driftedUnits: DriftedUnit[];
}
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  AnnotationImpact,
  AnnotationRuntimeEntry,
  BackendType,
  CharacterCard,
  CritiqueFinding,
  DraftCharacterSlot,
  FinalPromptSnapshot,
  ImageConnection,
  ImpactDetail,
  LlmPromptPreset,
  ModelProfile,
  PromptDraft,
  SemanticUnitRole,
  SentenceAnnotation,
  ShotSpec,
  SizePreset,
  StylePreset,
  VisualFactCategory,
  VisualState,
  WorkflowMode,
} from '../core/types';
import {
  findBoundLlmPreset,
  findBoundStylePreset,
  isProfileCompatibleWithLock,
  resolveAnnotationLock,
} from '../core/presets';
import { assemblePrompt, resolveDimensions } from '../core/promptAssemble';
import { findCharacter, mergeCharacterCards } from '../core/charExpand';
import { summarizeShotSpec } from '../core/director';
import {
  InkButton,
  InkInput,
  InkSelect,
  InkTextarea,
  SvgIcon,
  useConfirm,
  type InkSelectOption,
} from '../ui/components';
import { formatBackendLabel, formatWorkflowModeLabel } from '../ui/uiState';
import DirectorStage from './DirectorStage.vue';
import CritiquePanel from './CritiquePanel.vue';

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
    previousShot?: ShotSpec;
    ledgerState?: VisualState;
    connection?: ImageConnection;
    critiqueBusy?: boolean;
    profiles: ModelProfile[];
    stylePresets: StylePreset[];
    llmPresets?: LlmPromptPreset[];
    globalCharacters: CharacterCard[];
    chatCharacters: CharacterCard[];
  }>(),
  {
    isOrphaned: false,
    driftInfo: null,
    impact: null,
    critiqueBusy: false,
    llmPresets: () => [],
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
  'run-vision-critique': [candidateId: string];
  'save-manual-critique': [candidateId: string, findings: CritiqueFinding[]];
  'apply-critique-repair': [candidateId: string, options: { useBaseImage: boolean }];
  'save-and-apply-critique-repair': [
    candidateId: string,
    findings: CritiqueFinding[],
    options: { useBaseImage: boolean },
  ];
  'preview-change': [open: boolean];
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

const showDriftBanner = computed(() => Boolean(props.driftInfo && !props.isOrphaned));

const SIZE_OPTIONS: ReadonlyArray<{ value: SizePreset; label: string }> = [
  { value: 'portrait', label: '竖' },
  { value: 'landscape', label: '横' },
  { value: 'square', label: '方' },
  { value: 'custom', label: '自定义' },
];

const { confirm } = useConfirm();
type EditorTabId = 'basic' | 'characters' | 'negative' | 'advanced';
const editorTab = ref<EditorTabId>('basic');
const isEditorOpen = ref(false);
const hasMountedAdvanced = ref(false);
const isDirectorOpen = ref(false);
const isCritiqueOpen = ref(false);
const isPreviewOpen = ref(false);
const controlsVisible = ref(false);

watch(
  () => [isEditorOpen.value, editorTab.value] as const,
  ([open, tab]) => {
    if (!open) hasMountedAdvanced.value = false;
    else if (tab === 'advanced') hasMountedAdvanced.value = true;
  },
  { flush: 'sync' },
);

watch(
  () => props.annotation.draft.characters.length,
  (len) => {
    if (len === 0 && editorTab.value === 'characters') {
      editorTab.value = 'basic';
    }
  },
  { flush: 'sync' },
);

watch(
  () => isEditorOpen.value && editorTab.value === 'advanced' && isPreviewOpen.value,
  (open) => {
    emit('preview-change', open);
  },
  { flush: 'sync' },
);

const activeProfile = computed<ModelProfile | undefined>(() =>
  props.profiles.find((profile) => profile.id === props.annotation.draft.profileId),
);

const annotationLock = computed(() =>
  resolveAnnotationLock(props.annotation, props.profiles),
);

const lockedMode = computed<WorkflowMode>(() => annotationLock.value.mode);

const lockedBackend = computed<BackendType | undefined>(
  () => annotationLock.value.backendType,
);

const boundStyle = computed<StylePreset | undefined>(() =>
  activeProfile.value
    ? findBoundStylePreset({ stylePresets: props.stylePresets }, activeProfile.value)
    : undefined,
);

const activeStyle = computed<StylePreset>(
  () =>
    boundStyle.value ?? {
      id: '__fallback__',
      name: '未绑定画风',
      backendType: activeProfile.value?.backendType ?? lockedBackend.value ?? 'nai',
      modeScope: 'all',
      positivePrefix: '',
      positiveSuffix: '',
      negativePrompt: '',
    },
);

const lockedModeLabel = computed(() => formatWorkflowModeLabel(lockedMode.value));
const lockedBackendLabel = computed(() =>
  lockedBackend.value ? formatBackendLabel(lockedBackend.value) : '未锁定后端',
);

const profileStyleBadgeText = computed(() => {
  const profileName = activeProfile.value?.name || props.annotation.draft.profileId;
  return boundStyle.value ? `${profileName} · ${boundStyle.value.name}` : profileName;
});

const isNaiMedium = computed<boolean>(
  () =>
    activeProfile.value?.backendType === 'nai' &&
    activeProfile.value.naiParams?.model === 'nai-diffusion-5-full-medium',
);

const isOpenAiBackend = computed(
  () => (activeProfile.value?.backendType ?? lockedBackend.value) === 'openai',
);

const isPrimaryNlMode = computed<boolean>(
  () =>
    activeProfile.value?.promptMode === 'hybrid' ||
    (activeProfile.value?.backendType ?? lockedBackend.value) === 'comfyui',
);

const showNlPrompt = computed<boolean>(
  () =>
    isPrimaryNlMode.value ||
    props.annotation.draft.nlPrompt !== undefined,
);

const hasNegativeCustom = computed<boolean>(() =>
  Boolean(
    props.annotation.draft.sceneNegative?.trim() ||
      props.annotation.draft.negativeOverride !== undefined,
  ),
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

const profileOptions = computed<InkSelectOption<string>[]>(() => {
  const mode = lockedMode.value;
  const backend = lockedBackend.value;
  return props.profiles
    .filter((profile) => isProfileCompatibleWithLock(profile, mode, backend))
    .map((profile) => {
      const styleName = findBoundStylePreset({ stylePresets: props.stylePresets }, profile)?.name;
      const modelText =
        profile.backendType === 'nai'
          ? profile.naiParams?.model ?? 'NovelAI'
          : profile.backendType === 'openai'
            ? profile.openaiParams?.model || 'OpenAI 兼容'
            : `ComfyUI · ${profile.promptMode}`;
      return {
        value: profile.id,
        label: profile.name,
        subtitle: styleName ? `${modelText} · ${styleName}` : modelText,
        thumbnail: profile.coverImage,
      };
    });
});

const mergedCharacters = computed(() =>
  mergeCharacterCards(props.globalCharacters, props.chatCharacters),
);

const shotSummary = computed(() =>
  props.annotation.draft.shot ? summarizeShotSpec(props.annotation.draft.shot) : '',
);

const selectedCritiquePassPct = computed<number | null>(() => {
  const critique = selectedCandidate.value?.critique;
  if (!critique) return null;
  return Math.round(critique.passRate * 100);
});

const selectedCritiqueHasFail = computed<boolean>(() =>
  Boolean(selectedCandidate.value?.critique?.findings.some((item) => item.status === 'fail')),
);

const assembledPreview = computed<FinalPromptSnapshot | null>(() => {
  if (
    !isEditorOpen.value ||
    editorTab.value !== 'advanced' ||
    !isPreviewOpen.value ||
    !activeProfile.value
  ) {
    return null;
  }
  const boundLlmPreset = findBoundLlmPreset({ llmPresets: props.llmPresets }, activeProfile.value);
  return assemblePrompt(
    props.annotation.draft,
    activeProfile.value,
    activeStyle.value,
    props.globalCharacters,
    props.chatCharacters,
    {
      ledgerState: props.ledgerState,
      ...(boundLlmPreset ? { llmPreset: boundLlmPreset } : {}),
    },
  );
});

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

function getMatchedCard(slot: DraftCharacterSlot): CharacterCard | undefined {
  return findCharacter(mergedCharacters.value, slot.name, slot.cardId);
}

function hasDefaultDynamic(slot: DraftCharacterSlot): boolean {
  const card = getMatchedCard(slot);
  if (!card?.defaultDynamic) return false;
  return Boolean(card.defaultDynamic.tags?.trim() || card.defaultDynamic.natural?.trim());
}

function hasLedgerFactsForSlot(slot: DraftCharacterSlot): boolean {
  if (slot.dynamicMode === 'empty') return false;
  if (slot.dynamicMode === 'resolved') return true;
  const candidate =
    selectedCandidate.value ??
    props.annotation.candidates[props.annotation.candidates.length - 1] ??
    null;
  const facts = candidate?.lineage?.usedFacts;
  if (!facts || facts.length === 0) return false;
  const card = getMatchedCard(slot);
  const normalizedName = slot.name.trim().replace(/^@/, '').toLowerCase();
  return facts.some((fact) => {
    if (!fact.entityId.startsWith('char:')) return false;
    const entityKey = fact.entityId.slice(5).toLowerCase();
    if (card && entityKey === card.id.toLowerCase()) return true;
    if (slot.cardId && entityKey === slot.cardId.toLowerCase()) return true;
    return fact.entityLabel.trim().toLowerCase() === normalizedName || entityKey === normalizedName;
  });
}

function toggleCharacterEmptyMode(index: number): void {
  const next = props.annotation.draft.characters.map((slot, idx) => {
    if (idx !== index) return { ...slot };
    const nextMode: DraftCharacterSlot['dynamicMode'] =
      slot.dynamicMode === 'empty' ? 'default' : 'empty';
    return {
      ...slot,
      dynamicMode: nextMode,
    };
  });
  emit('update-draft', { characters: next });
}

function updateShot(shot: ShotSpec | undefined): void {
  emit('update-draft', { shot });
}

function openCritiquePanel(): void {
  isEditorOpen.value = true;
  editorTab.value = 'advanced';
  isCritiqueOpen.value = true;
}

function handleStartEditCandidate(): void {
  if (!selectedCandidate.value) return;
  emit('start-edit-candidate', selectedCandidate.value.id);
  isEditorOpen.value = true;
  editorTab.value = 'advanced';
  isDirectorOpen.value = true;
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

function updateSceneNegative(value: string): void {
  emit('update-draft', { sceneNegative: value.trim() === '' ? undefined : value });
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
      :class="{ 'ink-card-gallery--controls-visible': controlsVisible }"
      data-ink-state="ready"
    >
      <figure class="ink-card-gallery-figure">
        <img
          class="ink-card-gallery-img"
          :src="selectedCandidate.path"
          :alt="annotation.anchor.exact"
          loading="lazy"
          @click.stop="controlsVisible = !controlsVisible"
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
            :title="isEditorOpen ? '收起微调' : '微调提示词与方案'"
            :aria-label="isEditorOpen ? '收起微调' : '微调提示词与方案'"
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

          <span class="ink-card-tool-sep" aria-hidden="true" />

          <button
            type="button"
            class="ink-card-tool-btn"
            :class="{ 'ink-card-tool-btn--alert': selectedCritiqueHasFail }"
            data-ink-action="open-critique"
            title="视觉质检"
            aria-label="视觉质检"
            @click.stop="openCritiquePanel"
          >
            <SvgIcon name="shield-check" :size="15" />
          </button>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="open-storyboard"
            title="编为分镜"
            aria-label="编为分镜"
            @click.stop="emit('open-storyboard', selectedCandidate.id)"
          >
            <SvgIcon name="layout" :size="15" />
          </button>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="start-edit-candidate"
            title="基于此图修改"
            aria-label="基于此图修改"
            @click.stop="handleStartEditCandidate"
          >
            <SvgIcon name="wand" :size="15" />
          </button>

          <button
            type="button"
            class="ink-card-tool-btn"
            data-ink-action="set-scene-anchor"
            title="设为本场基准"
            aria-label="设为本场基准"
            @click.stop="emit('set-scene-anchor', selectedCandidate.path)"
          >
            <SvgIcon name="pin" :size="15" />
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
            ? '提示词草稿为空，可直接重新生成提示词，或点击「展开微调」手写。'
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
          data-ink-action="toggle-editor"
          @click="isEditorOpen = !isEditorOpen"
        >
          <SvgIcon name="sliders" :size="13" />
          <span>{{ isEditorOpen ? '收起微调' : '展开微调' }}</span>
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

    <!-- Expandable Structured Fine-Tune Panel (Compact Segmented Tabs) -->
    <section
      v-if="isEditorOpen"
      class="ink-card-editor"
      aria-label="插图提示词微调面板"
      data-ink-editor
    >
      <!-- Top Segmented Pill Tab Bar -->
      <div class="ink-card-editor-tabs" role="tablist" aria-label="微调面板分组">
        <button
          type="button"
          role="tab"
          class="ink-card-editor-tab"
          :class="{ 'ink-card-editor-tab--active': editorTab === 'basic' }"
          :aria-selected="editorTab === 'basic' ? 'true' : 'false'"
          data-ink-editor-tab="basic"
          @click="editorTab = 'basic'"
        >
          <span>基础</span>
        </button>

        <button
          v-if="annotation.draft.characters.length > 0"
          type="button"
          role="tab"
          class="ink-card-editor-tab"
          :class="{ 'ink-card-editor-tab--active': editorTab === 'characters' }"
          :aria-selected="editorTab === 'characters' ? 'true' : 'false'"
          data-ink-editor-tab="characters"
          @click="editorTab = 'characters'"
        >
          <span>角色</span>
          <span class="ink-card-tab-badge">{{ annotation.draft.characters.length }}</span>
        </button>

        <button
          type="button"
          role="tab"
          class="ink-card-editor-tab"
          :class="{ 'ink-card-editor-tab--active': editorTab === 'negative' }"
          :aria-selected="editorTab === 'negative' ? 'true' : 'false'"
          data-ink-editor-tab="negative"
          @click="editorTab = 'negative'"
        >
          <span>负面</span>
          <span v-if="hasNegativeCustom" class="ink-card-tab-dot" aria-hidden="true" />
        </button>

        <button
          type="button"
          role="tab"
          class="ink-card-editor-tab"
          :class="{ 'ink-card-editor-tab--active': editorTab === 'advanced' }"
          :aria-selected="editorTab === 'advanced' ? 'true' : 'false'"
          data-ink-editor-tab="advanced"
          @click="editorTab = 'advanced'"
        >
          <span>高级</span>
          <span
            v-if="selectedCritiqueHasFail"
            class="ink-card-tab-dot ink-card-tab-dot--alert"
            aria-hidden="true"
          />
          <span
            v-else-if="shotSummary"
            class="ink-card-tab-dot"
            aria-hidden="true"
          />
        </button>
      </div>

      <!-- Tab 1: Basic (One-screen core editing) -->
      <div
        v-if="editorTab === 'basic'"
        class="ink-card-editor-pane"
        role="tabpanel"
        data-ink-editor-pane="basic"
      >
        <div class="ink-card-editor-profile-box">
          <InkSelect
            label="模型方案"
            size="sm"
            :model-value="annotation.draft.profileId"
            :options="profileOptions"
            data-ink-select="card-profile"
            @update:model-value="updateProfile"
          />
          <span class="ink-field-hint" data-ink-profile-lock-hint>
            已锁定：{{ lockedModeLabel }} · {{ lockedBackendLabel }}（仅可切换同模式同后端方案，画风随方案生效）
          </span>
        </div>

        <!-- Compact Single-Row Aspect Size Selector -->
        <div class="ink-card-size-group">
          <div class="ink-card-size-row">
            <span class="ink-card-size-label">
              画幅
              <span class="ink-card-size-dims">{{ dimensions.width }}×{{ dimensions.height }}</span>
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

        <InkTextarea
          label="主提示词"
          :rows="3"
          monospace
          placeholder="场景、构图、光线与主体..."
          :model-value="annotation.draft.basePrompt"
          @update:model-value="updateBasePrompt"
        />

        <InkTextarea
          v-if="isPrimaryNlMode"
          label="自然语言描述"
          :rows="2"
          placeholder="补充自然语言画面描述..."
          :model-value="annotation.draft.nlPrompt ?? ''"
          @update:model-value="updateNlPrompt"
        />
      </div>

      <!-- Tab 2: Characters (Static Anchor + Dynamic Override Invariant) -->
      <div
        v-else-if="editorTab === 'characters' && annotation.draft.characters.length > 0"
        class="ink-card-editor-pane"
        role="tabpanel"
        data-ink-editor-pane="characters"
      >
        <div class="ink-card-chars">
          <span class="ink-field-label">角色动态（固定外貌自动保留）</span>
          <div
            v-for="(slot, idx) in annotation.draft.characters"
            :key="`${slot.cardId ?? slot.name}-${idx}`"
            class="ink-card-char-row"
          >
            <div class="ink-card-char-head">
              <div class="ink-card-char-title">
                <span class="ink-card-char-name">
                  <SvgIcon name="user" :size="13" />
                  <span>@{{ slot.name }}</span>
                </span>
                <span
                  v-if="slot.dynamicMode === 'empty'"
                  class="ink-card-char-badge ink-card-char-badge--warn"
                  data-ink-char-status="empty"
                >
                  已屏蔽默认常服
                </span>
                <span
                  v-else-if="hasLedgerFactsForSlot(slot)"
                  class="ink-card-char-badge ink-card-char-badge--accent"
                  data-ink-char-status="ledger"
                >
                  已承接账本事实
                </span>
              </div>

              <div class="ink-card-char-tools">
                <button
                  type="button"
                  class="ink-card-char-empty-toggle"
                  :class="{ 'ink-card-char-empty-toggle--active': slot.dynamicMode === 'empty' }"
                  :aria-pressed="slot.dynamicMode === 'empty' ? 'true' : 'false'"
                  data-ink-action="toggle-char-empty"
                  @click="toggleCharacterEmptyMode(idx)"
                >
                  显式清空（不用默认常服）
                </button>
                <span class="ink-card-char-note">
                  {{
                    slot.dynamicMode === 'empty'
                      ? '不回退默认常服'
                      : hasDefaultDynamic(slot)
                        ? '留空回退默认常服'
                        : '描述服装与动作'
                  }}
                </span>
              </div>
            </div>

            <InkTextarea
              :rows="2"
              monospace
              data-ink-input="char-dynamic"
              :disabled="slot.dynamicMode === 'empty'"
              :placeholder="
                slot.dynamicMode === 'empty'
                  ? '已显式清空动态服装（取消上方开关可重新编辑）'
                  : '服装、表情、姿态...'
              "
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
      </div>

      <!-- Tab 3: Negative Prompts & Secondary NL Description -->
      <div
        v-else-if="editorTab === 'negative'"
        class="ink-card-editor-pane"
        role="tabpanel"
        data-ink-editor-pane="negative"
      >
        <InkTextarea
          label="场景负面补充（Scene UC）"
          :rows="2"
          monospace
          data-ink-input="scene-negative"
          :disabled="isNaiMedium || isOpenAiBackend"
          :hint="
            isNaiMedium
              ? '性能版已锁定官方 Heavy UC'
              : isOpenAiBackend
                ? 'OpenAI 兼容后端不支持负面提示词'
                : annotation.draft.negativeOverride !== undefined
                  ? '已被下方「负面词覆盖」完全替换'
                  : '追加到画风负面词之后（分级底线 / 场景排除项）'
          "
          placeholder="例如：censored, mosaic 或 nude, completely nude（自动追加到画风负面词后）"
          :model-value="annotation.draft.sceneNegative ?? ''"
          @update:model-value="updateSceneNegative"
        />

        <InkTextarea
          label="负面词覆盖"
          :rows="2"
          monospace
          :disabled="isNaiMedium || isOpenAiBackend"
          :hint="
            isNaiMedium
              ? '性能版已锁定官方 Heavy UC'
              : isOpenAiBackend
                ? 'OpenAI 兼容后端不支持负面提示词'
                : '留空沿用画风负面词'
          "
          placeholder="留空则沿用画风预设负面词..."
          :model-value="annotation.draft.negativeOverride ?? ''"
          @update:model-value="updateNegativeOverride"
        />

        <InkTextarea
          v-if="!isPrimaryNlMode && showNlPrompt"
          label="附加自然语言描述"
          :rows="2"
          placeholder="补充自然语言画面描述..."
          :model-value="annotation.draft.nlPrompt ?? ''"
          @update:model-value="updateNlPrompt"
        />
      </div>

      <!-- Tab 4: Advanced (Director Stage, Critique & Repair, Final Preview) -->
      <div
        v-if="hasMountedAdvanced"
        v-show="editorTab === 'advanced'"
        class="ink-card-editor-pane"
        role="tabpanel"
        data-ink-editor-pane="advanced"
      >
        <div
          v-if="shotSummary"
          class="ink-card-shot-strip ink-card-shot-strip--editor"
          data-ink-editor-shot-summary
        >
          <SvgIcon name="compass" :size="13" />
          <span>{{ shotSummary }}</span>
        </div>

        <!-- Collapsible Panel 1: Interactive 2D Director Stage -->
        <div class="ink-card-preview-box">
          <button
            type="button"
            class="ink-card-preview-toggle"
            data-ink-action="toggle-director"
            :aria-expanded="isDirectorOpen ? 'true' : 'false'"
            @click="isDirectorOpen = !isDirectorOpen"
          >
            <span class="ink-card-preview-toggle-left">
              <SvgIcon name="compass" :size="14" />
              <span>导演台 · 站位与参考</span>
              <span v-if="shotSummary" class="ink-card-badge ink-card-badge--accent">已自定义</span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="14"
              class="ink-card-preview-chevron"
              :class="{ 'ink-card-preview-chevron--open': isDirectorOpen }"
            />
          </button>

          <div v-if="isDirectorOpen" class="ink-card-preview-body">
            <DirectorStage
              :shot="annotation.draft.shot"
              :characters="annotation.draft.characters"
              :dimensions="dimensions"
              :profile="activeProfile"
              :connection="connection"
              :global-characters="globalCharacters"
              :chat-characters="chatCharacters"
              :previous-shot="previousShot"
              :candidates="annotation.candidates"
              @update:shot="updateShot"
            />
          </div>
        </div>

        <!-- Collapsible Panel 2: Visual Fact Critique & Repair -->
        <div v-if="selectedCandidate" class="ink-card-preview-box">
          <button
            type="button"
            class="ink-card-preview-toggle"
            data-ink-action="toggle-critique"
            :aria-expanded="isCritiqueOpen ? 'true' : 'false'"
            @click="isCritiqueOpen = !isCritiqueOpen"
          >
            <span class="ink-card-preview-toggle-left">
              <SvgIcon name="shield-check" :size="14" />
              <span>视觉质检与修复</span>
              <span
                v-if="selectedCritiquePassPct !== null"
                class="ink-card-badge"
                :class="{ 'ink-card-badge--accent': !selectedCritiqueHasFail }"
              >
                {{ selectedCritiquePassPct }}% 符合
              </span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="14"
              class="ink-card-preview-chevron"
              :class="{ 'ink-card-preview-chevron--open': isCritiqueOpen }"
            />
          </button>

          <div v-if="isCritiqueOpen" class="ink-card-preview-body">
            <CritiquePanel
              :annotation="annotation"
              :candidate="selectedCandidate"
              :busy="critiqueBusy"
              @run-vision="emit('run-vision-critique', selectedCandidate.id)"
              @save-manual="(findings) => emit('save-manual-critique', selectedCandidate!.id, findings)"
              @apply-repair="(options) => emit('apply-critique-repair', selectedCandidate!.id, options)"
              @save-and-apply-repair="
                (findings, options) =>
                  emit('save-and-apply-critique-repair', selectedCandidate!.id, findings, options)
              "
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
      </div>

      <!-- Persistent Compact Editor Footer Actions -->
      <div class="ink-card-editor-footer">
        <div class="ink-card-editor-footer-group">
          <InkButton
            variant="secondary"
            size="sm"
            :disabled="isBusy"
            title="重写提示词"
            data-ink-action="rerun-prompt"
            @click="emit('rerun-prompt')"
          >
            <SvgIcon name="refresh" :size="13" />
            <span>重写</span>
          </InkButton>
          <InkButton
            variant="danger"
            size="sm"
            title="删除标注"
            data-ink-action="delete"
            @click="handleDelete"
          >
            <SvgIcon name="trash" :size="13" />
            <span>删除</span>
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
