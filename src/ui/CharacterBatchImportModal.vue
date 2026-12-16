<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  formatCharacterRef,
  normalizeCharacterName,
  normalizeCharacterQualifier,
} from '../core/charExpand';
import {
  classifyCharacterImportConflicts,
  parseCharacterPack,
  parseCharaPngMetadata,
  parseFandomNameList,
  parseWorldInfoJsonToEntries,
} from '../core/characterImport';
import type {
  CharacterCard,
  CharacterDraftCandidate,
  CharacterExtractSourceKind,
  CharacterImportConflictMode,
  StSourceEntry,
} from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { collectCurrentStCharacterSources } from '../st/worldInfo';
import {
  commitBatchCharacterImport,
  extractCharactersFromSources,
  generateFandomCharacters,
} from '../state/characterTools';
import { chatSettings, settings } from '../state/settings';
import {
  InkButton,
  InkInput,
  InkModal,
  InkSwitch,
  InkTextarea,
  SvgIcon,
  useToast,
} from './components';
import { createUid } from './uiState';

type CharacterScope = 'global' | 'chat';
type SourceTab = 'st_current' | 'text' | 'fandom';
type WizardStep = 'source' | 'review';

interface ReviewItem {
  uid: string;
  selected: boolean;
  expanded: boolean;
  name: string;
  qualifier: string;
  aliasesText: string;
  briefNote: string;
  staticTags: string;
  staticNatural: string;
  dynamicTags: string;
  dynamicNatural: string;
  sourceLabel?: string;
}

const REVIEW_PAGE_SIZE = 30;
const SOURCE_PAGE_SIZE = 50;

const props = withDefaults(
  defineProps<{
    open: boolean;
    initialScope: CharacterScope;
    initialStep?: WizardStep;
    initialCandidates?: CharacterDraftCandidate[];
    initialSourceKind?: CharacterExtractSourceKind;
  }>(),
  {
    initialStep: 'source',
    initialCandidates: () => [],
    initialSourceKind: 'st_current',
  },
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  imported: [stats: { added: number; updated: number; skipped: number; total: number; scope: CharacterScope }];
}>();

const toast = useToast();

const step = ref<WizardStep>('source');
const sourceTab = ref<SourceTab>('st_current');
const openedFromPack = ref(false);

// Captured chat guard when opening or switching to chat scope
let capturedChatGuard: { chatId?: string; metadataRef?: Record<string, unknown> } = {};

// Abort & stale-write control
let opSeq = 0;
let fileLoadToken = 0;
let activeAbort: AbortController | null = null;

// Step 1A: ST Current Sources
const loadingStSources = ref(false);
const stEntries = ref<StSourceEntry[]>([]);
const selectedStEntryIds = ref<Set<string>>(new Set());
const stWarnings = ref<string[]>([]);
const stSearch = ref('');
const visibleSourceCount = ref(SOURCE_PAGE_SIZE);
const stDefaultQualifier = ref('');
const stHint = ref('');

// Step 1B: Paste / Upload Files
const pasteText = ref('');
const uploadedEntries = ref<StSourceEntry[]>([]);
const textDefaultQualifier = ref('');
const textHint = ref('');
const fileUploadInput = ref<HTMLInputElement | null>(null);

// Step 1C: Fandom Quick Build
const fandomWorkName = ref('');
const fandomQualifier = ref('');
const fandomQualifierTouched = ref(false);
const fandomNamesText = ref('');
const fandomStyleNote = ref('');
const fandomIncludeDanbooru = ref(true);

// Extraction progress
const extracting = ref(false);
const progressDone = ref(0);
const progressTotal = ref(0);

// Step 2: Review & Commit
const targetScope = ref<CharacterScope>('global');
const conflictMode = ref<CharacterImportConflictMode>('fill_empty');
const batchQualifierInput = ref('');
const reviewItems = ref<ReviewItem[]>([]);
const reviewVisibleCount = ref(REVIEW_PAGE_SIZE);
const committing = ref(false);

const SOURCE_TYPE_LABELS: Record<StSourceEntry['sourceType'], string> = {
  character_card: '角色卡',
  group_member: '群成员',
  embedded_lorebook: '内嵌世界书',
  world_info: '世界书',
  chat_recent: '近期对话',
};

const CONFLICT_MODES: ReadonlyArray<{ value: CharacterImportConflictMode; label: string }> = [
  { value: 'skip', label: '跳过已有' },
  { value: 'fill_empty', label: '仅补全空字段' },
  { value: 'overwrite', label: '覆盖已有外貌（保留未提供项与头像/声线）' },
];

function captureLiveChatGuard(): void {
  const ctx = tryGetStContext();
  if (ctx) {
    capturedChatGuard = {
      chatId: getChatId(ctx),
      metadataRef: ctx.chatMetadata,
    };
  } else {
    capturedChatGuard = {};
  }
}

function abortActiveWork(): void {
  opSeq += 1;
  fileLoadToken += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  loadingStSources.value = false;
  extracting.value = false;
  committing.value = false;
}

function parseAliases(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,，、]/)) {
    const trimmed = part.trim();
    const key = trimmed.toLocaleLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      out.push(trimmed);
    }
  }
  return out;
}

