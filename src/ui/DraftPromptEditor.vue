<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  BackendType,
  CharacterCard,
  CritiqueFinding,
  DraftCharacterSlot,
  FinalPromptSnapshot,
  ImageCandidate,
  ImageConnection,
  LlmPromptPreset,
  ModelProfile,
  PromptDraft,
  SentenceAnnotation,
  ShotSpec,
  SizePreset,
  StylePreset,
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
import {
  findCharacter,
  resolveActiveGlobalCharacters,
  resolveEffectiveCharacters,
} from '../core/charExpand';
import { summarizeShotSpec } from '../core/director';
import DirectorStage from '../floor/DirectorStage.vue';
import CritiquePanel from '../floor/CritiquePanel.vue';
import {
  InkInput,
  InkSelect,
  InkTextarea,
  SvgIcon,
  type InkSelectOption,
} from './components';
import type {
  IllustrationStudioAdvancedSection,
  IllustrationStudioTabId,
} from './studioState';
import { formatBackendLabel, formatWorkflowModeLabel } from './uiState';

const props = withDefaults(
  defineProps<{
    annotation: SentenceAnnotation;
    profiles: ModelProfile[];
    stylePresets: StylePreset[];
    llmPresets?: LlmPromptPreset[];
    globalCharacters: CharacterCard[];
    chatCharacters: CharacterCard[];
    enabledGlobalQualifiers?: string[];
    connection?: ImageConnection;
    previousShot?: ShotSpec;
    ledgerState?: VisualState;
    selectedCandidate?: ImageCandidate | null;
    critiqueBusy?: boolean;
    busy?: boolean;
    showProfileSelector?: boolean;
    initialTab?: IllustrationStudioTabId;
    initialOpenSection?: IllustrationStudioAdvancedSection | null;
    sectionTrigger?: number;
    onSaveDraft?: (patch: Partial<PromptDraft>) => Promise<void> | void;
  }>(),
  {
    llmPresets: () => [],
    selectedCandidate: undefined,
    critiqueBusy: false,
    busy: false,
    showProfileSelector: true,
    initialTab: 'basic',
    initialOpenSection: null,
    sectionTrigger: 0,
  },
);

const emit = defineEmits<{
  'update-draft': [patch: Partial<PromptDraft>];
  'run-vision-critique': [candidateId: string];
  'save-manual-critique': [candidateId: string, findings: CritiqueFinding[]];
  'apply-critique-repair': [candidateId: string, options: { useBaseImage: boolean }];
  'save-and-apply-critique-repair': [
    candidateId: string,
    findings: CritiqueFinding[],
    options: { useBaseImage: boolean },
  ];
  'preview-change': [open: boolean];
}>();

const SIZE_OPTIONS: ReadonlyArray<{ value: SizePreset; label: string }> = [
  { value: 'portrait', label: '竖' },
  { value: 'landscape', label: '横' },
  { value: 'square', label: '方' },
  { value: 'custom', label: '自定义' },
];

const ALL_DRAFT_FIELDS = [
  'mode',
  'backendType',
  'profileId',
  'sizePreset',
  'customWidth',
  'customHeight',
  'basePrompt',
  'nlPrompt',
  'sceneNegative',
  'negativeOverride',
  'characters',
  'shot',
] as const;
type DraftFieldKey = (typeof ALL_DRAFT_FIELDS)[number];

function cloneShot(shot: ShotSpec | undefined): ShotSpec | undefined {
  if (!shot) return undefined;
  return {
    ...shot,
    subjects: shot.subjects.map((subject) => ({ ...subject })),
    references: shot.references.map((ref) => ({ ...ref })),
  };
}

function cloneDraft(draft: PromptDraft): PromptDraft {
  return {
    ...draft,
    characters: draft.characters.map((slot) => ({ ...slot })),
    ...(draft.shot ? { shot: cloneShot(draft.shot) } : {}),
  };
}

interface PendingAnnotationBuffer {
  draft: PromptDraft;
  inFlightByField: Partial<Record<DraftFieldKey, number>>;
}

let currentAnnotationId = props.annotation.id;
const pendingBuffers = new Map<string, PendingAnnotationBuffer>();
const localDraft = ref<PromptDraft>(cloneDraft(props.annotation.draft));

function getInFlightCount(annotationId: string, field: DraftFieldKey): number {
  return pendingBuffers.get(annotationId)?.inFlightByField[field] ?? 0;
}

