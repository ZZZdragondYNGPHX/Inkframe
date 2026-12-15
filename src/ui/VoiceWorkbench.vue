<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, toRaw, watch } from 'vue';
import {
  audioPlayerState,
  next,
  pause,
  prev,
  resume,
  seek,
  setPlaybackRate,
  stop,
} from '../audio/player';
import { isVisibleMessage } from '../core/continuity';
import { cleanMessageText } from '../core/textCleaner';
import {
  SPEECH_EMOTIONS,
  type AudioCandidate,
  type SentenceAnnotation,
  type SpeechEmotion,
  type SpeechSegment,
  type SpeechSegmentKind,
  type StoryboardPage,
  type TtsReadingMode,
  type TtsScriptMode,
} from '../core/types';
import { openLightbox } from '../floor/lightboxState';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerAudioPath } from '../st/files';
import { getMessageBucket, getSwipeId } from '../st/storage';
import { onFloorRefresh } from '../state/pipeline';
import { activeChatIdRef, chatSettings, settings } from '../state/settings';
import {
  deleteMessageVoiceScript,
  ensureVoiceScript,
  getCommittedVoiceScript,
  isVoiceScriptStale,
  MissingVoiceScriptError,
  playMessageVoice,
  promoteAudioCandidateToServer,
  resolveCandidatePlayableUrl,
  selectSegmentAudioCandidate,
  synthesizeSegmentAudio,
  updateSpeechSegment,
  voiceDataRevision,
  voiceRuntimeEntries,
} from '../state/voicePipeline';
import {
  InkButton,
  InkInput,
  InkSelect,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import type { InkSelectOption } from './components';
import { resolvedThemeRef } from './shadow';
import { openComicViewerModal } from './studioState';
import {
  formatSpeechEmotionLabel,
  openSettings,
  persistChatSettings,
} from './uiState';
import {
  beginFloorPregen,
  failFloorPregen,
  finishFloorPregen,
  minimizeVoiceWorkbench,
  nextExpressiveEditVersion,
  openVoiceWorkbench,
  setFloorScriptMode,
  setVoiceSegmentDraft,
  setVoiceWorkbenchCaptionEnabled,
  setVoiceWorkbenchMobileTab,
  setVoiceWorkbenchPosition,
  setVoiceWorkbenchTheme,
  voiceDraftKey,
  voiceFloorKey,
  voiceWorkbenchState,
  type VoiceSegmentEditDraft,
} from './voiceWorkbenchState';

const toast = useToast();
const { confirm } = useConfirm();

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;
const TOPBAR_CAPTION_FALLBACK = 52;

const KIND_LABELS: Record<SpeechSegmentKind, string> = {
  dialogue: '对白',
  narration: '旁白',
  thought: '独白',
};

const KIND_OPTIONS: InkSelectOption<SpeechSegmentKind>[] = [
  { value: 'dialogue', label: '对白' },
  { value: 'narration', label: '旁白' },
  { value: 'thought', label: '独白' },
];

const EMOTION_OPTIONS: InkSelectOption<SpeechEmotion>[] = SPEECH_EMOTIONS.map((emotion) => ({
  value: emotion,
  label: formatSpeechEmotionLabel(emotion),
}));

type FloorArtworkItem =
  | {
      kind: 'annotation';
      id: string;
      path: string;
      label: string;
      annotation: SentenceAnnotation;
      candidateId: string;
    }
  | {
      kind: 'storyboard';
      id: string;
      path: string;
      label: string;
      page: StoryboardPage;
    };

// ============================================================================
// Viewport, Dragging & Floating Caption Placement
// ============================================================================

const panelRef = ref<HTMLElement | null>(null);
const subtitleListRef = ref<HTMLElement | null>(null);
const isMobileViewport = ref(false);
const viewportSize = ref({ w: 1280, h: 800 });
const captionTopPx = ref(TOPBAR_CAPTION_FALLBACK);
const floorRefreshRev = ref(0);
const isDragging = ref(false);

let isUnmounted = false;
let mediaQuery: MediaQueryList | null = null;
let detachFloorRefresh: (() => void) | null = null;

function readViewport(): { w: number; h: number } {
  if (typeof window === 'undefined') return { w: 1280, h: 800 };
  const vv = window.visualViewport;
  if (vv && vv.width > 0 && vv.height > 0) {
    return { w: Math.round(vv.width), h: Math.round(vv.height) };
  }
  return { w: window.innerWidth || 1280, h: window.innerHeight || 800 };
}

function clamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

function measureCaptionTop(): void {
  if (typeof document === 'undefined') {
    captionTopPx.value = TOPBAR_CAPTION_FALLBACK;
    return;
  }
  try {
    const bar =
      document.getElementById('top-bar') || document.getElementById('top-settings-holder');
    if (bar) {
      const rect = bar.getBoundingClientRect();
      if (rect && rect.height > 0) {
        captionTopPx.value = Math.round(rect.bottom) + 4;
        return;
      }
    }
  } catch {
    // Fallback to default top bar height
  }
  captionTopPx.value = TOPBAR_CAPTION_FALLBACK;
}

function syncViewport(): void {
  const vp = readViewport();
  viewportSize.value = vp;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    isMobileViewport.value = window.matchMedia('(max-width: 768px)').matches || vp.w <= 768;
  } else {
    isMobileViewport.value = vp.w <= 768;
  }
  measureCaptionTop();
}

onMounted(() => {
  syncViewport();
  if (typeof window !== 'undefined') {
    if (typeof window.matchMedia === 'function') {
      mediaQuery = window.matchMedia('(max-width: 768px)');
      mediaQuery.addEventListener?.('change', syncViewport);
    }
    window.addEventListener('resize', syncViewport);
  }
  detachFloorRefresh = onFloorRefresh(() => {
    floorRefreshRev.value += 1;
  });
});

onBeforeUnmount(() => {
  isUnmounted = true;
  draftVersions.clear();
  clearSavingDraftCounts();
  mediaQuery?.removeEventListener?.('change', syncViewport);
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', syncViewport);
  }
  detachFloorRefresh?.();
  detachFloorRefresh = null;
});

const panelInlineStyle = computed<Record<string, string>>(() => {
  if (isMobileViewport.value) {
    return {} as Record<string, string>;
  }
  const vp = viewportSize.value;
  const pw = Math.min(900, Math.max(320, vp.w - 32));
  const ph = Math.min(680, Math.max(360, vp.h - 36));
  const saved = voiceWorkbenchState.position;
  const maxLeft = Math.max(8, vp.w - pw - 8);
  const maxTop = Math.max(8, vp.h - ph - 8);
  const left = saved ? clamp(saved.left, 8, maxLeft) : Math.max(8, Math.round((vp.w - pw) / 2));
  const top = saved ? clamp(saved.top, 8, maxTop) : Math.max(8, Math.round((vp.h - ph) / 2));
  return {
    left: `${left}px`,
    top: `${top}px`,
  };
});

let dragState: {
  pointerId: number;
  startX: number;
  startY: number;
  initLeft: number;
  initTop: number;
  moved: boolean;
} | null = null;

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('button, input, textarea, a, [role="button"], [role="combobox"]'));
}

function handleHeaderPointerDown(event: PointerEvent): void {
  if (isMobileViewport.value || event.button !== 0) return;
  if (isInteractiveTarget(event.target)) return;
  const panel = panelRef.value;
  if (!panel) return;
  const rect = panel.getBoundingClientRect();
  dragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    initLeft: Number.isFinite(rect.left) ? rect.left : 16,
    initTop: Number.isFinite(rect.top) ? rect.top : 18,
    moved: false,
  };
  try {
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
  } catch {
    // Pointer capture may fail on synthetic events in tests
  }
}

function handleHeaderPointerMove(event: PointerEvent): void {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const dx = event.clientX - dragState.startX;
  const dy = event.clientY - dragState.startY;
  if (!dragState.moved && Math.abs(dx) <= 4 && Math.abs(dy) <= 4) return;
  dragState.moved = true;
  isDragging.value = true;
  const panel = panelRef.value;
  const vp = readViewport();
  const pw = panel?.offsetWidth || Math.min(900, Math.max(320, vp.w - 32));
  const ph = panel?.offsetHeight || Math.min(680, Math.max(360, vp.h - 36));
  const nextLeft = Math.round(clamp(dragState.initLeft + dx, 8, Math.max(8, vp.w - pw - 8)));
  const nextTop = Math.round(clamp(dragState.initTop + dy, 8, Math.max(8, vp.h - ph - 8)));
  voiceWorkbenchState.position = { left: nextLeft, top: nextTop };
}

function handleHeaderPointerUp(event: PointerEvent): void {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const moved = dragState.moved;
  dragState = null;
  isDragging.value = false;
  try {
    (event.currentTarget as HTMLElement | null)?.releasePointerCapture?.(event.pointerId);
  } catch {
    // Ignore
  }
  if (moved && voiceWorkbenchState.position) {
    setVoiceWorkbenchPosition(voiceWorkbenchState.position);
  }
}

// ============================================================================
// Theme & Bound Floor State (Single Source of Truth)
// ============================================================================

const isDarkTheme = computed<boolean>(() => {
  if (voiceWorkbenchState.themeOverride === 'dark') return true;
  if (voiceWorkbenchState.themeOverride === 'light') return false;
  return resolvedThemeRef.value === 'dark';
});

function handleToggleTheme(): void {
  setVoiceWorkbenchTheme(isDarkTheme.value ? 'light' : 'dark');
}

