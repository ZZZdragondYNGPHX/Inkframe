<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import {
  SPEECH_EMOTIONS,
  type AudioCandidate,
  type SpeechEmotion,
  type SpeechSegment,
  type SpeechSegmentKind,
  type TtsReadingMode,
  type TtsScriptMode,
  type VoiceScript,
} from '../core/types';
import { audioPlayerState, pause, resume } from '../audio/player';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerAudioPath } from '../st/files';
import { getSwipeId } from '../st/storage';
import { activeChatIdRef } from '../state/settings';
import {
  deleteMessageVoiceScript,
  ensureVoiceScript,
  playMessageVoice,
  promoteAudioCandidateToServer,
  selectSegmentAudioCandidate,
  synthesizeSegmentAudio,
  updateSpeechSegment,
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
} from '../ui/components';
import type { InkSelectOption } from '../ui/components';
import { formatSpeechEmotionLabel } from '../ui/uiState';

const props = defineProps<{
  chatId: string;
  messageId: number;
  swipeId: string;
  script: VoiceScript | null;
  stale: boolean;
  expanded: boolean;
  readingMode: TtsReadingMode;
  scriptMode: TtsScriptMode;
}>();

const emit = defineEmits<{
  'toggle-expand': [];
}>();

const toast = useToast();
const { confirm } = useConfirm();

let isUnmounted = false;
onBeforeUnmount(() => {
  isUnmounted = true;
});

const KIND_LABELS: Record<SpeechSegmentKind, string> = {
  dialogue: '对白',
  narration: '旁白',
  thought: '独白',
};

const EMOTION_OPTIONS: InkSelectOption<SpeechEmotion>[] = SPEECH_EMOTIONS.map((emotion) => ({
  value: emotion,
  label: formatSpeechEmotionLabel(emotion),
}));

// ============================================================================
// Live Runtime & Playback State
// ============================================================================

const floorEntries = computed(() =>
  [...voiceRuntimeEntries.values()].filter(
    (entry) =>
      entry.chatId === props.chatId &&
      entry.messageId === props.messageId &&
      entry.swipeId === props.swipeId,
  ),
);

const isAnalyzing = computed(() =>
  floorEntries.value.some((entry) => entry.phase === 'analyzing'),
);

const floorError = computed(
  () => floorEntries.value.find((entry) => entry.phase === 'error' && !entry.segmentId)?.errorMessage ?? '',
);

function segmentRuntimeEntry(segmentId: string) {
  return floorEntries.value.find((entry) => entry.segmentId === segmentId);
}

const isCurrentFloorInPlayer = computed(
  () =>
    audioPlayerState.status !== 'idle' &&
    audioPlayerState.chatId === props.chatId &&
    audioPlayerState.messageId === props.messageId &&
    audioPlayerState.swipeId === props.swipeId,
);

const isFloorPlaying = computed(
  () => isCurrentFloorInPlayer.value && audioPlayerState.status === 'playing',
);

const isFloorPaused = computed(
  () => isCurrentFloorInPlayer.value && audioPlayerState.status === 'paused',
);