function hasAnyInFlight(buffer: PendingAnnotationBuffer): boolean {
  for (const field of ALL_DRAFT_FIELDS) {
    if ((buffer.inFlightByField[field] ?? 0) > 0) return true;
  }
  return false;
}

function applyDraftField(target: PromptDraft, source: Partial<PromptDraft>, field: DraftFieldKey): void {
  switch (field) {
    case 'mode':
      target.mode = source.mode;
      break;
    case 'backendType':
      target.backendType = source.backendType;
      break;
    case 'profileId':
      if (source.profileId !== undefined) target.profileId = source.profileId;
      break;
    case 'sizePreset':
      if (source.sizePreset !== undefined) target.sizePreset = source.sizePreset;
      break;
    case 'customWidth':
      target.customWidth = source.customWidth;
      break;
    case 'customHeight':
      target.customHeight = source.customHeight;
      break;
    case 'basePrompt':
      if (source.basePrompt !== undefined) target.basePrompt = source.basePrompt;
      break;
    case 'nlPrompt':
      target.nlPrompt = source.nlPrompt;
      break;
    case 'sceneNegative':
      target.sceneNegative = source.sceneNegative;
      break;
    case 'negativeOverride':
      target.negativeOverride = source.negativeOverride;
      break;
    case 'characters':
      if (source.characters !== undefined) {
        target.characters = source.characters.map((slot) => ({ ...slot }));
      }
      break;
    case 'shot':
      target.shot = cloneShot(source.shot);
      break;
  }
}

function syncFieldsFromProps(
  source: PromptDraft,
  fields: readonly DraftFieldKey[] = ALL_DRAFT_FIELDS,
): void {
  const annId = currentAnnotationId;
  for (const field of fields) {
    if (getInFlightCount(annId, field) === 0) {
      applyDraftField(localDraft.value, source, field);
    }
  }
}

function hydrateLocalDraftForAnnotation(annotationId: string, source: PromptDraft): void {
  const merged = cloneDraft(source);
  const buffer = pendingBuffers.get(annotationId);
  if (buffer) {
    for (const field of ALL_DRAFT_FIELDS) {
      if ((buffer.inFlightByField[field] ?? 0) > 0) {
        applyDraftField(merged, buffer.draft, field);
      }
    }
  }
  localDraft.value = merged;
}

function decrementInFlight(annotationId: string, fields: readonly DraftFieldKey[]): void {
  const buffer = pendingBuffers.get(annotationId);
  if (!buffer) return;
  let anySettled = false;
  for (const field of fields) {
    const next = Math.max(0, (buffer.inFlightByField[field] ?? 0) - 1);
    if (next === 0) {
      delete buffer.inFlightByField[field];
      anySettled = true;
    } else {
      buffer.inFlightByField[field] = next;
    }
  }
  if (!hasAnyInFlight(buffer)) {
    pendingBuffers.delete(annotationId);
  }
  if (anySettled && annotationId === currentAnnotationId) {
    syncFieldsFromProps(props.annotation.draft, fields);
  }
}

function commitDraftPatch(patch: Partial<PromptDraft>): void {
  const fields = (Object.keys(patch) as DraftFieldKey[]).filter((key) =>
    (ALL_DRAFT_FIELDS as readonly string[]).includes(key),
  );
  for (const field of fields) {
    applyDraftField(localDraft.value, patch, field);
  }

  emit('update-draft', patch);

  if (!props.onSaveDraft || fields.length === 0) {
    return;
  }

  const annId = currentAnnotationId;
  let buffer = pendingBuffers.get(annId);
  if (!buffer) {
    buffer = {
      draft: cloneDraft(localDraft.value),
      inFlightByField: {},
    };
    pendingBuffers.set(annId, buffer);
  }
  for (const field of fields) {
    applyDraftField(buffer.draft, localDraft.value, field);
    buffer.inFlightByField[field] = (buffer.inFlightByField[field] ?? 0) + 1;
  }

  let result: Promise<void> | void;
  try {
    result = props.onSaveDraft(patch);
  } catch {
    decrementInFlight(annId, fields);
    return;
  }

  void Promise.resolve(result).finally(() => {
    decrementInFlight(annId, fields);
  });
}

