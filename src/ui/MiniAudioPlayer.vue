<script setup lang="ts">
import { computed } from 'vue';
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
import { openVoiceWorkbench, voiceWorkbenchState } from './voiceWorkbenchState';

const toast = useToast();

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

const isVisible = computed(() => audioPlayerState.status !== 'idle' && !voiceWorkbenchState.open);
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
    class="ink-mini-player"
    :class="{
      'ink-mini-player--error': isError,
      'ink-mini-player--blocked': audioPlayerState.autoplayBlocked,
    }"
    role="region"
    aria-label="语音播放器"
    data-ink-mini-player
    :data-ink-player-status="audioPlayerState.status"
  >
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

    <!-- Top Info Row: Speaker, Emotion, Subtitle, Jump -->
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
        v-if="canJumpToFloor"
        type="button"
        class="ink-mp-icon-btn"
        title="打开配音工作台"
        aria-label="打开配音工作台"
        data-ink-action="player-open-workbench"
        @click="handleOpenWorkbench"
      >
        <SvgIcon name="headphones" :size="14" />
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
  </aside>
</template>