function isSegmentPlaying(segmentId: string): boolean {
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

const effectiveReadingMode = computed<TtsReadingMode>(
  () => props.readingMode,
);

const effectiveScriptMode = computed<TtsScriptMode>(
  () => props.script?.mode ?? props.scriptMode,
);

const modeBadgeText = computed(() => {
  const readText = effectiveReadingMode.value === 'gal' ? 'GAL' : '有声剧';
  const scriptText = effectiveScriptMode.value === 'director' ? 'AI 导演' : '规则';
  return `${readText} · ${scriptText}`;
});

const segments = computed<SpeechSegment[]>(() => props.script?.segments ?? []);

const readyCount = computed(() =>
  segments.value.filter(
    (seg) => Boolean(seg.selectedCandidateId && seg.candidates.some((c) => c.id === seg.selectedCandidateId)),
  ).length,
);

function selectedCandidateOf(segment: SpeechSegment): AudioCandidate | null {
  if (!segment.selectedCandidateId) return null;
  return segment.candidates.find((c) => c.id === segment.selectedCandidateId) ?? null;
}

function selectedCandidateIndex(segment: SpeechSegment): number {
  if (!segment.selectedCandidateId) return -1;
  return segment.candidates.findIndex((c) => c.id === segment.selectedCandidateId);
}

function isCancelledError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

function reportError(prefix: string, error: unknown): void {
  if (isCancelledError(error)) return;
  const message = error instanceof Error ? error.message : String(error);
  toast.error(`${prefix}：${message}`);
}

// ============================================================================
// Floor-Level Actions
// ============================================================================

async function handlePlayToggle(): Promise<void> {
  if (isFloorPlaying.value) {
    pause();
    return;
  }
  if (isFloorPaused.value) {
    await resume();
    return;
  }
  try {
    await playMessageVoice(props.messageId);
  } catch (error) {
    reportError('播放失败', error);
  }
}

async function handleDirectorRebuild(): Promise<void> {
  try {
    await ensureVoiceScript(props.messageId, {
      mode: 'director',
      forceRebuild: true,
      swipeId: props.swipeId,
    });
    toast.success('AI 语音导演重排完成');
  } catch (error) {
    reportError('AI 导演重排失败', error);
  }
}

async function handleRuleBuild(): Promise<void> {
  try {
    await ensureVoiceScript(props.messageId, {
      mode: 'rule',
      forceRebuild: true,
      swipeId: props.swipeId,
    });
  } catch (error) {
    reportError('规则切分失败', error);
  }
}

async function handleRebuildStale(): Promise<void> {
  try {
    await ensureVoiceScript(props.messageId, {
      mode: props.script?.mode ?? props.scriptMode,
      forceRebuild: true,
      swipeId: props.swipeId,
    });
    toast.success('已按当前正文重新切分配音剧本');
  } catch (error) {
    reportError('重新切分失败', error);
  }
}

async function handleDeleteScript(): Promise<void> {
  const frozen = {
    chatId: props.chatId,
    messageId: props.messageId,
    swipeId: props.swipeId,
    scriptCreatedAt: props.script?.createdAt,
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
    props.chatId !== frozen.chatId ||
    props.messageId !== frozen.messageId ||
    props.swipeId !== frozen.swipeId ||
    props.script?.createdAt !== frozen.scriptCreatedAt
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

// ============================================================================
// Segment-Level Actions & Inline Editing
// ============================================================================

interface SegmentEditDraft {
  segmentId: string;
  kind: SpeechSegmentKind;
  speaker: string;
  emotion: SpeechEmotion;
  spokenText: string;
}

const editDraft = ref<SegmentEditDraft | null>(null);
const savingSegmentId = ref<string | null>(null);

function startEditSegment(seg: SpeechSegment): void {
  editDraft.value = {
    segmentId: seg.id,
    kind: seg.kind,
    speaker: seg.speaker,
    emotion: seg.emotion,
    spokenText: seg.spokenText,
  };
}

function cancelEditSegment(): void {
  editDraft.value = null;
}

async function saveEditSegment(): Promise<void> {
  const draft = editDraft.value;
  if (!draft) return;
  const spokenText = draft.spokenText.trim();
  if (!spokenText) {
    toast.warning('朗读文本不能为空');
    return;
  }
  savingSegmentId.value = draft.segmentId;
  try {
    await updateSpeechSegment(props.messageId, props.swipeId, draft.segmentId, {
      ...(draft.kind !== 'narration' ? { speaker: draft.speaker.trim() || '角色' } : {}),
      emotion: draft.emotion,
      spokenText,
    });
    editDraft.value = null;
    toast.success('已更新语音片段');
  } catch (error) {
    reportError('更新片段失败', error);
  } finally {
    if (savingSegmentId.value === draft.segmentId) {
      savingSegmentId.value = null;
    }
  }
}

async function handlePlaySegment(seg: SpeechSegment): Promise<void> {
  try {
    await playMessageVoice(props.messageId, {
      startSegmentId: seg.id,
      ...(effectiveReadingMode.value === 'gal' && seg.kind !== 'dialogue'
        ? { readingMode: 'audiobook' }
        : {}),
    });
  } catch (error) {
    reportError('单句播放失败', error);
  }
}

async function handleRegenSegment(seg: SpeechSegment): Promise<void> {
  try {
    await synthesizeSegmentAudio(props.messageId, props.swipeId, seg.id, {
      forceRegenerate: true,
    });
    toast.success('已重新合成音频');
  } catch (error) {
    reportError('单句重配失败', error);
  }
}

async function handleStepCandidate(seg: SpeechSegment, delta: -1 | 1): Promise<void> {
  if (seg.candidates.length <= 1) return;
  const currentIdx = selectedCandidateIndex(seg);
  const baseIdx = currentIdx < 0 ? 0 : currentIdx;
  const nextIdx = (baseIdx + delta + seg.candidates.length) % seg.candidates.length;
  const nextCandidate = seg.candidates[nextIdx];
  if (!nextCandidate) return;
  try {
    await selectSegmentAudioCandidate(props.messageId, props.swipeId, seg.id, nextCandidate.id);
  } catch (error) {
    reportError('切换候选音频失败', error);
  }
}

async function handlePromoteCandidate(seg: SpeechSegment, candidate: AudioCandidate): Promise<void> {
  try {
    await promoteAudioCandidateToServer(props.messageId, props.swipeId, seg.id, candidate.id);
    toast.success('已落盘同步至酒馆服务端');
  } catch (error) {
    reportError('落盘同步失败', error);
  }
}

function handleDownloadCandidate(seg: SpeechSegment, candidate: AudioCandidate): void {
  if (!candidate.path || !isServerAudioPath(candidate.path)) {
    toast.error('音频路径无效，无法下载');
    return;
  }
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = candidate.path;
  link.download = `sceneweave-voice-m${props.messageId}-s${seg.index + 1}.${candidate.extension}`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}
</script>

<template>
  <section
    class="ink-vt-card"
    :class="{ 'ink-vt-card--expanded': expanded }"
    data-ink-voice-theater
    :data-ink-voice-message-id="messageId"
  >
    <!-- Compact Top Bar -->
    <div class="ink-vt-bar">
      <div class="ink-vt-bar-left">
        <button
          type="button"
          class="ink-vt-play-btn"
          :class="{ 'ink-vt-play-btn--active': isFloorPlaying }"
          :title="isFloorPlaying ? '暂停朗读' : '朗读本楼'"
          :aria-label="isFloorPlaying ? '暂停朗读' : '朗读本楼'"
          data-ink-action="voice-play-toggle"
          @click="handlePlayToggle"
        >
          <SvgIcon :name="isFloorPlaying ? 'pause' : 'play'" :size="13" />
        </button>

        <span class="ink-vt-pill ink-vt-pill--mode" data-ink-voice-mode-badge>
          {{ modeBadgeText }}
        </span>

        <span v-if="isAnalyzing" class="ink-vt-status ink-vt-status--busy" data-ink-voice-analyzing>
          <span class="ink-vt-dot" />
          <span>分析剧本中…</span>
        </span>
        <span v-else-if="script" class="ink-vt-status" data-ink-voice-summary>
          {{ readyCount }}/{{ segments.length }} 句已就绪
        </span>
        <span v-else-if="floorError" class="ink-vt-status ink-vt-status--error">
          {{ floorError }}
        </span>
        <span v-else class="ink-vt-status">
          尚未生成剧本
        </span>
      </div>

      <div class="ink-vt-bar-actions">
        <InkButton
          variant="ghost"
          size="sm"
          :loading="isAnalyzing"
          title="使用独立 LLM 语音导演重新编排本楼角色与情绪"
          data-ink-action="voice-director-rebuild"
          @click="handleDirectorRebuild"
        >
          <SvgIcon name="sparkles" :size="12" />
          <span>AI 导演重排</span>
        </InkButton>

        <InkButton
          v-if="script"
          variant="ghost"
          size="sm"
          title="删除本楼配音剧本"
          data-ink-action="voice-delete-script"
          @click="handleDeleteScript"
        >
          <SvgIcon name="trash" :size="12" />
        </InkButton>

        <button
          type="button"
          class="ink-vt-expand-btn"
          :aria-expanded="expanded ? 'true' : 'false'"
          :title="expanded ? '收起配音剧场' : '展开配音剧场'"
          data-ink-action="voice-toggle-expand"
          @click="emit('toggle-expand')"
        >
          <span>{{ expanded ? '收起' : '剧场' }}</span>
          <SvgIcon
            name="chevron-down"
            :size="13"
            class="ink-vt-chevron"
            :class="{ 'ink-vt-chevron--open': expanded }"
          />
        </button>
      </div>
    </div>

    <!-- Stale Text Warning Banner -->
    <div v-if="script && stale" class="ink-vt-stale" data-ink-voice-stale>
      <div class="ink-vt-stale-text">
        <SvgIcon name="alert" :size="13" />
        <span>正文已变动，当前配音剧本可能与原文不同步</span>
      </div>
      <InkButton
        variant="secondary"
        size="sm"
        :loading="isAnalyzing"
        data-ink-action="voice-rebuild-stale"
        @click="handleRebuildStale"
      >
        <SvgIcon name="refresh" :size="12" />
        <span>重新切分</span>
      </InkButton>
    </div>

    <!-- Expanded Segments Drawer -->
    <div v-if="expanded" class="ink-vt-body" data-ink-voice-segments>
      <div v-if="!script" class="ink-vt-empty">
        <span class="ink-vt-empty-text">点击下方按钮切分本楼语音剧本，或直接点击播放。</span>
        <div class="ink-vt-empty-actions">
          <InkButton
            variant="secondary"
            size="sm"
            :loading="isAnalyzing"
            data-ink-action="voice-rule-build"
            @click="handleRuleBuild"
          >
            <SvgIcon name="music" :size="13" />
            <span>规则极速切分</span>
          </InkButton>
          <InkButton
            variant="primary"
            size="sm"
            :loading="isAnalyzing"
            data-ink-action="voice-director-build"
            @click="handleDirectorRebuild"
          >
            <SvgIcon name="sparkles" :size="13" />
            <span>AI 导演编排</span>
          </InkButton>
        </div>
      </div>

      <div v-else class="ink-vt-seg-list">
        <div
          v-for="(seg, idx) in segments"
          :key="seg.id"
          class="ink-vt-seg"
          :class="{
            'ink-vt-seg--playing': isSegmentPlaying(seg.id),
            'ink-vt-seg--prefetching': isSegmentPrefetching(seg.id),
            'ink-vt-seg--busy':
              segmentRuntimeEntry(seg.id)?.phase === 'synthesizing' ||
              segmentRuntimeEntry(seg.id)?.phase === 'uploading',
            'ink-vt-seg--skipped-gal':
              effectiveReadingMode === 'gal' && seg.kind !== 'dialogue',
          }"
          :data-ink-voice-segment-id="seg.id"
          :data-ink-voice-seg-active="isSegmentPlaying(seg.id) ? 'true' : 'false'"
        >
          <!-- Segment Header -->
          <div class="ink-vt-seg-head">
            <div class="ink-vt-seg-tags">
              <span class="ink-vt-seg-num">#{{ idx + 1 }}</span>
              <span class="ink-vt-pill" :class="`ink-vt-pill--${seg.kind}`">
                {{ KIND_LABELS[seg.kind] }}
              </span>
              <span class="ink-vt-seg-speaker">
                {{ seg.kind === 'narration' ? '旁白' : seg.speaker }}
              </span>
              <span class="ink-vt-pill ink-vt-pill--emotion">
                {{ formatSpeechEmotionLabel(seg.emotion) }}
              </span>
              <span v-if="seg.direction" class="ink-vt-seg-dir">
                {{ seg.direction }}
              </span>
              <span
                v-if="isSegmentPlaying(seg.id)"
                class="ink-vt-pill ink-vt-pill--live"
                data-ink-voice-live-badge
              >
                {{
                  audioPlayerState.status === 'loading'
                    ? '缓冲中'
                    : audioPlayerState.status === 'paused'
                      ? '已暂停'
                      : '播放中'
                }}
              </span>
              <span
                v-else-if="isSegmentPrefetching(seg.id)"
                class="ink-vt-pill ink-vt-pill--prefetch"
                data-ink-voice-prefetch-badge
              >
                预取中
              </span>
              <span
                v-else-if="segmentRuntimeEntry(seg.id)?.phase === 'synthesizing'"
                class="ink-vt-pill ink-vt-pill--prefetch"
              >
                合成中…
              </span>
              <span
                v-else-if="segmentRuntimeEntry(seg.id)?.phase === 'uploading'"
                class="ink-vt-pill ink-vt-pill--prefetch"
              >
                同步中…
              </span>
            </div>

            <div class="ink-vt-seg-actions">
              <button
                type="button"
                class="ink-vt-icon-btn"
                title="从本句开始播放"
                aria-label="播放本句"
                data-ink-action="play-segment"
                @click="handlePlaySegment(seg)"
              >
                <SvgIcon name="play" :size="12" />
              </button>
              <button
                type="button"
                class="ink-vt-icon-btn"
                title="重新合成该句音频"
                aria-label="单句重配"
                :disabled="segmentRuntimeEntry(seg.id)?.phase === 'synthesizing'"
                data-ink-action="regen-segment"
                @click="handleRegenSegment(seg)"
              >
                <SvgIcon name="refresh" :size="12" />
              </button>
              <button
                type="button"
                class="ink-vt-icon-btn"
                title="编辑说话人、情绪与朗读文本"
                aria-label="编辑本句"
                data-ink-action="edit-segment"
                @click="startEditSegment(seg)"
              >
                <SvgIcon name="edit" :size="12" />
              </button>
            </div>
          </div>

          <!-- Inline Editor or Text Display -->
          <div
            v-if="editDraft && editDraft.segmentId === seg.id"
            class="ink-vt-seg-editor"
            data-ink-voice-seg-editor
          >
            <div class="ink-vt-seg-editor-row">
              <InkInput
                v-if="editDraft.kind !== 'narration'"
                v-model="editDraft.speaker"
                size="sm"
                label="说话人"
                data-ink-input="seg-speaker"
              />
              <InkSelect
                :model-value="editDraft.emotion"
                :options="EMOTION_OPTIONS"
                size="sm"
                label="情绪"
                data-ink-select="seg-emotion"
                @update:model-value="(val) => { if (editDraft) editDraft.emotion = val as SpeechEmotion; }"
              />
            </div>
            <InkTextarea
              v-model="editDraft.spokenText"
              :rows="2"
              label="朗读文本"
              data-ink-input="seg-spoken-text"
            />
            <div class="ink-vt-seg-editor-actions">
              <InkButton variant="ghost" size="sm" @click="cancelEditSegment">取消</InkButton>
              <InkButton
                variant="primary"
                size="sm"
                :loading="savingSegmentId === seg.id"
                data-ink-action="save-seg-edit"
                @click="saveEditSegment"
              >
                保存修改
              </InkButton>
            </div>
          </div>

          <p v-else class="ink-vt-seg-text">{{ seg.spokenText }}</p>

          <!-- Runtime Error for Segment -->
          <div
            v-if="segmentRuntimeEntry(seg.id)?.phase === 'error'"
            class="ink-vt-seg-error"
          >
            <SvgIcon name="alert" :size="12" />
            <span>{{ segmentRuntimeEntry(seg.id)?.errorMessage || '合成失败' }}</span>
          </div>

          <!-- Candidate Switcher & Storage Actions -->
          <div v-if="seg.candidates.length > 0" class="ink-vt-seg-foot">
            <div v-if="seg.candidates.length > 1" class="ink-vt-cand-nav">
              <button
                type="button"
                class="ink-vt-icon-btn"
                title="上一个候选音频"
                aria-label="上一个候选"
                data-ink-action="prev-candidate"
                @click="handleStepCandidate(seg, -1)"
              >
                <SvgIcon name="chevron-left" :size="12" />
              </button>
              <span class="ink-vt-cand-count" data-ink-voice-cand-count>
                {{ Math.max(1, selectedCandidateIndex(seg) + 1) }}/{{ seg.candidates.length }}
              </span>
              <button
                type="button"
                class="ink-vt-icon-btn"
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
                class="ink-vt-storage-badge ink-vt-storage-badge--server"
                data-ink-voice-storage="server"
              >
                <SvgIcon name="shield-check" :size="12" />
                <span>服务端已同步</span>
              </span>
              <span
                v-else
                class="ink-vt-storage-badge ink-vt-storage-badge--cache"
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
                v-else-if="selectedCandidateOf(seg)!.path"
                type="button"
                class="ink-vt-icon-btn"
                title="下载服务端音频"
                aria-label="下载音频"
                data-ink-action="download-candidate"
                @click="handleDownloadCandidate(seg, selectedCandidateOf(seg)!)"
              >
                <SvgIcon name="download" :size="12" />
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