watch(
  () => props.annotation,
  (nextAnn) => {
    if (nextAnn.id !== currentAnnotationId) {
      currentAnnotationId = nextAnn.id;
      hydrateLocalDraftForAnnotation(nextAnn.id, nextAnn.draft);
      return;
    }
    syncFieldsFromProps(nextAnn.draft);
  },
  { deep: true, flush: 'sync' },
);

type ActiveEditorTab = 'basic' | 'characters' | 'director' | 'critique';

const resolvedSelectedCandidate = computed<ImageCandidate | null>(() => {
  if (props.selectedCandidate !== undefined) {
    return props.selectedCandidate;
  }
  const selectedId = props.annotation.selectedCandidateId;
  if (!selectedId) return null;
  return props.annotation.candidates.find((item) => item.id === selectedId) ?? null;
});

const editorTab = ref<ActiveEditorTab>('basic');
const hasMountedDirector = ref(false);
const hasMountedCritique = ref(false);
const isNegativeOpen = ref(false);
const isPreviewOpen = ref(false);

function syncFromInitialProps(): void {
  const section = props.initialOpenSection ?? null;
  if (section === 'director') {
    editorTab.value = 'director';
    hasMountedDirector.value = true;
    isNegativeOpen.value = false;
    isPreviewOpen.value = false;
    return;
  }
  if (section === 'critique') {
    editorTab.value = resolvedSelectedCandidate.value ? 'critique' : 'basic';
    if (editorTab.value === 'critique') {
      hasMountedCritique.value = true;
    }
    isNegativeOpen.value = false;
    isPreviewOpen.value = false;
    return;
  }
  if (section === 'preview') {
    editorTab.value = 'basic';
    isNegativeOpen.value = false;
    isPreviewOpen.value = true;
    return;
  }

  const targetTab = props.initialTab ?? 'basic';
  if (targetTab === 'negative') {
    editorTab.value = 'basic';
    isNegativeOpen.value = true;
    isPreviewOpen.value = false;
    return;
  }
  if (targetTab === 'director' || targetTab === 'advanced') {
    editorTab.value = 'director';
    hasMountedDirector.value = true;
    isNegativeOpen.value = false;
    isPreviewOpen.value = false;
    return;
  }
  if (targetTab === 'critique') {
    editorTab.value = resolvedSelectedCandidate.value ? 'critique' : 'basic';
    if (editorTab.value === 'critique') {
      hasMountedCritique.value = true;
    }
    isNegativeOpen.value = false;
    isPreviewOpen.value = false;
    return;
  }
  if (targetTab === 'characters') {
    editorTab.value = localDraft.value.characters.length > 0 ? 'characters' : 'basic';
    isNegativeOpen.value = false;
    isPreviewOpen.value = false;
    return;
  }
  editorTab.value = 'basic';
  isNegativeOpen.value = false;
  isPreviewOpen.value = false;
}

syncFromInitialProps();

watch(
  editorTab,
  (tab) => {
    if (tab === 'director') {
      hasMountedDirector.value = true;
    } else if (tab === 'critique') {
      hasMountedCritique.value = true;
    }
  },
  { flush: 'sync', immediate: true },
);

watch(
  () => props.annotation.id,
  () => {
    const section = props.initialOpenSection ?? null;
    if (section) {
      syncFromInitialProps();
      return;
    }
    if (editorTab.value === 'characters' && localDraft.value.characters.length === 0) {
      editorTab.value = 'basic';
    }
    if (editorTab.value === 'critique' && !resolvedSelectedCandidate.value) {
      editorTab.value = 'basic';
    }
    isNegativeOpen.value = false;
    isPreviewOpen.value = false;
  },
  { flush: 'sync' },
);

watch(
  () => [props.sectionTrigger, props.initialTab, props.initialOpenSection] as const,
  () => {
    syncFromInitialProps();
  },
  { flush: 'sync' },
);

watch(
  () => localDraft.value.characters.length,
  (len) => {
    if (len === 0 && editorTab.value === 'characters') {
      editorTab.value = 'basic';
    }
  },
  { flush: 'sync' },
);

watch(
  resolvedSelectedCandidate,
  (candidate) => {
    if (!candidate && editorTab.value === 'critique') {
      editorTab.value = 'basic';
    }
  },
  { flush: 'sync' },
);

watch(
  () => editorTab.value === 'basic' && isPreviewOpen.value,
  (open, prevOpen) => {
    if (prevOpen === undefined && !open) return;
    emit('preview-change', open);
  },
  { flush: 'sync', immediate: true },
);