const boundFloor = computed(() => {
  void voiceWorkbenchState.revision;
  void voiceDataRevision.value;
  void floorRefreshRev.value;
  void activeChatIdRef.value;
  if (voiceWorkbenchState.messageId === null) return null;
  const ctx = tryGetStContext();
  if (!ctx) return null;
  const chatId = getChatId(ctx);
  if (voiceWorkbenchState.chatId && chatId !== voiceWorkbenchState.chatId) return null;
  const message = ctx.chat?.[voiceWorkbenchState.messageId];
  if (!isVisibleMessage(message)) return null;
  const swipeId = getSwipeId(message);
  if (voiceWorkbenchState.swipeId && swipeId !== voiceWorkbenchState.swipeId) return null;
  const bucket = getMessageBucket(message, swipeId);
  return {
    chatId,
    messageId: voiceWorkbenchState.messageId,
    swipeId,
    message,
    bucket,
    script: getCommittedVoiceScript(message, swipeId) ?? null,
  };
});

const isPanelVisible = computed(() => voiceWorkbenchState.open && boundFloor.value !== null);

const currentFloorKey = computed(() => {
  const floor = boundFloor.value;
  if (!floor) return '';
  return voiceFloorKey(floor.chatId, floor.message, floor.swipeId);
});

const floorSpeakerName = computed(() => {
  const name = boundFloor.value?.message.name?.trim();
  return name || '角色';
});

const cleanedBodyText = computed(() => {
  const floor = boundFloor.value;
  if (!floor) return '';
  return cleanMessageText(floor.message.mes ?? '', settings.textCleaning).cleanedText;
});

const cleanedBodyLength = computed(() => cleanedBodyText.value.trim().length);

const script = computed(() => boundFloor.value?.script ?? null);
const segments = computed<SpeechSegment[]>(() => {
  void voiceDataRevision.value;
  void voiceWorkbenchState.revision;
  void floorRefreshRev.value;
  return [...(boundFloor.value?.script?.segments ?? [])];
});

const isStale = computed(() => {
  void voiceDataRevision.value;
  void voiceWorkbenchState.revision;
  void floorRefreshRev.value;
  const floor = boundFloor.value;
  if (!floor || !floor.script) return false;
  return isVoiceScriptStale(floor.message, floor.script);
});

const readyCount = computed(() => {
  void voiceDataRevision.value;
  void voiceWorkbenchState.revision;
  void floorRefreshRev.value;
  return segments.value.filter((seg) =>
    Boolean(seg.selectedCandidateId && seg.candidates.some((c) => c.id === seg.selectedCandidateId)),
  ).length;
});

const effectiveReadingMode = computed<TtsReadingMode>(
  () => chatSettings.ttsReadingModeOverride ?? settings.ttsReadingMode ?? 'audiobook',
);

const selectedScriptMode = computed<TtsScriptMode>(() => {
  const key = currentFloorKey.value;
  if (key && voiceWorkbenchState.scriptModeByFloor[key]) {
    return voiceWorkbenchState.scriptModeByFloor[key]!;
  }
  return (
    boundFloor.value?.script?.mode ??
    chatSettings.ttsScriptModeOverride ??
    settings.ttsScriptMode ??
    'rule'
  );
});

function handleSelectScriptMode(mode: TtsScriptMode): void {
  const floor = boundFloor.value;
  if (!floor) return;
  setFloorScriptMode(floor.chatId, floor.message, floor.swipeId, mode);
}

// ============================================================================
// Runtime & Playback Status
// ============================================================================

const floorEntries = computed(() => {
  const floor = boundFloor.value;
  if (!floor) return [];
  return [...voiceRuntimeEntries.values()].filter(
    (entry) =>
      entry.chatId === floor.chatId &&
      entry.messageId === floor.messageId &&
      entry.swipeId === floor.swipeId,
  );
});

const isAnalyzing = computed(() =>
  floorEntries.value.some((entry) => entry.phase === 'analyzing'),
);

const floorError = computed(
  () =>
    floorEntries.value.find((entry) => entry.phase === 'error' && !entry.segmentId)?.errorMessage ??
    '',
);

const currentPregenError = computed(() => {
  void voiceWorkbenchState.revision;
  const key = currentFloorKey.value;
  return key ? (voiceWorkbenchState.pregenErrors[key]?.message ?? '') : '';
});

watch(
  () => voiceWorkbenchState.chatId,
  () => {
    draftVersions.clear();
  },
);

watch(activeChatIdRef, (next, prev) => {
  if (prev && next !== prev) {
    draftVersions.clear();
  }
});

function segmentRuntimeEntry(segmentId: string) {
  return floorEntries.value.find((entry) => entry.segmentId === segmentId);
}

const isCurrentFloorInPlayer = computed(() => {
  const floor = boundFloor.value;
  if (!floor) return false;
  return (
    audioPlayerState.status !== 'idle' &&
    audioPlayerState.chatId === floor.chatId &&
    audioPlayerState.messageId === floor.messageId &&
    audioPlayerState.swipeId === floor.swipeId
  );
});

const isOtherFloorPlaying = computed(() => {
  if (audioPlayerState.status === 'idle' || audioPlayerState.status === 'error') return false;
  if (audioPlayerState.messageId === null || audioPlayerState.messageId < 0) return false;
  return !isCurrentFloorInPlayer.value;
});

const isFloorPlaying = computed(
  () => isCurrentFloorInPlayer.value && audioPlayerState.status === 'playing',
);

const isFloorPaused = computed(
  () => isCurrentFloorInPlayer.value && audioPlayerState.status === 'paused',
);

const isPlayerPlaying = computed(() => audioPlayerState.status === 'playing');
const isPlayerLoading = computed(() => audioPlayerState.status === 'loading');
const isPlayerError = computed(() => audioPlayerState.status === 'error');

const headerStatusText = computed(() => {
  if (isAnalyzing.value) return '分析剧本中…';
  if (!script.value) return '未生成剧本';
  if (isStale.value) return '正文已变动';
  return `已就绪 ${readyCount.value}/${segments.value.length} 句`;
});

const headerStatusTone = computed(() => {
  if (isAnalyzing.value) return 'busy';
  if (!script.value) return 'idle';
  if (isStale.value) return 'warn';
  return 'ready';
});

function isSegmentActiveInPlayer(segmentId: string): boolean {
  return (
    isCurrentFloorInPlayer.value &&
    audioPlayerState.currentSegmentId === segmentId &&
    (audioPlayerState.status === 'playing' ||
      audioPlayerState.status === 'loading' ||
      audioPlayerState.status === 'paused')
  );
}

function isSegmentPrefetching(segmentId: string): boolean {
  return (
    isCurrentFloorInPlayer.value && audioPlayerState.prefetchingSegmentIds.includes(segmentId)
  );
}

function selectedCandidateOf(segment: SpeechSegment): AudioCandidate | null {
  if (!segment.selectedCandidateId) return null;
  return segment.candidates.find((c) => c.id === segment.selectedCandidateId) ?? null;
}

function selectedCandidateIndex(segment: SpeechSegment): number {
  if (!segment.selectedCandidateId) return -1;
  return segment.candidates.findIndex((c) => c.id === segment.selectedCandidateId);
}

function segmentAudioStatus(seg: SpeechSegment): { label: string; tone: string } {
  if (isSegmentActiveInPlayer(seg.id)) {
    if (audioPlayerState.status === 'loading') return { label: '缓冲中', tone: 'live' };
    if (audioPlayerState.status === 'paused') return { label: '已暂停', tone: 'live' };
    return { label: '播放中', tone: 'live' };
  }
  if (isSegmentPrefetching(seg.id)) return { label: '预取中', tone: 'busy' };
  const rt = segmentRuntimeEntry(seg.id);
  if (rt?.phase === 'synthesizing') return { label: '合成中…', tone: 'busy' };
  if (rt?.phase === 'uploading') return { label: '同步中…', tone: 'busy' };
  if (selectedCandidateOf(seg)) return { label: '已就绪', tone: 'ready' };
  return { label: '未合成', tone: 'muted' };
}

// ============================================================================
// Left Pane: Floor Adopted Artworks & Subtitle Follow
// ============================================================================

const floorArtworks = computed<FloorArtworkItem[]>(() => {
  void voiceDataRevision.value;
  void voiceWorkbenchState.revision;
  void floorRefreshRev.value;
  const bucket = boundFloor.value?.bucket;
  if (!bucket) return [];
  const items: FloorArtworkItem[] = [];
  const seenPaths = new Set<string>();

  for (const ann of bucket.annotations ?? []) {
    if (ann.manuallyHidden || !ann.selectedCandidateId) continue;
    const cand = ann.candidates.find((c) => c.id === ann.selectedCandidateId);
    if (!cand?.path || seenPaths.has(cand.path)) continue;
    seenPaths.add(cand.path);
    items.push({
      kind: 'annotation',
      id: ann.id,
      path: cand.path,
      label: ann.anchor.exact || '楼层插画',
      annotation: ann,
      candidateId: cand.id,
    });
  }

  for (const page of bucket.storyboards ?? []) {
    if (!page.exportedPath || seenPaths.has(page.exportedPath)) continue;
    seenPaths.add(page.exportedPath);
    items.push({
      kind: 'storyboard',
      id: page.id,
      path: page.exportedPath,
      label: page.title || '漫画分镜页',
      page,
    });
  }

  return items;
});

const artIndex = ref(0);
const artLocked = ref(false);

watch(currentFloorKey, () => {
  artIndex.value = 0;
  artLocked.value = false;
});

