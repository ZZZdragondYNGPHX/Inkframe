<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { audioPlayerState } from '../audio/player';
import type { GalLine, GalResolvedBeat } from '../core/galTimeline';
import type { TtsScriptMode } from '../core/types';
import KaraokeText from '../floor/KaraokeText.vue';
import {
  closeGalPrepDrawer,
  galDirectorState,
  openGalPrepDrawer,
} from '../state/galDirector';
import {
  advanceGalLine,
  clearGalPreviousImage,
  closeGalStage,
  continueWithoutGalImage,
  galCanNextFloor,
  galCanPrevFloor,
  galCurrentTimeline,
  galDisplayedLine,
  galSessionState,
  goToAdjacentGalFloor,
  jumpToGalBeat,
  jumpToGalLine,
  playGalFromLine,
  prevGalLine,
  retryGalImageLoad,
  setGalPlaybackRate,
  setGalPlayMode,
  toggleGalAutoAdvance,
  toggleGalAutoContinueNextFloor,
  toggleGalHistory,
  toggleGalImageFit,
  toggleGalPlayPause,
  toggleGalUiHidden,
} from '../state/galSession';
import { settings } from '../state/settings';
import { MissingVoiceScriptError } from '../state/voicePipeline';
import { SvgIcon, useToast } from './components';
import { activeConfirmRef } from './components/confirmState';
import { isEditableTarget, isImeComposing } from './shadow';
import { formatSpeechEmotionLabel } from './uiState';
import GalPrepDrawer from './GalPrepDrawer.vue';

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;
const INTERACTIVE_CONTROL_SELECTOR =
  'button, a[href], [role="button"], [role="menuitem"], [role="tab"], input, select, textarea, summary';
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const IGNORED_MODIFIER_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'Dead',
  'Unidentified',
]);

const toast = useToast();

const stageRef = ref<HTMLElement | null>(null);
const topbarRef = ref<HTMLElement | null>(null);
const dialogueDockRef = ref<HTMLElement | null>(null);
const historyDrawerRef = ref<HTMLElement | null>(null);
const brokenAvatars = reactive<Record<string, boolean>>({});
const scriptPromptAttention = ref(false);
let scriptAttentionTimer: ReturnType<typeof setTimeout> | null = null;
let prevImageClearTimer: ReturnType<typeof setTimeout> | null = null;
let previousFocusedEl: HTMLElement | null = null;
let prepDrawerTriggerEl: HTMLElement | null = null;
let historyDrawerTriggerEl: HTMLElement | null = null;
let keyListenerAttached = false;

const timeline = galCurrentTimeline;
const lines = computed<readonly GalLine[]>(() => timeline.value?.lines ?? []);
const beats = computed<readonly GalResolvedBeat[]>(() => timeline.value?.beats ?? []);

const currentLine = galDisplayedLine;

const isVoiceMode = computed(() => galSessionState.playMode === 'voice');
const isTtsEnabled = computed(() => settings.ttsEnabled !== false);
const isBuildingScript = computed(() => Boolean(galSessionState.buildingScriptMode));
const isPlaying = computed(() => galSessionState.status === 'playing');
const isPrepBusy = computed(
  () =>
    galDirectorState.phase === 'planning' ||
    galDirectorState.phase === 'committing' ||
    galDirectorState.phase === 'preparing',
);
const isAnyDrawerOpen = computed(
  () => galDirectorState.drawerOpen || galSessionState.historyOpen,
);
const isBackgroundInert = computed(
  () => galSessionState.uiHidden || isAnyDrawerOpen.value,
);
const isBuffering = computed(
  () => galSessionState.status === 'buffering' || galSessionState.imageLoading,
);

const bufferingText = computed(() => {
  if (galSessionState.buildingScriptMode === 'director') return '正在导演建本…';
  if (galSessionState.buildingScriptMode === 'rule') return '正在生成剧本…';
  return galSessionState.imageLoading ? '正在加载画面…' : '正在合成语音…';
});

const floorLabel = computed(() =>
  galSessionState.messageId !== null ? `第 ${galSessionState.messageId + 1} 楼` : 'GAL 舞台',
);

const beatPillLabel = computed(() => {
  if (beats.value.length === 0) return '';
  if (galSessionState.displayedBeatIndex < 0) return '开场序幕';
  const beat = beats.value[galSessionState.displayedBeatIndex];
  const base = `第 ${galSessionState.displayedBeatIndex + 1}/${beats.value.length} 幕`;
  const title = beat?.title?.trim();
  return title ? `${base} · ${title}` : base;
});

const rateLabel = computed(() => {
  const rate = galSessionState.playbackRate;
  return Number.isInteger(rate) ? `${rate}.0x` : `${rate}x`;
});

const imageFitLabel = computed(() =>
  galSessionState.imageFit === 'contain' ? '完整画面' : '铺满屏幕',
);

const showWholeFloorNoImage = computed(
  () =>
    beats.value.length === 0 &&
    !galSessionState.displayedImagePath &&
    !galSessionState.imageError,
);

const showPrologueNoImage = computed(
  () =>
    beats.value.length > 0 &&
    galSessionState.displayedBeatIndex === -1 &&
    !galSessionState.displayedImagePath &&
    !galSessionState.imageError,
);

const showMissingScriptBanner = computed(
  () =>
    isVoiceMode.value &&
    isTtsEnabled.value &&
    Boolean(timeline.value?.isPreviewScript),
);

const isKaraokeActive = computed(() => {
  if (!isVoiceMode.value || !currentLine.value) return false;
  return (
    audioPlayerState.activeSegmentId === currentLine.value.segment.id &&
    (audioPlayerState.status === 'playing' || audioPlayerState.status === 'paused')
  );
});

const currentAvatarSrc = computed(() => {
  const path = currentLine.value?.characterCard?.avatarImage;
  if (!path || brokenAvatars[path]) return null;
  if (currentLine.value?.segment.kind === 'narration') return null;
  return path;
});

const currentEmotionLabel = computed(() => {
  const emotion = currentLine.value?.segment.emotion;
  if (!emotion || emotion === 'neutral') return '';
  return formatSpeechEmotionLabel(emotion);
});