function candidatesToReviewItems(candidates: readonly CharacterDraftCandidate[]): ReviewItem[] {
  return candidates.map((item) => ({
    uid: createUid('rev'),
    selected: true,
    expanded: false,
    name: item.name,
    qualifier: item.qualifier ?? '',
    aliasesText: item.aliases.join(', '),
    briefNote: item.briefNote ?? '',
    staticTags: item.staticTraits.tags ?? '',
    staticNatural: item.staticTraits.natural ?? '',
    dynamicTags: item.defaultDynamic?.tags ?? '',
    dynamicNatural: item.defaultDynamic?.natural ?? '',
    sourceLabel: item.sourceLabel,
  }));
}

function reviewItemToCandidate(item: ReviewItem): CharacterDraftCandidate {
  const cleanName = normalizeCharacterName(item.name);
  const cleanQualifier = normalizeCharacterQualifier(item.qualifier);
  const dynTags = item.dynamicTags.trim();
  const dynNatural = item.dynamicNatural.trim();
  const briefNote = item.briefNote.trim();
  return {
    name: cleanName,
    ...(cleanQualifier ? { qualifier: cleanQualifier } : {}),
    aliases: parseAliases(item.aliasesText),
    ...(briefNote ? { briefNote } : {}),
    staticTraits: {
      tags: item.staticTags.trim(),
      natural: item.staticNatural.trim(),
    },
    ...(dynTags || dynNatural
      ? {
          defaultDynamic: {
            ...(dynTags ? { tags: dynTags } : {}),
            ...(dynNatural ? { natural: dynNatural } : {}),
          },
        }
      : {}),
    ...(item.sourceLabel ? { sourceLabel: item.sourceLabel } : {}),
  };
}

function resetAllState(): void {
  abortActiveWork();
  stEntries.value = [];
  selectedStEntryIds.value = new Set();
  stWarnings.value = [];
  stSearch.value = '';
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
  stDefaultQualifier.value = '';
  stHint.value = '';
  pasteText.value = '';
  uploadedEntries.value = [];
  textDefaultQualifier.value = '';
  textHint.value = '';
  fandomWorkName.value = '';
  fandomQualifier.value = '';
  fandomQualifierTouched.value = false;
  fandomNamesText.value = '';
  fandomStyleNote.value = '';
  fandomIncludeDanbooru.value = true;
  progressDone.value = 0;
  progressTotal.value = 0;
  conflictMode.value = 'fill_empty';
  batchQualifierInput.value = '';
  reviewItems.value = [];
  reviewVisibleCount.value = REVIEW_PAGE_SIZE;
}

async function loadStSources(): Promise<void> {
  if (extracting.value) return;
  abortActiveWork();
  const seq = opSeq;
  const controller = new AbortController();
  activeAbort = controller;
  loadingStSources.value = true;
  stWarnings.value = [];
  try {
    const result = await collectCurrentStCharacterSources(undefined, controller.signal);
    if (seq !== opSeq || controller.signal.aborted) return;
    stEntries.value = result.entries;
    visibleSourceCount.value = SOURCE_PAGE_SIZE;
    stWarnings.value = result.warnings;
    selectedStEntryIds.value = new Set(
      result.entries.filter((entry) => entry.recommended).map((entry) => entry.id),
    );
    stDefaultQualifier.value = result.suggestedQualifier;
  } catch (error) {
    if (seq !== opSeq || controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return;
    }
    stWarnings.value = [`读取酒馆资料失败：${error instanceof Error ? error.message : String(error)}`];
  } finally {
    if (seq === opSeq) {
      activeAbort = null;
      loadingStSources.value = false;
    }
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      resetAllState();
      captureLiveChatGuard();
      targetScope.value = props.initialScope;
      openedFromPack.value = props.initialSourceKind === 'pack';
      if (props.initialStep === 'review' && props.initialCandidates.length > 0) {
        reviewItems.value = candidatesToReviewItems(props.initialCandidates);
        step.value = 'review';
      } else {
        step.value = 'source';
        sourceTab.value =
          props.initialSourceKind === 'text' || props.initialSourceKind === 'fandom'
            ? props.initialSourceKind
            : 'st_current';
        if (sourceTab.value === 'st_current') {
          void loadStSources();
        }
      }
    } else {
      abortActiveWork();
    }
  },
  { immediate: true },
);

watch(fandomWorkName, (nextWork) => {
  if (!fandomQualifierTouched.value) {
    fandomQualifier.value = normalizeCharacterQualifier(nextWork);
  }
});

function handleFandomQualifierInput(val: string): void {
  fandomQualifierTouched.value = true;
  fandomQualifier.value = val;
}

watch(stSearch, () => {
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
});

function switchSourceTab(tab: SourceTab): void {
  if (extracting.value) return;
  fileLoadToken += 1;
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
  sourceTab.value = tab;
  if (tab === 'st_current' && stEntries.value.length === 0 && !loadingStSources.value) {
    void loadStSources();
  }
}

// ST Entries filtering & selection
const filteredStEntries = computed<StSourceEntry[]>(() => {
  const q = stSearch.value.trim().toLocaleLowerCase();
  if (!q) return stEntries.value;
  return stEntries.value.filter(
    (entry) =>
      entry.title.toLocaleLowerCase().includes(q) ||
      entry.sourceName.toLocaleLowerCase().includes(q) ||
      entry.keys.some((k) => k.toLocaleLowerCase().includes(q)),
  );
});

const displayedStEntries = computed<StSourceEntry[]>(() =>
  filteredStEntries.value.slice(0, visibleSourceCount.value),
);

