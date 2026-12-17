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
  StSourceBook,
  StSourceEntry,
} from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { collectCurrentStCharacterSources, fetchStWorldInfoBook } from '../st/worldInfo';
import {
  commitBatchCharacterImport,
  extractCharactersFromSources,
  generateFandomCharacters,
  type BatchFailureInfo,
} from '../state/characterTools';
import { chatSettings, settings } from '../state/settings';
import {
  InkButton,
  InkInput,
  InkModal,
  InkSwitch,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import { createUid, openSettings } from './uiState';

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
const { confirm } = useConfirm();

const step = ref<WizardStep>('source');
const sourceTab = ref<SourceTab>('st_current');
const openedFromPack = ref(false);

// Captured chat guard when opening or switching to chat scope
let capturedChatGuard: { chatId?: string; metadataRef?: Record<string, unknown> } = {};

// Abort & stale-write control
let opSeq = 0;
let bookLoadSeq = 0;
let fileSessionToken = 0;
let fileReadQueue: Promise<void> = Promise.resolve();
let activeAbort: AbortController | null = null;
let bookAbort: AbortController | null = null;
const pendingFileReads = ref(0);

// Step 1A: ST Current Sources (Two-level catalog + lazy global world books)
const loadingStSources = ref(false);
const stCatalogLoaded = ref(false);
const stBooks = ref<StSourceBook[]>([]);
const activeStBookId = ref<string | null>(null);
const loadingStBookId = ref<string | null>(null);
const selectedStEntryIds = ref<Set<string>>(new Set());
const stWarnings = ref<string[]>([]);
const stSearch = ref('');
const visibleSourceCount = ref(SOURCE_PAGE_SIZE);
const stSuggestedQualifier = ref('');
const stDefaultQualifier = ref('');
const stDefaultQualifierTouched = ref(false);
const stHint = ref('');

// Step 1B: Paste / Upload Files
const pasteText = ref('');
const uploadedEntries = ref<StSourceEntry[]>([]);
const textDefaultQualifier = ref('');
const textHint = ref('');
const fileUploadInput = ref<HTMLInputElement | null>(null);
const isDragOver = ref(false);

// Step 1C: Fandom Quick Build
const fandomWorkName = ref('');
const fandomQualifier = ref('');
const fandomQualifierTouched = ref(false);
const fandomNamesText = ref('');
const fandomStyleNote = ref('');
const fandomIncludeDanbooru = ref(true);

// Extraction progress & inline diagnostic error
const extracting = ref(false);
const progressDone = ref(0);
const progressTotal = ref(0);
const extractError = ref('');
const batchFailures = ref<BatchFailureInfo[]>([]);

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

function invalidateFileSession(): void {
  fileSessionToken += 1;
  fileReadQueue = Promise.resolve();
  pendingFileReads.value = 0;
}

function abortBookLoad(): void {
  bookLoadSeq += 1;
  if (bookAbort) {
    bookAbort.abort();
    bookAbort = null;
  }
  loadingStBookId.value = null;
}

function abortActiveWork(): void {
  opSeq += 1;
  abortBookLoad();
  invalidateFileSession();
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
  stCatalogLoaded.value = false;
  stBooks.value = [];
  activeStBookId.value = null;
  selectedStEntryIds.value = new Set();
  stWarnings.value = [];
  stSearch.value = '';
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
  stSuggestedQualifier.value = '';
  stDefaultQualifier.value = '';
  stDefaultQualifierTouched.value = false;
  stHint.value = '';
  pasteText.value = '';
  uploadedEntries.value = [];
  textDefaultQualifier.value = '';
  textHint.value = '';
  isDragOver.value = false;
  fandomWorkName.value = '';
  fandomQualifier.value = '';
  fandomQualifierTouched.value = false;
  fandomNamesText.value = '';
  fandomStyleNote.value = '';
  fandomIncludeDanbooru.value = true;
  progressDone.value = 0;
  progressTotal.value = 0;
  extractError.value = '';
  batchFailures.value = [];
  conflictMode.value = 'fill_empty';
  batchQualifierInput.value = '';
  reviewItems.value = [];
  reviewVisibleCount.value = REVIEW_PAGE_SIZE;
}

async function loadStSources(options: { keepActiveBookId?: string; resetQualifier?: boolean } = {}): Promise<void> {
  if (extracting.value) return;
  abortActiveWork();
  const seq = opSeq;
  const controller = new AbortController();
  activeAbort = controller;
  loadingStSources.value = true;
  activeStBookId.value = null;
  stSearch.value = '';
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
  selectedStEntryIds.value = new Set();
  if (options.resetQualifier) {
    stDefaultQualifierTouched.value = false;
  }
  stWarnings.value = [];
  try {
    const result = await collectCurrentStCharacterSources(undefined, controller.signal);
    if (seq !== opSeq || controller.signal.aborted) return;
    stBooks.value = result.books.map((book) => ({
      ...book,
      entries: [...book.entries],
    }));
    stCatalogLoaded.value = true;
    visibleSourceCount.value = SOURCE_PAGE_SIZE;
    stWarnings.value = [...result.warnings];
    selectedStEntryIds.value = new Set();
    stSuggestedQualifier.value = result.suggestedQualifier;
    if (!stDefaultQualifierTouched.value) {
      stDefaultQualifier.value = result.suggestedQualifier;
    }
    if (options.keepActiveBookId && stBooks.value.some((book) => book.id === options.keepActiveBookId)) {
      activeStBookId.value = options.keepActiveBookId;
    }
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

async function loadSingleStBook(book: StSourceBook): Promise<void> {
  if (extracting.value || !book.worldName) return;
  abortBookLoad();
  const seq = bookLoadSeq;
  const catalogSeq = opSeq;
  const bookId = book.id;
  const worldName = book.worldName;
  const prevError = book.error;
  const controller = new AbortController();
  bookAbort = controller;
  loadingStBookId.value = bookId;
  book.error = undefined;
  try {
    const entries = await fetchStWorldInfoBook(worldName, undefined, controller.signal);
    if (seq !== bookLoadSeq || catalogSeq !== opSeq || controller.signal.aborted) return;
    const target = stBooks.value.find((item) => item.id === bookId);
    if (!target) return;
    target.entries = [...entries];
    target.loaded = true;
    target.error = undefined;
    if (prevError) {
      stWarnings.value = stWarnings.value.filter((item) => item !== prevError);
    }
  } catch (error) {
    if (
      seq !== bookLoadSeq ||
      catalogSeq !== opSeq ||
      controller.signal.aborted ||
      (error instanceof Error && error.name === 'AbortError')
    ) {
      return;
    }
    const target = stBooks.value.find((item) => item.id === bookId);
    if (target) {
      target.error = error instanceof Error ? error.message : String(error);
    }
  } finally {
    if (seq === bookLoadSeq) {
      bookAbort = null;
      loadingStBookId.value = null;
    }
  }
}

function openStBook(book: StSourceBook): void {
  if (extracting.value) return;
  abortBookLoad();
  activeStBookId.value = book.id;
  stSearch.value = '';
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
  if (!book.loaded && !book.error && book.worldName) {
    void loadSingleStBook(book);
  }
}

function backToStCatalog(): void {
  if (extracting.value) return;
  abortBookLoad();
  activeStBookId.value = null;
  stSearch.value = '';
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
}

function retryLoadStBook(book: StSourceBook): void {
  if (extracting.value) return;
  // Bound worldbook retries must re-collect through the single source of truth
  // so embedded lorebook deduplication and selection state stay consistent.
  if (book.category === 'bound') {
    void loadStSources({ keepActiveBookId: book.id });
  } else if (book.worldName) {
    void loadSingleStBook(book);
  } else {
    void loadStSources();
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

function handleStDefaultQualifierInput(val: string): void {
  stDefaultQualifierTouched.value = true;
  stDefaultQualifier.value = val;
}

function handleFandomQualifierInput(val: string): void {
  fandomQualifierTouched.value = true;
  fandomQualifier.value = val;
}

watch(stSearch, () => {
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
});

function switchSourceTab(tab: SourceTab): void {
  if (extracting.value || tab === sourceTab.value) return;
  abortBookLoad();
  if (activeStBook.value && !activeStBook.value.loaded && !activeStBook.value.error) {
    activeStBookId.value = null;
  }
  if (loadingStSources.value) {
    opSeq += 1;
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
    loadingStSources.value = false;
  }
  invalidateFileSession();
  visibleSourceCount.value = SOURCE_PAGE_SIZE;
  isDragOver.value = false;
  extractError.value = '';
  sourceTab.value = tab;
  if (tab === 'st_current' && !stCatalogLoaded.value && !loadingStSources.value) {
    void loadStSources();
  }
}

// ST Two-Level Catalog & Cross-Book Selection
const activeStBook = computed<StSourceBook | null>(() =>
  activeStBookId.value ? (stBooks.value.find((book) => book.id === activeStBookId.value) ?? null) : null,
);

const loadingActiveBook = computed<boolean>(() =>
  Boolean(activeStBookId.value && loadingStBookId.value === activeStBookId.value),
);

function matchesStBookSearch(book: StSourceBook, query: string): boolean {
  if (!query) return true;
  return (
    book.name.toLocaleLowerCase().includes(query) ||
    book.relationLabel.toLocaleLowerCase().includes(query)
  );
}

const filteredBoundBooks = computed<StSourceBook[]>(() => {
  const q = stSearch.value.trim().toLocaleLowerCase();
  return stBooks.value.filter((book) => book.category === 'bound' && matchesStBookSearch(book, q));
});

const filteredGlobalBooks = computed<StSourceBook[]>(() => {
  const q = stSearch.value.trim().toLocaleLowerCase();
  return stBooks.value.filter((book) => book.category === 'global' && matchesStBookSearch(book, q));
});

const filteredActiveBookEntries = computed<StSourceEntry[]>(() => {
  const book = activeStBook.value;
  if (!book || !book.loaded) return [];
  const q = stSearch.value.trim().toLocaleLowerCase();
  if (!q) return book.entries;
  return book.entries.filter(
    (entry) =>
      entry.title.toLocaleLowerCase().includes(q) ||
      entry.keys.some((k) => k.toLocaleLowerCase().includes(q)),
  );
});

const displayedActiveBookEntries = computed<StSourceEntry[]>(() =>
  filteredActiveBookEntries.value.slice(0, visibleSourceCount.value),
);

const remainingActiveBookEntryCount = computed<number>(() =>
  Math.max(0, filteredActiveBookEntries.value.length - visibleSourceCount.value),
);

const allLoadedStEntries = computed<StSourceEntry[]>(() =>
  stBooks.value.flatMap((book) => (book.loaded ? book.entries : [])),
);

const selectedStEntries = computed<StSourceEntry[]>(() =>
  allLoadedStEntries.value.filter((entry) => selectedStEntryIds.value.has(entry.id)),
);

const selectedStBookList = computed<StSourceBook[]>(() =>
  stBooks.value.filter(
    (book) => book.loaded && book.entries.some((entry) => selectedStEntryIds.value.has(entry.id)),
  ),
);

const selectedStBookCount = computed<number>(() => selectedStBookList.value.length);

const selectedStCharCount = computed<number>(() =>
  selectedStEntries.value.reduce((sum, entry) => sum + entry.charCount, 0),
);

const estimatedStBatchCount = computed<number>(() =>
  selectedStCharCount.value > 0 ? Math.max(1, Math.ceil(selectedStCharCount.value / 8000)) : 0,
);

watch(selectedStBookList, (books) => {
  if (stDefaultQualifierTouched.value) return;
  if (books.length === 1 && books[0]!.category === 'global') {
    stDefaultQualifier.value = normalizeCharacterQualifier(books[0]!.name);
  } else {
    stDefaultQualifier.value = stSuggestedQualifier.value;
  }
});

function getBookSelectedCount(book: StSourceBook): number {
  if (!book.loaded || book.entries.length === 0) return 0;
  let count = 0;
  for (const entry of book.entries) {
    if (selectedStEntryIds.value.has(entry.id)) count += 1;
  }
  return count;
}

function isBookFullySelected(book: StSourceBook): boolean {
  return book.loaded && book.entries.length > 0 && getBookSelectedCount(book) === book.entries.length;
}

function isBookIndeterminate(book: StSourceBook): boolean {
  const count = getBookSelectedCount(book);
  return book.loaded && book.entries.length > 0 && count > 0 && count < book.entries.length;
}

const activeBookSelectedCount = computed<number>(() =>
  activeStBook.value ? getBookSelectedCount(activeStBook.value) : 0,
);

function formatEntryPreview(content: string): string {
  const collapsed = content.replace(/\s+/g, ' ').trim();
  if (!collapsed) return '';
  return collapsed.length > 72 ? `${collapsed.slice(0, 72)}…` : collapsed;
}

function toggleBookSelection(book: StSourceBook): void {
  if (extracting.value || !book.loaded || book.entries.length === 0) return;
  const next = new Set(selectedStEntryIds.value);
  if (isBookFullySelected(book)) {
    for (const entry of book.entries) next.delete(entry.id);
  } else {
    for (const entry of book.entries) next.add(entry.id);
  }
  selectedStEntryIds.value = next;
}

function toggleStEntry(id: string): void {
  if (extracting.value) return;
  const next = new Set(selectedStEntryIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  selectedStEntryIds.value = next;
}

function selectAllActiveBookEntries(): void {
  const book = activeStBook.value;
  if (extracting.value || !book || !book.loaded || book.entries.length === 0) return;
  const next = new Set(selectedStEntryIds.value);
  for (const entry of book.entries) next.add(entry.id);
  selectedStEntryIds.value = next;
}

function selectRecommendedActiveBookEntries(): void {
  const book = activeStBook.value;
  if (extracting.value || !book || !book.loaded || book.entries.length === 0) return;
  const next = new Set(selectedStEntryIds.value);
  for (const entry of book.entries) {
    if (entry.recommended) next.add(entry.id);
    else next.delete(entry.id);
  }
  selectedStEntryIds.value = next;
}

function clearActiveBookEntriesSelection(): void {
  const book = activeStBook.value;
  if (extracting.value || !book || !book.loaded || book.entries.length === 0) return;
  const next = new Set(selectedStEntryIds.value);
  for (const entry of book.entries) next.delete(entry.id);
  selectedStEntryIds.value = next;
}

function clearAllStEntriesSelection(): void {
  if (extracting.value) return;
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

function handleDragOver(): void {
  if (extracting.value) return;
  isDragOver.value = true;
}

function handleDragLeave(event: DragEvent): void {
  const current = event.currentTarget as HTMLElement | null;
  const related = event.relatedTarget as Node | null;
  if (current && related && current.contains(related)) return;
  isDragOver.value = false;
}

function handleDropFiles(event: DragEvent): void {
  isDragOver.value = false;
  if (extracting.value) return;
  const files = Array.from(event.dataTransfer?.files ?? []);
  if (files.length === 0) return;
  void processImportFiles(files);
}

type ImportFileKind = 'png' | 'json' | 'text';

function classifyImportFile(file: File): ImportFileKind | null {
  const lower = file.name.trim().toLowerCase();
  const mime = (file.type || '').trim().toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  const ext = dotIdx > 0 ? lower.slice(dotIdx) : '';

  if (ext === '.png') return 'png';
  if (ext === '.json') return 'json';
  if (ext === '.txt' || ext === '.md') return 'text';
  if (ext) return null;

  if (mime === 'image/png') return 'png';
  if (mime === 'application/json') return 'json';
  if (mime === 'text/plain' || mime === 'text/markdown') return 'text';
  return null;
}

async function handleImportFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (extracting.value || files.length === 0) return;
  await processImportFiles(files);
}

function processImportFiles(files: File[]): Promise<void> {
  if (
    files.length === 0 ||
    extracting.value ||
    !props.open ||
    step.value !== 'source' ||
    sourceTab.value !== 'text'
  ) {
    return Promise.resolve();
  }

  const sessionToken = fileSessionToken;
  const isStale = () =>
    sessionToken !== fileSessionToken ||
    extracting.value ||
    !props.open ||
    step.value !== 'source' ||
    sourceTab.value !== 'text';

  let remainingInBatch = files.length;
  pendingFileReads.value += remainingInBatch;

  const run = async (): Promise<void> => {
    try {
      for (const file of files) {
        if (isStale()) return;
        try {
          const fileKind = classifyImportFile(file);
          if (!fileKind) {
            toast.warning(`不支持的文件类型「${file.name}」，仅支持 .json / .png / .txt / .md`);
            continue;
          }
          if (fileKind === 'png') {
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
          } else if (fileKind === 'json') {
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
              if (pendingFileReads.value > 1 || uploadedEntries.value.length > 0) {
                toast.warning(
                  `「${file.name}」是 SceneWeave 角色包，请单独导入以免中断同批资料读取`,
                );
                continue;
              }
              const packCandidates = parseCharacterPack(raw);
              if (isStale()) return;
              if (packCandidates.length === 0) {
                toast.warning('角色包中没有可导入的角色');
                return;
              }
              batchFailures.value = [];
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
        } finally {
          remainingInBatch -= 1;
          if (sessionToken === fileSessionToken) {
            pendingFileReads.value = Math.max(0, pendingFileReads.value - 1);
          }
        }
      }
    } finally {
      if (remainingInBatch > 0 && sessionToken === fileSessionToken) {
        pendingFileReads.value = Math.max(0, pendingFileReads.value - remainingInBatch);
        remainingInBatch = 0;
      }
    }
  };

  const queued = fileReadQueue.then(run, run);
  fileReadQueue = queued;
  return queued;
}

// Fandom parsed list
const parsedFandomNames = computed<string[]>(() => parseFandomNameList(fandomNamesText.value));
const fandomPreviewNames = computed<string[]>(() => parsedFandomNames.value.slice(0, 12));
const fandomOverflowCount = computed<number>(() => Math.max(0, parsedFandomNames.value.length - 12));
const readingFiles = computed<boolean>(() => pendingFileReads.value > 0);

const canStartExtract = computed<boolean>(() => {
  if (extracting.value || loadingStSources.value || readingFiles.value) return false;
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
  extractError.value = '';
  batchFailures.value = [];
  progressDone.value = 0;
  progressTotal.value = 0;

  try {
    let candidates: CharacterDraftCandidate[] = [];
    const onProgress = (done: number, total: number) => {
      if (seq !== opSeq || controller.signal.aborted) return;
      progressDone.value = done;
      progressTotal.value = total;
    };
    const onBatchError = (failure: BatchFailureInfo) => {
      if (seq !== opSeq || controller.signal.aborted) return;
      batchFailures.value = [...batchFailures.value, failure];
    };

    if (sourceTab.value === 'st_current') {
      const qualifier = normalizeCharacterQualifier(stDefaultQualifier.value) || undefined;
      candidates = await extractCharactersFromSources({
        entries: selectedStEntries.value.map((e) => ({ title: e.title, content: e.content })),
        defaultQualifier: qualifier,
        hint: stHint.value.trim() || undefined,
        signal: controller.signal,
        onProgress,
        onBatchError,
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
        onBatchError,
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
        onBatchError,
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
      if (batchFailures.value.length > 0) {
        const message = `部分批次提取失败（${batchFailures.value.length} 批），且其余批次未提取到有效角色，请查看调试日志`;
        extractError.value = message;
        toast.error(message);
      } else {
        toast.warning('未提取到有效角色，请检查资料内容或调整提示');
      }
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
    const message = error instanceof Error ? error.message : String(error);
    extractError.value = message;
    toast.error(`AI 提取失败：${message}`);
  } finally {
    if (seq === opSeq) {
      activeAbort = null;
      extracting.value = false;
    }
  }
}

function handleCancelExtract(): void {
  abortActiveWork();
  extractError.value = '';
  toast.info('已取消 AI 提取');
}

function handleOpenDebugLog(): void {
  handleClose();
  openSettings('debug');
}

async function handleOpenDebugLogFromReview(): Promise<void> {
  if (committing.value) return;
  const accepted = await confirm({
    title: '离开核对并查看调试日志',
    message: '前往调试日志会关闭当前核对窗口，未导入的提取结果和编辑内容将会丢失。建议先完成本批导入，仍要前往吗？',
    confirmText: '仍要前往',
    cancelText: '留在核对页',
    danger: true,
  });
  if (!accepted || committing.value || !props.open) return;
  handleOpenDebugLog();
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

type ReviewStatusKind =
  | 'unselected'
  | 'invalid'
  | 'exact_duplicate'
  | 'batch_duplicate'
  | 'same_name_diff_qualifier'
  | 'new';

function getReviewStatusKind(item: ReviewItem): ReviewStatusKind {
  if (!item.selected) return 'unselected';
  if (!normalizeCharacterName(item.name)) return 'invalid';
  const status = rowConflictMap.value.get(item.uid)?.status;
  if (status === 'exact_duplicate') return 'exact_duplicate';
  if (status === 'batch_duplicate') return 'batch_duplicate';
  if (status === 'same_name_diff_qualifier') return 'same_name_diff_qualifier';
  return 'new';
}

function getReviewMonogram(name: string): string {
  const cleaned = normalizeCharacterName(name) || name.trim();
  return cleaned ? cleaned.slice(0, 1).toUpperCase() : '角';
}

function getStaticTraitPreview(item: ReviewItem): string {
  return item.staticTags.trim() || item.staticNatural.trim();
}

function hasDefaultDynamic(item: ReviewItem): boolean {
  return Boolean(item.dynamicTags.trim() || item.dynamicNatural.trim());
}

function setTargetScope(scope: CharacterScope): void {
  if (committing.value) return;
  targetScope.value = scope;
  if (scope === 'chat' && !capturedChatGuard.chatId && !capturedChatGuard.metadataRef) {
    captureLiveChatGuard();
  }
}

function setConflictMode(mode: CharacterImportConflictMode): void {
  if (committing.value) return;
  conflictMode.value = mode;
}

function applyBatchQualifier(): void {
  if (committing.value) return;
  const normalized = normalizeCharacterQualifier(batchQualifierInput.value);
  batchQualifierInput.value = normalized;
  for (const item of reviewItems.value) {
    item.qualifier = normalized;
  }
  toast.info(normalized ? `已将全部角色标注设为「${normalized}」` : '已清空本批角色的特殊标注');
}

function selectAllReviewItems(selected: boolean): void {
  if (committing.value) return;
  for (const item of reviewItems.value) {
    item.selected = selected;
  }
}

function handleBackToSource(): void {
  if (committing.value) return;
  step.value = 'source';
}

async function handleConfirmImport(): Promise<void> {
  if (committing.value) return;
  const chosen = selectedReviewItems.value;
  if (chosen.length === 0) {
    toast.warning('请至少勾选 1 位有效角色');
    return;
  }
  const commitScope = targetScope.value;
  const commitConflictMode = conflictMode.value;
  const commitChatGuard = commitScope === 'chat' ? { ...capturedChatGuard } : undefined;
  const seq = ++opSeq;
  committing.value = true;
  try {
    const candidates = chosen.map(reviewItemToCandidate);
    const stats = await commitBatchCharacterImport({
      scope: commitScope,
      candidates,
      conflictMode: commitConflictMode,
      ...(commitChatGuard ?? {}),
    });
    if (seq !== opSeq) return;
    toast.success(`已导入：新增 ${stats.added}，更新 ${stats.updated}，跳过 ${stats.skipped}`);
    emit('imported', { ...stats, scope: commitScope });
    committing.value = false;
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
    if (committing.value) return;
    abortActiveWork();
    emit('update:open', false);
  }
}

function handleClose(): void {
  if (committing.value) return;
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
    :close-on-backdrop="!committing"
    :close-on-esc="!committing"
    :show-close="!committing"
    data-ink-batch-import-modal
    @update:open="handleOpenChange"
  >
    <!-- Editorial Two-Step Stepper -->
    <div class="ink-batch-stepper" role="list" aria-label="导入步骤" data-ink-batch-stepper>
      <div
        class="ink-batch-step"
        :class="{
          'ink-batch-step--active': step === 'source',
          'ink-batch-step--done': step === 'review',
        }"
        role="listitem"
        :aria-current="step === 'source' ? 'step' : undefined"
      >
        <span class="ink-batch-step-num" aria-hidden="true">
          <SvgIcon v-if="step === 'review'" name="check" :size="11" />
          <template v-else>01</template>
        </span>
        <span class="ink-batch-step-label">{{ openedFromPack ? '角色包来源' : '选择来源' }}</span>
      </div>
      <span
        class="ink-batch-step-line"
        :class="{ 'ink-batch-step-line--done': step === 'review' }"
        aria-hidden="true"
      />
      <div
        class="ink-batch-step"
        :class="{
          'ink-batch-step--active': step === 'review',
          'ink-batch-step--pending': step === 'source',
        }"
        role="listitem"
        :aria-current="step === 'review' ? 'step' : undefined"
      >
        <span class="ink-batch-step-num" aria-hidden="true">02</span>
        <span class="ink-batch-step-label">核对入库</span>
      </div>
    </div>

    <!-- Step 1: Source Selection -->
    <div v-if="step === 'source'" class="ink-batch-import-body" data-ink-batch-step="source">
      <!-- Three-Card Source Switcher -->
      <div class="ink-batch-source-tabs" role="tablist" aria-label="批量导入来源">
        <button
          type="button"
          role="tab"
          class="ink-batch-source-tab"
          :class="{ 'ink-batch-source-tab--active': sourceTab === 'st_current' }"
          :aria-selected="sourceTab === 'st_current' ? 'true' : 'false'"
          data-ink-import-tab="st_current"
          @click="switchSourceTab('st_current')"
        >
          <span class="ink-batch-source-tab-icon" aria-hidden="true">
            <SvgIcon name="book" :size="15" />
          </span>
          <span class="ink-batch-source-tab-text">
            <span class="ink-batch-source-tab-title">酒馆资料</span>
            <span class="ink-batch-source-tab-desc">角色卡、绑定与全局世界书</span>
          </span>
        </button>

        <button
          type="button"
          role="tab"
          class="ink-batch-source-tab"
          :class="{ 'ink-batch-source-tab--active': sourceTab === 'text' }"
          :aria-selected="sourceTab === 'text' ? 'true' : 'false'"
          data-ink-import-tab="text"
          @click="switchSourceTab('text')"
        >
          <span class="ink-batch-source-tab-icon" aria-hidden="true">
            <SvgIcon name="upload" :size="15" />
          </span>
          <span class="ink-batch-source-tab-text">
            <span class="ink-batch-source-tab-title">粘贴 / 上传</span>
            <span class="ink-batch-source-tab-desc">JSON · PNG · 文本</span>
          </span>
        </button>

        <button
          type="button"
          role="tab"
          class="ink-batch-source-tab"
          :class="{ 'ink-batch-source-tab--active': sourceTab === 'fandom' }"
          :aria-selected="sourceTab === 'fandom' ? 'true' : 'false'"
          data-ink-import-tab="fandom"
          @click="switchSourceTab('fandom')"
        >
          <span class="ink-batch-source-tab-icon" aria-hidden="true">
            <SvgIcon name="sparkles" :size="15" />
          </span>
          <span class="ink-batch-source-tab-text">
            <span class="ink-batch-source-tab-title">同人速建</span>
            <span class="ink-batch-source-tab-desc">按作品与名单生成</span>
          </span>
        </button>
      </div>

      <!-- Tab 1A: ST Current Sources -->
      <div v-if="sourceTab === 'st_current'" class="ink-batch-pane" data-ink-import-pane="st_current">
        <!-- Level 2 Breadcrumb Header -->
        <div
          v-if="activeStBook"
          class="ink-batch-book-header"
          data-ink-st-book-header
        >
          <div class="ink-batch-book-header-left">
            <InkButton
              variant="ghost"
              size="sm"
              class="ink-batch-compact-btn"
              :disabled="extracting"
              data-ink-action="st-back-to-catalog"
              @click="backToStCatalog"
            >
              <SvgIcon name="chevron-left" :size="13" />
              <span>返回目录</span>
            </InkButton>
            <div class="ink-batch-book-header-info">
              <span class="ink-batch-book-header-name">{{ activeStBook.name }}</span>
              <span class="ink-meta-tag">{{ activeStBook.relationLabel }}</span>
            </div>
          </div>
          <span
            v-if="activeStBook.loaded"
            class="ink-batch-meter-chip"
            :class="{ 'ink-batch-meter-chip--accent': activeBookSelectedCount > 0 }"
            data-ink-st-book-progress
          >
            本书已选 {{ activeBookSelectedCount }} / {{ activeStBook.entries.length }} 条
          </span>
        </div>

        <!-- Layered Control Bar -->
        <div class="ink-batch-st-controls">
          <div class="ink-batch-source-search">
            <InkInput
              v-model="stSearch"
              size="sm"
              type="search"
              :placeholder="activeStBook ? '筛选本书条目名称或关键词…' : '筛选角色卡或世界书名称…'"
              data-ink-input="st-source-search"
            >
              <template #prefix>
                <SvgIcon name="search" :size="13" />
              </template>
            </InkInput>
          </div>

          <div class="ink-batch-st-actionbar">
            <div v-if="activeStBook" class="ink-batch-pill-group">
              <button
                type="button"
                class="ink-batch-pill-btn"
                :disabled="
                  loadingStSources ||
                  loadingActiveBook ||
                  extracting ||
                  !activeStBook.loaded ||
                  activeStBook.entries.length === 0
                "
                data-ink-action="st-select-all"
                @click="selectAllActiveBookEntries"
              >
                全选本书
              </button>
              <button
                type="button"
                class="ink-batch-pill-btn"
                :disabled="
                  loadingStSources ||
                  loadingActiveBook ||
                  extracting ||
                  !activeStBook.loaded ||
                  activeStBook.entries.length === 0
                "
                data-ink-action="st-select-recommended"
                @click="selectRecommendedActiveBookEntries"
              >
                仅选推荐
              </button>
              <button
                type="button"
                class="ink-batch-pill-btn"
                :disabled="
                  loadingStSources ||
                  loadingActiveBook ||
                  extracting ||
                  !activeStBook.loaded ||
                  activeStBook.entries.length === 0
                "
                data-ink-action="st-select-clear"
                @click="clearActiveBookEntriesSelection"
              >
                清空本书
              </button>
            </div>
            <div v-else class="ink-batch-pill-group">
              <button
                type="button"
                class="ink-batch-pill-btn"
                :disabled="loadingStSources || extracting || selectedStEntries.length === 0"
                data-ink-action="st-clear-all"
                @click="clearAllStEntriesSelection"
              >
                清空已选
              </button>
            </div>

            <InkButton
              variant="secondary"
              size="sm"
              class="ink-batch-compact-btn"
              :loading="loadingStSources"
              :disabled="extracting"
              data-ink-action="refresh-st-sources"
              @click="loadStSources()"
            >
              <SvgIcon name="refresh" :size="13" />
              <span>刷新</span>
            </InkButton>
          </div>
        </div>

        <!-- Meter Strip -->
        <div class="ink-batch-meter-strip" data-ink-st-meter>
          <span class="ink-batch-meter-chip ink-batch-meter-chip--accent">
            已选 {{ selectedStEntries.length }} 条<template v-if="selectedStBookCount > 1"> · 跨 {{ selectedStBookCount }} 份</template>
          </span>
          <span class="ink-batch-meter-chip">
            约 {{ selectedStCharCount.toLocaleString() }} 字
          </span>
          <span v-if="estimatedStBatchCount > 0" class="ink-batch-meter-chip">
            约 {{ estimatedStBatchCount }} 批
          </span>
        </div>

        <div v-if="stWarnings.length > 0" class="ink-callout ink-callout--warning" role="status" data-ink-st-warnings>
          <SvgIcon name="alert" :size="14" class="ink-callout-icon" />
          <div class="ink-callout-body">
            <div v-for="(warn, idx) in stWarnings" :key="idx">{{ warn }}</div>
          </div>
        </div>

        <!-- Level 1: Catalog Directory -->
        <template v-if="!activeStBook">
          <div v-if="loadingStSources" class="ink-batch-empty-box">
            <span class="ink-batch-empty-badge" aria-hidden="true">
              <SvgIcon name="refresh" :size="18" />
            </span>
            <span class="ink-batch-empty-title">正在读取酒馆资料…</span>
            <span class="ink-batch-empty-desc">正在整理当前角色卡、绑定世界书与全局世界书目录</span>
          </div>
          <div v-else-if="stBooks.length === 0" class="ink-batch-empty-box">
            <span class="ink-batch-empty-badge" aria-hidden="true">
              <SvgIcon name="book" :size="18" />
            </span>
            <span class="ink-batch-empty-title">未读取到酒馆角色卡或世界书</span>
            <span class="ink-batch-empty-desc">
              当前聊天暂无可用角色卡或世界书，可切换到「粘贴 / 上传」或「同人速建」继续导入
            </span>
          </div>
          <div
            v-else-if="filteredBoundBooks.length === 0 && filteredGlobalBooks.length === 0"
            class="ink-batch-empty-box"
          >
            <span class="ink-batch-empty-badge" aria-hidden="true">
              <SvgIcon name="search" :size="18" />
            </span>
            <span class="ink-batch-empty-title">未找到匹配的角色卡或世界书</span>
            <span class="ink-batch-empty-desc">请尝试调整筛选关键词</span>
          </div>
          <div v-else class="ink-batch-dir" data-ink-st-catalog>
            <!-- Group 1: Bound Character Cards & World Books -->
            <div
              v-if="filteredBoundBooks.length > 0"
              class="ink-batch-dir-group"
              data-ink-st-book-group="bound"
            >
              <div class="ink-batch-dir-group-head">
                <span class="ink-batch-dir-group-title">当前角色卡与绑定世界书</span>
                <span class="ink-batch-dir-group-count">{{ filteredBoundBooks.length }} 份</span>
              </div>
              <div class="ink-batch-dir-list">
                <div
                  v-for="book in filteredBoundBooks"
                  :key="book.id"
                  role="button"
                  tabindex="0"
                  class="ink-batch-book-row"
                  :class="{
                    'ink-batch-book-row--selected': getBookSelectedCount(book) > 0,
                    'ink-batch-book-row--error': Boolean(book.error),
                  }"
                  :data-ink-st-book-id="book.id"
                  @click="openStBook(book)"
                  @keydown.enter.self="openStBook(book)"
                  @keydown.space.self.prevent="openStBook(book)"
                >
                  <span class="ink-batch-book-lead">
                    <input
                      v-if="book.loaded && book.entries.length > 0"
                      type="checkbox"
                      class="ink-batch-checkbox"
                      :aria-label="`全选或取消全选「${book.name}」`"
                      :checked="isBookFullySelected(book)"
                      :indeterminate.prop="isBookIndeterminate(book)"
                      :disabled="extracting"
                      data-ink-st-book-checkbox
                      @click.stop
                      @change="toggleBookSelection(book)"
                    />
                    <span
                      v-else
                      class="ink-batch-book-icon"
                      :class="{ 'ink-batch-book-icon--error': Boolean(book.error) }"
                      aria-hidden="true"
                    >
                      <SvgIcon
                        :name="
                          book.error
                            ? 'alert'
                            : book.kind === 'character_card'
                              ? 'user'
                              : book.kind === 'embedded_lorebook'
                                ? 'layers'
                                : 'book'
                        "
                        :size="14"
                      />
                    </span>
                  </span>
                  <div class="ink-batch-book-main">
                    <div class="ink-batch-book-title-line">
                      <span class="ink-batch-book-name">{{ book.name }}</span>
                      <span class="ink-meta-tag">{{ book.relationLabel }}</span>
                    </div>
                    <div
                      v-if="book.error"
                      class="ink-batch-book-sub ink-batch-book-sub--error"
                    >
                      {{ book.error }}
                    </div>
                    <div v-else-if="!book.loaded" class="ink-batch-book-sub">
                      点进查看并加载条目
                    </div>
                  </div>
                  <div class="ink-batch-book-trailing">
                    <span
                      v-if="book.loaded"
                      class="ink-batch-book-count"
                      :class="{ 'ink-batch-book-count--selected': getBookSelectedCount(book) > 0 }"
                    >
                      <template v-if="getBookSelectedCount(book) > 0">
                        已选 {{ getBookSelectedCount(book) }} / {{ book.entries.length }} 条
                      </template>
                      <template v-else>
                        共 {{ book.entries.length }} 条
                      </template>
                    </span>
                    <SvgIcon name="chevron-right" :size="14" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Group 2: Other Global World Books -->
            <div
              v-if="filteredGlobalBooks.length > 0"
              class="ink-batch-dir-group"
              data-ink-st-book-group="global"
            >
              <div class="ink-batch-dir-group-head">
                <span class="ink-batch-dir-group-title">其他全局世界书</span>
                <span class="ink-batch-dir-group-count">{{ filteredGlobalBooks.length }} 份</span>
              </div>
              <div class="ink-batch-dir-list">
                <div
                  v-for="book in filteredGlobalBooks"
                  :key="book.id"
                  role="button"
                  tabindex="0"
                  class="ink-batch-book-row"
                  :class="{
                    'ink-batch-book-row--selected': getBookSelectedCount(book) > 0,
                    'ink-batch-book-row--error': Boolean(book.error),
                  }"
                  :data-ink-st-book-id="book.id"
                  @click="openStBook(book)"
                  @keydown.enter.self="openStBook(book)"
                  @keydown.space.self.prevent="openStBook(book)"
                >
                  <span class="ink-batch-book-lead">
                    <input
                      v-if="book.loaded && book.entries.length > 0"
                      type="checkbox"
                      class="ink-batch-checkbox"
                      :aria-label="`全选或取消全选「${book.name}」`"
                      :checked="isBookFullySelected(book)"
                      :indeterminate.prop="isBookIndeterminate(book)"
                      :disabled="extracting"
                      data-ink-st-book-checkbox
                      @click.stop
                      @change="toggleBookSelection(book)"
                    />
                    <span
                      v-else
                      class="ink-batch-book-icon"
                      :class="{ 'ink-batch-book-icon--error': Boolean(book.error) }"
                      aria-hidden="true"
                    >
                      <SvgIcon :name="book.error ? 'alert' : 'book'" :size="14" />
                    </span>
                  </span>
                  <div class="ink-batch-book-main">
                    <div class="ink-batch-book-title-line">
                      <span class="ink-batch-book-name">{{ book.name }}</span>
                      <span class="ink-meta-tag">{{ book.relationLabel }}</span>
                    </div>
                    <div
                      v-if="book.error"
                      class="ink-batch-book-sub ink-batch-book-sub--error"
                    >
                      {{ book.error }}
                    </div>
                    <div v-else-if="!book.loaded" class="ink-batch-book-sub">
                      点进查看并加载条目
                    </div>
                  </div>
                  <div class="ink-batch-book-trailing">
                    <span
                      v-if="book.loaded"
                      class="ink-batch-book-count"
                      :class="{ 'ink-batch-book-count--selected': getBookSelectedCount(book) > 0 }"
                    >
                      <template v-if="getBookSelectedCount(book) > 0">
                        已选 {{ getBookSelectedCount(book) }} / {{ book.entries.length }} 条
                      </template>
                      <template v-else>
                        共 {{ book.entries.length }} 条
                      </template>
                    </span>
                    <SvgIcon name="chevron-right" :size="14" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- Level 2: Active Book Entries -->
        <template v-else>
          <div v-if="loadingActiveBook" class="ink-batch-empty-box" data-ink-st-book-loading>
            <span class="ink-batch-empty-badge" aria-hidden="true">
              <SvgIcon name="refresh" :size="18" />
            </span>
            <span class="ink-batch-empty-title">正在加载世界书…</span>
            <span class="ink-batch-empty-desc">正在读取「{{ activeStBook.name }}」的条目列表</span>
          </div>
          <div v-else-if="activeStBook.error" class="ink-batch-empty-box" data-ink-st-book-error>
            <span class="ink-batch-empty-badge ink-batch-empty-badge--danger" aria-hidden="true">
              <SvgIcon name="alert" :size="18" />
            </span>
            <span class="ink-batch-empty-title">读取世界书失败</span>
            <span class="ink-batch-empty-desc">{{ activeStBook.error }}</span>
            <InkButton
              variant="secondary"
              size="sm"
              class="ink-batch-compact-btn"
              :disabled="extracting"
              data-ink-action="retry-st-book"
              @click="retryLoadStBook(activeStBook)"
            >
              <SvgIcon name="refresh" :size="13" />
              <span>重试加载</span>
            </InkButton>
          </div>
          <div v-else-if="!activeStBook.loaded" class="ink-batch-empty-box" data-ink-st-book-unloaded>
            <span class="ink-batch-empty-badge" aria-hidden="true">
              <SvgIcon name="book" :size="18" />
            </span>
            <span class="ink-batch-empty-title">尚未加载该世界书条目</span>
            <span class="ink-batch-empty-desc">点击下方按钮重新读取「{{ activeStBook.name }}」</span>
            <InkButton
              variant="secondary"
              size="sm"
              class="ink-batch-compact-btn"
              :disabled="extracting"
              data-ink-action="retry-st-book"
              @click="retryLoadStBook(activeStBook)"
            >
              <SvgIcon name="refresh" :size="13" />
              <span>立即加载</span>
            </InkButton>
          </div>
          <div v-else-if="activeStBook.entries.length === 0" class="ink-batch-empty-box">
            <span class="ink-batch-empty-badge" aria-hidden="true">
              <SvgIcon name="book" :size="18" />
            </span>
            <span class="ink-batch-empty-title">该世界书中没有可用条目</span>
            <span class="ink-batch-empty-desc">请返回目录选择其他角色卡或世界书</span>
          </div>
          <div v-else-if="filteredActiveBookEntries.length === 0" class="ink-batch-empty-box">
            <span class="ink-batch-empty-badge" aria-hidden="true">
              <SvgIcon name="search" :size="18" />
            </span>
            <span class="ink-batch-empty-title">没有匹配的条目</span>
            <span class="ink-batch-empty-desc">请尝试清空或调整筛选关键词</span>
          </div>
          <div v-else class="ink-batch-entry-list" data-ink-st-entry-list>
            <label
              v-for="entry in displayedActiveBookEntries"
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
                  <div class="ink-batch-entry-title-group">
                    <span class="ink-batch-entry-title">{{ entry.title }}</span>
                    <span class="ink-meta-tag">{{ SOURCE_TYPE_LABELS[entry.sourceType] }}</span>
                    <span v-if="entry.recommended" class="ink-meta-tag ink-meta-tag--accent">推荐</span>
                  </div>
                  <span class="ink-batch-entry-chars">{{ entry.charCount }} 字</span>
                </div>
                <div class="ink-batch-entry-meta">
                  <span>{{ entry.sourceName }}</span>
                  <span v-if="entry.keys.length > 0">· 关键词：{{ entry.keys.slice(0, 5).join('、') }}</span>
                </div>
                <div v-if="formatEntryPreview(entry.content)" class="ink-batch-entry-preview">
                  {{ formatEntryPreview(entry.content) }}
                </div>
              </div>
            </label>
          </div>

          <div v-if="remainingActiveBookEntryCount > 0" class="ink-char-load-more">
            <InkButton
              variant="secondary"
              size="sm"
              data-ink-action="load-more-st-entries"
              @click="visibleSourceCount += SOURCE_PAGE_SIZE"
            >
              显示更多条目（剩余 {{ remainingActiveBookEntryCount }} 条）
            </InkButton>
          </div>
        </template>

        <!-- Inset Extraction Options Panel -->
        <div class="ink-batch-options-card">
          <div class="ink-batch-options-head">
            <SvgIcon name="sliders" :size="13" />
            <span>提取选项（可选）</span>
          </div>
          <div class="ink-editor-grid ink-editor-grid--2">
            <InkInput
              :model-value="stDefaultQualifier"
              size="sm"
              label="默认特殊标注（防重名与分组）"
              placeholder="例如：作品名 / 世界观名（可留空）"
              :disabled="extracting"
              data-ink-input="import-default-qualifier"
              @update:model-value="handleStDefaultQualifierInput"
            />
            <InkInput
              v-model="stHint"
              size="sm"
              label="补充提取提示"
              placeholder="例如：仅提取主要出场角色，保留原作服装"
              :disabled="extracting"
              data-ink-input="import-extract-hint"
            />
          </div>
        </div>
      </div>

      <!-- Tab 1B: Paste / Upload Files -->
      <div v-else-if="sourceTab === 'text'" class="ink-batch-pane" data-ink-import-pane="text">
        <!-- Tactile Dropzone Card -->
        <div
          class="ink-batch-dropzone"
          :class="{
            'ink-batch-dropzone--dragover': isDragOver,
            'ink-batch-dropzone--disabled': extracting,
          }"
          @dragover.prevent="handleDragOver"
          @dragleave="handleDragLeave"
          @drop.prevent="handleDropFiles"
        >
          <span class="ink-batch-dropzone-badge" aria-hidden="true">
            <SvgIcon name="upload" :size="18" />
          </span>
          <div class="ink-batch-dropzone-copy">
            <span class="ink-batch-dropzone-title">拖拽文件到此处，或点击上传资料</span>
            <div class="ink-batch-dropzone-tags">
              <span class="ink-batch-format-tag">JSON</span>
              <span class="ink-batch-format-tag">PNG</span>
              <span class="ink-batch-format-tag">TXT</span>
              <span class="ink-batch-format-tag">MD</span>
              <span class="ink-batch-meter-chip">
                总计约 {{ totalTextSourceChars.toLocaleString() }} 字
              </span>
              <span
                v-if="readingFiles"
                class="ink-batch-meter-chip ink-batch-meter-chip--accent"
                data-ink-reading-files
              >
                正在读取文件…
              </span>
            </div>
          </div>
          <InkButton
            variant="secondary"
            size="sm"
            class="ink-batch-compact-btn"
            :disabled="extracting"
            data-ink-action="upload-import-file"
            @click="fileUploadInput?.click()"
          >
            <SvgIcon name="upload" :size="13" />
            <span>选择文件</span>
          </InkButton>
          <input
            ref="fileUploadInput"
            type="file"
            multiple
            :disabled="extracting"
            tabindex="-1"
            accept=".json,.png,.txt,.md,application/json,image/png,text/plain,text/markdown"
            class="ink-sr-file-input"
            data-ink-input="import-file-input"
            @change="handleImportFileChange"
          />
        </div>

        <div v-if="uploadedEntries.length > 0" class="ink-batch-uploaded-tray" data-ink-uploaded-entries>
          <div class="ink-batch-uploaded-tray-head">
            <span>已载入资料（{{ uploadedEntries.length }} 份）</span>
            <span class="ink-batch-meter-chip">{{ uploadedCharCount.toLocaleString() }} 字</span>
          </div>
          <div class="ink-batch-uploaded-chips">
            <span
              v-for="entry in displayedUploadedEntries"
              :key="entry.id"
              class="ink-batch-uploaded-pill"
            >
              <span class="ink-batch-uploaded-pill-title">{{ entry.title }}</span>
              <span class="ink-batch-uploaded-pill-chars">{{ entry.charCount }}字</span>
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

        <!-- Inset Extraction Options Panel -->
        <div class="ink-batch-options-card">
          <div class="ink-batch-options-head">
            <SvgIcon name="sliders" :size="13" />
            <span>提取选项（可选）</span>
          </div>
          <div class="ink-editor-grid ink-editor-grid--2">
            <InkInput
              v-model="textDefaultQualifier"
              size="sm"
              label="默认特殊标注"
              placeholder="例如：原神 / 原创世界观"
              :disabled="extracting"
              data-ink-input="import-text-qualifier"
            />
            <InkInput
              v-model="textHint"
              size="sm"
              label="补充提取提示"
              placeholder="例如：忽略路人，重点整理常服"
              :disabled="extracting"
              data-ink-input="import-text-hint"
            />
          </div>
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

        <!-- Real-Time Parsed Fandom Names Capsule Preview -->
        <div
          v-if="parsedFandomNames.length > 0"
          class="ink-batch-name-preview"
          data-ink-fandom-name-preview
        >
          <span class="ink-batch-name-preview-label">将生成角色：</span>
          <span
            v-for="(name, idx) in fandomPreviewNames"
            :key="`${name}-${idx}`"
            class="ink-batch-name-pill"
          >
            {{ name }}
          </span>
          <span v-if="fandomOverflowCount > 0" class="ink-batch-name-pill ink-batch-name-pill--more">
            +{{ fandomOverflowCount }} 人
          </span>
        </div>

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

      <!-- AI Extraction Progress Card -->
      <div v-if="extracting" class="ink-batch-progress" role="status" data-ink-batch-progress>
        <div class="ink-batch-progress-head">
          <div class="ink-batch-progress-info">
            <span class="ink-batch-progress-title">
              {{
                progressTotal > 0
                  ? `正在提取第 ${progressDone} / ${progressTotal} 批…`
                  : '正在准备并调用 AI 提取角色…'
              }}
            </span>
            <span class="ink-batch-progress-hint">可在调试日志查看完整请求与原始回复</span>
          </div>
          <InkButton
            variant="ghost"
            size="sm"
            class="ink-batch-compact-btn"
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

      <!-- Inline Extraction Error Diagnostic Banner -->
      <div
        v-if="extractError && !extracting"
        class="ink-batch-error-banner"
        role="alert"
        data-ink-batch-error
      >
        <div class="ink-batch-error-main">
          <SvgIcon name="alert" :size="15" class="ink-batch-error-icon" />
          <div class="ink-batch-error-copy">
            <span class="ink-batch-error-title">AI 提取失败</span>
            <span class="ink-batch-error-text">{{ extractError }}</span>
          </div>
        </div>
        <div class="ink-batch-error-actions">
          <InkButton
            variant="secondary"
            size="sm"
            class="ink-batch-compact-btn"
            data-ink-action="open-debug-log"
            @click="handleOpenDebugLog"
          >
            <SvgIcon name="terminal" :size="13" />
            <span>查看调试日志</span>
          </InkButton>
        </div>
      </div>
    </div>

    <!-- Step 2: Review & Commit -->
    <div v-else class="ink-batch-import-body" data-ink-batch-step="review">
      <!-- Partial Batch Failure Warning Banner -->
      <div
        v-if="batchFailures.length > 0"
        class="ink-batch-warning-banner"
        role="status"
        data-ink-batch-partial-warning
      >
        <div class="ink-batch-warning-main">
          <SvgIcon name="alert" :size="15" class="ink-batch-warning-icon" />
          <div class="ink-batch-warning-copy">
            <span class="ink-batch-warning-title">
              部分批次提取失败（已跳过 {{ batchFailures.length }} 批）
            </span>
            <span class="ink-batch-warning-text">
              其余批次提取的角色已保留在下方列表，可直接核对导入；失败批次摘要如下：
            </span>
            <ul class="ink-batch-warning-list" data-ink-batch-failure-list>
              <li v-for="failure in batchFailures.slice(0, 5)" :key="`${failure.batchIndex}-${failure.taskLabel}`">
                第 {{ failure.batchIndex }}/{{ failure.totalBatches }} 批：{{ failure.reason }}
              </li>
              <li v-if="batchFailures.length > 5" class="ink-batch-warning-more">
                另有 {{ batchFailures.length - 5 }} 批失败，可在完成本批导入后前往调试日志查看完整记录
              </li>
            </ul>
          </div>
        </div>
        <div class="ink-batch-error-actions">
          <InkButton
            variant="secondary"
            size="sm"
            class="ink-batch-compact-btn"
            :disabled="committing"
            data-ink-action="open-debug-log"
            @click="handleOpenDebugLogFromReview"
          >
            <SvgIcon name="terminal" :size="13" />
            <span>查看调试日志</span>
          </InkButton>
        </div>
      </div>

      <!-- Structured Import Config Card -->
      <div class="ink-batch-config-card">
        <!-- Top Row: Scope & Conflict Summary -->
        <div class="ink-batch-config-top">
          <div class="ink-batch-scope-group">
            <span class="ink-field-label">写入作用域</span>
            <div class="ink-segmented" role="radiogroup" aria-label="目标作用域">
              <button
                type="button"
                class="ink-segmented-btn"
                :class="{ 'ink-segmented-btn--active': targetScope === 'chat' }"
                :disabled="committing"
                data-ink-import-scope="chat"
                @click="setTargetScope('chat')"
              >
                当前聊天
              </button>
              <button
                type="button"
                class="ink-segmented-btn"
                :class="{ 'ink-segmented-btn--active': targetScope === 'global' }"
                :disabled="committing"
                data-ink-import-scope="global"
                @click="setTargetScope('global')"
              >
                全局
              </button>
            </div>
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
        </div>

        <!-- Middle Row: Wrapping Radio Cards for Conflict Strategy -->
        <div class="ink-batch-config-strategy">
          <span class="ink-field-label">重复冲突策略</span>
          <div class="ink-batch-strategy-grid" role="radiogroup" aria-label="冲突策略">
            <button
              v-for="mode in CONFLICT_MODES"
              :key="mode.value"
              type="button"
              role="radio"
              class="ink-batch-strategy-option"
              :class="{ 'ink-batch-strategy-option--active': conflictMode === mode.value }"
              :aria-checked="conflictMode === mode.value ? 'true' : 'false'"
              :disabled="committing"
              :data-ink-conflict-mode="mode.value"
              @click="setConflictMode(mode.value)"
            >
              {{ mode.label }}
            </button>
          </div>
        </div>

        <!-- Bottom Row: Batch Qualifier & Selection Tools -->
        <div class="ink-batch-config-tools">
          <div class="ink-batch-qualifier-group">
            <div class="ink-batch-qualifier-input">
              <InkInput
                v-model="batchQualifierInput"
                size="sm"
                placeholder="统一设置本批特殊标注（留空可清除）"
                :disabled="committing"
                data-ink-input="batch-qualifier"
              />
            </div>
            <InkButton
              variant="secondary"
              size="sm"
              class="ink-batch-compact-btn"
              :disabled="committing"
              data-ink-action="apply-batch-qualifier"
              @click="applyBatchQualifier"
            >
              应用到全部
            </InkButton>
          </div>

          <div class="ink-batch-select-tools">
            <div class="ink-batch-pill-group">
              <button
                type="button"
                class="ink-batch-pill-btn"
                :disabled="committing"
                data-ink-action="review-select-all"
                @click="selectAllReviewItems(true)"
              >
                全选
              </button>
              <button
                type="button"
                class="ink-batch-pill-btn"
                :disabled="committing"
                data-ink-action="review-select-none"
                @click="selectAllReviewItems(false)"
              >
                取消全选
              </button>
            </div>
            <span class="ink-batch-meter-chip ink-batch-meter-chip--accent">
              已选 {{ selectedReviewItems.length }} / {{ reviewItems.length }} 人
            </span>
          </div>
        </div>
      </div>

      <!-- Candidate Review Cards -->
      <div class="ink-batch-review-list" data-ink-review-list>
        <div
          v-for="item in displayedReviewItems"
          :key="item.uid"
          class="ink-batch-review-card"
          :class="[
            `ink-batch-review-card--${getReviewStatusKind(item)}`,
            { 'ink-batch-review-card--unchecked': !item.selected },
          ]"
          data-ink-review-item
        >
          <div class="ink-batch-review-head">
            <label class="ink-batch-review-check">
              <input
                v-model="item.selected"
                type="checkbox"
                class="ink-batch-checkbox"
                :disabled="committing"
                data-ink-review-checkbox
              />
              <span class="ink-batch-monogram" aria-hidden="true">
                {{ getReviewMonogram(item.name) }}
              </span>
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
                class="ink-batch-compact-btn"
                :disabled="committing"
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

          <!-- Always-Visible Appearance Preview Strip -->
          <div class="ink-batch-review-preview" data-ink-review-preview>
            <span
              class="ink-batch-review-preview-text"
              :class="{ 'ink-batch-review-preview-text--empty': !getStaticTraitPreview(item) }"
            >
              {{ getStaticTraitPreview(item) || '未提取固定外貌词，可展开微调补充' }}
            </span>
            <span
              v-if="hasDefaultDynamic(item)"
              class="ink-meta-tag ink-meta-tag--accent"
              data-ink-review-has-dynamic
            >
              含常服
            </span>
          </div>

          <!-- Compact 2x2 Info Grid -->
          <div class="ink-batch-review-fields">
            <InkInput
              v-model="item.name"
              size="sm"
              label="角色名"
              placeholder="角色主名"
              :disabled="committing"
              data-ink-review-name
            />
            <InkInput
              v-model="item.qualifier"
              size="sm"
              label="特殊标注"
              placeholder="可选，如 原神"
              :disabled="committing"
              data-ink-review-qualifier
            />
            <InkInput
              v-model="item.aliasesText"
              size="sm"
              label="别名"
              placeholder="逗号分隔"
              :disabled="committing"
              data-ink-review-aliases
            />
            <InkInput
              v-model="item.briefNote"
              size="sm"
              label="身份备注"
              placeholder="简短身份定位"
              :disabled="committing"
              data-ink-review-brief
            />
          </div>

          <!-- Expanded Appearance Tuning Drawer -->
          <div v-if="item.expanded" class="ink-batch-review-traits">
            <div class="ink-batch-traits-group">
              <span class="ink-batch-traits-group-title">固定外貌</span>
              <div class="ink-editor-grid ink-editor-grid--2">
                <InkTextarea
                  v-model="item.staticTags"
                  label="标签（NAI / Anima）"
                  :rows="2"
                  :disabled="committing"
                  monospace
                />
                <InkTextarea
                  v-model="item.staticNatural"
                  label="自然语言"
                  :rows="2"
                  :disabled="committing"
                />
              </div>
            </div>
            <div class="ink-batch-traits-group">
              <span class="ink-batch-traits-group-title">默认常服</span>
              <div class="ink-editor-grid ink-editor-grid--2">
                <InkTextarea
                  v-model="item.dynamicTags"
                  label="标签（NAI / Anima）"
                  :rows="2"
                  :disabled="committing"
                  monospace
                />
                <InkTextarea
                  v-model="item.dynamicNatural"
                  label="自然语言"
                  :rows="2"
                  :disabled="committing"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="reviewItems.length > reviewVisibleCount" class="ink-char-load-more">
        <InkButton
          variant="secondary"
          size="sm"
          :disabled="committing"
          data-ink-action="load-more-review-items"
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
          <span>{{ readingFiles ? '正在读取文件…' : sourceTab === 'fandom' ? '开始 AI 生成' : '开始 AI 提取' }}</span>
        </InkButton>
      </template>

      <template v-else>
        <InkButton
          v-if="!openedFromPack"
          variant="ghost"
          size="sm"
          :disabled="committing"
          data-ink-action="batch-back-to-source"
          @click="handleBackToSource"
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