const canPrevBeat = computed(
  () => beats.value.length > 0 && galSessionState.displayedBeatIndex > 0,
);
const canNextBeat = computed(
  () => beats.value.length > 0 && galSessionState.displayedBeatIndex + 1 < beats.value.length,
);
const canPrevLine = computed(
  () => (galSessionState.pendingLineIndex ?? galSessionState.currentLineIndex) > 0,
);

function pulseScriptPrompt(): void {
  scriptPromptAttention.value = true;
  if (scriptAttentionTimer !== null) clearTimeout(scriptAttentionTimer);
  scriptAttentionTimer = setTimeout(() => {
    scriptPromptAttention.value = false;
    scriptAttentionTimer = null;
  }, 1400);
}

async function runStageAction(fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (error) {
    if (error instanceof MissingVoiceScriptError) {
      pulseScriptPrompt();
      toast.info(error.message);
      return;
    }
    if (error instanceof DOMException && error.name === 'AbortError') return;
    if (error instanceof Error && error.name === 'AbortError') return;
    toast.error(error instanceof Error ? error.message : String(error));
  }
}

function handleSwitchPlayMode(mode: 'voice' | 'read'): void {
  if (mode === 'voice' && !isTtsEnabled.value) {
    toast.info('全局语音已关闭，请先在语音设置中开启');
    return;
  }
  setGalPlayMode(mode);
}

function handleCycleRate(): void {
  const current = galSessionState.playbackRate;
  const idx = PLAYBACK_RATES.findIndex((rate) => Math.abs(rate - current) < 0.01);
  const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length] ?? 1;
  setGalPlaybackRate(nextRate);
}

function handleBuildAndPlay(mode: TtsScriptMode): void {
  if (galSessionState.buildingScriptMode) return;
  void runStageAction(() =>
    playGalFromLine(galSessionState.currentLineIndex, { buildScriptMode: mode }),
  );
}

function handlePlayPause(): void {
  if (!isTtsEnabled.value) {
    toast.info('全局语音已关闭');
    return;
  }
  void runStageAction(() => toggleGalPlayPause());
}

function handleAdvanceLine(): void {
  void runStageAction(() => advanceGalLine());
}

function handlePrevLine(): void {
  if (!canPrevLine.value) return;
  void runStageAction(() => prevGalLine());
}

function handlePrevBeat(): void {
  if (!canPrevBeat.value) return;
  void runStageAction(() => jumpToGalBeat(galSessionState.displayedBeatIndex - 1));
}

function handleNextBeat(): void {
  if (!canNextBeat.value) return;
  void runStageAction(() => jumpToGalBeat(galSessionState.displayedBeatIndex + 1));
}

function handleJumpBeat(beatIndex: number): void {
  void runStageAction(() => jumpToGalBeat(beatIndex));
}

function handleHistorySelect(lineIndex: number): void {
  toggleGalHistory(false);
  void runStageAction(() => jumpToGalLine(lineIndex));
}

async function handleAdjacentFloor(direction: 'prev' | 'next'): Promise<void> {
  const moved = await goToAdjacentGalFloor(direction);
  if (!moved && direction === 'next') {
    toast.info('下一楼暂无可放映内容');
  }
}

function handleRetryImage(): void {
  void runStageAction(() => retryGalImageLoad());
}

function handleContinueWithoutImage(): void {
  void runStageAction(() => continueWithoutGalImage());
}

function handleOpenPrepDrawer(forceOpen = false, event?: Event): void {
  if (!forceOpen && galDirectorState.drawerOpen) {
    closeGalPrepDrawer();
    return;
  }
  prepDrawerTriggerEl =
    captureDrawerTrigger(event?.currentTarget) ?? historyDrawerTriggerEl ?? prepDrawerTriggerEl;
  if (galSessionState.uiHidden) {
    toggleGalUiHidden(false);
  }
  if (galSessionState.historyOpen) {
    toggleGalHistory(false);
  }
  void openGalPrepDrawer();
}

function handleToggleHistory(event?: Event): void {
  if (!galSessionState.historyOpen) {
    historyDrawerTriggerEl =
      captureDrawerTrigger(event?.currentTarget) ?? prepDrawerTriggerEl ?? historyDrawerTriggerEl;
    if (galDirectorState.drawerOpen) {
      closeGalPrepDrawer();
    }
  }
  toggleGalHistory();
}