watch(
  () => floorArtworks.value.length,
  (len) => {
    if (len === 0) {
      artIndex.value = 0;
    } else if (artIndex.value >= len) {
      artIndex.value = len - 1;
    }
  },
);

const currentArtwork = computed<FloorArtworkItem | null>(() => {
  const list = floorArtworks.value;
  if (list.length === 0) return null;
  const idx = clamp(artIndex.value, 0, list.length - 1);
  return list[idx] ?? null;
});

function stepArtwork(delta: -1 | 1): void {
  const len = floorArtworks.value.length;
  if (len <= 1) return;
  artIndex.value = (artIndex.value + delta + len) % len;
}

function toggleArtLock(): void {
  artLocked.value = !artLocked.value;
}

function handleZoomArtwork(): void {
  const floor = boundFloor.value;
  const art = currentArtwork.value;
  if (!floor || !art) return;
  if (art.kind === 'annotation') {
    openLightbox(art.annotation, art.candidateId, {
      chatId: floor.chatId,
      messageId: floor.messageId,
      swipeId: floor.swipeId,
      annotationId: art.annotation.id,
    });
  } else {
    openComicViewerModal({
      chatId: floor.chatId,
      messageId: floor.messageId,
      swipeId: floor.swipeId,
      pageId: art.page.id,
    });
  }
}

// Auto-advance artwork proportionally during playback when unlocked
watch(
  () => [
    isCurrentFloorInPlayer.value,
    audioPlayerState.status,
    audioPlayerState.currentSegmentId,
  ],
  () => {
    if (
      artLocked.value ||
      !isCurrentFloorInPlayer.value ||
      audioPlayerState.status !== 'playing' ||
      floorArtworks.value.length <= 1
    ) {
      return;
    }
    const segIdx = segments.value.findIndex((s) => s.id === audioPlayerState.currentSegmentId);
    if (segIdx < 0) return;
    const mapped = Math.min(
      floorArtworks.value.length - 1,
      Math.floor((segIdx / Math.max(1, segments.value.length)) * floorArtworks.value.length),
    );
    artIndex.value = mapped;
  },
);

// Subtitle auto-follow
const subtitleFollow = ref(true);
let lastProgrammaticScrollTop: number | null = null;

const activePlayingSegmentIndex = computed(() => {
  if (!isCurrentFloorInPlayer.value || !audioPlayerState.currentSegmentId) return -1;
  return segments.value.findIndex((s) => s.id === audioPlayerState.currentSegmentId);
});

const showLocateCurrentButton = computed(() => {
  if (!isCurrentFloorInPlayer.value || activePlayingSegmentIndex.value < 0) return false;
  return !subtitleFollow.value || voiceWorkbenchState.activeEditSegmentId !== null;
});

function scrollToCurrentSubtitle(): void {
  const container = subtitleListRef.value;
  const activeId = audioPlayerState.currentSegmentId;
  if (!container || !activeId) return;
  const target = container.querySelector<HTMLElement>(
    `[data-ink-vw-sub-seg-id="${activeId}"]`,
  );
  if (!target) return;
  const desiredTop = Math.max(
    0,
    target.offsetTop - Math.max(0, (container.clientHeight - target.offsetHeight) / 2),
  );
  lastProgrammaticScrollTop = desiredTop;
  container.scrollTop = desiredTop;
}

function handleSubtitleScroll(): void {
  const container = subtitleListRef.value;
  if (!container) return;
  if (
    lastProgrammaticScrollTop !== null &&
    Math.abs(container.scrollTop - lastProgrammaticScrollTop) <= 4
  ) {
    return;
  }
  subtitleFollow.value = false;
}

function handleLocateCurrent(): void {
  subtitleFollow.value = true;
  nextTick(() => {
    scrollToCurrentSubtitle();
  });
}

watch(currentFloorKey, () => {
  subtitleFollow.value = true;
  lastProgrammaticScrollTop = null;
});

watch(
  () => voiceWorkbenchState.activeEditSegmentId,
  (editId) => {
    if (editId !== null) {
      subtitleFollow.value = false;
    }
  },
);

watch(
  () => [
    isPanelVisible.value,
    isCurrentFloorInPlayer.value,
    audioPlayerState.currentSegmentId,
    voiceWorkbenchState.mobileTab,
  ],
  () => {
    if (
      !isPanelVisible.value ||
      !isCurrentFloorInPlayer.value ||
      !subtitleFollow.value ||
      voiceWorkbenchState.activeEditSegmentId !== null
    ) {
      return;
    }
    nextTick(() => {
      scrollToCurrentSubtitle();
    });
  },
);

// ============================================================================
// Floor-Level Script & Mode Actions
// ============================================================================

function isCancelledError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

function reportError(prefix: string, error: unknown): void {
  if (isCancelledError(error)) return;
  const message = error instanceof Error ? error.message : String(error);
  toast.error(`${prefix}：${message}`);
}

function handlePlaybackError(prefix: string, error: unknown): void {
  if (error instanceof MissingVoiceScriptError) {
    toast.info(error.message);
    return;
  }
  reportError(prefix, error);
}

async function handleGenerateScript(): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  const frozenChatId = floor.chatId;
  const frozenMessageId = floor.messageId;
  const frozenSwipeId = floor.swipeId;
  const frozenMode = selectedScriptMode.value;
  const token = beginFloorPregen(floor.chatId, floor.message, floor.swipeId);
  try {
    await ensureVoiceScript(frozenMessageId, {
      mode: frozenMode,
      swipeId: frozenSwipeId,
    });
    finishFloorPregen(token);
  } catch (error) {
    if (!isCancelledError(error)) {
      const message = error instanceof Error ? error.message : String(error);
      if (
        !isUnmounted &&
        (!voiceWorkbenchState.chatId || voiceWorkbenchState.chatId === frozenChatId)
      ) {
        const recordedKey = failFloorPregen(token, message);
        if (recordedKey && voiceWorkbenchState.open && recordedKey === currentFloorKey.value) {
          toast.error(`生成配音剧本失败：${message}`);
        }
      }
    }
  }
}

async function handleRegenerateScript(): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  const frozen = {
    chatId: floor.chatId,
    message: floor.message,
    messageId: floor.messageId,
    swipeId: floor.swipeId,
    floorKey: voiceFloorKey(floor.chatId, floor.message, floor.swipeId),
    mode: selectedScriptMode.value,
  };
  const accepted = await confirm({
    title: '重新生成配音剧本',
    message: '重新生成将替换当前楼层的逐句剧本与手工编辑，是否继续？',
    confirmText: '确认重新生成',
    danger: true,
  });
  if (!accepted) return;

  if (
    isUnmounted ||
    boundFloor.value?.chatId !== frozen.chatId ||
    boundFloor.value?.message !== frozen.message ||
    boundFloor.value?.messageId !== frozen.messageId ||
    boundFloor.value?.swipeId !== frozen.swipeId
  ) {
    toast.warning('当前楼层已变化，已取消重新生成');
    return;
  }

  try {
    await ensureVoiceScript(frozen.messageId, {
      mode: frozen.mode,
      forceRebuild: true,
      swipeId: frozen.swipeId,
    });
    delete voiceWorkbenchState.pregenErrors[frozen.floorKey];
    toast.success('已重新生成配音剧本');
  } catch (error) {
    reportError('重新生成剧本失败', error);
  }
}

async function handleRebuildStale(): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  const frozen = {
    messageId: floor.messageId,
    swipeId: floor.swipeId,
    floorKey: voiceFloorKey(floor.chatId, floor.message, floor.swipeId),
    mode: selectedScriptMode.value,
  };
  try {
    await ensureVoiceScript(frozen.messageId, {
      mode: frozen.mode,
      forceRebuild: true,
      swipeId: frozen.swipeId,
    });
    delete voiceWorkbenchState.pregenErrors[frozen.floorKey];
    toast.success('已按当前正文重新生成配音剧本');
  } catch (error) {
    reportError('重新生成剧本失败', error);
  }
}

