<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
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
import { MissingVoiceScriptError } from '../state/voicePipeline';
import { SvgIcon, useToast } from './components';
import { jumpToChatMessage } from './studioState';
import { closeSettings, formatSpeechEmotionLabel } from './uiState';
import {
  openVoiceWorkbench,
  setMiniPlayerPosition,
  setMiniPlayerView,
  voiceWorkbenchState,
  type MiniPlayerViewMode,
} from './voiceWorkbenchState';

const toast = useToast();

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

const playerRef = ref<HTMLElement | null>(null);
const viewportSize = ref({ w: 1280, h: 800 });
const measuredBox = ref<{ mode: MiniPlayerViewMode; w: number; h: number } | null>(null);
const isDragging = ref(false);

const isVisible = computed(() => audioPlayerState.status !== 'idle' && !voiceWorkbenchState.open);
const isButtonMode = computed(() => voiceWorkbenchState.miniPlayerView === 'button');
const isPlaying = computed(() => audioPlayerState.status === 'playing');
const isLoading = computed(() => audioPlayerState.status === 'loading');
const isError = computed(() => audioPlayerState.status === 'error');

const speakerLabel = computed(() => {
  const speaker = audioPlayerState.currentSpeaker?.trim();
  if (!speaker) return '语音播报';
  return speaker === 'narrator' ? '旁白' : speaker;
});

const emotionLabel = computed(() => formatSpeechEmotionLabel(audioPlayerState.currentEmotion));

const canPrev = computed(() => audioPlayerState.currentIndex > 0);
const canNext = computed(
  () =>
    audioPlayerState.segmentIds.length > 0 &&
    audioPlayerState.currentIndex + 1 < audioPlayerState.segmentIds.length,
);

const canJumpToFloor = computed(
  () => audioPlayerState.messageId !== null && audioPlayerState.messageId >= 0,
);

const progressPercent = computed(() => {
  const duration = audioPlayerState.duration;
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return Math.max(0, Math.min(100, (audioPlayerState.currentTime / duration) * 100));
});

const rateLabel = computed(() => {
  const r = audioPlayerState.playbackRate;
  return Number.isInteger(r) ? `${r}.0x` : `${r}x`;
});

const buttonTitle = computed(() => {
  const statusText = audioPlayerState.autoplayBlocked
    ? '自动播放已阻止'
    : isError.value
      ? '播放出错'
      : isLoading.value
        ? '合成中'
        : isPlaying.value
          ? '播放中'
          : '已暂停';
  return `${speakerLabel.value} · ${statusText}（点击展开迷你工作台，拖拽移动）`;
});

const fabDotClass = computed(() => ({
  'ink-mp-fab-dot--blocked': audioPlayerState.autoplayBlocked,
  'ink-mp-fab-dot--error': !audioPlayerState.autoplayBlocked && isError.value,
  'ink-mp-fab-dot--loading': !audioPlayerState.autoplayBlocked && !isError.value && isLoading.value,
  'ink-mp-fab-dot--playing': !audioPlayerState.autoplayBlocked && !isError.value && isPlaying.value,
}));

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

function getFallbackSize(buttonMode: boolean, vp: { w: number; h: number }): { w: number; h: number } {
  if (buttonMode) {
    return { w: 44, h: 44 };
  }
  return { w: Math.max(1, Math.min(460, vp.w - 24)), h: 132 };
}

function getEffectiveSize(vp: { w: number; h: number }): { w: number; h: number } {
  const mode = voiceWorkbenchState.miniPlayerView;
  if (measuredBox.value && measuredBox.value.mode === mode) {
    return { w: measuredBox.value.w, h: measuredBox.value.h };
  }
  return getFallbackSize(mode === 'button', vp);
}

function readElementSize(el: HTMLElement | null): { w: number; h: number } | null {
  if (!el) return null;
  if (el.offsetWidth > 0 && el.offsetHeight > 0) {
    return { w: el.offsetWidth, h: el.offsetHeight };
  }
  const rect = el.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    return { w: Math.ceil(rect.width), h: Math.ceil(rect.height) };
  }
  return null;
}

function measurePlayerSize(): void {
  const size = readElementSize(playerRef.value);
  if (size) {
    measuredBox.value = {
      mode: voiceWorkbenchState.miniPlayerView,
      w: size.w,
      h: size.h,
    };
  } else {
    measuredBox.value = null;
  }
}

function syncViewport(): void {
  viewportSize.value = readViewport();
  measurePlayerSize();
}

