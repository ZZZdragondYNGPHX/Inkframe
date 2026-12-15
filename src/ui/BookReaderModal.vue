<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import { audioPlayerState, pause, resume, stop } from '../audio/player';
import { mergeCharacterCards } from '../core/charExpand';
import {
  buildChronicleBook,
  estimateChronicleExportSize,
  exportChronicleHtml,
  formatChronicleExportFilename,
  type ChronicleBook,
  type ChronicleEntry,
  type ChronicleExportEstimate,
  type ChronicleExportOptions,
  type ChronicleIllustration,
  type ChronicleStoryboard,
} from '../core/chronicle';
import { renderStoryboardSvg } from '../core/storyboard';
import type { ChronicleConfig } from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { onFloorRefresh } from '../state/pipeline';
import { activeChatIdRef, chatSettings, settings } from '../state/settings';
import { MissingVoiceScriptError, playMessageVoice } from '../state/voicePipeline';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSwitch,
  SvgIcon,
  useToast,
} from './components';
import { activeConfirmRef } from './components/confirmState';
import { guardKeyboardEvent, isEditableTarget, isImeComposing } from './shadow';
import { bookReaderState, closeBookReaderModal, jumpToChatMessage } from './studioState';
import { downloadBlobFile, formatSpeechEmotionLabel, persistChatSettings } from './uiState';

const toast = useToast();

type ReaderViewMode = 'book' | 'cutin' | 'characters';
type ReadingTheme = NonNullable<ChronicleConfig['readingTheme']>;
type ExportMode = 'archive' | 'share';

interface RedactionRow {
  id: string;
  original: string;
  alias: string;
}

const VIEW_TABS: ReadonlyArray<{ id: ReaderViewMode; label: string; icon: 'book' | 'film' | 'user' }> = [
  { id: 'book', label: '精装书页', icon: 'book' },
  { id: 'cutin', label: '逐镜放映', icon: 'film' },
  { id: 'characters', label: '角色画集', icon: 'user' },
];

const READER_THEMES: ReadonlyArray<{ value: ReadingTheme; label: string }> = [
  { value: 'ink', label: '暗墨' },
  { value: 'paper', label: '暖纸' },
  { value: 'sepia', label: '羊皮纸' },
];

const EXPORT_DIM_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 4096, label: '原画 4096px' },
  { value: 1440, label: '阅读高清 1440px' },
  { value: 960, label: '轻量 960px' },
];

const readerRootRef = ref<HTMLElement | null>(null);
const scrollAreaRef = ref<HTMLElement | null>(null);
const titleInputRef = ref<HTMLInputElement | null>(null);

const bookRevision = ref(0);
const activeView = ref<ReaderViewMode>('book');
const tocOpen = ref(true);
const readingTheme = ref<ReadingTheme>('paper');
const fontSize = ref(19);

const editingTitle = ref(false);
const titleDraft = ref('');

const cutinIndex = ref(0);
const selectedCharacter = ref<string>('__all__');

// Export drawer state
const exportDrawerOpen = ref(false);
const exportMode = ref<ExportMode>('archive');
const exportMaxDimension = ref<number>(4096);
const exportIncludeAudio = ref(false);
const selectedChapterIds = ref<string[]>([]);
const redactionRows = ref<RedactionRow[]>([]);
const exportingHtml = ref(false);

interface TitleEditSession {
  chatId: string;
  metadataRef: Record<string, unknown> | undefined;
}

let detachFloorRefresh: (() => void) | null = null;
let detachKeyListener: (() => void) | null = null;
let titleEditSession: TitleEditSession | null = null;
let lastBoundChatId = '';
let redactionSeq = 1;

function currentChatScopeId(): string {
  const ctx = tryGetStContext();
  return ctx ? getChatId(ctx) : activeChatIdRef.value;
}

function currentChatMetadataRef(): Record<string, unknown> | undefined {
  const meta = tryGetStContext()?.chatMetadata;
  return meta ? toRaw(meta) : undefined;
}

onMounted(() => {
  detachFloorRefresh = onFloorRefresh(() => {
    if (bookReaderState.open) {
      bookRevision.value += 1;
    }
  });
});

onBeforeUnmount(() => {
  detachFloorRefresh?.();
  detachFloorRefresh = null;
  detachKeyListener?.();
  detachKeyListener = null;
});

const book = computed<ChronicleBook>(() => {
  void bookRevision.value;
  void activeChatIdRef.value;
  const chat = tryGetStContext()?.chat ?? [];
  const mergedChars = mergeCharacterCards(settings.globalCharacters, chatSettings.characters);
  return buildChronicleBook(chat, {
    config: chatSettings.chronicle,
    textCleaning: settings.textCleaning,
    characters: mergedChars,
  });
});

const chapterSections = computed(() => {
  const byChapter = new Map<string, ChronicleEntry[]>();
  for (const entry of book.value.entries) {
    const list = byChapter.get(entry.chapterId) ?? [];
    list.push(entry);
    byChapter.set(entry.chapterId, list);
  }
  return book.value.chapters.map((chapter) => {
    const entries = byChapter.get(chapter.id) ?? [];
    const milestones: string[] = [];
    const seen = new Set<string>();
    for (const entry of entries) {
      for (const m of entry.milestones) {
        if (!seen.has(m)) {
          seen.add(m);
          milestones.push(m);
        }
      }
    }
    return { chapter, entries, milestones };
  });
});

const characterNames = computed<string[]>(() => Object.keys(book.value.charactersIndex));

const activeCutinPlate = computed<ChronicleIllustration | null>(() => {
  const list = book.value.illustrations;
  if (!list.length) return null;
  const idx = Math.max(0, Math.min(cutinIndex.value, list.length - 1));
  return list[idx] ?? null;
});

const activeCutinEntry = computed<ChronicleEntry | null>(() => {
  const plate = activeCutinPlate.value;
  if (!plate) return null;
  return book.value.entries.find((entry) => entry.messageId === plate.messageId) ?? null;
});

const activeCutinHasAudio = computed<boolean>(() => {
  const entry = activeCutinEntry.value;
  return Boolean(entry && entry.audioSegments.length > 0);
});

// Audio playback integration
const activeAudioChatMatches = computed<boolean>(() => {
  void activeChatIdRef.value;
  void bookRevision.value;
  return audioPlayerState.chatId === currentChatScopeId();
});

const isReaderAudioActive = computed<boolean>(
  () =>
    activeAudioChatMatches.value &&
    audioPlayerState.messageId !== null &&
    audioPlayerState.messageId >= 0 &&
    (audioPlayerState.status === 'playing' ||
      audioPlayerState.status === 'paused' ||
      audioPlayerState.status === 'loading'),
);

const activeAudioSpeakerLabel = computed<string>(() => {
  const speaker = audioPlayerState.currentSpeaker?.trim();
  if (!speaker) return '语音播报';
  return speaker === 'narrator' ? '旁白' : speaker;
});

const activeAudioEmotionLabel = computed<string>(() =>
  formatSpeechEmotionLabel(audioPlayerState.currentEmotion),
);