async function handleDeleteScript(): Promise<void> {
  const floor = boundFloor.value;
  if (!floor || !floor.script) return;
  const frozen = {
    chatId: floor.chatId,
    messageId: floor.messageId,
    swipeId: floor.swipeId,
    scriptCreatedAt: floor.script.createdAt,
  };
  const accepted = await confirm({
    title: '删除本楼配音剧本',
    message: '确定删除当前楼层的语音剧本与音频候选绑定吗？',
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  if (
    isUnmounted ||
    boundFloor.value?.chatId !== frozen.chatId ||
    boundFloor.value?.messageId !== frozen.messageId ||
    boundFloor.value?.swipeId !== frozen.swipeId ||
    boundFloor.value?.script?.createdAt !== frozen.scriptCreatedAt
  ) {
    toast.warning('当前楼层或剧本已变化，已取消删除');
    return;
  }

  const ctx = tryGetStContext();
  if (ctx) {
    if (getChatId(ctx) !== frozen.chatId) {
      toast.warning('当前聊天已切换，已取消删除');
      return;
    }
    const liveMsg = ctx.chat?.[frozen.messageId];
    if (!liveMsg || getSwipeId(liveMsg) !== frozen.swipeId) {
      toast.warning('当前楼层已变化，已取消删除');
      return;
    }
  } else if (activeChatIdRef.value && activeChatIdRef.value !== frozen.chatId) {
    toast.warning('当前聊天已切换，已取消删除');
    return;
  }

  try {
    await deleteMessageVoiceScript(frozen.messageId, frozen.swipeId, {
      chatId: frozen.chatId,
      scriptCreatedAt: frozen.scriptCreatedAt,
    });
    toast.success('已删除本楼配音剧本');
  } catch (error) {
    reportError('删除剧本失败', error);
  }
}

let readingOverrideVersion = 0;

async function handleSwitchReadingMode(nextMode: TtsReadingMode): Promise<void> {
  const token = ++readingOverrideVersion;
  const ctx = tryGetStContext();
  const sessionChatId = ctx ? getChatId(ctx) : activeChatIdRef.value;
  const sessionMeta = ctx?.chatMetadata ? toRaw(ctx.chatMetadata) : undefined;
  const hadKey = Object.hasOwn(chatSettings, 'ttsReadingModeOverride');
  const previous = chatSettings.ttsReadingModeOverride;

  chatSettings.ttsReadingModeOverride = nextMode;
  const saved = await persistChatSettings(toast);
  if (!saved && token === readingOverrideVersion) {
    const liveCtx = tryGetStContext();
    const liveChatId = liveCtx ? getChatId(liveCtx) : activeChatIdRef.value;
    const liveMeta = liveCtx?.chatMetadata ? toRaw(liveCtx.chatMetadata) : undefined;
    if (liveChatId === sessionChatId && (sessionMeta === undefined || liveMeta === sessionMeta)) {
      if (hadKey && previous !== undefined) {
        chatSettings.ttsReadingModeOverride = previous;
      } else {
        delete chatSettings.ttsReadingModeOverride;
      }
    }
  }
}

async function handlePlayFloor(): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  if (isFloorPlaying.value) {
    pause();
    return;
  }
  if (isFloorPaused.value) {
    try {
      await resume();
    } catch (error) {
      handlePlaybackError('继续播放失败', error);
    }
    return;
  }
  try {
    await playMessageVoice(floor.messageId);
  } catch (error) {
    handlePlaybackError('播放失败', error);
  }
}

function handleSwitchToPlayingFloor(): void {
  if (audioPlayerState.messageId === null || audioPlayerState.messageId < 0) return;
  openVoiceWorkbench(audioPlayerState.messageId);
}

// ============================================================================
// Segment-Level Editing (Persisted Drafts in voiceWorkbenchState) & Actions
// ============================================================================

const draftVersions = new Map<string, number>();
const savingDraftCounts = reactive<Record<string, number>>({});

function bumpDraftVersion(key: string): number {
  const next = (draftVersions.get(key) ?? 0) + 1;
  draftVersions.set(key, next);
  return next;
}

function clearSavingDraftCounts(): void {
  for (const key of Object.keys(savingDraftCounts)) {
    delete savingDraftCounts[key];
  }
}

function isSegmentSaving(segmentId: string): boolean {
  const key = draftKeyFor(segmentId);
  return Boolean(key && savingDraftCounts[key]);
}

function draftKeyFor(segmentId: string): string {
  const floor = boundFloor.value;
  if (!floor) return '';
  return voiceDraftKey(floor.chatId, floor.message, floor.swipeId, segmentId);
}

function hasSegmentDraft(segmentId: string): boolean {
  const key = draftKeyFor(segmentId);
  return Boolean(key && voiceWorkbenchState.drafts[key]);
}

function baseDraftFromSegment(seg: SpeechSegment): VoiceSegmentEditDraft {
  return {
    segmentId: seg.id,
    kind: seg.kind,
    speaker: seg.kind === 'narration' ? '' : seg.speaker,
    emotion: seg.emotion,
    direction: seg.direction ?? '',
    pauseAfterMs: seg.pauseAfterMs ?? 0,
    spokenText: seg.spokenText,
    expressiveText: seg.expressiveText ?? '',
    expressiveTextEdited: false,
    expressiveTextEditVersion: 0,
  };
}

function currentEditDraftFor(seg: SpeechSegment): VoiceSegmentEditDraft {
  const key = draftKeyFor(seg.id);
  const existing = key ? voiceWorkbenchState.drafts[key] : undefined;
  if (!existing) return baseDraftFromSegment(seg);
  return existing.expressiveTextEdited
    ? existing
    : { ...existing, expressiveText: seg.expressiveText ?? '' };
}

function patchSegmentDraft(
  seg: SpeechSegment,
  patch: Partial<VoiceSegmentEditDraft>,
): void {
  if (isAnalyzing.value) return;
  const key = draftKeyFor(seg.id);
  if (!key) return;
  const current = currentEditDraftFor(seg);
  const nextDraft: VoiceSegmentEditDraft = {
    ...current,
    ...patch,
    segmentId: seg.id,
  };
  bumpDraftVersion(key);
  setVoiceSegmentDraft(key, nextDraft);
}

function handleToggleEditSegment(seg: SpeechSegment): void {
  if (isAnalyzing.value) return;
  if (voiceWorkbenchState.activeEditSegmentId === seg.id) {
    voiceWorkbenchState.activeEditSegmentId = null;
    return;
  }
  voiceWorkbenchState.activeEditSegmentId = seg.id;
}

function handleCancelEditSegment(seg: SpeechSegment): void {
  if (isAnalyzing.value) return;
  const key = draftKeyFor(seg.id);
  if (key) {
    bumpDraftVersion(key);
    setVoiceSegmentDraft(key, null);
  }
  if (voiceWorkbenchState.activeEditSegmentId === seg.id) {
    voiceWorkbenchState.activeEditSegmentId = null;
  }
}

function handlePauseDraftInput(seg: SpeechSegment, raw: string): void {
  const parsed = raw.trim() === '' ? 0 : Number(raw);
  const safePause = Number.isFinite(parsed) ? Math.max(0, Math.min(1500, Math.round(parsed))) : 0;
  patchSegmentDraft(seg, { pauseAfterMs: safePause });
}

async function handleSaveEditSegment(seg: SpeechSegment): Promise<void> {
  if (isAnalyzing.value) return;
  const floor = boundFloor.value;
  if (!floor) return;
  const draft = currentEditDraftFor(seg);
  const spokenText = draft.spokenText.trim();
  if (!spokenText) {
    toast.warning('朗读文本不能为空');
    return;
  }
  const pauseAfterMs = Math.max(
    0,
    Math.min(1500, Math.round(Number.isFinite(draft.pauseAfterMs) ? draft.pauseAfterMs : 0)),
  );
  const nextExpressive = draft.expressiveText.trim();
  const frozenChatId = floor.chatId;
  const frozenMessage = floor.message;
  const frozenMessageId = floor.messageId;
  const frozenSwipeId = floor.swipeId;
  const frozenKey = voiceDraftKey(frozenChatId, frozenMessage, frozenSwipeId, seg.id);
  const frozenDraft = voiceWorkbenchState.drafts[frozenKey];
  const frozenVersion = draftVersions.get(frozenKey) ?? 0;
  const frozenExpressiveVersion = draft.expressiveTextEditVersion ?? 0;

  savingDraftCounts[frozenKey] = (savingDraftCounts[frozenKey] ?? 0) + 1;
  try {
    await updateSpeechSegment(frozenMessageId, frozenSwipeId, seg.id, {
      kind: draft.kind,
      ...(draft.kind !== 'narration' ? { speaker: draft.speaker.trim() || '角色' } : {}),
      emotion: draft.emotion,
      direction: draft.direction.trim(),
      pauseAfterMs,
      spokenText,
      ...(draft.expressiveTextEdited ? { expressiveText: nextExpressive } : {}),
    });
    if (
      (draftVersions.get(frozenKey) ?? 0) === frozenVersion &&
      voiceWorkbenchState.drafts[frozenKey] === frozenDraft
    ) {
      bumpDraftVersion(frozenKey);
      setVoiceSegmentDraft(frozenKey, null);
      const stillOnSameFloor =
        !isUnmounted &&
        boundFloor.value?.chatId === frozenChatId &&
        boundFloor.value?.message === frozenMessage &&
        boundFloor.value?.swipeId === frozenSwipeId;
      if (stillOnSameFloor && voiceWorkbenchState.activeEditSegmentId === seg.id) {
        voiceWorkbenchState.activeEditSegmentId = null;
      }
    } else if (frozenExpressiveVersion > 0) {
      const liveDraft = voiceWorkbenchState.drafts[frozenKey];
      if (
        liveDraft?.expressiveTextEdited &&
        liveDraft.expressiveTextEditVersion === frozenExpressiveVersion
      ) {
        liveDraft.expressiveTextEdited = false;
      }
    }
    toast.success('已更新语音片段');
  } catch (error) {
    reportError('更新片段失败', error);
  } finally {
    const remaining = (savingDraftCounts[frozenKey] ?? 1) - 1;
    if (remaining <= 0) {
      delete savingDraftCounts[frozenKey];
    } else {
      savingDraftCounts[frozenKey] = remaining;
    }
  }
}

async function handleAuditionSegment(seg: SpeechSegment): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  try {
    await playMessageVoice(floor.messageId, {
      startSegmentId: seg.id,
      singleSegment: true,
    });
  } catch (error) {
    handlePlaybackError('试听本句失败', error);
  }
}

async function handlePlayFromSegment(seg: SpeechSegment): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  try {
    await playMessageVoice(floor.messageId, {
      startSegmentId: seg.id,
      ...(effectiveReadingMode.value === 'gal' && seg.kind !== 'dialogue'
        ? { readingMode: 'audiobook' }
        : {}),
    });
  } catch (error) {
    handlePlaybackError('连播失败', error);
  }
}