const activeProfile = computed<ModelProfile | undefined>(() =>
  props.profiles.find((profile) => profile.id === localDraft.value.profileId),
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
    localDraft.value.nlPrompt !== undefined,
);

const hasNegativeCustom = computed<boolean>(() =>
  Boolean(
    localDraft.value.sceneNegative?.trim() ||
      localDraft.value.negativeOverride !== undefined,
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
    localDraft.value.sizePreset,
    localDraft.value.customWidth ?? activeProfile.value?.defaultCustomWidth,
    localDraft.value.customHeight ?? activeProfile.value?.defaultCustomHeight,
  ),
);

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

const activeGlobalCharacters = computed(() =>
  resolveActiveGlobalCharacters(props.globalCharacters, props.enabledGlobalQualifiers),
);

const mergedCharacters = computed(() =>
  resolveEffectiveCharacters(
    props.globalCharacters,
    props.chatCharacters,
    props.enabledGlobalQualifiers,
  ),
);

const shotSummary = computed(() =>
  localDraft.value.shot ? summarizeShotSpec(localDraft.value.shot) : '',
);

const selectedCritiquePassPct = computed<number | null>(() => {
  const critique = resolvedSelectedCandidate.value?.critique;
  if (!critique) return null;
  return Math.round(critique.passRate * 100);
});

const selectedCritiqueHasFail = computed<boolean>(() =>
  Boolean(resolvedSelectedCandidate.value?.critique?.findings.some((item) => item.status === 'fail')),
);