function canPlayEntryAudio(entry: ChronicleEntry): boolean {
  return entry.audioSegments.length > 0 || (Boolean(settings.ttsEnabled) && entry.paragraphs.length > 0);
}

const defaultPlayMessageId = computed<number | null>(() => {
  if (activeView.value === 'cutin' && activeCutinEntry.value && canPlayEntryAudio(activeCutinEntry.value)) {
    return activeCutinEntry.value.messageId;
  }
  const withAudio = book.value.entries.find((entry) => entry.audioSegments.length > 0);
  if (withAudio) return withAudio.messageId;
  if (settings.ttsEnabled) {
    const firstReadable = book.value.entries.find((entry) => entry.paragraphs.length > 0);
    if (firstReadable) return firstReadable.messageId;
  }
  return null;
});

function isFloorAudioActive(messageId: number): boolean {
  return activeAudioChatMatches.value && audioPlayerState.messageId === messageId;
}

function isFloorAudioPlaying(messageId: number): boolean {
  return isFloorAudioActive(messageId) && audioPlayerState.status === 'playing';
}

function isFloorAudioLoading(messageId: number): boolean {
  return isFloorAudioActive(messageId) && audioPlayerState.status === 'loading';
}

function isFloorAudioPaused(messageId: number): boolean {
  return isFloorAudioActive(messageId) && audioPlayerState.status === 'paused';
}

function isFloorAudioShowing(messageId: number): boolean {
  return (
    isFloorAudioActive(messageId) &&
    (audioPlayerState.status === 'playing' ||
      audioPlayerState.status === 'paused' ||
      audioPlayerState.status === 'loading')
  );
}

function floorAudioButtonLabel(entry: ChronicleEntry): string {
  if (isFloorAudioPlaying(entry.messageId)) return '暂停';
  if (isFloorAudioLoading(entry.messageId)) return '加载中…';
  if (isFloorAudioPaused(entry.messageId)) return '继续';
  if (entry.audioSegments.length > 0) return `配音 (${entry.audioSegments.length})`;
  return '朗读';
}