async function handleRegenSegment(seg: SpeechSegment): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  try {
    await synthesizeSegmentAudio(floor.messageId, floor.swipeId, seg.id, {
      forceRegenerate: true,
    });
    toast.success('已重新合成音频');
  } catch (error) {
    reportError('单句重配失败', error);
  }
}

async function handleStepCandidate(seg: SpeechSegment, delta: -1 | 1): Promise<void> {
  const floor = boundFloor.value;
  if (!floor || seg.candidates.length <= 1) return;
  const currentIdx = selectedCandidateIndex(seg);
  const baseIdx = currentIdx < 0 ? 0 : currentIdx;
  const nextIdx = (baseIdx + delta + seg.candidates.length) % seg.candidates.length;
  const nextCandidate = seg.candidates[nextIdx];
  if (!nextCandidate) return;
  try {
    await selectSegmentAudioCandidate(floor.messageId, floor.swipeId, seg.id, nextCandidate.id);
  } catch (error) {
    reportError('切换候选音频失败', error);
  }
}

async function handlePromoteCandidate(seg: SpeechSegment, candidate: AudioCandidate): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  try {
    await promoteAudioCandidateToServer(floor.messageId, floor.swipeId, seg.id, candidate.id);
    toast.success('已落盘同步至酒馆服务端');
  } catch (error) {
    reportError('落盘同步失败', error);
  }
}

async function handleDownloadCandidate(seg: SpeechSegment, candidate: AudioCandidate): Promise<void> {
  const floor = boundFloor.value;
  if (!floor) return;
  if (candidate.storage === 'server') {
    if (!candidate.path || !isServerAudioPath(candidate.path)) {
      toast.error('音频路径无效，无法下载');
      return;
    }
    if (typeof document === 'undefined') return;
    const link = document.createElement('a');
    link.href = candidate.path;
    link.download = `sceneweave-voice-m${floor.messageId}-s${seg.index + 1}.${candidate.extension}`;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }

  try {
    const resolved = await resolveCandidatePlayableUrl(candidate);
    if (typeof document === 'undefined') {
      if (resolved.revokeOnDone) URL.revokeObjectURL?.(resolved.url);
      return;
    }
    const link = document.createElement('a');
    link.href = resolved.url;
    link.download = `sceneweave-voice-m${floor.messageId}-s${seg.index + 1}.${candidate.extension}`;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (resolved.revokeOnDone) {
      setTimeout(() => URL.revokeObjectURL?.(resolved.url), 1000);
    }
  } catch (error) {
    reportError('下载音频失败', error);
  }
}

// ============================================================================
// Bottom Transport Bar
// ============================================================================

const canPrev = computed(() => audioPlayerState.currentIndex > 0);
const canNext = computed(
  () =>
    audioPlayerState.segmentIds.length > 0 &&
    audioPlayerState.currentIndex + 1 < audioPlayerState.segmentIds.length,
);

const progressPercent = computed(() => {
  const duration = audioPlayerState.duration;
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return clamp((audioPlayerState.currentTime / duration) * 100, 0, 100);
});

const rateLabel = computed(() => {
  const r = audioPlayerState.playbackRate;
  return Number.isInteger(r) ? `${r}.0x` : `${r}x`;
});

const transportCountLabel = computed(() => {
  if (audioPlayerState.status !== 'idle' && audioPlayerState.segmentIds.length > 0) {
    return `${audioPlayerState.currentIndex + 1}/${audioPlayerState.segmentIds.length}`;
  }
  if (segments.value.length > 0) {
    return `共 ${segments.value.length} 句`;
  }
  return '未生成剧本';
});

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function handleSeekInput(event: Event): void {
  const input = event.target as HTMLInputElement;
  const val = Number(input.value);
  if (Number.isFinite(val)) {
    seek(val);
  }
}

async function handleTransportPlayToggle(): Promise<void> {
  if (audioPlayerState.status === 'playing' || audioPlayerState.status === 'loading') {
    pause();
    return;
  }
  if (audioPlayerState.status === 'paused') {
    try {
      await resume();
    } catch (error) {
      handlePlaybackError('继续播放失败', error);
    }
    return;
  }
  if (!script.value) {
    toast.info('请先生成配音剧本');
    return;
  }
  await handlePlayFloor();
}

function handlePrev(): void {
  if (!canPrev.value) return;
  void prev();
}

function handleNext(): void {
  if (!canNext.value) return;
  void next();
}

function handleCycleRate(): void {
  const current = audioPlayerState.playbackRate;
  const idx = PLAYBACK_RATES.findIndex((rate) => Math.abs(rate - current) < 0.01);
  const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length] ?? 1;
  setPlaybackRate(nextRate);
}

function handleStop(): void {
  stop();
}

async function handleResumeAutoplay(): Promise<void> {
  try {
    await resume();
  } catch (error) {
    handlePlaybackError('继续播放失败', error);
  }
}

function handleToggleCaption(): void {
  setVoiceWorkbenchCaptionEnabled(!voiceWorkbenchState.floatingCaptionEnabled);
  measureCaptionTop();
}

function handleOpenVoiceSettings(): void {
  openSettings('voice');
}

// ============================================================================
// Optional Top Transparent Floating Caption
// ============================================================================

const showFloatingCaption = computed(
  () =>
    voiceWorkbenchState.floatingCaptionEnabled &&
    !voiceWorkbenchState.open &&
    audioPlayerState.status === 'playing' &&
    Boolean(audioPlayerState.currentText?.trim()),
);

watch(showFloatingCaption, (visible) => {
  if (visible) measureCaptionTop();
});
</script>