const playerInlineStyle = computed<Record<string, string>>(() => {
  const saved = voiceWorkbenchState.miniPlayerPosition;
  if (!saved) return {} as Record<string, string>;
  const vp = viewportSize.value;
  const size = getEffectiveSize(vp);
  const maxLeft = Math.max(8, vp.w - size.w - 8);
  const maxTop = Math.max(8, vp.h - size.h - 8);
  const left = Math.round(clamp(saved.left, 8, maxLeft));
  const top = Math.round(clamp(saved.top, 8, maxTop));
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
let suppressNextClick = false;
let suppressClickTimer: ReturnType<typeof setTimeout> | null = null;
let resizeObserver: ResizeObserver | null = null;

function clearSuppressClickTimer(): void {
  if (suppressClickTimer !== null) {
    clearTimeout(suppressClickTimer);
    suppressClickTimer = null;
  }
}

function detachWindowDragListeners(): void {
  if (typeof window === 'undefined') return;
  window.removeEventListener('pointermove', handleWindowPointerMove);
  window.removeEventListener('pointerup', handleWindowPointerUp);
  window.removeEventListener('pointercancel', handleWindowPointerUp);
}

function attachWindowDragListeners(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('pointermove', handleWindowPointerMove);
  window.addEventListener('pointerup', handleWindowPointerUp);
  window.addEventListener('pointercancel', handleWindowPointerUp);
}

function disconnectResizeObserver(): void {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
}

function observePlayerElement(el: HTMLElement | null): void {
  disconnectResizeObserver();
  if (!el || typeof ResizeObserver === 'undefined') return;
  resizeObserver = new ResizeObserver(() => {
    measurePlayerSize();
  });
  resizeObserver.observe(el);
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('button, input, textarea, a, [role="button"], [role="combobox"]'));
}

function handlePointerDown(event: PointerEvent): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  if (!isButtonMode.value && isInteractiveTarget(event.target)) return;
  const el = playerRef.value;
  if (!el) return;

  detachWindowDragListeners();
  clearSuppressClickTimer();
  suppressNextClick = false;

  const vp = readViewport();
  viewportSize.value = vp;
  const rect = el.getBoundingClientRect();
  const hasRectPos =
    Number.isFinite(rect.left) &&
    Number.isFinite(rect.top) &&
    (rect.width > 0 || rect.height > 0 || rect.left !== 0 || rect.top !== 0);
  const size = readElementSize(el) ?? getFallbackSize(isButtonMode.value, vp);
  const saved = voiceWorkbenchState.miniPlayerPosition;
  const defaultLeft = isButtonMode.value
    ? Math.max(8, vp.w - size.w - 20)
    : Math.max(8, Math.round((vp.w - size.w) / 2));
  const defaultTop = Math.max(8, vp.h - size.h - (isButtonMode.value ? 74 : 68));
  const initLeft = hasRectPos
    ? rect.left
    : saved
      ? clamp(saved.left, 8, Math.max(8, vp.w - size.w - 8))
      : defaultLeft;
  const initTop = hasRectPos
    ? rect.top
    : saved
      ? clamp(saved.top, 8, Math.max(8, vp.h - size.h - 8))
      : defaultTop;

  dragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    initLeft,
    initTop,
    moved: false,
  };
  attachWindowDragListeners();
}

function handleWindowPointerMove(event: PointerEvent): void {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const dx = event.clientX - dragState.startX;
  const dy = event.clientY - dragState.startY;
  if (!dragState.moved && Math.abs(dx) <= 4 && Math.abs(dy) <= 4) return;
  dragState.moved = true;
  isDragging.value = true;
  const vp = readViewport();
  viewportSize.value = vp;
  const size = readElementSize(playerRef.value) ?? getFallbackSize(isButtonMode.value, vp);
  const nextLeft = Math.round(clamp(dragState.initLeft + dx, 8, Math.max(8, vp.w - size.w - 8)));
  const nextTop = Math.round(clamp(dragState.initTop + dy, 8, Math.max(8, vp.h - size.h - 8)));
  voiceWorkbenchState.miniPlayerPosition = { left: nextLeft, top: nextTop };
}

function handleWindowPointerUp(event: PointerEvent): void {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const moved = dragState.moved;
  dragState = null;
  isDragging.value = false;
  detachWindowDragListeners();
  if (moved) {
    suppressNextClick = true;
    clearSuppressClickTimer();
    suppressClickTimer = setTimeout(() => {
      suppressNextClick = false;
      suppressClickTimer = null;
    }, 0);
    if (voiceWorkbenchState.miniPlayerPosition) {
      setMiniPlayerPosition(voiceWorkbenchState.miniPlayerPosition);
    }
  }
}

function handleExpandMini(): void {
  if (suppressNextClick) {
    suppressNextClick = false;
    clearSuppressClickTimer();
    return;
  }
  setMiniPlayerView('mini');
}