async function handleStartGalShow(): Promise<void> {
  if (galDirectorState.checkingReadiness) return;
  closeGalPrepDrawer();
  const tl = timeline.value;
  const ready = galDirectorState.readiness;
  const scriptReady = Boolean(tl && !tl.isPreviewScript && !tl.isScriptStale);
  const audioReady = Boolean(
    ready &&
      (ready.allReady ||
        (ready.hasCommittedScript &&
          !ready.isScriptStale &&
          ready.totalLines > 0 &&
          ready.missingAudioLines === 0 &&
          ready.unreachableAudioLines === 0)),
  );
  if (isVoiceMode.value && isTtsEnabled.value && scriptReady && audioReady) {
    try {
      await playGalFromLine(0, { allowSynthesize: false });
      if (galSessionState.open && galSessionState.status === 'error' && !galSessionState.imageError) {
        toast.info('部分语音资源已缺失，请先点击一键备场补齐');
        void runStageAction(() => jumpToGalLine(0, { autoplay: false }));
        void openGalPrepDrawer();
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (error instanceof Error && error.name === 'AbortError') return;
      toast.info('部分语音资源已缺失，请先点击一键备场补齐');
      void runStageAction(() => jumpToGalLine(0, { autoplay: false }));
      void openGalPrepDrawer();
    }
    return;
  }
  if (isVoiceMode.value && isTtsEnabled.value) {
    if ((ready?.unreachableAudioLines ?? 0) > 0) {
      toast.info('部分语音文件暂不可达，已先进入静默阅读，请检查服务或网络后重试');
    } else {
      toast.info('当前楼层语音尚未备齐，已先进入静默阅读，可随时打开导演备场补齐语音');
    }
  }
  const targetLine = Math.max(
    0,
    Math.min(galSessionState.currentLineIndex, Math.max(0, lines.value.length - 1)),
  );
  void runStageAction(() => jumpToGalLine(targetLine, { autoplay: false }));
}

function handleCanvasAdvance(): void {
  if (galDirectorState.drawerOpen) {
    closeGalPrepDrawer();
    return;
  }
  if (galSessionState.uiHidden) {
    toggleGalUiHidden(false);
    return;
  }
  if (galSessionState.historyOpen) {
    toggleGalHistory(false);
    return;
  }
  handleAdvanceLine();
}

function markAvatarBroken(path: string | undefined): void {
  if (path) brokenAvatars[path] = true;
}

function beatHeaderForLine(line: GalLine): string | null {
  if (line.index === 0 && line.beatIndex === -1) return '开场序幕';
  if (line.isBeatStart && line.beatIndex >= 0) {
    const title = beats.value[line.beatIndex]?.title?.trim();
    return title ? `第 ${line.beatIndex + 1} 幕 · ${title}` : `第 ${line.beatIndex + 1} 幕`;
  }
  return null;
}

function beatTooltip(beat: GalResolvedBeat): string {
  const title = beat.title?.trim();
  if (title) return `第 ${beat.index + 1} 幕 · ${title}`;
  const trimmed = beat.quote.trim();
  const excerpt = trimmed.length > 36 ? `${trimmed.slice(0, 36)}…` : trimmed;
  return excerpt ? `第 ${beat.index + 1} 幕 · ${excerpt}` : `第 ${beat.index + 1} 幕`;
}

// ============================================================================
// CG Crossfade Cleanup
// ============================================================================

function clearPrevImageTimer(): void {
  if (prevImageClearTimer !== null) {
    clearTimeout(prevImageClearTimer);
    prevImageClearTimer = null;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function handlePrevImageFadeEnd(event: Event): void {
  if (event.target !== event.currentTarget) return;
  clearPrevImageTimer();
  clearGalPreviousImage();
}

watch(
  () => [galSessionState.previousImagePath, galSessionState.displayedImagePath] as const,
  ([prevPath, currPath]) => {
    clearPrevImageTimer();
    if (!prevPath) return;
    if (!currPath || prevPath === currPath || prefersReducedMotion()) {
      clearGalPreviousImage();
      return;
    }
    prevImageClearTimer = setTimeout(() => {
      prevImageClearTimer = null;
      if (galSessionState.previousImagePath === prevPath) {
        clearGalPreviousImage();
      }
    }, 380);
  },
  { immediate: true },
);

// ============================================================================
// Keyboard Navigation & Focus Restoration
// ============================================================================

function getDeepActiveElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  let current: Element | null = document.activeElement;
  const visited = new Set<Element>();
  while (current && !visited.has(current)) {
    visited.add(current);
    const shadowActive: Element | null = current.shadowRoot?.activeElement ?? null;
    if (!shadowActive || shadowActive === current) break;
    current = shadowActive;
  }
  return current instanceof HTMLElement ? current : null;
}

function hasHiddenOrInertAncestor(el: Element, stage: HTMLElement | null): boolean {
  let current: Element | null = el;
  while (current && current !== stage) {
    if (
      current.hasAttribute('hidden') ||
      current.hasAttribute('inert') ||
      (current as HTMLElement).inert === true ||
      current.getAttribute('aria-hidden') === 'true' ||
      current.classList.contains('ink-gal-topbar--hidden') ||
      current.classList.contains('ink-gal-dialogue-dock--hidden')
    ) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

function isElementInHiddenStageChrome(el: HTMLElement | null): boolean {
  if (!el) return false;
  if (topbarRef.value?.contains(el) || dialogueDockRef.value?.contains(el)) return true;
  return hasHiddenOrInertAncestor(el, stageRef.value);
}

function isShowUiButtonActivationTarget(event: KeyboardEvent, stage: HTMLElement | null): boolean {
  if (!stage) return false;
  const restoreBtn = stage.querySelector<HTMLElement>('[data-ink-action="gal-show-ui"]');
  if (!restoreBtn) return false;
  if (getDeepActiveElement() !== restoreBtn) return false;
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.length > 0) {
    return path.includes(restoreBtn);
  }
  return event.target instanceof Node && restoreBtn.contains(event.target);
}

function isInteractiveActivationTarget(event: KeyboardEvent, stage: HTMLElement | null): boolean {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  const nodes: EventTarget[] = path.length > 0 ? path : event.target ? [event.target] : [];
  for (const node of nodes) {
    if (node === stage) break;
    if (node instanceof Element) {
      if (node.matches(INTERACTIVE_CONTROL_SELECTOR)) {
        return !hasHiddenOrInertAncestor(node, stage);
      }
      const ancestor = node.closest(INTERACTIVE_CONTROL_SELECTOR);
      if (ancestor && (!stage || stage.contains(ancestor))) {
        return !hasHiddenOrInertAncestor(ancestor, stage);
      }
    }
  }
  return false;
}

function getStageFocusableElements(stage: HTMLElement): HTMLElement[] {
  const candidates = Array.from(stage.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false;
    if (hasHiddenOrInertAncestor(el, stage)) return false;
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
    }
    return true;
  });
}

function handleWindowKeydown(event: KeyboardEvent): void {
  if (!galSessionState.open) return;
  if (activeConfirmRef.value) return;
  if (isImeComposing(event)) return;

  if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const stage = stageRef.value;
    if (!stage) return;
    const focusables = getStageFocusableElements(stage);
    event.preventDefault();
    event.stopPropagation();
    if (focusables.length === 0) {
      stage.focus();
      return;
    }
    const active = getDeepActiveElement();
    const currentIndex = active ? focusables.indexOf(active) : -1;
    const nextIndex = event.shiftKey
      ? currentIndex <= 0
        ? focusables.length - 1
        : currentIndex - 1
      : currentIndex === -1 || currentIndex >= focusables.length - 1
        ? 0
        : currentIndex + 1;
    focusables[nextIndex]?.focus();
    return;
  }

  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  const origin = path[0] ?? event.target;
  if (isEditableTarget(origin)) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    if (galDirectorState.drawerOpen) {
      closeGalPrepDrawer();
    } else if (galSessionState.historyOpen) {
      toggleGalHistory(false);
    } else if (galSessionState.uiHidden) {
      toggleGalUiHidden(false);
    } else {
      closeGalStage();
    }
    return;
  }

  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (galDirectorState.drawerOpen) {
    return;
  }

  if (event.key === 'h' || event.key === 'H') {
    event.preventDefault();
    event.stopPropagation();
    toggleGalUiHidden();
    return;
  }

  if (event.key === 'l' || event.key === 'L') {
    event.preventDefault();
    event.stopPropagation();
    handleToggleHistory();
    return;
  }

  if (galSessionState.uiHidden && !galSessionState.historyOpen) {
    if (IGNORED_MODIFIER_KEYS.has(event.key)) return;
    if (
      (event.key === ' ' || event.key === 'Enter') &&
      isShowUiButtonActivationTarget(event, stageRef.value)
    ) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    toggleGalUiHidden(false);
    return;
  }

  if (event.key === ' ' || event.key === 'Enter') {
    if (isInteractiveActivationTarget(event, stageRef.value)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!galSessionState.historyOpen) {
      handleAdvanceLine();
    }
    return;
  }

  if (event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
    if (!galSessionState.historyOpen) {
      handleAdvanceLine();
    }
    return;
  }

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    event.stopPropagation();
    if (!galSessionState.historyOpen) {
      handlePrevLine();
    }
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    event.stopPropagation();
    if (!galSessionState.historyOpen) {
      handlePrevBeat();
    }
    return;
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    event.stopPropagation();
    if (!galSessionState.historyOpen) {
      handleNextBeat();
    }
  }
}