<template>
  <!-- Optional Top Transparent Floating Caption (when minimized & playing) -->
  <div
    v-if="showFloatingCaption"
    class="ink-vw-floating-caption"
    :style="{ top: `${captionTopPx}px` }"
    role="status"
    aria-live="polite"
    data-ink-voice-floating-caption
  >
    <div class="ink-vw-floating-caption-text">
      {{ audioPlayerState.currentText }}
    </div>
  </div>

  <!-- Global Shared Floating Voice Workbench -->
  <Transition name="ink-vw-pop">
    <section
      v-if="isPanelVisible && boundFloor"
      ref="panelRef"
      class="ink-vw-panel"
      :class="{
        'ink-vw-dark': isDarkTheme,
        'ink-vw-mobile': isMobileViewport,
        'ink-vw-dragging': isDragging,
      }"
      :style="panelInlineStyle"
      role="dialog"
      aria-modal="false"
      :aria-label="`第 ${boundFloor.messageId} 楼配音工作台`"
      data-ink-voice-workbench
      :data-ink-vw-message-id="boundFloor.messageId"
      :data-ink-vw-theme="isDarkTheme ? 'dark' : 'light'"
    >
      <!-- Frosted Glass Veil + 5 Static Soft Color Auras -->
      <div class="ink-vw-veil" aria-hidden="true" />
      <span class="ink-vw-aura" aria-hidden="true">
        <i /><i /><i /><i /><i />
      </span>

      <div class="ink-vw-shell">
        <!-- Top Header (Drag Handle on Desktop) -->
        <header
          class="ink-vw-head"
          data-ink-vw-drag-handle
          @pointerdown="handleHeaderPointerDown"
          @pointermove="handleHeaderPointerMove"
          @pointerup="handleHeaderPointerUp"
          @pointercancel="handleHeaderPointerUp"
        >
          <div class="ink-vw-head-left">
            <span class="ink-vw-floor-badge" data-ink-vw-floor-badge>
              第 {{ boundFloor.messageId }} 楼
            </span>
            <span class="ink-vw-speaker-title" data-ink-vw-speaker>
              {{ floorSpeakerName }}
            </span>
            <span
              class="ink-vw-status-pill"
              :class="`ink-vw-status-pill--${headerStatusTone}`"
              data-ink-vw-status
            >
              {{ headerStatusText }}
            </span>
          </div>

          <div class="ink-vw-head-tools">
            <button
              type="button"
              class="ink-vw-hbtn ink-vw-hbtn--pill"
              :class="{ 'ink-vw-hbtn--active': voiceWorkbenchState.floatingCaptionEnabled }"
              :aria-pressed="voiceWorkbenchState.floatingCaptionEnabled ? 'true' : 'false'"
              title="收起播放时显示顶部透明悬浮字幕"
              aria-label="悬浮字幕开关"
              data-ink-action="vw-toggle-caption"
              @click="handleToggleCaption"
            >
              <SvgIcon name="subtitles" :size="15" />
              <span>字幕</span>
            </button>

            <button
              type="button"
              class="ink-vw-hbtn"
              :title="isDarkTheme ? '切换为浅色外观' : '切换为深色外观'"
              aria-label="切换亮暗外观"
              data-ink-action="vw-toggle-theme"
              @click="handleToggleTheme"
            >
              <SvgIcon :name="isDarkTheme ? 'sun' : 'moon'" :size="16" />
            </button>

            <button
              type="button"
              class="ink-vw-hbtn"
              title="打开语音设置"
              aria-label="打开语音设置"
              data-ink-action="vw-open-settings"
              @click="handleOpenVoiceSettings"
            >
              <SvgIcon name="settings" :size="16" />
            </button>

            <button
              v-if="audioPlayerState.status !== 'idle'"
              type="button"
              class="ink-vw-hbtn"
              title="最小化为纯按钮（保留编辑草稿）"
              aria-label="最小化为纯按钮"
              data-ink-action="vw-minimize-button"
              @click="minimizeVoiceWorkbench('button')"
            >
              <SvgIcon name="headphones" :size="16" />
            </button>

            <button
              type="button"
              class="ink-vw-hbtn"
              title="切换为迷你工作台（保留编辑草稿）"
              aria-label="切换为迷你工作台"
              data-ink-action="vw-minimize"
              @click="minimizeVoiceWorkbench('mini')"
            >
              <SvgIcon name="minimize-2" :size="16" />
            </button>
          </div>
        </header>

        <!-- Mobile Tab Switcher -->
        <div
          v-if="isMobileViewport"
          class="ink-vw-mobile-tabs"
          role="tablist"
          aria-label="配音工作台视图切换"
          data-ink-vw-mobile-tabs
        >
          <button
            type="button"
            role="tab"
            class="ink-vw-mobile-tab"
            :class="{ 'ink-vw-mobile-tab--active': voiceWorkbenchState.mobileTab === 'preview' }"
            :aria-selected="voiceWorkbenchState.mobileTab === 'preview' ? 'true' : 'false'"
            data-ink-vw-tab="preview"
            @click="setVoiceWorkbenchMobileTab('preview')"
          >
            播放预览
          </button>
          <button
            type="button"
            role="tab"
            class="ink-vw-mobile-tab"
            :class="{ 'ink-vw-mobile-tab--active': voiceWorkbenchState.mobileTab === 'script' }"
            :aria-selected="voiceWorkbenchState.mobileTab === 'script' ? 'true' : 'false'"
            data-ink-vw-tab="script"
            @click="setVoiceWorkbenchMobileTab('script')"
          >
            逐句剧本
          </button>
        </div>

        <!-- Main Dual-Column Workspace -->
        <div class="ink-vw-body">
          <!-- Left Column: Floor Artwork + Subtitle Preview -->
          <div
            v-show="!isMobileViewport || voiceWorkbenchState.mobileTab === 'preview'"
            class="ink-vw-col ink-vw-col--left"
            data-ink-vw-left-pane
          >
            <!-- Artwork Frame or Compact Empty Strip -->
            <div
              v-if="floorArtworks.length > 0 && currentArtwork"
              class="ink-vw-card ink-vw-art"
              data-ink-vw-artwork
            >
              <div
                class="ink-vw-art-view"
                role="button"
                tabindex="0"
                :aria-label="`放大查看：${currentArtwork.label}`"
                title="点击放大查看配图"
                data-ink-vw-art-stage
                @click="handleZoomArtwork"
                @keydown.enter.prevent="handleZoomArtwork"
                @keydown.space.prevent="handleZoomArtwork"
              >
                <img
                  :src="currentArtwork.path"
                  :alt="currentArtwork.label"
                  class="ink-vw-art-img"
                  draggable="false"
                />
              </div>

              <div class="ink-vw-art-foot">
                <span class="ink-vw-art-count" data-ink-vw-art-count>
                  {{ artIndex + 1 }} / {{ floorArtworks.length }}
                </span>
                <div class="ink-vw-art-tools">
                  <button
                    type="button"
                    class="ink-vw-gbtn"
                    :disabled="floorArtworks.length <= 1"
                    title="上一张"
                    aria-label="上一张"
                    data-ink-action="vw-art-prev"
                    @click="stepArtwork(-1)"
                  >
                    <SvgIcon name="chevron-left" :size="14" />
                  </button>
                  <button
                    type="button"
                    class="ink-vw-gbtn"
                    :disabled="floorArtworks.length <= 1"
                    title="下一张"
                    aria-label="下一张"
                    data-ink-action="vw-art-next"
                    @click="stepArtwork(1)"
                  >
                    <SvgIcon name="chevron-right" :size="14" />
                  </button>
                  <button
                    type="button"
                    class="ink-vw-gbtn"
                    :class="{ 'ink-vw-gbtn--active': artLocked }"
                    :aria-pressed="artLocked ? 'true' : 'false'"
                    :title="artLocked ? '已锁定配图（播放时不自动切换）' : '锁定配图'"
                    :aria-label="artLocked ? '解锁配图' : '锁定配图'"
                    data-ink-action="vw-art-lock"
                    @click="toggleArtLock"
                  >
                    <SvgIcon :name="artLocked ? 'lock' : 'unlock'" :size="14" />
                  </button>
                  <button
                    type="button"
                    class="ink-vw-gbtn"
                    title="放大查看"
                    aria-label="放大查看"
                    data-ink-action="vw-art-zoom"
                    @click="handleZoomArtwork"
                  >
                    <SvgIcon name="expand" :size="14" />
                  </button>
                </div>
              </div>
            </div>

            <div v-else class="ink-vw-card ink-vw-art-empty" data-ink-vw-art-empty>
              <SvgIcon name="image" :size="15" />
              <span>本楼暂无采用配图</span>
            </div>

            <!-- Subtitle Preview Card -->
            <div class="ink-vw-card ink-vw-sub" data-ink-vw-subtitle-pane>
              <!-- Gentle notice if another floor is currently playing -->
              <div
                v-if="isOtherFloorPlaying"
                class="ink-vw-other-playing"
                data-ink-vw-other-playing
              >
                <span class="ink-vw-other-playing-text">
                  <SvgIcon name="volume-2" :size="13" />
                  <span>正在播放第 {{ audioPlayerState.messageId }} 楼</span>
                </span>
                <button
                  type="button"
                  class="ink-vw-link-btn"
                  data-ink-action="vw-switch-to-playing"
                  @click="handleSwitchToPlayingFloor"
                >
                  切换查看
                </button>
              </div>

              <div v-if="!script" class="ink-vw-sub-empty" data-ink-vw-sub-empty>
                <SvgIcon name="subtitles" :size="22" />
                <span>生成配音剧本后，此处将同步显示逐句字幕与播放高亮</span>
              </div>

              <template v-else>
                <div
                  ref="subtitleListRef"
                  class="ink-vw-sub-list"
                  data-ink-vw-sub-list
                  @scroll="handleSubtitleScroll"
                >
                  <div
                    v-for="(seg, idx) in segments"
                    :key="seg.id"
                    class="ink-vw-sub-cue"
                    :class="{
                      'ink-vw-sub-cue--active': isSegmentActiveInPlayer(seg.id),
                      'ink-vw-sub-cue--past':
                        activePlayingSegmentIndex >= 0 && idx < activePlayingSegmentIndex,
                    }"
                    :data-ink-vw-sub-seg-id="seg.id"
                    :data-ink-vw-sub-active="isSegmentActiveInPlayer(seg.id) ? 'true' : 'false'"
                  >
                    <span class="ink-vw-sub-speaker">
                      {{ seg.kind === 'narration' ? '旁白' : seg.speaker }}
                    </span>
                    <p class="ink-vw-sub-text">{{ seg.spokenText }}</p>
                  </div>
                </div>

                <button
                  v-if="showLocateCurrentButton"
                  type="button"
                  class="ink-vw-locate-btn"
                  data-ink-action="vw-locate-current"
                  @click="handleLocateCurrent"
                >
                  <SvgIcon name="target" :size="13" />
                  <span>回到当前句</span>
                </button>
              </template>
            </div>
          </div>

          <!-- Right Column: Pre-gen Text OR Post-gen Script Console -->
          <div
            v-show="!isMobileViewport || voiceWorkbenchState.mobileTab === 'script'"
            class="ink-vw-col ink-vw-col--right"
            data-ink-vw-right-pane
          >
            <!-- PRE-GENERATION VIEW -->
            <div v-if="!script" class="ink-vw-card ink-vw-pregen" data-ink-vw-pregen>
              <div class="ink-vw-pregen-head">
                <span class="ink-vw-section-label">本楼正文</span>
                <span class="ink-vw-word-count" data-ink-vw-word-count>
                  共 {{ cleanedBodyLength }} 字
                </span>
              </div>

              <div class="ink-vw-pregen-text" data-ink-vw-cleaned-text>
                {{ cleanedBodyText || '当前楼层暂无可朗读的正文内容。' }}
              </div>

              <div
                v-if="currentPregenError || floorError"
                class="ink-vw-error-banner"
                data-ink-vw-pregen-error
              >
                <SvgIcon name="alert" :size="14" />
                <span>{{ currentPregenError || floorError }}</span>
              </div>

              <div class="ink-vw-pregen-footer">
                <div class="ink-vw-mode-row">
                  <span class="ink-vw-mode-label">生成模式</span>
                  <div class="ink-vw-seg-switch" role="radiogroup" aria-label="配音剧本生成模式">
                    <button
                      type="button"
                      class="ink-vw-seg-switch-btn"
                      :class="{ 'ink-vw-seg-switch-btn--active': selectedScriptMode === 'rule' }"
                      data-ink-vw-script-mode="rule"
                      @click="handleSelectScriptMode('rule')"
                    >
                      规则切分
                    </button>
                    <button
                      type="button"
                      class="ink-vw-seg-switch-btn"
                      :class="{
                        'ink-vw-seg-switch-btn--active': selectedScriptMode === 'director',
                      }"
                      data-ink-vw-script-mode="director"
                      @click="handleSelectScriptMode('director')"
                    >
                      AI 导演
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  class="ink-vw-cta-btn"
                  :disabled="isAnalyzing || !cleanedBodyText.trim()"
                  data-ink-action="vw-generate-script"
                  @click="handleGenerateScript"
                >
                  <SvgIcon name="sparkles" :size="16" />
                  <span>{{ isAnalyzing ? '正在生成配音剧本…' : '生成配音剧本' }}</span>
                </button>
                <p class="ink-vw-cta-hint">拆分单句，生成说话人、情绪和表演指导</p>
              </div>
            </div>

            <!-- POST-GENERATION SCRIPT CONSOLE -->
            <div v-else class="ink-vw-card ink-vw-console" data-ink-vw-script-console>
              <!-- Stale Text Banner -->
              <div v-if="isStale" class="ink-vw-stale" data-ink-voice-stale>
                <div class="ink-vw-stale-text">
                  <SvgIcon name="alert" :size="14" />
                  <span>正文已变动，当前配音剧本可能与原文不同步</span>
                </div>
                <InkButton
                  variant="secondary"
                  size="sm"
                  :loading="isAnalyzing"
                  data-ink-action="vw-rebuild-stale"
                  @click="handleRebuildStale"
                >
                  <SvgIcon name="refresh" :size="12" />
                  <span>按当前正文重新生成</span>
                </InkButton>
              </div>

              <!-- Console Toolbar -->
              <div class="ink-vw-toolbar">
                <div class="ink-vw-toolbar-group">
                  <button
                    type="button"
                    class="ink-vw-primary-pill"
                    data-ink-action="vw-play-floor"
                    @click="handlePlayFloor"
                  >
                    <SvgIcon :name="isFloorPlaying ? 'pause' : 'play'" :size="14" />
                    <span>
                      {{
                        isFloorPlaying
                          ? '暂停播放'
                          : isFloorPaused
                            ? '继续播放'
                            : '生成配音并播放'
                      }}
                    </span>
                  </button>

                  <div class="ink-vw-seg-switch" role="radiogroup" aria-label="本聊朗读模式">
                    <button
                      type="button"
                      class="ink-vw-seg-switch-btn"
                      :class="{
                        'ink-vw-seg-switch-btn--active': effectiveReadingMode === 'audiobook',
                      }"
                      data-ink-vw-reading-mode="audiobook"
                      @click="handleSwitchReadingMode('audiobook')"
                    >
                      有声剧
                    </button>
                    <button
                      type="button"
                      class="ink-vw-seg-switch-btn"
                      :class="{ 'ink-vw-seg-switch-btn--active': effectiveReadingMode === 'gal' }"
                      data-ink-vw-reading-mode="gal"
                      @click="handleSwitchReadingMode('gal')"
                    >
                      GAL
                    </button>
                  </div>
                </div>

                <div class="ink-vw-toolbar-group">
                  <div class="ink-vw-seg-switch" role="radiogroup" aria-label="剧本重排模式">
                    <button
                      type="button"
                      class="ink-vw-seg-switch-btn"
                      :class="{ 'ink-vw-seg-switch-btn--active': selectedScriptMode === 'rule' }"
                      data-ink-vw-script-mode="rule"
                      @click="handleSelectScriptMode('rule')"
                    >
                      规则切分
                    </button>
                    <button
                      type="button"
                      class="ink-vw-seg-switch-btn"
                      :class="{
                        'ink-vw-seg-switch-btn--active': selectedScriptMode === 'director',
                      }"
                      data-ink-vw-script-mode="director"
                      @click="handleSelectScriptMode('director')"
                    >
                      AI 导演
                    </button>
                  </div>

                  <InkButton
                    variant="secondary"
                    size="sm"
                    :loading="isAnalyzing"
                    data-ink-action="vw-regenerate-script"
                    @click="handleRegenerateScript"
                  >
                    <SvgIcon name="refresh" :size="12" />
                    <span>重新生成剧本</span>
                  </InkButton>

                  <InkButton
                    variant="ghost"
                    size="sm"
                    title="删除本楼配音剧本"
                    data-ink-action="vw-delete-script"
                    @click="handleDeleteScript"
                  >
                    <SvgIcon name="trash" :size="13" />
                    <span>删除剧本</span>
                  </InkButton>
                </div>
              </div>

              <!-- Segments List -->
              <div class="ink-vw-seg-list" data-ink-voice-segments>
                <div
                  v-for="(seg, idx) in segments"
                  :key="seg.id"
                  class="ink-vw-seg"
                  :class="{
                    'ink-vw-seg--playing': isSegmentActiveInPlayer(seg.id),
                    'ink-vw-seg--editing': voiceWorkbenchState.activeEditSegmentId === seg.id,
                    'ink-vw-seg--busy':
                      isSegmentPrefetching(seg.id) ||
                      segmentRuntimeEntry(seg.id)?.phase === 'synthesizing' ||
                      segmentRuntimeEntry(seg.id)?.phase === 'uploading',
                    'ink-vw-seg--skipped-gal':
                      effectiveReadingMode === 'gal' && seg.kind !== 'dialogue',
                  }"
                  :data-ink-voice-segment-id="seg.id"
                  :data-ink-voice-seg-active="isSegmentActiveInPlayer(seg.id) ? 'true' : 'false'"
                >
                  <!-- Compact Segment Header -->
                  <div class="ink-vw-seg-head">
                    <div class="ink-vw-seg-tags">
                      <span class="ink-vw-seg-num">#{{ idx + 1 }}</span>
                      <span class="ink-vw-pill" :class="`ink-vw-pill--${seg.kind}`">
                        {{ KIND_LABELS[seg.kind] }}
                      </span>
                      <span class="ink-vw-seg-speaker">
                        {{ seg.kind === 'narration' ? '旁白' : seg.speaker }}
                      </span>
                      <span class="ink-vw-pill ink-vw-pill--emotion">
                        {{ formatSpeechEmotionLabel(seg.emotion) }}
                      </span>
                      <span
                        v-if="seg.direction"
                        class="ink-vw-seg-dir"
                        :title="seg.direction"
                        data-ink-seg-direction
                      >
                        {{ seg.direction }}
                      </span>
                      <span
                        v-if="seg.expressiveText"
                        class="ink-vw-pill"
                        :title="seg.expressiveText"
                        data-ink-seg-expressive
                      >
                        表现标签
                      </span>
                      <span
                        v-if="seg.pauseAfterMs"
                        class="ink-vw-pill ink-vw-pill--pause"
                        data-ink-seg-pause
                      >
                        +{{ seg.pauseAfterMs }}ms
                      </span>
                      <span
                        class="ink-vw-pill"
                        :class="`ink-vw-pill--status-${segmentAudioStatus(seg).tone}`"
                        data-ink-seg-status
                      >
                        {{ segmentAudioStatus(seg).label }}
                      </span>
                      <span
                        v-if="hasSegmentDraft(seg.id)"
                        class="ink-vw-pill ink-vw-pill--draft"
                        data-ink-seg-draft-badge
                      >
                        未保存草稿
                      </span>
                    </div>

                    <div class="ink-vw-seg-actions">
                      <button
                        type="button"
                        class="ink-vw-action-chip"
                        title="仅试听本句"
                        aria-label="试听本句"
                        data-ink-action="audition-segment"
                        @click="handleAuditionSegment(seg)"
                      >
                        <SvgIcon name="volume-2" :size="12" />
                        <span>试听本句</span>
                      </button>
                      <button
                        type="button"
                        class="ink-vw-action-chip"
                        title="从本句开始连续播放"
                        aria-label="从本句连播"
                        data-ink-action="play-from-segment"
                        @click="handlePlayFromSegment(seg)"
                      >
                        <SvgIcon name="play" :size="12" />
                        <span>从本句连播</span>
                      </button>
                      <button
                        type="button"
                        class="ink-vw-icon-btn"
                        title="重配本句音频"
                        aria-label="重配"
                        :disabled="segmentRuntimeEntry(seg.id)?.phase === 'synthesizing'"
                        data-ink-action="regen-segment"
                        @click="handleRegenSegment(seg)"
                      >
                        <SvgIcon name="refresh" :size="13" />
                      </button>
                      <button
                        type="button"
                        class="ink-vw-icon-btn"
                        :class="{
                          'ink-vw-icon-btn--active':
                            voiceWorkbenchState.activeEditSegmentId === seg.id,
                        }"
                        :disabled="isAnalyzing"
                        :title="
                          isAnalyzing
                            ? '正在重新生成剧本，暂不可编辑'
                            : voiceWorkbenchState.activeEditSegmentId === seg.id
                              ? '收起编辑区（保留草稿）'
                              : '编辑本句'
                        "
                        aria-label="编辑"
                        data-ink-action="edit-segment"
                        @click="handleToggleEditSegment(seg)"
                      >
                        <SvgIcon name="edit" :size="13" />
                      </button>
                    </div>
                  </div>

                  <!-- Segment Spoken Text (Compact View) -->
                  <p
                    v-if="voiceWorkbenchState.activeEditSegmentId !== seg.id"
                    class="ink-vw-seg-text"
                  >
                    {{ seg.spokenText }}
                  </p>

                  <!-- Inline Segment Editor (Single Expanded Row) -->
                  <div v-else class="ink-vw-seg-editor" data-ink-voice-seg-editor>
                    <div class="ink-vw-seg-editor-grid">
                      <InkSelect
                        :model-value="currentEditDraftFor(seg).kind"
                        :options="KIND_OPTIONS"
                        :disabled="isAnalyzing"
                        size="sm"
                        label="类型"
                        data-ink-select="seg-kind"
                        @update:model-value="
                          (val) => patchSegmentDraft(seg, { kind: val as SpeechSegmentKind })
                        "
                      />
                      <InkInput
                        v-if="currentEditDraftFor(seg).kind !== 'narration'"
                        :model-value="currentEditDraftFor(seg).speaker"
                        :disabled="isAnalyzing"
                        size="sm"
                        label="说话人"
                        data-ink-input="seg-speaker"
                        @update:model-value="(val) => patchSegmentDraft(seg, { speaker: val })"
                      />
                      <InkSelect
                        :model-value="currentEditDraftFor(seg).emotion"
                        :options="EMOTION_OPTIONS"
                        :disabled="isAnalyzing"
                        size="sm"
                        label="情绪"
                        data-ink-select="seg-emotion"
                        @update:model-value="
                          (val) => patchSegmentDraft(seg, { emotion: val as SpeechEmotion })
                        "
                      />
                    </div>

                    <div class="ink-vw-seg-editor-grid ink-vw-seg-editor-grid--2">
                      <InkInput
                        :model-value="currentEditDraftFor(seg).direction"
                        :disabled="isAnalyzing"
                        size="sm"
                        label="表演指导"
                        placeholder="如：轻声放缓，略带笑意"
                        data-ink-input="seg-direction"
                        @update:model-value="(val) => patchSegmentDraft(seg, { direction: val })"
                      />
                      <InkInput
                        :model-value="String(currentEditDraftFor(seg).pauseAfterMs)"
                        type="number"
                        :disabled="isAnalyzing"
                        size="sm"
                        label="句后停顿 (ms)"
                        :min="0"
                        :max="1500"
                        step="50"
                        data-ink-input="seg-pause"
                        @update:model-value="(val) => handlePauseDraftInput(seg, val)"
                      />
                    </div>

                    <InkTextarea
                      :model-value="currentEditDraftFor(seg).spokenText"
                      :disabled="isAnalyzing"
                      :rows="2"
                      label="朗读文本"
                      data-ink-input="seg-spoken-text"
                      @update:model-value="(val) => patchSegmentDraft(seg, { spokenText: val })"
                    />

                    <InkTextarea
                      :model-value="currentEditDraftFor(seg).expressiveText"
                      :disabled="isAnalyzing"
                      :rows="2"
                      label="表现控制文本（Fish Audio / MiMo 可选）"
                      placeholder="留空则按情绪自动控制；Fish 支持 [pause]/<whisper>...</whisper>，MiMo 支持 (轻笑)/[pause]/[sniffles]"
                      data-ink-input="seg-expressive-text"
                      @update:model-value="
                        (val) =>
                          patchSegmentDraft(seg, {
                            expressiveText: val,
                            expressiveTextEdited: true,
                            expressiveTextEditVersion: nextExpressiveEditVersion(),
                          })
                      "
                    />

                    <div class="ink-vw-seg-editor-actions">
                      <InkButton
                        variant="ghost"
                        size="sm"
                        :disabled="isAnalyzing"
                        data-ink-action="cancel-seg-edit"
                        @click="handleCancelEditSegment(seg)"
                      >
                        取消
                      </InkButton>
                      <InkButton
                        variant="primary"
                        size="sm"
                        :disabled="isAnalyzing"
                        :loading="isSegmentSaving(seg.id)"
                        data-ink-action="save-seg-edit"
                        @click="handleSaveEditSegment(seg)"
                      >
                        保存修改
                      </InkButton>
                    </div>
                  </div>

                  <!-- Segment Runtime Error -->
                  <div v-if="segmentRuntimeEntry(seg.id)?.phase === 'error'" class="ink-vw-seg-err">
                    <SvgIcon name="alert" :size="12" />
                    <span>{{ segmentRuntimeEntry(seg.id)?.errorMessage || '合成失败' }}</span>
                  </div>

                  <!-- Candidate Audio Bar -->
                  <div v-if="seg.candidates.length > 0" class="ink-vw-seg-foot">
                    <div v-if="seg.candidates.length > 1" class="ink-vw-cand-nav">
                      <button
                        type="button"
                        class="ink-vw-icon-btn"
                        title="上一个候选音频"
                        aria-label="上一个候选"
                        data-ink-action="prev-candidate"
                        @click="handleStepCandidate(seg, -1)"
                      >
                        <SvgIcon name="chevron-left" :size="12" />
                      </button>
                      <span class="ink-vw-cand-count" data-ink-voice-cand-count>
                        {{ Math.max(1, selectedCandidateIndex(seg) + 1) }}/{{
                          seg.candidates.length
                        }}
                      </span>
                      <button
                        type="button"
                        class="ink-vw-icon-btn"
                        title="下一个候选音频"
                        aria-label="下一个候选"
                        data-ink-action="next-candidate"
                        @click="handleStepCandidate(seg, 1)"
                      >
                        <SvgIcon name="chevron-right" :size="12" />
                      </button>
                    </div>

                    <template v-if="selectedCandidateOf(seg)">
                      <span
                        v-if="selectedCandidateOf(seg)!.storage === 'server'"
                        class="ink-vw-storage-badge ink-vw-storage-badge--server"
                        data-ink-voice-storage="server"
                      >
                        <SvgIcon name="shield-check" :size="12" />
                        <span>服务端已同步</span>
                      </span>
                      <span
                        v-else
                        class="ink-vw-storage-badge ink-vw-storage-badge--cache"
                        data-ink-voice-storage="cache"
                      >
                        <span>本机缓存</span>
                      </span>

                      <InkButton
                        v-if="selectedCandidateOf(seg)!.storage === 'cache'"
                        variant="ghost"
                        size="sm"
                        :loading="segmentRuntimeEntry(seg.id)?.phase === 'uploading'"
                        data-ink-action="promote-candidate"
                        @click="handlePromoteCandidate(seg, selectedCandidateOf(seg)!)"
                      >
                        <SvgIcon name="upload" :size="12" />
                        <span>落盘同步</span>
                      </InkButton>

                      <button
                        v-if="
                          selectedCandidateOf(seg)!.path || selectedCandidateOf(seg)!.cacheKey
                        "
                        type="button"
                        class="ink-vw-icon-btn"
                        title="下载音频"
                        aria-label="下载音频"
                        data-ink-action="download-candidate"
                        @click="handleDownloadCandidate(seg, selectedCandidateOf(seg)!)"
                      >
                        <SvgIcon name="download" :size="13" />
                      </button>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Fixed Transport Bar -->
        <footer class="ink-vw-transport" data-ink-vw-transport>
          <button
            v-if="audioPlayerState.autoplayBlocked"
            type="button"
            class="ink-vw-transport-banner ink-vw-transport-banner--warn"
            data-ink-vw-autoplay-blocked
            @click="handleResumeAutoplay"
          >
            <SvgIcon name="volume-2" :size="14" />
            <span>浏览器已阻止自动播放，点击继续播放</span>
          </button>

          <div
            v-else-if="isPlayerError"
            class="ink-vw-transport-banner ink-vw-transport-banner--error"
            data-ink-vw-player-error
          >
            <SvgIcon name="alert" :size="14" />
            <span>{{ audioPlayerState.errorMessage || '音频播放失败' }}</span>
          </div>

          <div class="ink-vw-seek-row">
            <span class="ink-vw-time" data-ink-vw-time>
              {{ formatTime(audioPlayerState.currentTime) }}
            </span>
            <input
              type="range"
              class="ink-vw-range"
              min="0"
              :max="audioPlayerState.duration > 0 ? audioPlayerState.duration : 1"
              step="0.05"
              :value="audioPlayerState.currentTime"
              :disabled="audioPlayerState.duration <= 0"
              :style="{ '--ink-vw-progress': `${progressPercent}%` }"
              aria-label="播放进度"
              data-ink-vw-progress
              @input="handleSeekInput"
            />
            <span class="ink-vw-time ink-vw-time--right" data-ink-vw-duration>
              {{ audioPlayerState.duration > 0 ? formatTime(audioPlayerState.duration) : '--:--' }}
            </span>
          </div>

          <div class="ink-vw-trans-controls">
            <span class="ink-vw-trans-count" data-ink-vw-transport-count>
              {{ transportCountLabel }}
            </span>

            <div class="ink-vw-trans-center">
              <button
                type="button"
                class="ink-vw-tbtn"
                :disabled="!canPrev"
                title="上一句"
                aria-label="上一句"
                data-ink-action="vw-prev"
                @click="handlePrev"
              >
                <SvgIcon name="skip-back" :size="16" />
              </button>

              <button
                type="button"
                class="ink-vw-tbtn ink-vw-tbtn--play"
                :class="{ 'ink-vw-tbtn--busy': isPlayerLoading }"
                :disabled="audioPlayerState.status === 'idle' && !script"
                :title="isPlayerPlaying ? '暂停' : '播放'"
                :aria-label="isPlayerPlaying ? '暂停' : '播放'"
                data-ink-action="vw-transport-play"
                @click="handleTransportPlayToggle"
              >
                <SvgIcon :name="isPlayerPlaying ? 'pause' : 'play'" :size="18" />
              </button>

              <button
                type="button"
                class="ink-vw-tbtn"
                :disabled="!canNext"
                title="下一句"
                aria-label="下一句"
                data-ink-action="vw-next"
                @click="handleNext"
              >
                <SvgIcon name="skip-forward" :size="16" />
              </button>
            </div>

            <div class="ink-vw-trans-right">
              <button
                type="button"
                class="ink-vw-rate-btn"
                title="切换播放倍速"
                aria-label="切换播放倍速"
                data-ink-action="vw-rate"
                @click="handleCycleRate"
              >
                {{ rateLabel }}
              </button>

              <button
                type="button"
                class="ink-vw-tbtn"
                :disabled="audioPlayerState.status === 'idle'"
                title="停止播放"
                aria-label="停止播放"
                data-ink-action="vw-stop"
                @click="handleStop"
              >
                <SvgIcon name="square" :size="14" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </section>
  </Transition>
</template>