function handleMinimizeToButton(): void {
  setMiniPlayerView('button');
}

watch(playerRef, (el) => {
  observePlayerElement(el);
  if (el) {
    measurePlayerSize();
  } else {
    measuredBox.value = null;
  }
});

watch(
  () =>
    [
      voiceWorkbenchState.miniPlayerView,
      isVisible.value,
      isError.value,
      audioPlayerState.autoplayBlocked,
    ] as const,
  async () => {
    viewportSize.value = readViewport();
    await nextTick();
    measurePlayerSize();
  },
);

onMounted(() => {
  observePlayerElement(playerRef.value);
  syncViewport();
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', syncViewport);
  }
});

onBeforeUnmount(() => {
  detachWindowDragListeners();
  disconnectResizeObserver();
  clearSuppressClickTimer();
  suppressNextClick = false;
  dragState = null;
  isDragging.value = false;
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', syncViewport);
  }
});

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

async function safeResume(): Promise<void> {
  try {
    await resume();
  } catch (error) {
    if (error instanceof MissingVoiceScriptError) {
      toast.info(error.message);
      return;
    }
    if (!(error instanceof Error && error.name === 'AbortError')) {
      toast.error(`继续播放失败：${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

function handleTogglePlay(): void {
  if (audioPlayerState.status === 'playing' || audioPlayerState.status === 'loading') {
    pause();
    return;
  }
  if (audioPlayerState.status === 'paused') {
    void safeResume();
  }
}

function handleResumeAutoplay(): void {
  void safeResume();
}

function handlePrev(): void {
  if (!canPrev.value) return;
  void prev();
}

function handleNext(): void {
  if (!canNext.value) return;
  void next();
}

function handleSeekInput(event: Event): void {
  const input = event.target as HTMLInputElement;
  const val = Number(input.value);
  if (Number.isFinite(val)) {
    seek(val);
  }
}

function handleCycleRate(): void {
  const current = audioPlayerState.playbackRate;
  const idx = PLAYBACK_RATES.findIndex((rate) => Math.abs(rate - current) < 0.01);
  const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length] ?? 1;
  setPlaybackRate(nextRate);
}

function handleJumpToFloor(): void {
  if (!canJumpToFloor.value || audioPlayerState.messageId === null) return;
  closeSettings();
  if (!jumpToChatMessage(audioPlayerState.messageId)) {
    toast.info('当前页面未找到对应楼层');
  }
}

function handleOpenWorkbench(): void {
  if (!canJumpToFloor.value || audioPlayerState.messageId === null) return;
  closeSettings();
  if (!openVoiceWorkbench(audioPlayerState.messageId)) {
    toast.info('当前页面未找到对应楼层');
  }
}

function handleStop(): void {
  stop();
}
</script>

<template>
  <aside
    v-if="isVisible"
    ref="playerRef"
    class="ink-mini-player"
    :class="{
      'ink-mini-player--button': isButtonMode,
      'ink-mini-player--positioned': voiceWorkbenchState.miniPlayerPosition !== null,
      'ink-mini-player--dragging': isDragging,
      'ink-mini-player--error': isError,
      'ink-mini-player--blocked': audioPlayerState.autoplayBlocked,
    }"
    :style="playerInlineStyle"
    role="region"
    aria-label="语音播放器"
    data-ink-mini-player
    :data-ink-mini-player-mode="voiceWorkbenchState.miniPlayerView"
    :data-ink-player-status="audioPlayerState.status"
    @pointerdown="handlePointerDown"
  >
    <!-- Pure Button (Minimized) Mode -->
    <button
      v-if="isButtonMode"
      type="button"
      class="ink-mp-fab-btn"
      :title="buttonTitle"
      :aria-label="buttonTitle"
      data-ink-action="player-expand-mini"
      @click="handleExpandMini"
    >
      <SvgIcon :name="isPlaying ? 'volume-2' : 'headphones'" :size="18" />
      <span class="ink-mp-fab-dot" :class="fabDotClass" aria-hidden="true" />
    </button>

    <!-- Mini Workbench Mode -->
    <template v-else>
      <!-- Autoplay Blocked Prompt -->
      <button
        v-if="audioPlayerState.autoplayBlocked"
        type="button"
        class="ink-mp-banner ink-mp-banner--warning"
        data-ink-autoplay-blocked
        @click="handleResumeAutoplay"
      >
        <SvgIcon name="volume-2" :size="14" />
        <span>浏览器已阻止自动播放，点击继续播放</span>
      </button>

      <!-- Error Banner -->
      <div
        v-else-if="isError"
        class="ink-mp-banner ink-mp-banner--danger"
        data-ink-player-error
      >
        <SvgIcon name="alert" :size="14" />
        <span>{{ audioPlayerState.errorMessage || '音频播放失败' }}</span>
      </div>

      <!-- Top Info Row: Speaker, Emotion, Subtitle, Actions -->
      <div class="ink-mp-header">
        <div class="ink-mp-meta">
          <span class="ink-mp-speaker" data-ink-player-speaker>{{ speakerLabel }}</span>
          <span class="ink-mp-emotion" data-ink-player-emotion>{{ emotionLabel }}</span>
          <span
            v-if="audioPlayerState.segmentIds.length > 0"
            class="ink-mp-index"
            data-ink-player-index
          >
            {{ audioPlayerState.currentIndex + 1 }}/{{ audioPlayerState.segmentIds.length }}
          </span>
        </div>

        <div class="ink-mp-subtitle-wrap">
          <span
            class="ink-mp-subtitle"
            :title="audioPlayerState.currentText"
            data-ink-player-subtitle
          >
            {{ audioPlayerState.currentText || (isLoading ? '正在合成音频…' : '准备播报') }}
          </span>
        </div>

        <button
          type="button"
          class="ink-mp-icon-btn"
          title="最小化为纯按钮"
          aria-label="最小化为纯按钮"
          data-ink-action="player-minimize-button"
          @click="handleMinimizeToButton"
        >
          <SvgIcon name="minimize-2" :size="14" />
        </button>

        <button
          v-if="canJumpToFloor"
          type="button"
          class="ink-mp-icon-btn"
          title="展开完整工作台"
          aria-label="展开完整工作台"
          data-ink-action="player-open-workbench"
          @click="handleOpenWorkbench"
        >
          <SvgIcon name="expand" :size="14" />
        </button>

        <button
          v-if="canJumpToFloor"
          type="button"
          class="ink-mp-icon-btn"
          title="定位到原楼层"
          aria-label="定位到原楼层"
          data-ink-action="player-jump-floor"
          @click="handleJumpToFloor"
        >
          <SvgIcon name="target" :size="14" />
        </button>
      </div>

      <!-- Progress Row -->
      <div class="ink-mp-progress-row">
        <span class="ink-mp-time" data-ink-player-time>
          {{ formatTime(audioPlayerState.currentTime) }}
        </span>
        <input
          type="range"
          class="ink-mp-range"
          min="0"
          :max="audioPlayerState.duration > 0 ? audioPlayerState.duration : 1"
          step="0.05"
          :value="audioPlayerState.currentTime"
          :disabled="audioPlayerState.duration <= 0"
          :style="{ '--ink-mp-progress': `${progressPercent}%` }"
          aria-label="播放进度"
          data-ink-player-progress
          @input="handleSeekInput"
        />
        <span class="ink-mp-time" data-ink-player-duration>
          {{ audioPlayerState.duration > 0 ? formatTime(audioPlayerState.duration) : '--:--' }}
        </span>
      </div>

      <!-- Controls Row -->
      <div class="ink-mp-controls">
        <div class="ink-mp-transport">
          <button
            type="button"
            class="ink-mp-icon-btn"
            :disabled="!canPrev"
            title="上一句"
            aria-label="上一句"
            data-ink-action="player-prev"
            @click="handlePrev"
          >
            <SvgIcon name="skip-back" :size="15" />
          </button>

          <button
            type="button"
            class="ink-mp-play-btn"
            :class="{ 'ink-mp-play-btn--loading': isLoading }"
            :title="isPlaying ? '暂停' : '播放'"
            :aria-label="isPlaying ? '暂停' : '播放'"
            data-ink-action="player-toggle"
            @click="handleTogglePlay"
          >
            <SvgIcon :name="isPlaying ? 'pause' : 'play'" :size="16" />
          </button>

          <button
            type="button"
            class="ink-mp-icon-btn"
            :disabled="!canNext"
            title="下一句"
            aria-label="下一句"
            data-ink-action="player-next"
            @click="handleNext"
          >
            <SvgIcon name="skip-forward" :size="15" />
          </button>
        </div>

        <div class="ink-mp-right-actions">
          <button
            type="button"
            class="ink-mp-rate-btn"
            title="切换播放倍速"
            aria-label="切换播放倍速"
            data-ink-action="player-rate"
            @click="handleCycleRate"
          >
            {{ rateLabel }}
          </button>

          <button
            type="button"
            class="ink-mp-icon-btn"
            title="停止并关闭播放器"
            aria-label="停止并关闭播放器"
            data-ink-action="player-stop"
            @click="handleStop"
          >
            <SvgIcon name="square" :size="13" />
          </button>
        </div>
      </div>
    </template>
  </aside>
</template>