function attachKeyListener(): void {
  if (keyListenerAttached || typeof window === 'undefined') return;
  window.addEventListener('keydown', handleWindowKeydown, true);
  keyListenerAttached = true;
}

function detachKeyListener(): void {
  if (!keyListenerAttached || typeof window === 'undefined') return;
  window.removeEventListener('keydown', handleWindowKeydown, true);
  keyListenerAttached = false;
}

function restorePreviousFocus(): void {
  const prev = previousFocusedEl;
  previousFocusedEl = null;
  if (prev && prev.isConnected && typeof prev.focus === 'function') {
    try {
      prev.focus();
    } catch {
      // Ignore focus errors in restricted hosts.
    }
  }
}

function isInsideAnyDrawer(el: Element | null): boolean {
  if (!el) return false;
  const prepEl = stageRef.value?.querySelector('[data-ink-gal-prep-drawer]');
  if (prepEl?.contains(el)) return true;
  if (historyDrawerRef.value?.contains(el)) return true;
  return false;
}

function captureDrawerTrigger(fallbackTarget?: EventTarget | null): HTMLElement | null {
  const stage = stageRef.value;
  if (!stage) return null;
  const active = getDeepActiveElement();
  if (active && active !== stage && stage.contains(active) && !isInsideAnyDrawer(active)) {
    return active;
  }
  if (
    fallbackTarget instanceof HTMLElement &&
    stage.contains(fallbackTarget) &&
    !isInsideAnyDrawer(fallbackTarget)
  ) {
    return fallbackTarget;
  }
  if (active && stage.contains(active) && !isInsideAnyDrawer(active)) {
    return active;
  }
  return null;
}

function focusDrawerContainer(container: HTMLElement | null): void {
  if (!container) return;
  const focusables = getStageFocusableElements(container);
  const target = focusables[0] ?? container;
  try {
    target.focus();
  } catch {
    // Ignore focus errors in restricted hosts.
  }
}

function restoreDrawerFocus(target: HTMLElement | null): void {
  if (!galSessionState.open || isAnyDrawerOpen.value) return;
  if (
    target &&
    target.isConnected &&
    !hasHiddenOrInertAncestor(target, stageRef.value) &&
    typeof target.focus === 'function'
  ) {
    try {
      target.focus();
      return;
    } catch {
      // Ignore focus errors in restricted hosts.
    }
  }
  stageRef.value?.focus?.();
}

watch(
  () => galDirectorState.drawerOpen,
  (isOpen, wasOpen) => {
    if (!galSessionState.open) return;
    if (isOpen && !wasOpen && !prepDrawerTriggerEl) {
      prepDrawerTriggerEl = captureDrawerTrigger();
    }
  },
  { flush: 'sync' },
);

watch(
  () => galDirectorState.drawerOpen,
  (isOpen, wasOpen) => {
    if (!galSessionState.open) return;
    if (isOpen && !wasOpen) {
      const prepEl =
        stageRef.value?.querySelector<HTMLElement>('[data-ink-gal-prep-drawer]') ?? null;
      focusDrawerContainer(prepEl);
    } else if (!isOpen && wasOpen) {
      const target = prepDrawerTriggerEl;
      prepDrawerTriggerEl = null;
      restoreDrawerFocus(target);
    }
  },
  { flush: 'post' },
);

watch(
  () => galSessionState.historyOpen,
  (isOpen, wasOpen) => {
    if (!galSessionState.open) return;
    if (isOpen && !wasOpen && !historyDrawerTriggerEl) {
      historyDrawerTriggerEl = captureDrawerTrigger();
    }
  },
  { flush: 'sync' },
);

watch(
  () => galSessionState.historyOpen,
  (isOpen, wasOpen) => {
    if (!galSessionState.open) return;
    if (isOpen && !wasOpen) {
      focusDrawerContainer(historyDrawerRef.value);
    } else if (!isOpen && wasOpen) {
      const target = historyDrawerTriggerEl;
      historyDrawerTriggerEl = null;
      restoreDrawerFocus(target);
    }
  },
  { flush: 'post' },
);

watch(
  () => galSessionState.uiHidden,
  (hidden) => {
    if (!hidden || !galSessionState.open) return;
    const syncFocus = () => {
      if (!galSessionState.open || !galSessionState.uiHidden) return;
      const stage = stageRef.value;
      if (!stage) return;
      const active = getDeepActiveElement();
      if (!active || !stage.contains(active) || isElementInHiddenStageChrome(active)) {
        stage.focus?.();
      }
    };
    syncFocus();
    void nextTick(syncFocus);
  },
);