const assembledPreview = computed<FinalPromptSnapshot | null>(() => {
  if (
    editorTab.value !== 'basic' ||
    !isPreviewOpen.value ||
    !activeProfile.value
  ) {
    return null;
  }
  const boundLlmPreset = findBoundLlmPreset({ llmPresets: props.llmPresets }, activeProfile.value);
  return assemblePrompt(
    localDraft.value,
    activeProfile.value,
    activeStyle.value,
    props.globalCharacters,
    props.chatCharacters,
    {
      ledgerState: props.ledgerState,
      ...(boundLlmPreset ? { llmPreset: boundLlmPreset } : {}),
      ...(props.enabledGlobalQualifiers !== undefined
        ? { enabledGlobalQualifiers: props.enabledGlobalQualifiers }
        : {}),
    },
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

function hasLedgerFactsForSlot(slot: DraftCharacterSlot): boolean {
  if (slot.dynamicMode === 'empty') return false;
  if (slot.dynamicMode === 'resolved') return true;
  const candidate =
    resolvedSelectedCandidate.value ??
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
  const next = localDraft.value.characters.map((slot, idx) => {
    if (idx !== index) return { ...slot };
    const nextMode: DraftCharacterSlot['dynamicMode'] =
      slot.dynamicMode === 'empty' ? 'default' : 'empty';
    return {
      ...slot,
      dynamicMode: nextMode,
    };
  });
  commitDraftPatch({ characters: next });
}

function updateShot(shot: ShotSpec | undefined): void {
  commitDraftPatch({ shot });
}

function updateProfile(value: string | number): void {
  commitDraftPatch({ profileId: String(value) });
}

function updateSizePreset(preset: SizePreset): void {
  if (preset === 'custom') {
    commitDraftPatch({
      sizePreset: 'custom',
      customWidth: localDraft.value.customWidth ?? dimensions.value.width,
      customHeight: localDraft.value.customHeight ?? dimensions.value.height,
    });
    return;
  }
  commitDraftPatch({ sizePreset: preset });
}

function parseDimensionInput(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : undefined;
}

function updateCustomWidth(raw: string): void {
  commitDraftPatch({ customWidth: parseDimensionInput(raw) });
}

function updateCustomHeight(raw: string): void {
  commitDraftPatch({ customHeight: parseDimensionInput(raw) });
}

function updateBasePrompt(value: string): void {
  commitDraftPatch({ basePrompt: value });
}

function updateNlPrompt(value: string): void {
  commitDraftPatch({ nlPrompt: value });
}

function updateSceneNegative(value: string): void {
  commitDraftPatch({ sceneNegative: value.trim() === '' ? undefined : value });
}

function updateNegativeOverride(value: string): void {
  commitDraftPatch({ negativeOverride: value === '' ? undefined : value });
}

function updateCharacterField(
  index: number,
  field: 'dynamicOverride' | 'negative',
  value: string,
): void {
  const next = localDraft.value.characters.map((slot, idx) =>
    idx === index
      ? {
          ...slot,
          [field]: value,
        }
      : { ...slot },
  );
  commitDraftPatch({ characters: next });
}
</script>

<template>
  <section
    class="ink-card-editor ink-draft-editor"
    aria-label="插图提示词微调面板"
    data-ink-editor
  >
    <!-- Top Flat Segmented Pill Tab Bar -->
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
        <span>提示词</span>
      </button>

      <button
        v-if="localDraft.characters.length > 0"
        type="button"
        role="tab"
        class="ink-card-editor-tab"
        :class="{ 'ink-card-editor-tab--active': editorTab === 'characters' }"
        :aria-selected="editorTab === 'characters' ? 'true' : 'false'"
        data-ink-editor-tab="characters"
        @click="editorTab = 'characters'"
      >
        <span>角色</span>
        <span class="ink-card-tab-badge">{{ localDraft.characters.length }}</span>
      </button>

      <button
        type="button"
        role="tab"
        class="ink-card-editor-tab"
        :class="{ 'ink-card-editor-tab--active': editorTab === 'director' }"
        :aria-selected="editorTab === 'director' ? 'true' : 'false'"
        data-ink-editor-tab="director"
        @click="editorTab = 'director'"
      >
        <span>导演台</span>
        <span v-if="shotSummary" class="ink-card-tab-dot" aria-hidden="true" />
      </button>

      <button
        v-if="resolvedSelectedCandidate"
        type="button"
        role="tab"
        class="ink-card-editor-tab"
        :class="{ 'ink-card-editor-tab--active': editorTab === 'critique' }"
        :aria-selected="editorTab === 'critique' ? 'true' : 'false'"
        data-ink-editor-tab="critique"
        @click="editorTab = 'critique'"
      >
        <span>质检</span>
        <span
          v-if="selectedCritiquePassPct !== null"
          class="ink-card-tab-badge"
          :class="{ 'ink-card-tab-badge--alert': selectedCritiqueHasFail }"
        >
          {{ selectedCritiquePassPct }}%
        </span>
        <span
          v-if="selectedCritiqueHasFail"
          class="ink-card-tab-dot ink-card-tab-dot--alert"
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
      <div v-if="showProfileSelector" class="ink-card-editor-profile-box">
        <InkSelect
          label="模型方案"
          size="sm"
          :model-value="localDraft.profileId"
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
                'ink-card-size-pill--active': localDraft.sizePreset === item.value,
              }"
              :data-ink-size="item.value"
              :aria-pressed="localDraft.sizePreset === item.value ? 'true' : 'false'"
              @click="updateSizePreset(item.value)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <div v-if="localDraft.sizePreset === 'custom'" class="ink-card-custom-dims">
          <InkInput
            type="number"
            size="sm"
            label="宽度 (px)"
            :min="64"
            :max="2048"
            :step="64"
            :model-value="localDraft.customWidth ?? dimensions.width"
            @update:model-value="updateCustomWidth"
          />
          <InkInput
            type="number"
            size="sm"
            label="高度 (px)"
            :min="64"
            :max="2048"
            :step="64"
            :model-value="localDraft.customHeight ?? dimensions.height"
            @update:model-value="updateCustomHeight"
          />
        </div>
      </div>

      <InkTextarea
        label="主提示词"
        :rows="3"
        monospace
        placeholder="场景、构图、光线与主体..."
        :model-value="localDraft.basePrompt"
        @update:model-value="updateBasePrompt"
      />

      <InkTextarea
        v-if="isPrimaryNlMode"
        label="自然语言描述"
        :rows="2"
        placeholder="补充自然语言画面描述..."
        :model-value="localDraft.nlPrompt ?? ''"
        @update:model-value="updateNlPrompt"
      />

      <!-- Lightweight Collapsible 1: Negative Prompts & Secondary NL Description -->
      <div class="ink-card-preview-box">
        <button
          type="button"
          class="ink-card-preview-toggle"
          data-ink-action="toggle-negative-section"
          :aria-expanded="isNegativeOpen ? 'true' : 'false'"
          @click="isNegativeOpen = !isNegativeOpen"
        >
          <span class="ink-card-preview-toggle-left">
            <SvgIcon name="sliders" :size="14" />
            <span>负面词与补充</span>
            <span v-if="hasNegativeCustom" class="ink-card-badge ink-card-badge--accent">已自定义</span>
          </span>
          <SvgIcon
            name="chevron-down"
            :size="14"
            class="ink-card-preview-chevron"
            :class="{ 'ink-card-preview-chevron--open': isNegativeOpen }"
          />
        </button>

        <div v-if="isNegativeOpen" class="ink-card-preview-body" data-ink-negative-section>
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
                  : localDraft.negativeOverride !== undefined
                    ? '已被下方「负面词覆盖」完全替换'
                    : '追加到画风负面词之后（分级底线 / 场景排除项）'
            "
            placeholder="例如：censored, mosaic 或 nude, completely nude（自动追加到画风负面词后）"
            :model-value="localDraft.sceneNegative ?? ''"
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
            :model-value="localDraft.negativeOverride ?? ''"
            @update:model-value="updateNegativeOverride"
          />

          <InkTextarea
            v-if="!isPrimaryNlMode && showNlPrompt"
            label="附加自然语言描述"
            :rows="2"
            placeholder="补充自然语言画面描述..."
            :model-value="localDraft.nlPrompt ?? ''"
            @update:model-value="updateNlPrompt"
          />
        </div>
      </div>

      <!-- Lightweight Collapsible 2: Readonly Final Assembled Prompt Preview (Single Source of Truth) -->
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

          <div
            v-if="assembledPreview.nl !== undefined && assembledPreview.nl !== ''"
            class="ink-card-preview-section"
          >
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

    <!-- Tab 2: Characters (Static Anchor + Dynamic Override Invariant) -->
    <div
      v-else-if="editorTab === 'characters' && localDraft.characters.length > 0"
      class="ink-card-editor-pane"
      role="tabpanel"
      data-ink-editor-pane="characters"
    >
      <div class="ink-card-chars">
        <span class="ink-field-label">角色动态（固定外貌自动保留）</span>
        <div
          v-for="(slot, idx) in localDraft.characters"
          :key="`${slot.cardId ?? slot.name}-${idx}`"
          class="ink-card-char-row"
        >
          <div class="ink-card-char-head">
            <div class="ink-card-char-title">
              <span class="ink-card-char-name">
                <SvgIcon name="user" :size="13" />
                <span>@{{ slot.name }}</span>
                <span
                  v-if="getMatchedCard(slot)?.qualifier"
                  class="ink-meta-tag ink-meta-tag--accent"
                  data-ink-slot-qualifier
                >
                  [{{ getMatchedCard(slot)!.qualifier }}]
                </span>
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

    <!-- Tab 3: Director Stage (Direct 2D Stage & Shot Summary) -->
    <div
      v-if="hasMountedDirector"
      v-show="editorTab === 'director'"
      class="ink-card-editor-pane"
      role="tabpanel"
      data-ink-editor-pane="director"
    >
      <div
        v-if="shotSummary"
        class="ink-card-shot-strip ink-card-shot-strip--editor"
        data-ink-editor-shot-summary
      >
        <SvgIcon name="compass" :size="13" />
        <span>{{ shotSummary }}</span>
      </div>

      <DirectorStage
        :shot="localDraft.shot"
        :characters="localDraft.characters"
        :dimensions="dimensions"
        :profile="activeProfile"
        :connection="connection"
        :global-characters="activeGlobalCharacters"
        :chat-characters="chatCharacters"
        :previous-shot="previousShot"
        :candidates="annotation.candidates"
        @update:shot="updateShot"
      />
    </div>

    <!-- Tab 4: Visual Fact Critique & Repair (Direct CritiquePanel) -->
    <div
      v-if="hasMountedCritique && resolvedSelectedCandidate"
      v-show="editorTab === 'critique'"
      class="ink-card-editor-pane"
      role="tabpanel"
      data-ink-editor-pane="critique"
    >
      <CritiquePanel
        :annotation="annotation"
        :candidate="resolvedSelectedCandidate"
        :busy="critiqueBusy || busy"
        @run-vision="emit('run-vision-critique', resolvedSelectedCandidate.id)"
        @save-manual="(findings) => emit('save-manual-critique', resolvedSelectedCandidate!.id, findings)"
        @apply-repair="(options) => emit('apply-critique-repair', resolvedSelectedCandidate!.id, options)"
        @save-and-apply-repair="
          (findings, options) =>
            emit('save-and-apply-critique-repair', resolvedSelectedCandidate!.id, findings, options)
        "
      />
    </div>
  </section>
</template>