const remainingStEntryCount = computed<number>(() =>
  Math.max(0, filteredStEntries.value.length - visibleSourceCount.value),
);

const selectedStEntries = computed<StSourceEntry[]>(() =>
  stEntries.value.filter((entry) => selectedStEntryIds.value.has(entry.id)),
);

const selectedStCharCount = computed<number>(() =>
  selectedStEntries.value.reduce((sum, entry) => sum + entry.charCount, 0),
);

function toggleStEntry(id: string): void {
  const next = new Set(selectedStEntryIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  selectedStEntryIds.value = next;
}

function selectAllStEntries(): void {
  selectedStEntryIds.value = new Set(stEntries.value.map((e) => e.id));
}

function selectRecommendedStEntries(): void {
  selectedStEntryIds.value = new Set(
    stEntries.value.filter((e) => e.recommended).map((e) => e.id),
  );
}

function clearStEntriesSelection(): void {
  selectedStEntryIds.value = new Set();
}

// Paste & Upload Files
const displayedUploadedEntries = computed<StSourceEntry[]>(() =>
  uploadedEntries.value.slice(0, visibleSourceCount.value),
);

const remainingUploadedEntryCount = computed<number>(() =>
  Math.max(0, uploadedEntries.value.length - visibleSourceCount.value),
);

const uploadedCharCount = computed<number>(() =>
  uploadedEntries.value.reduce((sum, entry) => sum + entry.charCount, 0),
);

const totalTextSourceChars = computed<number>(
  () => uploadedCharCount.value + pasteText.value.trim().length,
);

function removeUploadedEntry(id: string): void {
  uploadedEntries.value = uploadedEntries.value.filter((entry) => entry.id !== id);
}

async function handleImportFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (files.length === 0) return;

  const token = ++fileLoadToken;
  const isStale = () =>
    token !== fileLoadToken || !props.open || step.value !== 'source' || sourceTab.value !== 'text';

  for (const file of files) {
    if (isStale()) return;
    const lower = file.name.toLowerCase();
    try {
      if (lower.endsWith('.png') || file.type === 'image/png') {
        const buffer = await file.arrayBuffer();
        if (isStale()) return;
        const entries = parseCharaPngMetadata(new Uint8Array(buffer), file.name);
        if (isStale()) return;
        uploadedEntries.value = [...uploadedEntries.value, ...entries];
        if (!textDefaultQualifier.value && entries[0]?.sourceName) {
          textDefaultQualifier.value = normalizeCharacterQualifier(
            entries[0].sourceName.replace(/\.png$/i, ''),
          );
        }
        toast.success(`已解析 PNG 角色卡「${file.name}」（${entries.length} 条资料）`);
      } else if (lower.endsWith('.json') || file.type === 'application/json') {
        const raw = await file.text();
        if (isStale()) return;
        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(raw);
        } catch {
          throw new Error('JSON 格式无效');
        }
        if (
          parsedJson &&
          typeof parsedJson === 'object' &&
          !Array.isArray(parsedJson) &&
          (parsedJson as Record<string, unknown>).format === 'sceneweave-characters'
        ) {
          const packCandidates = parseCharacterPack(raw);
          if (isStale()) return;
          if (packCandidates.length === 0) {
            toast.warning('角色包中没有可导入的角色');
            return;
          }
          reviewItems.value = candidatesToReviewItems(packCandidates);
          reviewVisibleCount.value = REVIEW_PAGE_SIZE;
          step.value = 'review';
          toast.info(`已识别为 SceneWeave 角色包（${packCandidates.length} 人），已进入核对步骤`);
          return;
        }
        const entries = parseWorldInfoJsonToEntries(raw, file.name.replace(/\.json$/i, ''));
        if (isStale()) return;
        if (entries.length === 0) {
          toast.warning(`「${file.name}」中未找到可用条目`);
          continue;
        }
        uploadedEntries.value = [...uploadedEntries.value, ...entries];
        if (!textDefaultQualifier.value) {
          textDefaultQualifier.value = normalizeCharacterQualifier(file.name.replace(/\.json$/i, ''));
        }
        toast.success(`已解析「${file.name}」（${entries.length} 条资料）`);
      } else {
        const raw = await file.text();
        if (isStale()) return;
        const trimmed = raw.trim();
        if (!trimmed) {
          toast.warning(`文件「${file.name}」为空`);
          continue;
        }
        uploadedEntries.value = [
          ...uploadedEntries.value,
          {
            id: createUid('txt'),
            sourceType: 'world_info',
            sourceName: file.name,
            title: file.name,
            keys: [],
            content: trimmed,
            charCount: trimmed.length,
            recommended: true,
          },
        ];
        toast.success(`已载入文本文件「${file.name}」`);
      }
    } catch (error) {
      if (isStale()) return;
      toast.error(`解析「${file.name}」失败：${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

// Fandom parsed list
const parsedFandomNames = computed<string[]>(() => parseFandomNameList(fandomNamesText.value));

const canStartExtract = computed<boolean>(() => {
  if (extracting.value || loadingStSources.value) return false;
  if (sourceTab.value === 'st_current') return selectedStEntries.value.length > 0;
  if (sourceTab.value === 'text') return uploadedEntries.value.length > 0 || Boolean(pasteText.value.trim());
  return Boolean(fandomWorkName.value.trim()) && parsedFandomNames.value.length > 0;
});

async function handleStartExtract(): Promise<void> {
  if (!canStartExtract.value) return;
  abortActiveWork();
  const seq = opSeq;
  const controller = new AbortController();
  activeAbort = controller;
  extracting.value = true;
  progressDone.value = 0;
  progressTotal.value = 0;

  try {
    let candidates: CharacterDraftCandidate[] = [];
    const onProgress = (done: number, total: number) => {
      if (seq !== opSeq || controller.signal.aborted) return;
      progressDone.value = done;
      progressTotal.value = total;
    };

    if (sourceTab.value === 'st_current') {
      const qualifier = normalizeCharacterQualifier(stDefaultQualifier.value) || undefined;
      candidates = await extractCharactersFromSources({
        entries: selectedStEntries.value.map((e) => ({ title: e.title, content: e.content })),
        defaultQualifier: qualifier,
        hint: stHint.value.trim() || undefined,
        signal: controller.signal,
        onProgress,
      });
    } else if (sourceTab.value === 'text') {
      const qualifier = normalizeCharacterQualifier(textDefaultQualifier.value) || undefined;
      const entries: Array<{ title: string; content: string }> = uploadedEntries.value.map((e) => ({
        title: e.title,
        content: e.content,
      }));
      if (pasteText.value.trim()) {
        entries.push({ title: '粘贴设定文本', content: pasteText.value.trim() });
      }
      candidates = await extractCharactersFromSources({
        entries,
        defaultQualifier: qualifier,
        hint: textHint.value.trim() || undefined,
        signal: controller.signal,
        onProgress,
      });
    } else {
      const workName = fandomWorkName.value.trim();
      const customQualifier = normalizeCharacterQualifier(fandomQualifier.value);
      const rawCandidates = await generateFandomCharacters({
        workName,
        names: parsedFandomNames.value,
        includeDanbooruCharTag: fandomIncludeDanbooru.value,
        styleNote: fandomStyleNote.value.trim() || undefined,
        signal: controller.signal,
        onProgress,
      });
      candidates = rawCandidates.map((item) => {
        if (!fandomQualifierTouched.value) return item;
        const next = { ...item };
        if (customQualifier) next.qualifier = customQualifier;
        else delete next.qualifier;
        return next;
      });
    }

    if (seq !== opSeq || controller.signal.aborted) return;
    if (candidates.length === 0) {
      toast.warning('未提取到有效角色，请检查资料内容或调整提示');
      return;
    }
    reviewItems.value = candidatesToReviewItems(candidates);
    reviewVisibleCount.value = REVIEW_PAGE_SIZE;
    batchQualifierInput.value =
      sourceTab.value === 'st_current'
        ? stDefaultQualifier.value
        : sourceTab.value === 'text'
          ? textDefaultQualifier.value
          : fandomQualifier.value;
    step.value = 'review';
  } catch (error) {
    if (
      seq !== opSeq ||
      controller.signal.aborted ||
      (error instanceof Error && error.name === 'AbortError')
    ) {
      return;
    }
    toast.error(`AI 提取失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (seq === opSeq) {
      activeAbort = null;
      extracting.value = false;
    }
  }
}

function handleCancelExtract(): void {
  abortActiveWork();
  toast.info('已取消 AI 提取');
}

// Step 2: Review calculations
const targetExistingCards = computed<readonly CharacterCard[]>(() =>
  targetScope.value === 'global' ? settings.globalCharacters : chatSettings.characters,
);

const selectedReviewItems = computed<ReviewItem[]>(() =>
  reviewItems.value.filter((item) => item.selected && normalizeCharacterName(item.name).length > 0),
);

const selectedReviewCandidates = computed<CharacterDraftCandidate[]>(() =>
  selectedReviewItems.value.map(reviewItemToCandidate),
);

const rowConflictMap = computed(() => {
  const classified = classifyCharacterImportConflicts(
    selectedReviewCandidates.value,
    targetExistingCards.value,
  );
  const map = new Map<string, (typeof classified)[number]>();
  selectedReviewItems.value.forEach((item, index) => {
    const entry = classified[index];
    if (entry) map.set(item.uid, entry);
  });
  return map;
});

const conflictSummary = computed(() => {
  let added = 0;
  let exactDuplicate = 0;
  let batchDuplicate = 0;
  let sameNameDiffQualifier = 0;
  for (const item of selectedReviewItems.value) {
    const info = rowConflictMap.value.get(item.uid);
    if (!info || info.status === 'new') added += 1;
    else if (info.status === 'exact_duplicate') exactDuplicate += 1;
    else if (info.status === 'batch_duplicate') batchDuplicate += 1;
    else sameNameDiffQualifier += 1;
  }
  return { added, exactDuplicate, batchDuplicate, sameNameDiffQualifier };
});

const displayedReviewItems = computed<ReviewItem[]>(() =>
  reviewItems.value.slice(0, reviewVisibleCount.value),
);

function setTargetScope(scope: CharacterScope): void {
  targetScope.value = scope;
  if (scope === 'chat' && !capturedChatGuard.chatId && !capturedChatGuard.metadataRef) {
    captureLiveChatGuard();
  }
}

function applyBatchQualifier(): void {
  const normalized = normalizeCharacterQualifier(batchQualifierInput.value);
  batchQualifierInput.value = normalized;
  for (const item of reviewItems.value) {
    item.qualifier = normalized;
  }
  toast.info(normalized ? `已将全部角色标注设为「${normalized}」` : '已清空本批角色的特殊标注');
}

function selectAllReviewItems(selected: boolean): void {
  for (const item of reviewItems.value) {
    item.selected = selected;
  }
}

async function handleConfirmImport(): Promise<void> {
  if (committing.value) return;
  const chosen = selectedReviewItems.value;
  if (chosen.length === 0) {
    toast.warning('请至少勾选 1 位有效角色');
    return;
  }
  const seq = ++opSeq;
  committing.value = true;
  try {
    const candidates = chosen.map(reviewItemToCandidate);
    const stats = await commitBatchCharacterImport({
      scope: targetScope.value,
      candidates,
      conflictMode: conflictMode.value,
      ...(targetScope.value === 'chat' ? capturedChatGuard : {}),
    });
    if (seq !== opSeq) return;
    toast.success(`已导入：新增 ${stats.added}，更新 ${stats.updated}，跳过 ${stats.skipped}`);
    emit('imported', { ...stats, scope: targetScope.value });
    emit('update:open', false);
  } catch (error) {
    if (seq !== opSeq) return;
    toast.error(`批量导入失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (seq === opSeq) {
      committing.value = false;
    }
  }
}

function handleOpenChange(open: boolean): void {
  if (!open) {
    abortActiveWork();
    emit('update:open', false);
  }
}

function handleClose(): void {
  abortActiveWork();
  emit('update:open', false);
}

onBeforeUnmount(() => {
  abortActiveWork();
});
</script>

<template>
  <InkModal
    :open="open"
    :title="step === 'source' ? 'AI 批量导入角色' : '核对并批量导入角色'"
    :subtitle="
      step === 'source'
        ? '从酒馆资料、外部文档或同人作品批量生成结构化角色卡'
        : '核对角色名与特殊标注（@名#标注），确认后一次性写入名录'
    "
    width="lg"
    data-ink-batch-import-modal
    @update:open="handleOpenChange"
  >
    <!-- Step 1: Source Selection -->
    <div v-if="step === 'source'" class="ink-batch-import-body" data-ink-batch-step="source">
      <div class="ink-hub-subnav" role="tablist" aria-label="批量导入来源">
        <button
          type="button"
          role="tab"
          class="ink-hub-subnav-btn"
          :class="{ 'ink-hub-subnav-btn--active': sourceTab === 'st_current' }"
          :aria-selected="sourceTab === 'st_current' ? 'true' : 'false'"
          data-ink-import-tab="st_current"
          @click="switchSourceTab('st_current')"
        >
          <SvgIcon name="book" :size="14" />
          <span>酒馆资料</span>
        </button>
        <button
          type="button"
          role="tab"
          class="ink-hub-subnav-btn"
          :class="{ 'ink-hub-subnav-btn--active': sourceTab === 'text' }"
          :aria-selected="sourceTab === 'text' ? 'true' : 'false'"
          data-ink-import-tab="text"
          @click="switchSourceTab('text')"
        >
          <SvgIcon name="upload" :size="14" />
          <span>粘贴 / 上传文件</span>
        </button>
        <button
          type="button"
          role="tab"
          class="ink-hub-subnav-btn"
          :class="{ 'ink-hub-subnav-btn--active': sourceTab === 'fandom' }"
          :aria-selected="sourceTab === 'fandom' ? 'true' : 'false'"
          data-ink-import-tab="fandom"
          @click="switchSourceTab('fandom')"
        >
          <SvgIcon name="sparkles" :size="14" />
          <span>同人速建</span>
        </button>
      </div>

      <!-- Tab 1A: ST Current Sources -->
      <div v-if="sourceTab === 'st_current'" class="ink-batch-pane" data-ink-import-pane="st_current">
        <div class="ink-batch-source-toolbar">
          <div class="ink-batch-source-search">
            <InkInput
              v-model="stSearch"
              size="sm"
              type="search"
              placeholder="筛选条目名称或关键词…"
              data-ink-input="st-source-search"
            >
              <template #prefix>
                <SvgIcon name="search" :size="13" />
              </template>
            </InkInput>
          </div>
          <div class="ink-batch-source-actions">
            <InkButton
              variant="ghost"
              size="sm"
              :disabled="loadingStSources || extracting"
              data-ink-action="st-select-all"
              @click="selectAllStEntries"
            >
              全选
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              :disabled="loadingStSources || extracting"
              data-ink-action="st-select-recommended"
              @click="selectRecommendedStEntries"
            >
              仅选推荐
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              :disabled="loadingStSources || extracting"
              data-ink-action="st-select-clear"
              @click="clearStEntriesSelection"
            >
              清空
            </InkButton>
            <InkButton
              variant="secondary"
              size="sm"
              :loading="loadingStSources"
              :disabled="extracting"
              data-ink-action="refresh-st-sources"
              @click="loadStSources"
            >
              <SvgIcon name="refresh" :size="13" />
              <span>刷新</span>
            </InkButton>
          </div>
        </div>

        <div v-if="stWarnings.length > 0" class="ink-quick-avatar-notice" role="status" data-ink-st-warnings>
          <SvgIcon name="alert" :size="14" />
          <div>
            <div v-for="(warn, idx) in stWarnings" :key="idx">{{ warn }}</div>
          </div>
        </div>

        <div v-if="loadingStSources" class="ink-batch-empty">
          正在读取当前酒馆角色卡与绑定世界书…
        </div>
        <div v-else-if="stEntries.length === 0" class="ink-batch-empty">
          当前聊天未读取到可用角色卡或世界书条目，可切换到「粘贴 / 上传文件」或「同人速建」。
        </div>
        <div v-else class="ink-batch-entry-list" data-ink-st-entry-list>
          <label
            v-for="entry in displayedStEntries"
            :key="entry.id"
            class="ink-batch-entry-row"
            :class="{ 'ink-batch-entry-row--checked': selectedStEntryIds.has(entry.id) }"
            :data-ink-st-entry-id="entry.id"
          >
            <input
              type="checkbox"
              class="ink-batch-checkbox"
              :checked="selectedStEntryIds.has(entry.id)"
              :disabled="extracting"
              @change="toggleStEntry(entry.id)"
            />
            <div class="ink-batch-entry-main">
              <div class="ink-batch-entry-title-line">
                <span class="ink-batch-entry-title">{{ entry.title }}</span>
                <span class="ink-meta-tag">{{ SOURCE_TYPE_LABELS[entry.sourceType] }}</span>
                <span v-if="entry.recommended" class="ink-meta-tag ink-meta-tag--accent">推荐</span>
                <span class="ink-meta-tag ink-meta-tag--mono">{{ entry.charCount }} 字</span>
              </div>
              <div class="ink-batch-entry-meta">
                <span>{{ entry.sourceName }}</span>
                <span v-if="entry.keys.length > 0">· 关键词：{{ entry.keys.slice(0, 5).join('、') }}</span>
              </div>
            </div>
          </label>
        </div>

        <div v-if="remainingStEntryCount > 0" class="ink-char-load-more">
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="load-more-st-entries"
            @click="visibleSourceCount += SOURCE_PAGE_SIZE"
          >
            显示更多条目（剩余 {{ remainingStEntryCount }} 条）
          </InkButton>
        </div>

        <div class="ink-batch-stats-line">
          <span>已选 {{ selectedStEntries.length }} / {{ stEntries.length }} 条</span>
          <span>· 约 {{ selectedStCharCount }} 字符</span>
        </div>

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="stDefaultQualifier"
            size="sm"
            label="默认特殊标注（可选，防重名与分组）"
            placeholder="例如：作品名 / 世界观名（可留空）"
            :disabled="extracting"
            data-ink-input="import-default-qualifier"
          />
          <InkInput
            v-model="stHint"
            size="sm"
            label="补充提取提示（可选）"
            placeholder="例如：仅提取主要出场角色，保留原作服装"
            :disabled="extracting"
            data-ink-input="import-extract-hint"
          />
        </div>
      </div>

      <!-- Tab 1B: Paste / Upload Files -->
      <div v-else-if="sourceTab === 'text'" class="ink-batch-pane" data-ink-import-pane="text">
        <div class="ink-batch-upload-bar">
          <InkButton
            variant="secondary"
            size="sm"
            :disabled="extracting"
            data-ink-action="upload-import-file"
            @click="fileUploadInput?.click()"
          >
            <SvgIcon name="upload" :size="13" />
            <span>上传文件（.json / .png / .txt / .md）</span>
          </InkButton>
          <input
            ref="fileUploadInput"
            type="file"
            multiple
            accept=".json,.png,.txt,.md,application/json,image/png,text/plain,text/markdown"
            class="ink-sr-file-input"
            data-ink-input="import-file-input"
            @change="handleImportFileChange"
          />
          <span class="ink-field-hint">
            支持世界书/角色卡 JSON、酒馆角色卡 PNG 与纯文本设定；总计约 {{ totalTextSourceChars }} 字符
          </span>
        </div>

        <div v-if="uploadedEntries.length > 0" class="ink-batch-uploaded-chips" data-ink-uploaded-entries>
          <span
            v-for="entry in displayedUploadedEntries"
            :key="entry.id"
            class="ink-char-chip ink-char-chip--active"
          >
            <span>{{ entry.title }} ({{ entry.charCount }}字)</span>
            <button
              type="button"
              class="ink-batch-chip-remove"
              aria-label="移除该资料"
              :disabled="extracting"
              @click="removeUploadedEntry(entry.id)"
            >
              <SvgIcon name="close" :size="11" />
            </button>
          </span>
        </div>

        <div v-if="remainingUploadedEntryCount > 0" class="ink-char-load-more">
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="load-more-uploaded-entries"
            @click="visibleSourceCount += SOURCE_PAGE_SIZE"
          >
            显示更多条目（剩余 {{ remainingUploadedEntryCount }} 条）
          </InkButton>
        </div>

        <InkTextarea
          v-model="pasteText"
          label="粘贴设定文本 / Wiki / 角色简介"
          :rows="5"
          :disabled="extracting"
          placeholder="直接粘贴多位角色的中文/英文设定、人物表或 Wiki 简介…"
          data-ink-input="import-paste-text"
        />

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="textDefaultQualifier"
            size="sm"
            label="默认特殊标注（可选）"
            placeholder="例如：原神 / 原创世界观"
            :disabled="extracting"
            data-ink-input="import-text-qualifier"
          />
          <InkInput
            v-model="textHint"
            size="sm"
            label="补充提取提示（可选）"
            placeholder="例如：忽略路人，重点整理常服"
            :disabled="extracting"
            data-ink-input="import-text-hint"
          />
        </div>
      </div>

      <!-- Tab 1C: Fandom Quick Build -->
      <div v-else class="ink-batch-pane" data-ink-import-pane="fandom">
        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="fandomWorkName"
            label="作品名（必填）"
            placeholder="例如：原神 / 葬送的芙莉莲 / 东方Project"
            :disabled="extracting"
            data-ink-input="fandom-work-name"
          />
          <InkInput
            :model-value="fandomQualifier"
            label="默认特殊标注（自动同步作品名，可调整）"
            placeholder="留空则不加 #标注"
            :disabled="extracting"
            data-ink-input="fandom-qualifier"
            @update:model-value="handleFandomQualifierInput"
          />
        </div>

        <InkTextarea
          v-model="fandomNamesText"
          label="角色名单（每行一个，或用逗号 / 顿号分隔）"
          :rows="4"
          :disabled="extracting"
          :hint="`已解析 ${parsedFandomNames.length} 位角色`"
          placeholder="例如：&#10;芙莉莲、菲伦、休塔尔克"
          data-ink-input="fandom-names"
        />

        <InkInput
          v-model="fandomStyleNote"
          size="sm"
          label="版本 / 服装备注（可选）"
          placeholder="例如：原作经典常服 / 泳装皮肤 / 校园制服"
          :disabled="extracting"
          data-ink-input="fandom-style-note"
        />

        <div class="ink-batch-switch-box">
          <InkSwitch
            v-model="fandomIncludeDanbooru"
            label="包含原生 Danbooru 角色词"
            description="在标签首位放入角色公认英文词（如 frieren），对 NovelAI / Anima 还原度更高"
            :disabled="extracting"
            data-ink-switch="fandom-danbooru-tag"
          />
        </div>
      </div>

      <!-- Progress Bar -->
      <div v-if="extracting" class="ink-batch-progress" role="status" data-ink-batch-progress>
        <div class="ink-batch-progress-head">
          <span>
            {{
              progressTotal > 0
                ? `正在提取第 ${progressDone} / ${progressTotal} 批…`
                : '正在准备并调用 AI 提取角色…'
            }}
          </span>
          <InkButton
            variant="ghost"
            size="sm"
            data-ink-action="cancel-batch-extract"
            @click="handleCancelExtract"
          >
            <SvgIcon name="close" :size="12" />
            <span>取消提取</span>
          </InkButton>
        </div>
        <div class="ink-batch-progress-track">
          <div
            class="ink-batch-progress-fill"
            :style="{
              width:
                progressTotal > 0
                  ? `${Math.max(8, Math.round((progressDone / progressTotal) * 100))}%`
                  : '25%',
            }"
          />
        </div>
      </div>
    </div>

    <!-- Step 2: Review & Commit -->
    <div v-else class="ink-batch-import-body" data-ink-batch-step="review">
      <div class="ink-batch-review-controls">
        <div class="ink-batch-control-group">
          <span class="ink-field-label">写入作用域</span>
          <div class="ink-segmented" role="radiogroup" aria-label="目标作用域">
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': targetScope === 'chat' }"
              data-ink-import-scope="chat"
              @click="setTargetScope('chat')"
            >
              当前聊天
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': targetScope === 'global' }"
              data-ink-import-scope="global"
              @click="setTargetScope('global')"
            >
              全局
            </button>
          </div>
        </div>

        <div class="ink-batch-control-group">
          <span class="ink-field-label">重复冲突策略</span>
          <div class="ink-segmented" role="radiogroup" aria-label="冲突策略">
            <button
              v-for="mode in CONFLICT_MODES"
              :key="mode.value"
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': conflictMode === mode.value }"
              :data-ink-conflict-mode="mode.value"
              @click="conflictMode = mode.value"
            >
              {{ mode.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="ink-batch-qualifier-bar">
        <div class="ink-batch-qualifier-input">
          <InkInput
            v-model="batchQualifierInput"
            size="sm"
            placeholder="统一设置本批特殊标注（留空可清除）"
            data-ink-input="batch-qualifier"
          />
        </div>
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="apply-batch-qualifier"
          @click="applyBatchQualifier"
        >
          应用到全部
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="review-select-all"
          @click="selectAllReviewItems(true)"
        >
          全选
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="review-select-none"
          @click="selectAllReviewItems(false)"
        >
          取消全选
        </InkButton>
      </div>

      <div class="ink-batch-conflict-summary" data-ink-import-conflict-summary>
        <span class="ink-badge ink-badge--success" data-ink-conflict-count="new">
          新增 {{ conflictSummary.added }}
        </span>
        <span class="ink-badge ink-badge--warning" data-ink-conflict-count="exact_duplicate">
          与库重复 {{ conflictSummary.exactDuplicate }}
        </span>
        <span
          class="ink-badge"
          :class="conflictSummary.batchDuplicate > 0 ? 'ink-badge--danger' : 'ink-badge--muted'"
          data-ink-conflict-count="batch_duplicate"
        >
          批内重复 {{ conflictSummary.batchDuplicate }}
        </span>
        <span class="ink-badge ink-badge--info" data-ink-conflict-count="same_name_diff_qualifier">
          同名不同标注并存 {{ conflictSummary.sameNameDiffQualifier }}
        </span>
      </div>

      <div class="ink-batch-review-list" data-ink-review-list>
        <div
          v-for="item in displayedReviewItems"
          :key="item.uid"
          class="ink-batch-review-card"
          :class="{ 'ink-batch-review-card--unchecked': !item.selected }"
          data-ink-review-item
        >
          <div class="ink-batch-review-head">
            <label class="ink-batch-review-check">
              <input
                v-model="item.selected"
                type="checkbox"
                class="ink-batch-checkbox"
                data-ink-review-checkbox
              />
              <span class="ink-batch-review-ref">
                {{ formatCharacterRef({ name: item.name || '未命名', qualifier: item.qualifier }) }}
              </span>
            </label>

            <div class="ink-batch-review-badges">
              <span
                v-if="!item.selected"
                class="ink-badge ink-badge--muted"
                data-ink-review-status="unselected"
              >
                未勾选
              </span>
              <span
                v-else-if="!normalizeCharacterName(item.name)"
                class="ink-badge ink-badge--muted"
                data-ink-review-status="invalid"
              >
                缺少角色名
              </span>
              <span
                v-else-if="rowConflictMap.get(item.uid)?.status === 'exact_duplicate'"
                class="ink-badge ink-badge--warning"
                data-ink-review-status="exact_duplicate"
              >
                与库重复 · 将按策略处理
              </span>
              <span
                v-else-if="rowConflictMap.get(item.uid)?.status === 'batch_duplicate'"
                class="ink-badge ink-badge--danger"
                data-ink-review-status="batch_duplicate"
              >
                批内重复 · 将与前项合并
              </span>
              <span
                v-else-if="rowConflictMap.get(item.uid)?.status === 'same_name_diff_qualifier'"
                class="ink-badge ink-badge--info"
                data-ink-review-status="same_name_diff_qualifier"
              >
                同名不同标注 · 独立并存为 {{ formatCharacterRef(item) }}
              </span>
              <span
                v-else
                class="ink-badge ink-badge--success"
                data-ink-review-status="new"
              >
                新增
              </span>

              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="toggle-review-traits"
                @click="item.expanded = !item.expanded"
              >
                <span>{{ item.expanded ? '收起外貌' : '微调外貌' }}</span>
                <SvgIcon
                  name="chevron-down"
                  :size="13"
                  class="ink-collapse-chevron"
                  :class="{ 'ink-collapse-chevron--open': item.expanded }"
                />
              </InkButton>
            </div>
          </div>

          <div class="ink-batch-review-fields">
            <InkInput
              v-model="item.name"
              size="sm"
              label="角色名"
              placeholder="角色主名"
              data-ink-review-name
            />
            <InkInput
              v-model="item.qualifier"
              size="sm"
              label="特殊标注"
              placeholder="可选，如 原神"
              data-ink-review-qualifier
            />
            <InkInput
              v-model="item.aliasesText"
              size="sm"
              label="别名"
              placeholder="逗号分隔"
              data-ink-review-aliases
            />
            <InkInput
              v-model="item.briefNote"
              size="sm"
              label="身份备注"
              placeholder="简短身份定位"
              data-ink-review-brief
            />
          </div>

          <div v-if="item.expanded" class="ink-batch-review-traits">
            <div class="ink-editor-grid ink-editor-grid--2">
              <InkTextarea
                v-model="item.staticTags"
                label="固定外貌（标签）"
                :rows="2"
                monospace
              />
              <InkTextarea
                v-model="item.staticNatural"
                label="固定外貌（自然语言）"
                :rows="2"
              />
            </div>
            <div class="ink-editor-grid ink-editor-grid--2">
              <InkTextarea
                v-model="item.dynamicTags"
                label="默认常服（标签）"
                :rows="2"
                monospace
              />
              <InkTextarea
                v-model="item.dynamicNatural"
                label="默认常服（自然语言）"
                :rows="2"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-if="reviewItems.length > reviewVisibleCount" class="ink-char-load-more">
        <InkButton
          variant="secondary"
          size="sm"
          @click="reviewVisibleCount += REVIEW_PAGE_SIZE"
        >
          显示更多（剩余 {{ reviewItems.length - reviewVisibleCount }} 人）
        </InkButton>
      </div>
    </div>

    <template #footer>
      <template v-if="step === 'source'">
        <InkButton variant="ghost" size="sm" @click="handleClose">
          取消
        </InkButton>
        <InkButton
          variant="primary"
          size="sm"
          :loading="extracting"
          :disabled="!canStartExtract"
          data-ink-action="start-batch-extract"
          @click="handleStartExtract"
        >
          <SvgIcon name="sparkles" :size="13" />
          <span>{{ sourceTab === 'fandom' ? '开始 AI 生成' : '开始 AI 提取' }}</span>
        </InkButton>
      </template>

      <template v-else>
        <InkButton
          v-if="!openedFromPack"
          variant="ghost"
          size="sm"
          :disabled="committing"
          data-ink-action="batch-back-to-source"
          @click="step = 'source'"
        >
          返回上一步
        </InkButton>
        <InkButton variant="ghost" size="sm" :disabled="committing" @click="handleClose">
          取消
        </InkButton>
        <InkButton
          variant="primary"
          size="sm"
          :loading="committing"
          :disabled="selectedReviewItems.length === 0 || committing"
          data-ink-action="confirm-batch-import"
          @click="handleConfirmImport"
        >
          <SvgIcon name="check" :size="13" />
          <span>确认批量导入（{{ selectedReviewItems.length }} 人）</span>
        </InkButton>
      </template>
    </template>
  </InkModal>
</template>