watch(
  () => galSessionState.open,
  (isOpen, wasOpen) => {
    if (isOpen && !wasOpen) {
      previousFocusedEl = getDeepActiveElement();
      attachKeyListener();
      void nextTick(() => {
        stageRef.value?.focus?.();
      });
    } else if (!isOpen && wasOpen) {
      prepDrawerTriggerEl = null;
      historyDrawerTriggerEl = null;
      closeGalPrepDrawer();
      detachKeyListener();
      clearPrevImageTimer();
      scriptPromptAttention.value = false;
      restorePreviousFocus();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  prepDrawerTriggerEl = null;
  historyDrawerTriggerEl = null;
  detachKeyListener();
  clearPrevImageTimer();
  if (scriptAttentionTimer !== null) {
    clearTimeout(scriptAttentionTimer);
    scriptAttentionTimer = null;
  }
  restorePreviousFocus();
});
</script>

<template>
  <div
    v-if="galSessionState.open"
    ref="stageRef"
    class="ink-gal-stage"
    :class="{
      'ink-gal-stage--ui-hidden': galSessionState.uiHidden,
      'ink-gal-stage--fit-cover': galSessionState.imageFit === 'cover',
      'ink-gal-stage--fit-contain': galSessionState.imageFit === 'contain',
      'ink-gal-stage--no-image': !galSessionState.displayedImagePath,
    }"
    role="dialog"
    aria-modal="true"
    aria-label="GAL 沉浸舞台"
    tabindex="-1"
    data-ink-gal-stage
    :data-ink-gal-mode="galSessionState.playMode"
    :data-ink-gal-status="galSessionState.status"
    :data-ink-gal-fit="galSessionState.imageFit"
    @click="handleCanvasAdvance"
  >
    <!-- Ambient Blurred Backdrop -->
    <div class="ink-gal-ambient" aria-hidden="true">
      <img
        v-if="galSessionState.displayedImagePath"
        class="ink-gal-ambient-img"
        :src="galSessionState.displayedImagePath"
        alt=""
      />
      <div class="ink-gal-ambient-scrim" />
    </div>

    <!-- Top Wake Zone When UI Is Hidden -->
    <div
      v-if="galSessionState.uiHidden"
      class="ink-gal-wake-zone"
      data-ink-gal-wake-zone
      @click.stop="toggleGalUiHidden(false)"
    />

    <!-- Top Floating Control Bar -->
    <header
      ref="topbarRef"
      class="ink-gal-topbar"
      :class="{ 'ink-gal-topbar--hidden': galSessionState.uiHidden }"
      :inert="isBackgroundInert"
      :aria-hidden="isBackgroundInert ? 'true' : undefined"
      data-ink-gal-topbar
      @click.stop
    >
      <div class="ink-gal-topbar-left">
        <span class="ink-gal-pill ink-gal-pill--floor" data-ink-gal-floor-pill>
          {{ floorLabel }}
        </span>

        <div class="ink-gal-floor-nav">
          <button
            type="button"
            class="ink-gal-icon-btn"
            :disabled="!galCanPrevFloor"
            title="上一楼"
            aria-label="上一楼"
            data-ink-action="gal-prev-floor"
            @click="handleAdjacentFloor('prev')"
          >
            <SvgIcon name="chevron-left" :size="15" />
          </button>
          <button
            type="button"
            class="ink-gal-icon-btn"
            :disabled="!galCanNextFloor"
            title="下一楼"
            aria-label="下一楼"
            data-ink-action="gal-next-floor"
            @click="handleAdjacentFloor('next')"
          >
            <SvgIcon name="chevron-right" :size="15" />
          </button>
        </div>

        <span
          v-if="beatPillLabel"
          class="ink-gal-pill ink-gal-pill--beat"
          data-ink-gal-beat-pill
        >
          {{ beatPillLabel }}
        </span>
      </div>

      <!-- Center: Beat Scrubber Timeline -->
      <nav
        v-if="beats.length > 0"
        class="ink-gal-scrubber"
        aria-label="分幕时间轴"
        data-ink-gal-scrubber
      >
        <button
          v-for="beat in beats"
          :key="beat.id"
          type="button"
          class="ink-gal-scrubber-node"
          :class="{
            'ink-gal-scrubber-node--active': galSessionState.displayedBeatIndex === beat.index,
            'ink-gal-scrubber-node--passed':
              galSessionState.displayedBeatIndex > beat.index,
          }"
          :title="beatTooltip(beat)"
          :aria-label="beatTooltip(beat)"
          :aria-current="galSessionState.displayedBeatIndex === beat.index ? 'step' : undefined"
          :data-ink-gal-beat-node="beat.index"
          @click="handleJumpBeat(beat.index)"
        >
          <span class="ink-gal-scrubber-dot" />
          <span class="ink-gal-scrubber-label">{{ beat.index + 1 }}</span>
        </button>
      </nav>

      <!-- Right: Mode, Rate, Fit, History, Hide UI, Exit -->
      <div class="ink-gal-topbar-right">
        <div class="ink-gal-mode-switch" role="radiogroup" aria-label="演出模式">
          <button
            type="button"
            class="ink-gal-seg-btn"
            :class="{
              'ink-gal-seg-btn--active': isVoiceMode,
              'ink-gal-seg-btn--disabled': !isTtsEnabled,
            }"
            :aria-pressed="isVoiceMode ? 'true' : 'false'"
            :aria-disabled="!isTtsEnabled ? 'true' : 'false'"
            :title="isTtsEnabled ? '有声演出' : '全局语音已关闭'"
            data-ink-gal-mode-btn="voice"
            @click="handleSwitchPlayMode('voice')"
          >
            有声演出
          </button>
          <button
            type="button"
            class="ink-gal-seg-btn"
            :class="{ 'ink-gal-seg-btn--active': !isVoiceMode }"
            :aria-pressed="!isVoiceMode ? 'true' : 'false'"
            title="静音阅读"
            data-ink-gal-mode-btn="read"
            @click="handleSwitchPlayMode('read')"
          >
            静音阅读
          </button>
        </div>

        <button
          type="button"
          class="ink-gal-chip-btn ink-gal-chip-btn--mono"
          title="切换播放倍速"
          aria-label="切换播放倍速"
          data-ink-action="gal-cycle-rate"
          @click="handleCycleRate"
        >
          {{ rateLabel }}
        </button>

        <button
          type="button"
          class="ink-gal-chip-btn"
          :title="imageFitLabel"
          :aria-label="imageFitLabel"
          data-ink-action="gal-toggle-fit"
          @click="toggleGalImageFit()"
        >
          <SvgIcon :name="galSessionState.imageFit === 'contain' ? 'expand' : 'minimize-2'" :size="13" />
          <span>{{ imageFitLabel }}</span>
        </button>

        <button
          type="button"
          class="ink-gal-chip-btn ink-gal-prep-entry-btn"
          :class="{
            'ink-gal-chip-btn--active': galDirectorState.drawerOpen,
            'ink-gal-prep-entry-btn--busy': isPrepBusy,
          }"
          :title="isPrepBusy ? '备场中…' : '导演备场'"
          :aria-label="isPrepBusy ? '备场中…' : '导演备场'"
          :aria-pressed="galDirectorState.drawerOpen ? 'true' : 'false'"
          data-ink-action="gal-open-prep"
          @click="handleOpenPrepDrawer(false, $event)"
        >
          <span v-if="isPrepBusy" class="ink-gal-prep-busy-dot" aria-hidden="true" />
          <SvgIcon v-else name="film" :size="13" />
          <span>{{ isPrepBusy ? '备场中…' : '导演备场' }}</span>
        </button>

        <button
          type="button"
          class="ink-gal-icon-btn"
          :class="{ 'ink-gal-icon-btn--active': galSessionState.historyOpen }"
          title="剧情回看"
          aria-label="剧情回看"
          :aria-pressed="galSessionState.historyOpen ? 'true' : 'false'"
          data-ink-action="gal-toggle-history"
          @click="handleToggleHistory($event)"
        >
          <SvgIcon name="book" :size="15" />
        </button>

        <button
          type="button"
          class="ink-gal-icon-btn"
          title="隐藏界面"
          aria-label="隐藏界面"
          data-ink-action="gal-hide-ui"
          @click="toggleGalUiHidden(true)"
        >
          <SvgIcon name="eye-off" :size="15" />
        </button>

        <button
          type="button"
          class="ink-gal-icon-btn ink-gal-icon-btn--close"
          title="退出舞台"
          aria-label="退出舞台"
          data-ink-action="gal-close"
          @click="closeGalStage()"
        >
          <SvgIcon name="close" :size="16" />
        </button>
      </div>
    </header>

    <!-- Main Visual Stage Viewport -->
    <main
      class="ink-gal-canvas"
      :inert="isBackgroundInert"
      :aria-hidden="isBackgroundInert ? 'true' : undefined"
      data-ink-gal-canvas
    >
      <!-- Dual-Layer CG Crossfade Frame -->
      <div
        v-if="galSessionState.displayedImagePath || galSessionState.previousImagePath"
        class="ink-gal-cg-frame"
        :class="`ink-gal-cg-frame--${galSessionState.imageFit}`"
        data-ink-gal-cg-frame
      >
        <img
          v-if="
            galSessionState.previousImagePath &&
            galSessionState.previousImagePath !== galSessionState.displayedImagePath
          "
          :key="galSessionState.previousImagePath"
          class="ink-gal-cg-img ink-gal-cg-img--prev"
          :src="galSessionState.previousImagePath"
          alt=""
          aria-hidden="true"
          data-ink-gal-prev-img
          @animationend="handlePrevImageFadeEnd"
        />
        <img
          v-if="galSessionState.displayedImagePath"
          :key="galSessionState.displayedImagePath"
          class="ink-gal-cg-img ink-gal-cg-img--curr"
          :src="galSessionState.displayedImagePath"
          :alt="beatPillLabel || '剧情画面'"
          data-ink-gal-curr-img
        />
      </div>

      <!-- Whole-Floor No-Image Hint -->
      <div
        v-else-if="showWholeFloorNoImage"
        class="ink-gal-empty-notice"
        :class="{ 'ink-gal-empty-notice--hidden': galSessionState.uiHidden }"
        :inert="galSessionState.uiHidden"
        :aria-hidden="galSessionState.uiHidden ? 'true' : undefined"
        data-ink-gal-no-image-hint
      >
        <span class="ink-gal-empty-icon" aria-hidden="true">
          <SvgIcon name="image" :size="24" />
        </span>
        <p class="ink-gal-empty-text">
          本楼暂无插画，当前以纯文本与配音模式呈现；在绘本中划词配图后将自动按剧情切幕
        </p>
        <button
          type="button"
          class="ink-gal-action-btn ink-gal-action-btn--primary"
          data-ink-action="gal-empty-open-prep"
          @click.stop="handleOpenPrepDrawer(true, $event)"
        >
          <SvgIcon name="sparkles" :size="14" />
          <span>AI 自动分幕备场</span>
        </button>
      </div>

      <!-- Prologue No-Image Hint -->
      <div
        v-else-if="showPrologueNoImage"
        class="ink-gal-empty-notice ink-gal-empty-notice--prologue"
        data-ink-gal-prologue-hint
      >
        <span class="ink-gal-empty-icon" aria-hidden="true">
          <SvgIcon name="sparkles" :size="22" />
        </span>
        <p class="ink-gal-empty-text">
          开场序幕 · 剧情推进至关键片段后将自动切入画面
        </p>
      </div>

      <!-- Image Load Error Banner -->
      <div
        v-if="galSessionState.imageError"
        class="ink-gal-image-error"
        role="alert"
        data-ink-gal-image-error
        @click.stop
      >
        <div class="ink-gal-image-error-msg">
          <SvgIcon name="alert" :size="16" />
          <span>{{ galSessionState.imageError }}</span>
        </div>
        <div class="ink-gal-image-error-actions">
          <button
            type="button"
            class="ink-gal-action-btn ink-gal-action-btn--primary"
            data-ink-action="gal-retry-image"
            @click="handleRetryImage"
          >
            <SvgIcon name="refresh" :size="13" />
            <span>重试加载</span>
          </button>
          <button
            type="button"
            class="ink-gal-action-btn"
            data-ink-action="gal-continue-no-image"
            @click="handleContinueWithoutImage"
          >
            <span>纯文字继续</span>
          </button>
        </div>
      </div>
    </main>

    <!-- Bottom Classic Galgame Dialogue Area -->
    <section
      ref="dialogueDockRef"
      class="ink-gal-dialogue-dock"
      :class="{ 'ink-gal-dialogue-dock--hidden': galSessionState.uiHidden }"
      :inert="isBackgroundInert"
      :aria-hidden="isBackgroundInert ? 'true' : undefined"
      aria-label="对白字幕区"
      data-ink-gal-dialogue-dock
    >
      <!-- Missing / Stale Voice Script Guidance -->
      <div
        v-if="showMissingScriptBanner"
        class="ink-gal-script-guide"
        :class="{ 'ink-gal-script-guide--attention': scriptPromptAttention }"
        data-ink-gal-script-guide
        @click.stop
      >
        <span class="ink-gal-script-guide-text">
          <SvgIcon name="sparkles" :size="14" />
          <span>
            {{
              timeline?.isScriptStale
                ? '正文已变化，重新生成剧本后即可继续有声演出'
                : '本楼尚未生成配音剧本，可立即建本并开始有声演出'
            }}
          </span>
        </span>
        <div class="ink-gal-script-guide-actions">
          <button
            type="button"
            class="ink-gal-action-btn ink-gal-action-btn--primary"
            :disabled="isBuildingScript"
            :aria-busy="galSessionState.buildingScriptMode === 'rule' ? 'true' : undefined"
            data-ink-action="gal-build-rule"
            @click="handleBuildAndPlay('rule')"
          >
            <span
              v-if="galSessionState.buildingScriptMode === 'rule'"
              class="ink-spinner ink-gal-btn-spinner"
              aria-hidden="true"
            />
            <span>
              {{ galSessionState.buildingScriptMode === 'rule' ? '规则建本中…' : '规则建本并播放' }}
            </span>
          </button>
          <button
            type="button"
            class="ink-gal-action-btn"
            :disabled="isBuildingScript"
            :aria-busy="galSessionState.buildingScriptMode === 'director' ? 'true' : undefined"
            data-ink-action="gal-build-director"
            @click="handleBuildAndPlay('director')"
          >
            <span
              v-if="galSessionState.buildingScriptMode === 'director'"
              class="ink-spinner ink-gal-btn-spinner"
              aria-hidden="true"
            />
            <span>
              {{ galSessionState.buildingScriptMode === 'director' ? '导演建本中…' : '导演建本并播放' }}
            </span>
          </button>
        </div>
      </div>

      <!-- Boundary / Runtime Error Banner -->
      <div
        v-if="galSessionState.errorMessage && !galSessionState.imageError"
        class="ink-gal-inline-error"
        role="alert"
        data-ink-gal-error
        @click.stop
      >
        <SvgIcon name="alert" :size="14" />
        <span>{{ galSessionState.errorMessage }}</span>
      </div>

      <!-- Dialogue Box -->
      <div class="ink-gal-dialogue-box" data-ink-gal-dialogue-box>
        <div class="ink-gal-dialogue-body">
          <!-- Optional Character Portrait -->
          <div
            v-if="currentAvatarSrc"
            class="ink-gal-avatar"
            data-ink-gal-avatar
          >
            <img
              class="ink-gal-avatar-img"
              :src="currentAvatarSrc"
              :alt="currentLine?.speakerLabel || '角色头像'"
              @error="markAvatarBroken(currentAvatarSrc)"
            />
          </div>

          <div class="ink-gal-dialogue-content">
            <!-- Speaker Plate & Meta Row -->
            <div class="ink-gal-speaker-row">
              <div class="ink-gal-speaker-left">
                <template v-if="currentLine">
                  <span
                    v-if="currentLine.segment.kind === 'narration'"
                    class="ink-gal-narration-tag"
                    data-ink-gal-speaker
                  >
                    旁白
                  </span>
                  <template v-else>
                    <span class="ink-gal-speaker-name" data-ink-gal-speaker>
                      {{ currentLine.speakerLabel }}
                    </span>
                    <span
                      v-if="currentLine.segment.kind === 'thought'"
                      class="ink-gal-thought-tag"
                      data-ink-gal-thought-tag
                    >
                      内心独白
                    </span>
                  </template>

                  <span
                    v-if="currentEmotionLabel"
                    class="ink-gal-emotion-badge"
                    data-ink-gal-emotion
                  >
                    {{ currentEmotionLabel }}
                  </span>

                  <span
                    v-if="currentLine.segment.direction"
                    class="ink-gal-direction"
                    :title="currentLine.segment.direction"
                    data-ink-gal-direction
                  >
                    {{ currentLine.segment.direction }}
                  </span>
                </template>
              </div>

              <div class="ink-gal-speaker-right">
                <span
                  v-if="isBuffering"
                  class="ink-gal-buffering"
                  data-ink-gal-buffering
                >
                  <span class="ink-gal-buffering-dot" aria-hidden="true" />
                  <span>{{ bufferingText }}</span>
                </span>
                <span
                  v-else-if="galSessionState.status === 'ended'"
                  class="ink-gal-end-badge"
                  data-ink-gal-ended-badge
                >
                  {{ galCanNextFloor ? '已放映至本楼末尾' : '已放映至本楼末尾 · 下一楼暂无可放映内容' }}
                </span>
              </div>
            </div>

            <!-- Spoken Line Text (60fps Karaoke in Voice Mode) -->
            <div
              class="ink-gal-text"
              :class="{
                'ink-gal-text--narration': currentLine?.segment.kind === 'narration',
                'ink-gal-text--thought': currentLine?.segment.kind === 'thought',
              }"
              data-ink-gal-text
            >
              <KaraokeText
                v-if="currentLine"
                :text="currentLine.segment.spokenText"
                :active="isKaraokeActive"
              />
            </div>
          </div>
        </div>

        <!-- Bottom Compact Transport Bar -->
        <div class="ink-gal-controls" data-ink-gal-controls @click.stop>
          <div class="ink-gal-transport">
            <button
              type="button"
              class="ink-gal-ctrl-btn"
              :disabled="!canPrevBeat"
              title="上一幕"
              aria-label="上一幕"
              data-ink-action="gal-prev-beat"
              @click="handlePrevBeat"
            >
              <SvgIcon name="skip-back" :size="14" />
              <span class="ink-gal-ctrl-label">上一幕</span>
            </button>

            <button
              type="button"
              class="ink-gal-ctrl-btn"
              :disabled="!canPrevLine"
              title="上一句"
              aria-label="上一句"
              data-ink-action="gal-prev-line"
              @click="handlePrevLine"
            >
              <SvgIcon name="chevron-left" :size="15" />
              <span class="ink-gal-ctrl-label">上一句</span>
            </button>

            <button
              type="button"
              class="ink-gal-play-btn"
              :class="{ 'ink-gal-play-btn--playing': isPlaying }"
              :title="isPlaying ? '暂停' : '播放'"
              :aria-label="isPlaying ? '暂停' : '播放'"
              data-ink-action="gal-play-pause"
              @click="handlePlayPause"
            >
              <SvgIcon :name="isPlaying ? 'pause' : 'play'" :size="15" />
            </button>

            <button
              type="button"
              class="ink-gal-ctrl-btn"
              :disabled="lines.length === 0"
              title="下一句"
              aria-label="下一句"
              data-ink-action="gal-next-line"
              @click="handleAdvanceLine"
            >
              <span class="ink-gal-ctrl-label">下一句</span>
              <SvgIcon name="chevron-right" :size="15" />
            </button>

            <button
              type="button"
              class="ink-gal-ctrl-btn"
              :disabled="!canNextBeat"
              title="下一幕"
              aria-label="下一幕"
              data-ink-action="gal-next-beat"
              @click="handleNextBeat"
            >
              <span class="ink-gal-ctrl-label">下一幕</span>
              <SvgIcon name="skip-forward" :size="14" />
            </button>
          </div>

          <div class="ink-gal-toggles">
            <button
              type="button"
              class="ink-gal-toggle-pill"
              :class="{ 'ink-gal-toggle-pill--active': galSessionState.autoAdvance }"
              title="自动推进"
              aria-label="自动推进"
              :aria-pressed="galSessionState.autoAdvance ? 'true' : 'false'"
              data-ink-action="gal-auto-advance"
              @click="toggleGalAutoAdvance()"
            >
              自动推进
            </button>

            <button
              type="button"
              class="ink-gal-toggle-pill"
              :class="{ 'ink-gal-toggle-pill--active': galSessionState.autoContinueNextFloor }"
              title="自动连播下一楼"
              aria-label="自动连播下一楼"
              :aria-pressed="galSessionState.autoContinueNextFloor ? 'true' : 'false'"
              data-ink-action="gal-auto-continue"
              @click="toggleGalAutoContinueNextFloor()"
            >
              自动连播下一楼
            </button>

            <span class="ink-gal-progress" data-ink-gal-progress>
              {{ lines.length > 0 ? `${galSessionState.currentLineIndex + 1} / ${lines.length}` : '0 / 0' }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Hidden UI Recovery Button -->
    <button
      v-if="galSessionState.uiHidden"
      type="button"
      class="ink-gal-restore-ui-btn"
      :inert="isAnyDrawerOpen"
      :aria-hidden="isAnyDrawerOpen ? 'true' : undefined"
      title="显示界面"
      aria-label="显示界面"
      data-ink-action="gal-show-ui"
      @click.stop="toggleGalUiHidden(false)"
    >
      <SvgIcon name="eye" :size="14" />
      <span>显示界面</span>
    </button>

    <!-- Backlog / History Drawer -->
    <aside
      v-if="galSessionState.historyOpen"
      ref="historyDrawerRef"
      class="ink-gal-history"
      role="region"
      aria-label="剧情回看"
      tabindex="-1"
      data-ink-gal-history
      @click.stop
    >
      <div class="ink-gal-history-head">
        <div class="ink-gal-history-title">
          <SvgIcon name="book" :size="15" />
          <span>剧情回看</span>
          <span class="ink-gal-history-count">{{ lines.length }} 句</span>
        </div>
        <button
          type="button"
          class="ink-gal-icon-btn"
          title="关闭回看"
          aria-label="关闭回看"
          data-ink-action="gal-close-history"
          @click="toggleGalHistory(false)"
        >
          <SvgIcon name="close" :size="15" />
        </button>
      </div>

      <div class="ink-gal-history-list">
        <template v-for="line in lines" :key="line.segment.id">
          <div
            v-if="beatHeaderForLine(line)"
            class="ink-gal-history-beat-divider"
            data-ink-gal-history-beat
          >
            {{ beatHeaderForLine(line) }}
          </div>
          <button
            type="button"
            class="ink-gal-history-item"
            :class="{
              'ink-gal-history-item--active': line.index === galSessionState.currentLineIndex,
            }"
            :data-ink-gal-history-line="line.index"
            @click="handleHistorySelect(line.index)"
          >
            <div class="ink-gal-history-item-meta">
              <span class="ink-gal-history-speaker">{{ line.speakerLabel }}</span>
              <span
                v-if="line.segment.kind === 'thought'"
                class="ink-gal-history-tag"
              >
                内心独白
              </span>
              <span class="ink-gal-history-idx">#{{ line.index + 1 }}</span>
            </div>
            <p class="ink-gal-history-text">{{ line.segment.spokenText }}</p>
          </button>
        </template>
      </div>
    </aside>

    <!-- Director Prep & Cut Editor Drawer -->
    <GalPrepDrawer @start-show="handleStartGalShow" />
  </div>
</template>