function handleAudioPlaybackError(prefix: string, error: unknown): void {
  if (error instanceof MissingVoiceScriptError) {
    toast.info(error.message);
    return;
  }
  if (!(error instanceof Error && error.name === 'AbortError')) {
    toast.error(`${prefix}：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleToggleFloorAudio(messageId: number): Promise<void> {
  if (isFloorAudioPlaying(messageId) || isFloorAudioLoading(messageId)) {
    pause();
    return;
  }
  if (isFloorAudioPaused(messageId)) {
    try {
      await resume();
    } catch (error) {
      handleAudioPlaybackError('继续播放失败', error);
    }
    return;
  }
  try {
    await playMessageVoice(
      messageId,
      settings.ttsEnabled === false ? { allowSynthesize: false } : {},
    );
  } catch (error) {
    handleAudioPlaybackError('播放配音失败', error);
  }
}

async function handleToggleHeaderAudio(): Promise<void> {
  if (audioPlayerState.status === 'playing' || audioPlayerState.status === 'loading') {
    pause();
    return;
  }
  if (audioPlayerState.status === 'paused') {
    try {
      await resume();
    } catch (error) {
      handleAudioPlaybackError('继续播放失败', error);
    }
  }
}

function handleStopAudio(): void {
  stop();
}

const characterGalleryPlates = computed<ChronicleIllustration[]>(() => {
  if (selectedCharacter.value === '__all__') {
    return book.value.illustrations;
  }
  return book.value.charactersIndex[selectedCharacter.value] ?? [];
});

function ensureChronicleConfig(): ChronicleConfig {
  if (!chatSettings.chronicle) {
    chatSettings.chronicle = { chapters: [] };
  } else if (!Array.isArray(chatSettings.chronicle.chapters)) {
    chatSettings.chronicle.chapters = [];
  }
  return chatSettings.chronicle;
}

function initExportDefaults(resetCustom = false): void {
  const currentChapterIds = book.value.chapters.map((c) => c.id);
  if (resetCustom || selectedChapterIds.value.length === 0) {
    selectedChapterIds.value = currentChapterIds;
  } else {
    const validSet = new Set(currentChapterIds);
    const kept = selectedChapterIds.value.filter((id) => validSet.has(id));
    selectedChapterIds.value = kept.length > 0 ? kept : currentChapterIds;
  }

  if (resetCustom) {
    redactionRows.value = characterNames.value.map((name) => ({
      id: `red-${redactionSeq++}`,
      original: name,
      alias: '',
    }));
    return;
  }

  const charSet = new Set(characterNames.value);
  const existingByOriginal = new Map<string, RedactionRow>();
  const customRows: RedactionRow[] = [];
  for (const row of redactionRows.value) {
    const key = row.original.trim();
    if (key && charSet.has(key)) {
      if (!existingByOriginal.has(key)) {
        existingByOriginal.set(key, row);
      }
    } else if (key || row.alias.trim()) {
      customRows.push(row);
    }
  }

  const nextRows: RedactionRow[] = characterNames.value.map((name) => {
    const prev = existingByOriginal.get(name);
    return (
      prev ?? {
        id: `red-${redactionSeq++}`,
        original: name,
        alias: '',
      }
    );
  });
  redactionRows.value = [...nextRows, ...customRows];
}

function resetStateForChatSwitch(): void {
  editingTitle.value = false;
  titleEditSession = null;
  bookRevision.value += 1;
  cutinIndex.value = 0;
  selectedCharacter.value = '__all__';
  readingTheme.value = chatSettings.chronicle?.readingTheme ?? book.value.readingTheme;
  fontSize.value = chatSettings.chronicle?.fontSize ?? book.value.fontSize;
  exportDrawerOpen.value = false;
  exportMode.value = 'archive';
  exportMaxDimension.value = 4096;
  exportIncludeAudio.value = false;
  redactionRows.value = [];
  selectedChapterIds.value = [];
  initExportDefaults(true);
  lastBoundChatId = currentChatScopeId();
}

watch(activeChatIdRef, () => {
  resetStateForChatSwitch();
});

function scrollToFloor(messageId: number): void {
  const container = scrollAreaRef.value;
  if (!container) return;
  const target = container.querySelector<HTMLElement>(`[data-ink-reader-floor="${messageId}"]`);
  if (target && typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function scrollToChapter(chapterId: string): void {
  activeView.value = 'book';
  nextTick(() => {
    const container = scrollAreaRef.value;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`[data-ink-reader-chapter="${chapterId}"]`);
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

function handleKeydown(event: KeyboardEvent): void {
  if (!bookReaderState.open) return;
  if (isImeComposing(event)) return;
  if (activeConfirmRef.value) return;

  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  const origin = path[0] ?? event.target;

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    if (editingTitle.value) {
      editingTitle.value = false;
      return;
    }
    if (exportDrawerOpen.value) {
      exportDrawerOpen.value = false;
      return;
    }
    closeBookReaderModal();
    return;
  }

  if (
    activeView.value === 'cutin' &&
    !exportDrawerOpen.value &&
    !isEditableTarget(origin) &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey
  ) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      stepCutin(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      stepCutin(1);
    }
  }
}

function attachKeyListener(): void {
  detachKeyListener?.();
  const rootNode = readerRootRef.value?.getRootNode();
  const target: EventTarget =
    rootNode instanceof ShadowRoot || rootNode instanceof Document ? rootNode : document;
  const listener = (rawEvent: Event) => handleKeydown(rawEvent as KeyboardEvent);
  target.addEventListener('keydown', listener);
  detachKeyListener = () => {
    target.removeEventListener('keydown', listener);
    detachKeyListener = null;
  };
}

watch(
  () => bookReaderState.open,
  (isOpen) => {
    if (isOpen) {
      bookRevision.value += 1;
      activeView.value = 'book';
      exportDrawerOpen.value = false;
      editingTitle.value = false;
      titleEditSession = null;
      cutinIndex.value = 0;
      selectedCharacter.value = '__all__';
      readingTheme.value = chatSettings.chronicle?.readingTheme ?? book.value.readingTheme;
      fontSize.value = chatSettings.chronicle?.fontSize ?? book.value.fontSize;
      const liveChatId = currentChatScopeId();
      const switchedChat = liveChatId !== lastBoundChatId;
      if (switchedChat) {
        exportMode.value = 'archive';
        exportMaxDimension.value = 4096;
        exportIncludeAudio.value = false;
        redactionRows.value = [];
        selectedChapterIds.value = [];
        lastBoundChatId = liveChatId;
      }
      initExportDefaults(switchedChat);
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        tocOpen.value = !window.matchMedia('(max-width: 900px)').matches;
      }
      nextTick(() => {
        attachKeyListener();
        readerRootRef.value?.focus({ preventScroll: true });
        if (bookReaderState.initialMessageId !== null) {
          scrollToFloor(bookReaderState.initialMessageId);
        }
      });
    } else {
      detachKeyListener?.();
      editingTitle.value = false;
      titleEditSession = null;
      exportDrawerOpen.value = false;
    }
  },
  { immediate: true },
);

function startEditTitle(): void {
  titleEditSession = {
    chatId: currentChatScopeId(),
    metadataRef: currentChatMetadataRef(),
  };
  titleDraft.value = book.value.title;
  editingTitle.value = true;
  nextTick(() => {
    titleInputRef.value?.focus();
    titleInputRef.value?.select();
  });
}

function isSameChatSession(session: TitleEditSession | null): boolean {
  if (!session) return true;
  if (session.chatId !== currentChatScopeId()) return false;
  if (session.metadataRef !== undefined && currentChatMetadataRef() !== session.metadataRef) {
    return false;
  }
  return true;
}

async function commitTitleEdit(): Promise<void> {
  if (!editingTitle.value) return;
  const session = titleEditSession;
  editingTitle.value = false;
  titleEditSession = null;

  if (!isSameChatSession(session)) {
    toast.warning('当前聊天已切换，已取消书名修改');
    return;
  }

  const trimmed = titleDraft.value.trim();
  const hadChronicle = Boolean(chatSettings.chronicle);
  const previousTitle = chatSettings.chronicle?.bookTitle;
  const config = ensureChronicleConfig();
  if (trimmed) {
    config.bookTitle = trimmed;
  } else {
    delete config.bookTitle;
  }
  bookRevision.value += 1;

  const saved = await persistChatSettings(toast);
  if (!saved && isSameChatSession(session)) {
    if (previousTitle !== undefined) {
      config.bookTitle = previousTitle;
    } else {
      delete config.bookTitle;
    }
    if (
      !hadChronicle &&
      !config.bookTitle &&
      !config.readingTheme &&
      config.fontSize === undefined &&
      config.chapters.length === 0
    ) {
      delete chatSettings.chronicle;
    }
    bookRevision.value += 1;
  }
}

function handleTitleInputKeydown(event: KeyboardEvent): void {
  guardKeyboardEvent(event, {
    onEnter: () => {
      event.preventDefault();
      void commitTitleEdit();
    },
    onEscape: () => {
      event.preventDefault();
      editingTitle.value = false;
      titleEditSession = null;
    },
  });
}

async function handleThemeChange(nextTheme: ReadingTheme): Promise<void> {
  const session: TitleEditSession = {
    chatId: currentChatScopeId(),
    metadataRef: currentChatMetadataRef(),
  };
  const prevUiTheme = readingTheme.value;
  const prevConfigTheme = chatSettings.chronicle?.readingTheme;
  readingTheme.value = nextTheme;
  const config = ensureChronicleConfig();
  config.readingTheme = nextTheme;
  const saved = await persistChatSettings(toast);
  if (!saved && isSameChatSession(session)) {
    readingTheme.value = prevUiTheme;
    if (prevConfigTheme !== undefined) {
      config.readingTheme = prevConfigTheme;
    } else {
      delete config.readingTheme;
    }
  }
}

async function adjustFontSize(delta: number): Promise<void> {
  const next = Math.max(14, Math.min(32, fontSize.value + delta));
  if (next === fontSize.value) return;
  const session: TitleEditSession = {
    chatId: currentChatScopeId(),
    metadataRef: currentChatMetadataRef(),
  };
  const prevUiSize = fontSize.value;
  const prevConfigSize = chatSettings.chronicle?.fontSize;
  fontSize.value = next;
  const config = ensureChronicleConfig();
  config.fontSize = next;
  const saved = await persistChatSettings(toast);
  if (!saved && isSameChatSession(session)) {
    fontSize.value = prevUiSize;
    if (prevConfigSize !== undefined) {
      config.fontSize = prevConfigSize;
    } else {
      delete config.fontSize;
    }
  }
}

function stepCutin(delta: number): void {
  const len = book.value.illustrations.length;
  if (!len) return;
  cutinIndex.value = Math.max(0, Math.min(len - 1, cutinIndex.value + delta));
}

function handleJumpToFloor(messageId: number, annotationId?: string): void {
  closeBookReaderModal();
  const ok = jumpToChatMessage(messageId, annotationId);
  if (!ok) {
    toast.info(`未在当前聊天视图中找到第 ${messageId} 楼`);
  }
}

function illustrationsAfterParagraph(entry: ChronicleEntry, pIdx: number): ChronicleIllustration[] {
  return entry.illustrations.filter((item) => item.paragraphIndex === pIdx);
}

function storyboardsAfterParagraph(entry: ChronicleEntry, pIdx: number): ChronicleStoryboard[] {
  return entry.storyboards.filter((sb) => sb.paragraphIndex === pIdx);
}

function detachedIllustrations(entry: ChronicleEntry): ChronicleIllustration[] {
  return entry.illustrations.filter(
    (item) => item.paragraphIndex < 0 || item.paragraphIndex >= entry.paragraphs.length,
  );
}

function detachedStoryboards(entry: ChronicleEntry): ChronicleStoryboard[] {
  return entry.storyboards.filter(
    (sb) => sb.paragraphIndex < 0 || sb.paragraphIndex >= entry.paragraphs.length,
  );
}

function renderBookStoryboardSvg(sb: ChronicleStoryboard): string {
  return renderStoryboardSvg(sb, {
    theme: readingTheme.value === 'ink' ? 'ink' : 'paper',
  });
}

// Export drawer logic
function openExportDrawer(): void {
  if (!exportDrawerOpen.value) {
    initExportDefaults(false);
  }
  exportDrawerOpen.value = !exportDrawerOpen.value;
}

function handleExportModeChange(mode: ExportMode): void {
  if (exportingHtml.value) return;
  exportMode.value = mode;
  exportMaxDimension.value = mode === 'share' ? 1440 : 4096;
}

function toggleChapterSelection(chapterId: string): void {
  if (exportingHtml.value) return;
  const idx = selectedChapterIds.value.indexOf(chapterId);
  if (idx >= 0) {
    selectedChapterIds.value.splice(idx, 1);
  } else {
    selectedChapterIds.value.push(chapterId);
  }
}

function selectAllChapters(): void {
  if (exportingHtml.value) return;
  selectedChapterIds.value = book.value.chapters.map((c) => c.id);
}

function addRedactionRow(): void {
  if (exportingHtml.value) return;
  redactionRows.value.push({
    id: `red-${redactionSeq++}`,
    original: '',
    alias: '',
  });
}

function removeRedactionRow(id: string): void {
  if (exportingHtml.value) return;
  const idx = redactionRows.value.findIndex((r) => r.id === id);
  if (idx >= 0) redactionRows.value.splice(idx, 1);
}

const effectiveExportIncludeAudio = computed<boolean>(
  () => exportIncludeAudio.value && book.value.stats.serverAudioCount > 0,
);

const currentExportOptions = computed<ChronicleExportOptions>(() => {
  const redactNames: Record<string, string> = {};
  if (exportMode.value === 'share') {
    for (const row of redactionRows.value) {
      const from = row.original.trim();
      const to = row.alias.trim();
      if (from && to) {
        redactNames[from] = to;
      }
    }
  }
  return {
    mode: exportMode.value,
    maxDimension: exportMaxDimension.value,
    includeAudio: effectiveExportIncludeAudio.value,
    ...(exportMode.value === 'share' ? { chapterIds: [...selectedChapterIds.value] } : {}),
    ...(Object.keys(redactNames).length > 0 ? { redactNames } : {}),
  };
});

function formatByteSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `约 ${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `约 ${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `约 ${bytes} B`;
}

const exportEstimate = computed<ChronicleExportEstimate>(() => {
  try {
    return estimateChronicleExportSize(book.value, {
      ...currentExportOptions.value,
      details: true,
    });
  } catch {
    return { bytes: 0, audioCount: 0, audioBytes: 0 };
  }
});

const formattedEstimate = computed<string>(() => formatByteSize(exportEstimate.value.bytes));
const formattedAudioEstimate = computed<string>(() => formatByteSize(exportEstimate.value.audioBytes));

const canExport = computed(() => {
  if (book.value.entries.length === 0) return false;
  if (exportMode.value === 'share' && selectedChapterIds.value.length === 0) return false;
  return true;
});

async function handleExportHtml(): Promise<void> {
  if (exportingHtml.value) return;
  if (!canExport.value) {
    toast.warning('请至少选择一章可导出的剧情内容');
    return;
  }

  // Freeze entire export snapshot at invocation time
  const modeSnapshot: ExportMode = exportMode.value;
  const maxDimensionSnapshot = exportMaxDimension.value;
  const includeAudioSnapshot = effectiveExportIncludeAudio.value;
  const chapterIdsSnapshot =
    modeSnapshot === 'share' ? [...selectedChapterIds.value] : undefined;
  const redactNamesSnapshot: Record<string, string> = {};
  if (modeSnapshot === 'share') {
    for (const row of redactionRows.value) {
      const from = row.original.trim();
      const to = row.alias.trim();
      if (from && to) {
        redactNamesSnapshot[from] = to;
      }
    }
  }
  const exportOptsSnapshot: ChronicleExportOptions = {
    mode: modeSnapshot,
    maxDimension: maxDimensionSnapshot,
    includeAudio: includeAudioSnapshot,
    ...(chapterIdsSnapshot ? { chapterIds: chapterIdsSnapshot } : {}),
    ...(Object.keys(redactNamesSnapshot).length > 0 ? { redactNames: redactNamesSnapshot } : {}),
  };
  const bookSnapshot = JSON.parse(JSON.stringify(book.value)) as ChronicleBook;
  const filenameSnapshot = formatChronicleExportFilename(bookSnapshot, exportOptsSnapshot);

  exportingHtml.value = true;
  try {
    const html = await exportChronicleHtml(bookSnapshot, exportOptsSnapshot);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const downloaded = downloadBlobFile(filenameSnapshot, blob);
    if (downloaded) {
      toast.success(
        modeSnapshot === 'share'
          ? `已导出隐私分享版单文件 HTML 电子书（${filenameSnapshot}）`
          : `已导出私人收藏版单文件 HTML 电子书（${filenameSnapshot}）`,
      );
    } else {
      toast.error('当前环境不支持自动下载电子书文件');
    }
  } catch (error) {
    toast.error(`导出电子书失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    exportingHtml.value = false;
  }
}
</script>

<template>
  <Transition name="ink-modal">
    <div
      v-if="bookReaderState.open"
      ref="readerRootRef"
      role="dialog"
      aria-modal="true"
      aria-label="精装插画本阅读器"
      tabindex="-1"
      class="ink-reader-overlay"
      :data-reader-theme="readingTheme"
      :style="{ '--ink-reader-font-size': `${fontSize}px` }"
      data-ink-book-reader
    >
      <!-- Top Minimal Hardcover Book Header -->
      <header class="ink-reader-bar">
        <div class="ink-reader-bar-left">
          <InkButton
            v-if="activeView === 'book'"
            variant="ghost"
            size="sm"
            icon-only
            :aria-label="tocOpen ? '收起章节目录' : '展开章节目录'"
            title="章节目录"
            data-ink-action="reader-toggle-toc"
            @click="tocOpen = !tocOpen"
          >
            <SvgIcon name="bookmark" :size="15" />
          </InkButton>

          <div class="ink-reader-title-block">
            <input
              v-if="editingTitle"
              ref="titleInputRef"
              v-model="titleDraft"
              type="text"
              class="ink-reader-title-input"
              aria-label="编辑书名"
              data-ink-input="reader-book-title"
              @blur="commitTitleEdit"
              @keydown="handleTitleInputKeydown"
            />
            <button
              v-else
              type="button"
              class="ink-reader-title-btn"
              title="点击编辑书名"
              data-ink-action="reader-edit-title"
              @click="startEditTitle"
            >
              <span class="ink-reader-title-text">{{ book.title }}</span>
              <SvgIcon name="edit" :size="12" class="ink-reader-title-icon" />
            </button>

            <span class="ink-reader-stats" data-ink-reader-stats>
              {{ book.chapters.length }} 章 · {{ book.stats.illustrationCount }} 幅定稿插画 ·
              {{ book.stats.storyboardCount }} 页分镜<template v-if="book.stats.audioSegmentCount > 0"> · {{ book.stats.audioSegmentCount }} 段配音</template>
            </span>
          </div>
        </div>

        <nav class="ink-reader-bar-center" aria-label="阅读器视图">
          <div class="ink-segmented" role="tablist">
            <button
              v-for="tab in VIEW_TABS"
              :key="tab.id"
              type="button"
              role="tab"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': activeView === tab.id }"
              :aria-selected="activeView === tab.id ? 'true' : 'false'"
              :data-ink-reader-view="tab.id"
              @click="activeView = tab.id"
            >
              <SvgIcon :name="tab.icon" :size="13" />
              <span>{{ tab.label }}</span>
            </button>
          </div>
        </nav>

        <div class="ink-reader-bar-right">
          <!-- Topbar Audio Status / Quick Play -->
          <div
            v-if="isReaderAudioActive"
            class="ink-reader-audio-pill"
            :class="{ 'ink-reader-audio-pill--paused': audioPlayerState.status === 'paused' }"
            data-ink-reader-audio-status
          >
            <button
              type="button"
              class="ink-reader-audio-pill-btn"
              :title="audioPlayerState.status === 'paused' ? '继续配音' : '暂停配音'"
              :aria-label="audioPlayerState.status === 'paused' ? '继续配音' : '暂停配音'"
              data-ink-action="reader-audio-toggle"
              @click="handleToggleHeaderAudio"
            >
              <SvgIcon
                :name="audioPlayerState.status === 'paused' ? 'play' : 'pause'"
                :size="13"
              />
              <span>第 {{ audioPlayerState.messageId }} 楼</span>
            </button>
            <button
              type="button"
              class="ink-reader-audio-pill-stop"
              title="停止配音"
              aria-label="停止配音"
              data-ink-action="reader-audio-stop"
              @click="handleStopAudio"
            >
              <SvgIcon name="square" :size="11" />
            </button>
          </div>
          <InkButton
            v-else-if="defaultPlayMessageId !== null"
            variant="ghost"
            size="sm"
            title="播放本楼配音"
            data-ink-action="reader-audio-play"
            @click="handleToggleFloorAudio(defaultPlayMessageId)"
          >
            <SvgIcon name="headphones" :size="14" />
            <span>听配音</span>
          </InkButton>

          <div class="ink-segmented ink-reader-theme-seg" role="radiogroup" aria-label="阅读纸色">
            <button
              v-for="t in READER_THEMES"
              :key="t.value"
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': readingTheme === t.value }"
              :data-ink-reader-theme="t.value"
              @click="handleThemeChange(t.value)"
            >
              {{ t.label }}
            </button>
          </div>

          <div class="ink-reader-font-controls" aria-label="字号调节">
            <InkButton
              variant="ghost"
              size="sm"
              :disabled="fontSize <= 14"
              aria-label="减小字号"
              data-ink-action="reader-font-dec"
              @click="adjustFontSize(-2)"
            >
              A-
            </InkButton>
            <span class="ink-reader-font-num">{{ fontSize }}</span>
            <InkButton
              variant="ghost"
              size="sm"
              :disabled="fontSize >= 32"
              aria-label="增大字号"
              data-ink-action="reader-font-inc"
              @click="adjustFontSize(2)"
            >
              A+
            </InkButton>
          </div>

          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="reader-open-export"
            @click="openExportDrawer"
          >
            <SvgIcon name="download" :size="14" />
            <span>导出离线电子书</span>
          </InkButton>

          <InkButton
            variant="ghost"
            size="sm"
            icon-only
            aria-label="关闭阅读器"
            data-ink-action="reader-close"
            @click="closeBookReaderModal"
          >
            <SvgIcon name="close" :size="17" />
          </InkButton>
        </div>
      </header>

      <!-- Main Body -->
      <div class="ink-reader-body">
        <!-- View 1: Hardcover Book Page -->
        <template v-if="activeView === 'book'">
          <aside v-if="tocOpen" class="ink-reader-toc" aria-label="章节目录" data-ink-reader-toc>
            <div class="ink-reader-toc-head">
              <span>章节目录</span>
              <span class="ink-filter-count">{{ book.chapters.length }}</span>
            </div>

            <div v-if="chapterSections.length === 0" class="ink-reader-toc-empty">
              暂无章节
            </div>

            <ol v-else class="ink-reader-toc-list">
              <li
                v-for="section in chapterSections"
                :key="section.chapter.id"
                class="ink-reader-toc-item"
              >
                <button
                  type="button"
                  class="ink-reader-toc-link"
                  :data-ink-toc-chapter="section.chapter.id"
                  @click="scrollToChapter(section.chapter.id)"
                >
                  <span class="ink-reader-toc-title">{{ section.chapter.title }}</span>
                  <span class="ink-reader-toc-floor">第 {{ section.chapter.startMessageId }} 楼起</span>
                </button>

                <ul v-if="section.milestones.length > 0" class="ink-reader-toc-milestones">
                  <li v-for="(ms, mIdx) in section.milestones.slice(0, 4)" :key="mIdx">
                    {{ ms }}
                  </li>
                </ul>
              </li>
            </ol>
          </aside>

          <main ref="scrollAreaRef" class="ink-reader-scroll" data-ink-reader-book-view>
            <div class="ink-reader-sheet">
              <div class="ink-reader-colophon">
                <h1 class="ink-reader-book-heading">{{ book.title }}</h1>
                <p class="ink-reader-book-meta">
                  共 {{ book.stats.messageCount }} 楼 · {{ book.stats.wordCount }} 字 ·
                  {{ book.stats.illustrationCount }} 幅定稿插画 ·
                  {{ book.stats.storyboardCount }} 页分镜<template v-if="book.stats.audioSegmentCount > 0"> · {{ book.stats.audioSegmentCount }} 段配音</template>
                </p>
              </div>

              <InkEmptyState
                v-if="book.entries.length === 0"
                icon="book"
                title="当前聊天暂无可阅读的正文"
                description="生成定稿插画后，可在此以插画本形态浏览。"
              />

              <template v-else>
                <section
                  v-for="section in chapterSections"
                  :key="section.chapter.id"
                  class="ink-reader-chapter"
                  :data-ink-reader-chapter="section.chapter.id"
                >
                  <h2 class="ink-reader-chapter-title">{{ section.chapter.title }}</h2>

                  <article
                    v-for="entry in section.entries"
                    :key="`${entry.messageId}-${entry.swipeId}`"
                    class="ink-reader-entry"
                    :class="{ 'ink-reader-entry--speaking': isFloorAudioShowing(entry.messageId) }"
                    :data-ink-reader-floor="entry.messageId"
                  >
                    <header class="ink-reader-entry-head">
                      <span class="ink-reader-speaker">{{ entry.speaker }}</span>
                      <div class="ink-reader-entry-actions">
                        <button
                          v-if="canPlayEntryAudio(entry)"
                          type="button"
                          class="ink-reader-audio-btn"
                          :class="{
                            'ink-reader-audio-btn--active': isFloorAudioPlaying(entry.messageId) || isFloorAudioLoading(entry.messageId),
                            'ink-reader-audio-btn--paused': isFloorAudioPaused(entry.messageId),
                          }"
                          :title="isFloorAudioPlaying(entry.messageId) ? '暂停本段配音' : '播放本段配音'"
                          :aria-label="isFloorAudioPlaying(entry.messageId) ? '暂停本段配音' : '播放本段配音'"
                          :data-ink-reader-floor-audio="entry.messageId"
                          @click="handleToggleFloorAudio(entry.messageId)"
                        >
                          <SvgIcon
                            :name="isFloorAudioPlaying(entry.messageId) ? 'pause' : isFloorAudioPaused(entry.messageId) ? 'play' : 'volume-2'"
                            :size="12"
                          />
                          <span>{{ floorAudioButtonLabel(entry) }}</span>
                        </button>
                        <button
                          type="button"
                          class="ink-reader-jump-btn"
                          data-ink-action="reader-jump-floor"
                          @click="handleJumpToFloor(entry.messageId)"
                        >
                          <span>回到第 {{ entry.messageId }} 楼</span>
                          <SvgIcon name="external-link" :size="11" />
                        </button>
                      </div>
                    </header>

                    <div
                      v-if="isFloorAudioShowing(entry.messageId)"
                      class="ink-reader-subtitle-bar"
                      :class="{ 'ink-reader-subtitle-bar--paused': audioPlayerState.status === 'paused' }"
                      :data-ink-reader-subtitle="entry.messageId"
                    >
                      <span class="ink-reader-subtitle-icon" aria-hidden="true">
                        <SvgIcon
                          :name="audioPlayerState.status === 'paused' ? 'pause' : 'volume-2'"
                          :size="13"
                        />
                      </span>
                      <span class="ink-reader-subtitle-speaker" data-ink-reader-subtitle-speaker>
                        {{ activeAudioSpeakerLabel }}
                      </span>
                      <span class="ink-reader-subtitle-emotion" data-ink-reader-subtitle-emotion>
                        {{ activeAudioEmotionLabel }}
                      </span>
                      <span class="ink-reader-subtitle-text" data-ink-reader-subtitle-text>
                        {{ audioPlayerState.currentText || (audioPlayerState.status === 'loading' ? '正在合成音频…' : '') }}
                      </span>
                      <span
                        v-if="audioPlayerState.segmentIds.length > 0"
                        class="ink-reader-subtitle-progress"
                      >
                        {{ audioPlayerState.currentIndex + 1 }}/{{ audioPlayerState.segmentIds.length }}
                      </span>
                      <button
                        type="button"
                        class="ink-reader-subtitle-stop"
                        title="停止配音"
                        aria-label="停止配音"
                        data-ink-action="reader-subtitle-stop"
                        @click="handleStopAudio"
                      >
                        <SvgIcon name="square" :size="11" />
                      </button>
                    </div>

                    <div v-if="entry.milestones.length > 0" class="ink-reader-milestones">
                      <span
                        v-for="(ms, mIdx) in entry.milestones"
                        :key="mIdx"
                        class="ink-reader-milestone-pill"
                      >
                        {{ ms }}
                      </span>
                    </div>

                    <template v-for="(paragraph, pIdx) in entry.paragraphs" :key="pIdx">
                      <p class="ink-reader-paragraph">{{ paragraph }}</p>

                      <figure
                        v-for="plate in illustrationsAfterParagraph(entry, pIdx)"
                        :key="plate.annotationId"
                        class="ink-reader-figure"
                        :data-ink-reader-plate="plate.annotationId"
                      >
                        <img
                          class="ink-reader-plate-img"
                          :src="plate.imagePath"
                          :alt="plate.quote"
                          loading="lazy"
                        />
                        <figcaption class="ink-reader-caption">
                          <span class="ink-reader-caption-quote">{{ plate.quote }}</span>
                          <span class="ink-reader-caption-foot">
                            <span v-if="plate.characters.length > 0" class="ink-reader-char-tags">
                              <span v-for="name in plate.characters" :key="name">@{{ name }}</span>
                            </span>
                            <button
                              type="button"
                              class="ink-reader-jump-btn"
                              @click="handleJumpToFloor(plate.messageId, plate.annotationId)"
                            >
                              回到第 {{ plate.messageId }} 楼
                            </button>
                          </span>
                        </figcaption>
                      </figure>

                      <figure
                        v-for="sb in storyboardsAfterParagraph(entry, pIdx)"
                        :key="sb.id"
                        class="ink-reader-figure ink-reader-figure--storyboard"
                        :data-ink-reader-storyboard="sb.id"
                      >
                        <div
                          class="ink-reader-storyboard-svg"
                          v-html="renderBookStoryboardSvg(sb)"
                        />
                        <figcaption class="ink-reader-caption">
                          <span class="ink-reader-caption-quote">{{ sb.title }}</span>
                          <span class="ink-reader-caption-foot">
                            <span>分镜页 · {{ sb.panels.length }} 格</span>
                            <button
                              type="button"
                              class="ink-reader-jump-btn"
                              @click="handleJumpToFloor(entry.messageId)"
                            >
                              回到第 {{ entry.messageId }} 楼
                            </button>
                          </span>
                        </figcaption>
                      </figure>
                    </template>

                    <!-- Detached Plates & Storyboards -->
                    <figure
                      v-for="plate in detachedIllustrations(entry)"
                      :key="`detached-${plate.annotationId}`"
                      class="ink-reader-figure"
                      :data-ink-reader-plate="plate.annotationId"
                    >
                      <img
                        class="ink-reader-plate-img"
                        :src="plate.imagePath"
                        :alt="plate.quote"
                        loading="lazy"
                      />
                      <figcaption class="ink-reader-caption">
                        <span class="ink-reader-caption-quote">{{ plate.quote }}</span>
                        <span class="ink-reader-caption-foot">
                          <span v-if="plate.characters.length > 0" class="ink-reader-char-tags">
                            <span v-for="name in plate.characters" :key="name">@{{ name }}</span>
                          </span>
                          <button
                            type="button"
                            class="ink-reader-jump-btn"
                            @click="handleJumpToFloor(plate.messageId, plate.annotationId)"
                          >
                            回到第 {{ plate.messageId }} 楼
                          </button>
                        </span>
                      </figcaption>
                    </figure>

                    <figure
                      v-for="sb in detachedStoryboards(entry)"
                      :key="`detached-sb-${sb.id}`"
                      class="ink-reader-figure ink-reader-figure--storyboard"
                      :data-ink-reader-storyboard="sb.id"
                    >
                      <div
                        class="ink-reader-storyboard-svg"
                        v-html="renderBookStoryboardSvg(sb)"
                      />
                      <figcaption class="ink-reader-caption">
                        <span class="ink-reader-caption-quote">{{ sb.title }}</span>
                        <span class="ink-reader-caption-foot">
                          <span>分镜页 · {{ sb.panels.length }} 格</span>
                          <button
                            type="button"
                            class="ink-reader-jump-btn"
                            @click="handleJumpToFloor(entry.messageId)"
                          >
                            回到第 {{ entry.messageId }} 楼
                          </button>
                        </span>
                      </figcaption>
                    </figure>
                  </article>
                </section>
              </template>
            </div>
          </main>
        </template>

        <!-- View 2: Guided Cut-in Stage -->
        <section
          v-else-if="activeView === 'cutin'"
          class="ink-reader-cutin"
          data-ink-reader-cutin-view
        >
          <InkEmptyState
            v-if="!activeCutinPlate"
            icon="film"
            title="本篇故事还没有定稿插画"
            description="完成选图定稿后即可逐镜放映。"
          />

          <template v-else>
            <div class="ink-cutin-stage">
              <div class="ink-cutin-frame">
                <img
                  :key="activeCutinPlate.candidateId"
                  class="ink-cutin-img"
                  :src="activeCutinPlate.imagePath"
                  :alt="activeCutinPlate.quote"
                />
              </div>

              <div class="ink-cutin-caption-bar">
                <p class="ink-cutin-quote">{{ activeCutinPlate.quote }}</p>
                <div
                  v-if="isFloorAudioShowing(activeCutinPlate.messageId)"
                  class="ink-reader-subtitle-bar"
                  :class="{ 'ink-reader-subtitle-bar--paused': audioPlayerState.status === 'paused' }"
                  data-ink-cutin-subtitle
                >
                  <span class="ink-reader-subtitle-icon" aria-hidden="true">
                    <SvgIcon
                      :name="audioPlayerState.status === 'paused' ? 'pause' : 'volume-2'"
                      :size="13"
                    />
                  </span>
                  <span class="ink-reader-subtitle-speaker">{{ activeAudioSpeakerLabel }}</span>
                  <span class="ink-reader-subtitle-emotion">{{ activeAudioEmotionLabel }}</span>
                  <span class="ink-reader-subtitle-text">
                    {{ audioPlayerState.currentText || (audioPlayerState.status === 'loading' ? '正在合成音频…' : '') }}
                  </span>
                  <button
                    type="button"
                    class="ink-reader-subtitle-stop"
                    title="停止配音"
                    aria-label="停止配音"
                    @click="handleStopAudio"
                  >
                    <SvgIcon name="square" :size="11" />
                  </button>
                </div>
                <div class="ink-cutin-meta">
                  <div class="ink-cutin-tags">
                    <span class="ink-badge ink-badge--muted ink-badge--mono">
                      第 {{ activeCutinPlate.messageId }} 楼
                    </span>
                    <span
                      v-for="name in activeCutinPlate.characters"
                      :key="name"
                      class="ink-badge ink-badge--accent"
                    >
                      @{{ name }}
                    </span>
                  </div>
                  <button
                    type="button"
                    class="ink-reader-jump-btn"
                    @click="handleJumpToFloor(activeCutinPlate.messageId, activeCutinPlate.annotationId)"
                  >
                    <span>回到原楼层</span>
                    <SvgIcon name="external-link" :size="12" />
                  </button>
                </div>
              </div>
            </div>

            <div class="ink-cutin-controls">
              <InkButton
                variant="secondary"
                size="sm"
                :disabled="cutinIndex <= 0"
                data-ink-action="cutin-prev"
                @click="stepCutin(-1)"
              >
                <SvgIcon name="chevron-left" :size="15" />
                <span>上一镜</span>
              </InkButton>
              <span class="ink-cutin-counter" data-ink-cutin-counter>
                {{ cutinIndex + 1 }} / {{ book.illustrations.length }}
              </span>
              <InkButton
                variant="secondary"
                size="sm"
                :disabled="cutinIndex >= book.illustrations.length - 1"
                data-ink-action="cutin-next"
                @click="stepCutin(1)"
              >
                <span>下一镜</span>
                <SvgIcon name="chevron-right" :size="15" />
              </InkButton>
              <InkButton
                v-if="activeCutinHasAudio && activeCutinPlate"
                :variant="isFloorAudioPlaying(activeCutinPlate.messageId) ? 'primary' : 'secondary'"
                size="sm"
                data-ink-action="cutin-audio-toggle"
                @click="handleToggleFloorAudio(activeCutinPlate.messageId)"
              >
                <SvgIcon
                  :name="isFloorAudioPlaying(activeCutinPlate.messageId) ? 'pause' : 'headphones'"
                  :size="14"
                />
                <span>
                  {{
                    isFloorAudioPlaying(activeCutinPlate.messageId)
                      ? '暂停配音'
                      : isFloorAudioLoading(activeCutinPlate.messageId)
                        ? '加载配音…'
                        : isFloorAudioPaused(activeCutinPlate.messageId)
                          ? '继续配音'
                          : '听本幕配音'
                  }}
                </span>
              </InkButton>
            </div>
          </template>
        </section>

        <!-- View 3: Character Chronicle Gallery -->
        <section
          v-else
          class="ink-reader-characters"
          data-ink-reader-characters-view
        >
          <div class="ink-reader-char-inner">
            <div class="ink-reader-char-pills" role="tablist" aria-label="按角色筛选画集">
              <button
                type="button"
                role="tab"
                class="ink-filter-pill"
                :class="{ 'ink-filter-pill--active': selectedCharacter === '__all__' }"
                data-ink-reader-char="__all__"
                @click="selectedCharacter = '__all__'"
              >
                <span>全部角色</span>
                <span class="ink-filter-count">({{ book.illustrations.length }})</span>
              </button>
              <button
                v-for="name in characterNames"
                :key="name"
                type="button"
                role="tab"
                class="ink-filter-pill"
                :class="{ 'ink-filter-pill--active': selectedCharacter === name }"
                :data-ink-reader-char="name"
                @click="selectedCharacter = name"
              >
                <span>@{{ name }}</span>
                <span class="ink-filter-count">({{ book.charactersIndex[name]?.length ?? 0 }})</span>
              </button>
            </div>

            <InkEmptyState
              v-if="characterGalleryPlates.length === 0"
              icon="user"
              title="暂无匹配的定稿瞬间"
              description="带角色标注的定稿插画将按时间归档。"
            />

            <div v-else class="ink-reader-char-grid">
              <article
                v-for="plate in characterGalleryPlates"
                :key="`${plate.messageId}-${plate.annotationId}`"
                class="ink-reader-char-card"
                :data-ink-reader-char-plate="plate.annotationId"
              >
                <div class="ink-reader-char-media">
                  <img :src="plate.imagePath" :alt="plate.quote" loading="lazy" />
                </div>
                <div class="ink-reader-char-foot">
                  <p class="ink-reader-char-quote">{{ plate.quote }}</p>
                  <div class="ink-reader-char-meta">
                    <span class="ink-filter-count">第 {{ plate.messageId }} 楼</span>
                    <button
                      type="button"
                      class="ink-reader-jump-btn"
                      @click="handleJumpToFloor(plate.messageId, plate.annotationId)"
                    >
                      定位原楼
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <!-- Offline Single-File HTML Ebook Export Drawer -->
        <aside
          v-if="exportDrawerOpen"
          class="ink-reader-export-drawer"
          aria-label="导出离线电子书"
          data-ink-reader-export-drawer
        >
          <div class="ink-reader-export-head">
            <h3 class="ink-editor-title">导出离线单文件 HTML 电子书</h3>
            <InkButton
              variant="ghost"
              size="sm"
              icon-only
              aria-label="关闭导出面板"
              @click="exportDrawerOpen = false"
            >
              <SvgIcon name="close" :size="15" />
            </InkButton>
          </div>

          <div class="ink-reader-export-body">
            <!-- Mode Switch -->
            <div class="ink-field">
              <span class="ink-field-label">导出版本</span>
              <div class="ink-segmented" role="radiogroup" aria-label="电子书导出模式">
                <button
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': exportMode === 'archive' }"
                  :disabled="exportingHtml"
                  data-ink-export-mode="archive"
                  @click="handleExportModeChange('archive')"
                >
                  私人收藏版
                </button>
                <button
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': exportMode === 'share' }"
                  :disabled="exportingHtml"
                  data-ink-export-mode="share"
                  @click="handleExportModeChange('share')"
                >
                  隐私分享版
                </button>
              </div>
            </div>

            <div
              class="ink-callout"
              :class="exportMode === 'share' ? 'ink-callout--accent' : 'ink-callout--info'"
            >
              <SvgIcon
                :name="exportMode === 'share' ? 'shield-check' : 'book'"
                :size="15"
                class="ink-callout-icon"
              />
              <div class="ink-callout-body">
                <template v-if="exportMode === 'share'">
                  <span class="ink-callout-title">隐私脱敏保护已开启</span>
                  <span>
                    自动剔除提示词、工作流、密钥、未选候选与他分支内容，并通过 Canvas 重编码抹除 PNG 隐写元数据。
                  </span>
                </template>
                <template v-else>
                  <span class="ink-callout-title">完整离线典藏</span>
                  <span>
                    保留全部章节与视觉里程碑，生成 100% 离线可读的单文件 HTML（同样绝不含提示词与密钥）。
                  </span>
                </template>
              </div>
            </div>

            <!-- Resolution Preset -->
            <div class="ink-field">
              <span class="ink-field-label">图片分辨率预设</span>
              <div class="ink-segmented" role="radiogroup" aria-label="图片分辨率预设">
                <button
                  v-for="dim in EXPORT_DIM_OPTIONS"
                  :key="dim.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': exportMaxDimension === dim.value }"
                  :disabled="exportingHtml"
                  :data-ink-export-dim="dim.value"
                  @click="!exportingHtml && (exportMaxDimension = dim.value)"
                >
                  {{ dim.label }}
                </button>
              </div>
            </div>

            <!-- Include Server Audio Switch -->
            <div class="ink-field" data-ink-export-include-audio>
              <InkSwitch
                v-model="exportIncludeAudio"
                label="包含已落盘配音（有声离线版）"
                :description="
                  book.stats.serverAudioCount > 0
                    ? `共 ${book.stats.serverAudioCount} 段已落盘服务端配音可内嵌至电子书`
                    : '暂无已落盘服务端的配音'
                "
                :disabled="exportingHtml || book.stats.serverAudioCount === 0"
              />
            </div>

            <div
              v-if="exportMode === 'share' && effectiveExportIncludeAudio"
              class="ink-callout ink-callout--warning"
              data-ink-export-audio-privacy-warning
            >
              <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
              <div class="ink-callout-body">
                <span class="ink-callout-title">有声分享隐私提醒</span>
                <span>
                  角色脱敏会替换显示字幕与说话人名称，但已录制音频中的原始语音发音仍会保留，请确认后再分享
                </span>
              </div>
            </div>

            <!-- Privacy Share Extras -->
            <template v-if="exportMode === 'share'">
              <div class="ink-field">
                <div class="ink-sb-block-head">
                  <span class="ink-field-label">
                    导出章节（{{ selectedChapterIds.length }} / {{ book.chapters.length }}）
                  </span>
                  <InkButton
                    variant="ghost"
                    size="sm"
                    :disabled="exportingHtml"
                    @click="selectAllChapters"
                  >
                    全选
                  </InkButton>
                </div>
                <div class="ink-export-chapter-list">
                  <label
                    v-for="chapter in book.chapters"
                    :key="chapter.id"
                    class="ink-export-chapter-item"
                  >
                    <input
                      type="checkbox"
                      :checked="selectedChapterIds.includes(chapter.id)"
                      :disabled="exportingHtml"
                      :data-ink-export-chapter="chapter.id"
                      @change="toggleChapterSelection(chapter.id)"
                    />
                    <span>{{ chapter.title }}</span>
                  </label>
                </div>
              </div>

              <div class="ink-field">
                <div class="ink-sb-block-head">
                  <span class="ink-field-label">角色脱敏改名对照表（原名 → 化名）</span>
                  <InkButton
                    variant="ghost"
                    size="sm"
                    :disabled="exportingHtml"
                    data-ink-action="export-add-redaction"
                    @click="addRedactionRow"
                  >
                    <SvgIcon name="plus" :size="12" />
                    <span>添加词条</span>
                  </InkButton>
                </div>

                <div v-if="redactionRows.length === 0" class="ink-continuity-empty-line">
                  留空则保持原名导出，可点击「添加词条」替换敏感人名。
                </div>

                <div v-else class="ink-export-redaction-list">
                  <div
                    v-for="row in redactionRows"
                    :key="row.id"
                    class="ink-export-redaction-row"
                    :data-ink-redaction-row="row.original"
                  >
                    <InkInput
                      v-model="row.original"
                      size="sm"
                      placeholder="原名"
                      :disabled="exportingHtml"
                      @escape="exportDrawerOpen = false"
                    />
                    <span class="ink-export-arrow" aria-hidden="true">→</span>
                    <InkInput
                      v-model="row.alias"
                      size="sm"
                      placeholder="化名（留空不替换）"
                      :disabled="exportingHtml"
                      :data-ink-redaction-alias="row.original"
                      @escape="exportDrawerOpen = false"
                    />
                    <InkButton
                      variant="ghost"
                      size="sm"
                      icon-only
                      aria-label="删除脱敏词条"
                      :disabled="exportingHtml"
                      @click="removeRedactionRow(row.id)"
                    >
                      <SvgIcon name="close" :size="13" />
                    </InkButton>
                  </div>
                </div>
              </div>
            </template>

            <!-- Live File Size Estimate -->
            <div class="ink-export-estimate-box">
              <div class="ink-export-estimate-head">
                <span class="ink-field-label">预估文件体积</span>
                <span class="ink-export-estimate-val" data-ink-export-estimate>
                  {{ formattedEstimate }}
                </span>
              </div>
              <div
                v-if="effectiveExportIncludeAudio"
                class="ink-export-estimate-audio"
                data-ink-export-audio-estimate
              >
                含 {{ exportEstimate.audioCount }} 段配音（{{ formattedAudioEstimate }}）
              </div>
            </div>
          </div>

          <div class="ink-reader-export-foot">
            <InkButton variant="ghost" size="sm" @click="exportDrawerOpen = false">取消</InkButton>
            <InkButton
              variant="primary"
              size="sm"
              :loading="exportingHtml"
              :disabled="!canExport"
              data-ink-action="reader-do-export"
              @click="handleExportHtml"
            >
              <SvgIcon name="download" :size="14" />
              <span>导出单文件 HTML</span>
            </InkButton>
          </div>
        </aside>
      </div>
    </div>
  </Transition>
</template>
