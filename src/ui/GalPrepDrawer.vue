<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { resolveGalEligibleProfiles, type GalPlanDraftBeat } from '../core/galPlan';
import { isGalIllustration, type GalLine } from '../core/galTimeline';
import { isProfileCompatibleWithLock, resolveAnnotationLock } from '../core/presets';
import type {
  SentenceAnnotation,
  ShotAngle,
  ShotFraming,
  ShotRelation,
  TtsScriptMode,
} from '../core/types';
import { tryGetStContext } from '../st/context';
import { isServerImagePath } from '../st/files';
import { getMessageBucket } from '../st/storage';
import { floorStageState } from '../state/floorStageState';
import {
  addGalDraftBeat,
  cancelGalPrep,
  clearSavedGalPlan,
  closeGalPrepDrawer,
  discardGalDraft,
  galDirectorState,
  generateSingleGalBeatImage,
  removeGalDraftBeat,
  requestAiGalPlan,
  saveGalPlanDraft,
  startGalPreparation,
  switchGalDraftBeatProfile,
  updateGalDraftBeatFields,
  updateGalDraftBeatStartLine,
  type GalBeatReadiness,
} from '../state/galDirector';
import {
  galCurrentTimeline,
  galSessionState,
  jumpToGalBeat,
  jumpToGalLine,
} from '../state/galSession';
import { onFloorRefresh } from '../state/pipeline';
import { settings } from '../state/settings';
import { SvgIcon } from './components';

const emit = defineEmits<{
  'start-show': [];
}>();

const MAX_BEAT_CHOICES = [2, 3, 4, 5, 6] as const;

const FRAMING_OPTIONS: ReadonlyArray<{ value: ShotFraming; label: string }> = [
  { value: 'auto', label: '自动' },
  { value: 'close', label: '特写' },
  { value: 'medium', label: '中景' },
  { value: 'wide', label: '远景' },
];

const ANGLE_OPTIONS: ReadonlyArray<{ value: ShotAngle; label: string }> = [
  { value: 'auto', label: '自动' },
  { value: 'eye', label: '平视' },
  { value: 'high', label: '俯拍' },
  { value: 'low', label: '仰拍' },
  { value: 'dutch', label: '斜角' },
];

const RELATION_OPTIONS: ReadonlyArray<{ value: ShotRelation; label: string }> = [
  { value: 'new', label: '新镜头' },
  { value: 'continue', label: '接上一镜' },
  { value: 'reverse', label: '反打' },
  { value: 'detail', label: '切细节' },
  { value: 'scene_cut', label: '换场' },
];

const expandedBeats = reactive<Record<string, boolean>>({});
const floorRefreshSeq = ref(0);

const stopFloorRefresh = onFloorRefresh((messageId) => {
  const activeMessageId = galDirectorState.messageId ?? galSessionState.messageId;
  if (messageId === undefined || activeMessageId === null || messageId === activeMessageId) {
    floorRefreshSeq.value += 1;
  }
});

onBeforeUnmount(() => {
  stopFloorRefresh();
});

const isBusy = computed(
  () =>
    galDirectorState.phase === 'planning' ||
    galDirectorState.phase === 'committing' ||
    galDirectorState.phase === 'preparing',
);

const isCheckingReadiness = computed(() => galDirectorState.checkingReadiness);
const isTtsEnabled = computed(() => settings.ttsEnabled !== false);
const eligibleProfiles = computed(() => resolveGalEligibleProfiles(settings));
const hasEligibleProfiles = computed(() => eligibleProfiles.value.length > 0);
const effectivePrepareImages = computed(
  () => hasEligibleProfiles.value && galDirectorState.prepareImages,
);
const effectivePrepareAudio = computed(
  () => isTtsEnabled.value && galDirectorState.prepareAudio,
);

watch(
  eligibleProfiles,
  (list) => {
    if (list.length === 0) {
      if (galDirectorState.selectedProfileId) {
        galDirectorState.selectedProfileId = '';
      }
      return;
    }
    if (!list.some((p) => p.id === galDirectorState.selectedProfileId)) {
      const next = list.find((p) => p.id === settings.activeProfileId) ?? list[0]!;
      galDirectorState.selectedProfileId = next.id;
      if (!isBusy.value && galDirectorState.draft) {
        galDirectorState.draft.profileId = next.id;
      }
    }
  },
  { immediate: true },
);

const timeline = galCurrentTimeline;
const lines = computed<readonly GalLine[]>(() => timeline.value?.lines ?? []);
const totalLineCount = computed(
  () => galDirectorState.readiness?.totalLines ?? lines.value.length,
);

const floorAnnotations = computed<readonly SentenceAnnotation[]>(() => {
  void floorRefreshSeq.value;
  void galSessionState.revision;
  void floorStageState.revision;
  void galDirectorState.readiness;
  void galDirectorState.phase;
  void galDirectorState.draft;
  const messageId = galDirectorState.messageId ?? galSessionState.messageId;
  if (messageId === null) return [];
  const message = tryGetStContext()?.chat?.[messageId];
  if (!message) return [];
  const swipeId = galDirectorState.swipeId || galSessionState.swipeId;
  const annotations = getMessageBucket(message, swipeId)?.annotations;
  return annotations
    ? annotations.map((ann) => ({
        ...ann,
        draft: { ...ann.draft },
        candidates: [...ann.candidates],
      }))
    : [];
});

const annotationMap = computed(() => {
  const map = new Map<string, SentenceAnnotation>();
  for (const ann of floorAnnotations.value) {
    map.set(ann.id, ann);
  }
  return map;
});

function getAnnotationImagePath(ann: SentenceAnnotation | undefined): string | null {
  if (!ann || !isGalIllustration(ann, settings.profiles, settings.llmPresets)) return null;
  const candidate = ann.candidates.find((c) => c.id === ann.selectedCandidateId);
  if (!candidate || !isServerImagePath(candidate.path)) return null;
  return candidate.path;
}

interface ReusableIllustrationOption {
  annotationId: string;
  imagePath: string;
  label: string;
}

const reusableIllustrations = computed<ReusableIllustrationOption[]>(() => {
  const result: ReusableIllustrationOption[] = [];
  for (const ann of floorAnnotations.value) {
    const imagePath = getAnnotationImagePath(ann);
    if (!imagePath) continue;
    const rawExcerpt = (ann.anchor.exact || ann.draft.basePrompt || ann.id).trim();
    const label = rawExcerpt.length > 22 ? `${rawExcerpt.slice(0, 22)}…` : rawExcerpt;
    result.push({ annotationId: ann.id, imagePath, label });
  }
  return result;
});

const reusableIllustrationIdSet = computed(
  () => new Set(reusableIllustrations.value.map((item) => item.annotationId)),
);

const readinessBeatMap = computed(() => {
  const map = new Map<string, GalBeatReadiness>();
  for (const beat of galDirectorState.readiness?.beats ?? []) {
    map.set(beat.beatId, beat);
  }
  return map;
});

const draftBeats = computed<readonly GalPlanDraftBeat[]>(
  () => galDirectorState.draft?.beats ?? [],
);

function isBeatUnmapped(beat: GalPlanDraftBeat): boolean {
  return Boolean(beat.unmapped) || beat.startLineIndex < 0;
}

const hasUnmappedBeats = computed(() => draftBeats.value.some((beat) => isBeatUnmapped(beat)));

const hasDraftOrExplicitPlan = computed(
  () => draftBeats.value.length > 0 || Boolean(galDirectorState.readiness?.hasExplicitPlan),
);

const occupiedLineIndices = computed(() => {
  const set = new Set<number>();
  for (const beat of draftBeats.value) {
    if (beat.startLineIndex >= 0) {
      set.add(beat.startLineIndex);
    }
  }
  return set;
});

const firstAvailableLineIndex = computed(() => {
  const total = totalLineCount.value;
  for (let i = 0; i < total; i += 1) {
    if (!occupiedLineIndices.value.has(i)) return i;
  }
  return -1;
});

interface BeatAssetInfo {
  imagePath: string | null;
  assetStatus?: GalBeatReadiness['assetStatus'];
  hasImage: boolean;
}

function beatReadiness(beat: GalPlanDraftBeat): GalBeatReadiness | undefined {
  return readinessBeatMap.value.get(beat.id);
}

function beatAssetInfo(beat: GalPlanDraftBeat): BeatAssetInfo | undefined {
  const byBeat = beatReadiness(beat);
  if (byBeat && beat.reuseAnnotationId && byBeat.annotationId === beat.reuseAnnotationId) {
    return {
      imagePath: byBeat.imagePath,
      assetStatus: byBeat.assetStatus,
      hasImage: byBeat.hasImage,
    };
  }
  if (beat.reuseAnnotationId) {
    return galDirectorState.readiness?.annotationAssetStatuses?.[beat.reuseAnnotationId];
  }
  return undefined;
}

function beatThumbnail(beat: GalPlanDraftBeat): string | null {
  const info = beatAssetInfo(beat);
  if (info?.hasImage && info.assetStatus === 'ok' && info.imagePath) {
    return info.imagePath;
  }
  return null;
}

function beatHasImage(beat: GalPlanDraftBeat): boolean {
  const info = beatAssetInfo(beat);
  return Boolean(info?.hasImage && info.assetStatus === 'ok');
}

function resolveProfileName(profileId: string | undefined): string {
  if (!profileId) return '未绑定方案';
  return settings.profiles.find((p) => p.id === profileId)?.name ?? profileId;
}

function beatActualProfile(beat: GalPlanDraftBeat): {
  profileId: string;
  profileName: string;
  differsFromTopSelected: boolean;
} {
  const byBeat = beatReadiness(beat);
  const ready =
    byBeat && beat.reuseAnnotationId && byBeat.annotationId === beat.reuseAnnotationId
      ? byBeat
      : undefined;
  const linkedAnn = beat.reuseAnnotationId
    ? annotationMap.value.get(beat.reuseAnnotationId)
    : undefined;
  let profileId = '';
  let profileName = '';

  if (beat.reuseAnnotationId) {
    if (linkedAnn?.draft.profileId) {
      profileId = linkedAnn.draft.profileId;
      profileName = resolveProfileName(profileId);
    } else if (ready?.profileId) {
      profileId = ready.profileId;
      profileName = ready.profileName || resolveProfileName(profileId);
    } else if (beat.profileId) {
      profileId = beat.profileId;
      profileName = resolveProfileName(profileId);
    } else {
      profileName = ready?.profileName || '未绑定方案';
    }
  } else {
    profileId =
      beat.profileId || galDirectorState.draft?.profileId || galDirectorState.selectedProfileId || '';
    profileName = resolveProfileName(profileId);
  }

  const topSelected = galDirectorState.selectedProfileId;
  const differsFromTopSelected = Boolean(topSelected && profileId && profileId !== topSelected);
  return { profileId, profileName, differsFromTopSelected };
}

function isBeatProfileValid(beat: GalPlanDraftBeat): boolean {
  const { profileId } = beatActualProfile(beat);
  const profile = eligibleProfiles.value.find((p) => p.id === profileId);
  if (!profile) return false;
  if (beat.reuseAnnotationId) {
    const linkedAnn = annotationMap.value.get(beat.reuseAnnotationId);
    if (linkedAnn) {
      const lock = resolveAnnotationLock(linkedAnn, settings.profiles);
      return isProfileCompatibleWithLock(profile, lock.mode, lock.backendType);
    }
  }
  return true;
}

function canSwitchBeatProfile(beat: GalPlanDraftBeat): boolean {
  return (
    eligibleProfiles.value.length > 1 ||
    (eligibleProfiles.value.length > 0 && !isBeatProfileValid(beat))
  );
}

function isBeatGenerating(beat: GalPlanDraftBeat): boolean {
  return Boolean(beatReadiness(beat)?.generating);
}

function beatErrorMessage(beat: GalPlanDraftBeat): string | null {
  return galDirectorState.beatErrors[beat.id] || beatReadiness(beat)?.errorMessage || null;
}

function beatDisplayPrompt(beat: GalPlanDraftBeat): {
  summary: string;
  basePrompt: string;
  nlPrompt: string;
  negative: string;
  framing: ShotFraming;
  angle: ShotAngle;
  relation: ShotRelation;
} {
  const linkedDraft = beat.reuseAnnotationId
    ? annotationMap.value.get(beat.reuseAnnotationId)?.draft
    : undefined;
  return {
    summary: beat.summary ?? '',
    basePrompt: beat.reuseAnnotationId ? (linkedDraft?.basePrompt ?? '') : (beat.basePrompt ?? ''),
    nlPrompt: beat.reuseAnnotationId ? (linkedDraft?.nlPrompt ?? '') : (beat.nlPrompt ?? ''),
    negative: beat.reuseAnnotationId
      ? (linkedDraft?.negativeOverride ?? linkedDraft?.sceneNegative ?? '')
      : (beat.negative ?? ''),
    framing: beat.reuseAnnotationId
      ? (linkedDraft?.shot?.framing ?? 'auto')
      : (beat.framing ?? 'auto'),
    angle: beat.reuseAnnotationId ? (linkedDraft?.shot?.angle ?? 'auto') : (beat.angle ?? 'auto'),
    relation: beat.reuseAnnotationId
      ? (linkedDraft?.shot?.relation ?? 'new')
      : (beat.relation ?? 'new'),
  };
}

function beatStatusBadge(beat: GalPlanDraftBeat): { label: string; cls: string } {
  if (isBeatUnmapped(beat)) {
    return { label: '待重新定位', cls: 'ink-gal-prep-status--warn' };
  }
  if (isBeatGenerating(beat)) {
    return { label: '生成中…', cls: 'ink-gal-prep-status--busy' };
  }
  if (beatErrorMessage(beat)) {
    return { label: '失败', cls: 'ink-gal-prep-status--error' };
  }
  const info = beatAssetInfo(beat);
  if (info?.assetStatus === 'unreachable') {
    return { label: '暂不可达', cls: 'ink-gal-prep-status--warn' };
  }
  if (info?.assetStatus === 'missing' && info.imagePath) {
    return { label: '文件缺失', cls: 'ink-gal-prep-status--error' };
  }
  if (beat.reuseAnnotationId && !info) {
    return { label: '待核验', cls: 'ink-gal-prep-status--warn' };
  }
  if (beatHasImage(beat)) {
    const ready = beatReadiness(beat);
    const isCommittedReady =
      Boolean(ready?.hasImage) &&
      ready?.assetStatus === 'ok' &&
      ready?.annotationId === beat.reuseAnnotationId;
    if (isCommittedReady) {
      return { label: '已就绪', cls: 'ink-gal-prep-status--ready' };
    }
    return { label: '复用插画', cls: 'ink-gal-prep-status--reuse' };
  }
  return { label: '待生图', cls: 'ink-gal-prep-status--pending' };
}

function derivedBeatStatusBadge(beat: GalBeatReadiness): { label: string; cls: string } {
  if (beat.generating) {
    return { label: '生成中…', cls: 'ink-gal-prep-status--busy' };
  }
  if (beat.errorMessage) {
    return { label: '失败', cls: 'ink-gal-prep-status--error' };
  }
  if (beat.assetStatus === 'unreachable') {
    return { label: '暂不可达', cls: 'ink-gal-prep-status--warn' };
  }
  if (beat.assetStatus === 'missing' && beat.imagePath) {
    return { label: '文件缺失', cls: 'ink-gal-prep-status--error' };
  }
  if (beat.hasImage && beat.assetStatus === 'ok') {
    return { label: '已就绪', cls: 'ink-gal-prep-status--ready' };
  }
  return { label: '待生图', cls: 'ink-gal-prep-status--pending' };
}

function derivedBeatHasReadyImage(beat: GalBeatReadiness): boolean {
  return Boolean(beat.hasImage && beat.imagePath && beat.assetStatus !== 'missing' && beat.assetStatus !== 'unreachable');
}

function beatLineRangeLabel(index: number): string {
  const beat = draftBeats.value[index];
  if (!beat) return '';
  if (isBeatUnmapped(beat)) return '未定位';
  const start = beat.startLineIndex;
  const nextBeat = draftBeats.value.slice(index + 1).find((item) => !isBeatUnmapped(item));
  const end = nextBeat
    ? Math.max(start, nextBeat.startLineIndex - 1)
    : Math.max(start, totalLineCount.value - 1);
  if (start === end) return `第 ${start + 1} 句`;
  return `第 ${start + 1}–${end + 1} 句`;
}

function derivedBeatRangeLabel(beat: GalBeatReadiness): string {
  if (beat.firstSegmentIndex === beat.lastSegmentIndex) {
    return `第 ${beat.firstSegmentIndex + 1} 句`;
  }
  return `第 ${beat.firstSegmentIndex + 1}–${beat.lastSegmentIndex + 1} 句`;
}

function isLineOccupiedByOther(lineIndex: number, currentBeatId: string): boolean {
  return draftBeats.value.some(
    (beat) => beat.id !== currentBeatId && beat.startLineIndex === lineIndex,
  );
}

function formatLineOption(line: GalLine, currentBeatId: string): string {
  const raw = line.segment.spokenText.trim();
  const excerpt = raw.length > 24 ? `${raw.slice(0, 24)}…` : raw;
  const occupied = isLineOccupiedByOther(line.index, currentBeatId);
  return `[${line.index + 1}] ${line.speakerLabel}：${excerpt}${occupied ? '（已占用）' : ''}`;
}

function boundReusableId(beat: GalPlanDraftBeat): string {
  if (!beat.reuseAnnotationId) return '';
  return reusableIllustrationIdSet.value.has(beat.reuseAnnotationId)
    ? beat.reuseAnnotationId
    : '';
}

function isSingleBeatGenDisabled(beat: GalPlanDraftBeat): boolean {
  if (isBusy.value || isCheckingReadiness.value || isBeatUnmapped(beat) || !hasEligibleProfiles.value) {
    return true;
  }
  if (!beat.reuseAnnotationId && !beat.basePrompt?.trim()) return true;
  if (beat.reuseAnnotationId && !beatDisplayPrompt(beat).basePrompt.trim()) return true;
  return false;
}

function singleBeatGenTooltip(beat: GalPlanDraftBeat): string {
  if (isBeatUnmapped(beat)) return '请先为此幕重新指定起始句';
  if (isCheckingReadiness.value) return '正在核验资源状态…';
  if (!hasEligibleProfiles.value) return '请先在生图设置中配置非多格单图方案';
  if (!beatDisplayPrompt(beat).basePrompt.trim()) return '请先展开编辑提示词并填写正面提示词';
  return beatHasImage(beat) ? '重抽此幕' : '单独生图';
}

function isBeatThumbDisabled(beat: GalPlanDraftBeat): boolean {
  return galDirectorState.draftDirty || isBeatUnmapped(beat) || isBusy.value;
}

function beatThumbTooltip(beat: GalPlanDraftBeat): string {
  if (isBeatUnmapped(beat)) return '请先重新指定起始句后再试看';
  if (galDirectorState.draftDirty) return '请先保存分幕后再试看';
  return '点击跳到该幕试看';
}

const unreachableAssetCount = computed(
  () =>
    (galDirectorState.readiness?.unreachableImageBeats ?? 0) +
    (galDirectorState.readiness?.unreachableAudioLines ?? 0),
);

const phaseBadge = computed<{ label: string; cls: string; busy?: boolean } | null>(() => {
  switch (galDirectorState.phase) {
    case 'planning':
      return { label: '正在规划剧情分幕…', cls: 'ink-gal-prep-phase--busy', busy: true };
    case 'committing':
      return { label: '保存中…', cls: 'ink-gal-prep-phase--busy', busy: true };
    case 'preparing':
      return { label: '备场中…', cls: 'ink-gal-prep-phase--busy', busy: true };
    case 'done':
      if (galDirectorState.readiness?.allReady === true) {
        return { label: '已就绪', cls: 'ink-gal-prep-phase--ready' };
      }
      return { label: '部分完成', cls: 'ink-gal-prep-phase--muted' };
    case 'cancelled':
      return { label: '已停止', cls: 'ink-gal-prep-phase--muted' };
    case 'error':
      return { label: '有异常', cls: 'ink-gal-prep-phase--error' };
    default:
      if (isCheckingReadiness.value) {
        return { label: '核验中…', cls: 'ink-gal-prep-phase--busy', busy: true };
      }
      if (hasUnmappedBeats.value) {
        return { label: '待重新定位', cls: 'ink-gal-prep-phase--warn' };
      }
      if (galDirectorState.draftDirty) {
        return { label: '未保存', cls: 'ink-gal-prep-phase--warn' };
      }
      if (unreachableAssetCount.value > 0) {
        return { label: '资源暂不可达', cls: 'ink-gal-prep-phase--warn' };
      }
      if (galDirectorState.readiness?.allReady) {
        return { label: '已就绪', cls: 'ink-gal-prep-phase--ready' };
      }
      return null;
  }
});

// Budget calculation: reflect unsaved draft edits transparently or exact readiness when clean
const imageBudget = computed(() => {
  if (galDirectorState.draft && galDirectorState.draftDirty) {
    const total = galDirectorState.draft.beats.length;
    const ready = galDirectorState.draft.beats.filter((beat) => beatHasImage(beat)).length;
    const unreachable = galDirectorState.draft.beats.filter(
      (beat) => beatAssetInfo(beat)?.assetStatus === 'unreachable',
    ).length;
    const missing = Math.max(0, total - ready - unreachable);
    const unsavedNew = galDirectorState.draft.beats.filter(
      (beat) => !beat.reuseAnnotationId,
    ).length;
    return { ready, total, missing, unsavedNew };
  }
  const readiness = galDirectorState.readiness;
  const total = readiness?.totalBeats ?? 0;
  const ready = readiness?.readyBeats ?? 0;
  const missing = readiness?.missingImageBeats ?? 0;
  return { ready, total, missing, unsavedNew: 0 };
});

const audioBudget = computed(() => {
  const readiness = galDirectorState.readiness;
  const total = readiness?.totalLines ?? lines.value.length;
  const ready = readiness?.readyAudioLines ?? 0;
  const missing = readiness?.missingAudioLines ?? total;
  return { ready, total, missing };
});

const showScriptModeNotice = computed(() => {
  if (!effectivePrepareAudio.value) return false;
  const readiness = galDirectorState.readiness;
  return !readiness?.hasCommittedScript || readiness.isScriptStale;
});

const audioScriptModeLabel = computed(() =>
  galDirectorState.audioScriptMode === 'director' ? 'LLM 导演' : '极速规则',
);

const imageProgressLabel = computed(() => {
  const { done, total, succeeded, failed, verified, currentBeatTitle } =
    galDirectorState.imageProgress;
  if (total <= 0) return '';
  if (done >= total) {
    if (failed > 0) {
      return `画面处理完成（成功 ${succeeded}/${total} 幕，失败 ${failed} 幕）`;
    }
    if (!verified) {
      return `画面已生成 ${succeeded}/${total} 幕，等待最终核验…`;
    }
    return `画面已就绪 ${succeeded}/${total} 幕`;
  }
  const titleSuffix = currentBeatTitle ? ` · ${currentBeatTitle}` : '';
  return `正在生成第 ${done + 1}/${total} 幕画面…${titleSuffix}`;
});

const imageProgressPct = computed(() => {
  const { done, total } = galDirectorState.imageProgress;
  if (total <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
});

const audioProgressLabel = computed(() => {
  const { done, total } = galDirectorState.audioProgress;
  if (total <= 0) return '';
  return `正在并行合成语音（${done}/${total}）…`;
});

const audioProgressPct = computed(() => {
  const { done, total } = galDirectorState.audioProgress;
  if (total <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
});

const canSaveDraft = computed(
  () =>
    !isBusy.value &&
    !hasUnmappedBeats.value &&
    galDirectorState.draftDirty &&
    draftBeats.value.length > 0,
);

const canStartPrep = computed(() => {
  if (isBusy.value || isCheckingReadiness.value || hasUnmappedBeats.value) return false;
  const wantImages = effectivePrepareImages.value;
  const wantAudio = effectivePrepareAudio.value;
  if (!wantImages && !wantAudio) return false;
  if (galDirectorState.draftDirty && draftBeats.value.length === 0) return false;
  return true;
});

const canStartShow = computed(
  () =>
    !isBusy.value &&
    !isCheckingReadiness.value &&
    !hasUnmappedBeats.value &&
    lines.value.length > 0 &&
    (!galDirectorState.draftDirty || draftBeats.value.length > 0),
);

// ============================================================================
// Handlers
// ============================================================================

function handleProfileChange(event: Event): void {
  const value = (event.target as HTMLSelectElement).value;
  galDirectorState.selectedProfileId = value;
  if (!isBusy.value && galDirectorState.draft) {
    galDirectorState.draft.profileId = value;
  }
}

function handleAiPlan(): void {
  if (isBusy.value || !hasEligibleProfiles.value) return;
  void requestAiGalPlan({
    profileId: galDirectorState.selectedProfileId,
    maxBeats: galDirectorState.maxBeats,
    preferReuse: galDirectorState.preferReuse,
  });
}

function handleAddBeat(): void {
  if (isBusy.value || firstAvailableLineIndex.value < 0 || draftBeats.value.length >= 6) return;
  const added = addGalDraftBeat({
    startLineIndex: firstAvailableLineIndex.value,
    basePrompt: '',
  });
  if (added) {
    expandedBeats[added.id] = true;
  }
}

function handleClearPlan(): void {
  if (isBusy.value) return;
  void clearSavedGalPlan();
}

function handleSaveDraft(): void {
  if (!canSaveDraft.value) return;
  void saveGalPlanDraft();
}

function handleStartPrep(): void {
  if (!canStartPrep.value) return;
  void startGalPreparation({
    prepareImages: effectivePrepareImages.value,
    prepareAudio: effectivePrepareAudio.value,
    audioScriptMode: galDirectorState.audioScriptMode,
  });
}

async function handleStartShow(): Promise<void> {
  if (!canStartShow.value) return;
  if (galDirectorState.draftDirty) {
    const ok = await saveGalPlanDraft();
    if (!ok) return;
  }
  emit('start-show');
}

function handleTogglePrepareImages(event: Event): void {
  if (!hasEligibleProfiles.value) return;
  galDirectorState.prepareImages = (event.target as HTMLInputElement).checked;
}

function handleTogglePrepareAudio(event: Event): void {
  if (!isTtsEnabled.value) return;
  galDirectorState.prepareAudio = (event.target as HTMLInputElement).checked;
}

function handleSetAudioScriptMode(mode: TtsScriptMode): void {
  if (isBusy.value) return;
  galDirectorState.audioScriptMode = mode;
}

function toggleBeatPrompt(beatId: string): void {
  expandedBeats[beatId] = !expandedBeats[beatId];
}

function handleBeatTitleInput(beatId: string, event: Event): void {
  updateGalDraftBeatFields(beatId, { title: (event.target as HTMLInputElement).value });
}

function handleBeatStartLineChange(beatId: string, event: Event): void {
  const raw = (event.target as HTMLSelectElement).value;
  if (raw === '') return;
  const idx = Number(raw);
  if (Number.isInteger(idx) && idx >= 0) {
    updateGalDraftBeatStartLine(beatId, idx);
  }
}

function handleBeatProfileSwitch(beatId: string, event: Event): void {
  const nextProfileId = (event.target as HTMLSelectElement).value;
  if (!nextProfileId) return;
  switchGalDraftBeatProfile(beatId, nextProfileId);
}

function handleBeatReuseChange(beat: GalPlanDraftBeat, event: Event): void {
  const value = (event.target as HTMLSelectElement).value;
  if (value) {
    updateGalDraftBeatFields(beat.id, { reuseAnnotationId: value });
  } else {
    updateGalDraftBeatFields(beat.id, { basePrompt: beatDisplayPrompt(beat).basePrompt });
  }
}

function handleBeatFieldInput(
  beatId: string,
  field: 'summary' | 'basePrompt' | 'nlPrompt' | 'negative',
  event: Event,
): void {
  const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  updateGalDraftBeatFields(beatId, { [field]: value });
}

function handleBeatShotChange(
  beatId: string,
  field: 'framing' | 'angle' | 'relation',
  event: Event,
): void {
  const value = (event.target as HTMLSelectElement).value;
  if (field === 'framing') {
    updateGalDraftBeatFields(beatId, { framing: value as ShotFraming });
  } else if (field === 'angle') {
    updateGalDraftBeatFields(beatId, { angle: value as ShotAngle });
  } else {
    updateGalDraftBeatFields(beatId, { relation: value as ShotRelation });
  }
}

function handleGenerateSingleBeat(beat: GalPlanDraftBeat): void {
  if (isSingleBeatGenDisabled(beat)) return;
  void generateSingleGalBeatImage(beat.id, { forceRegenerate: beatHasImage(beat) });
}

function handlePreviewBeat(beat: GalPlanDraftBeat): void {
  if (isBeatThumbDisabled(beat)) return;
  const resolvedIdx = timeline.value?.beats.findIndex((item) => item.id === beat.id) ?? -1;
  if (resolvedIdx >= 0) {
    void jumpToGalBeat(resolvedIdx, { autoplay: false });
  } else {
    void jumpToGalLine(beat.startLineIndex, { autoplay: false });
  }
}

function handlePreviewDerivedBeat(index: number): void {
  void jumpToGalBeat(index, { autoplay: false });
}
</script>

<template>
  <aside
    v-if="galDirectorState.drawerOpen"
    class="ink-gal-prep"
    role="region"
    aria-label="GAL 导演分幕与备场"
    tabindex="-1"
    data-ink-gal-prep-drawer
    @click.stop
  >
    <!-- Drawer Header -->
    <div class="ink-gal-prep-head">
      <div class="ink-gal-prep-title-group">
        <SvgIcon name="film" :size="16" />
        <h3 class="ink-gal-prep-title">GAL 导演分幕与备场</h3>
        <span
          v-if="phaseBadge"
          class="ink-gal-prep-phase-badge"
          :class="phaseBadge.cls"
          data-ink-gal-prep-phase-badge
        >
          <span
            v-if="phaseBadge.busy"
            class="ink-spinner ink-gal-btn-spinner"
            aria-hidden="true"
          />
          <span>{{ phaseBadge.label }}</span>
        </span>
      </div>

      <div class="ink-gal-prep-head-right">
        <span
          v-if="isBusy"
          class="ink-gal-prep-bg-hint"
          data-ink-gal-prep-bg-hint
        >
          备场将在后台继续
        </span>
        <button
          type="button"
          class="ink-gal-icon-btn"
          title="关闭备场抽屉"
          aria-label="关闭备场抽屉"
          data-ink-action="gal-close-prep"
          @click="closeGalPrepDrawer()"
        >
          <SvgIcon name="close" :size="15" />
        </button>
      </div>
    </div>

    <!-- Scrollable Main Body -->
    <div class="ink-gal-prep-body">
      <!-- Section 1: AI Director Config -->
      <section class="ink-gal-prep-section" data-ink-gal-prep-config>
        <div
          v-if="!hasEligibleProfiles"
          class="ink-gal-prep-alert ink-gal-prep-alert--warn"
          role="alert"
          data-ink-gal-prep-no-profile
        >
          <SvgIcon name="alert" :size="14" />
          <span>请先在生图设置中配置非多格单图方案</span>
        </div>

        <div class="ink-gal-prep-field">
          <label class="ink-gal-prep-label" for="ink-gal-prep-profile-select">
            新建/规划生图方案
          </label>
          <select
            id="ink-gal-prep-profile-select"
            class="ink-gal-prep-select"
            :value="galDirectorState.selectedProfileId"
            :disabled="isBusy || !hasEligibleProfiles"
            data-ink-gal-prep-profile
            @change="handleProfileChange"
          >
            <option v-if="!hasEligibleProfiles" value="">暂无可用单图方案</option>
            <option
              v-for="profile in eligibleProfiles"
              :key="profile.id"
              :value="profile.id"
            >
              {{ profile.name }}
            </option>
          </select>
        </div>

        <div class="ink-gal-prep-field">
          <span class="ink-gal-prep-label">最多分幕</span>
          <div class="ink-gal-prep-seg-group" role="group" aria-label="最多分幕">
            <button
              v-for="count in MAX_BEAT_CHOICES"
              :key="count"
              type="button"
              class="ink-gal-prep-seg-btn"
              :class="{ 'ink-gal-prep-seg-btn--active': galDirectorState.maxBeats === count }"
              :aria-pressed="galDirectorState.maxBeats === count ? 'true' : 'false'"
              :disabled="isBusy"
              :data-ink-gal-prep-max-beats="count"
              @click="galDirectorState.maxBeats = count"
            >
              {{ count }} 幕
            </button>
          </div>
        </div>

        <label class="ink-gal-prep-check-row">
          <input
            v-model="galDirectorState.preferReuse"
            type="checkbox"
            class="ink-gal-prep-checkbox"
            :disabled="isBusy"
            data-ink-gal-prep-prefer-reuse
          />
          <span>优先复用本楼已有插画</span>
        </label>

        <div class="ink-gal-prep-config-actions">
          <button
            type="button"
            class="ink-gal-prep-btn ink-gal-prep-btn--primary"
            :disabled="isBusy || !hasEligibleProfiles || lines.length === 0"
            :aria-busy="galDirectorState.phase === 'planning' ? 'true' : undefined"
            data-ink-action="gal-ai-plan"
            @click="handleAiPlan"
          >
            <span
              v-if="galDirectorState.phase === 'planning'"
              class="ink-spinner ink-gal-btn-spinner"
              aria-hidden="true"
            />
            <SvgIcon v-else name="sparkles" :size="13" />
            <span>
              {{
                galDirectorState.phase === 'planning'
                  ? '正在规划剧情分幕…'
                  : hasDraftOrExplicitPlan
                    ? '重新规划分幕'
                    : 'AI 自动分幕'
              }}
            </span>
          </button>

          <button
            type="button"
            class="ink-gal-prep-btn"
            :disabled="isBusy || firstAvailableLineIndex < 0 || draftBeats.length >= 6"
            data-ink-action="gal-add-beat"
            @click="handleAddBeat"
          >
            <SvgIcon name="plus" :size="13" />
            <span>手动新增一幕</span>
          </button>

          <button
            v-if="galDirectorState.readiness?.hasExplicitPlan"
            type="button"
            class="ink-gal-prep-btn ink-gal-prep-btn--ghost-danger"
            :disabled="isBusy"
            data-ink-action="gal-clear-plan"
            @click="handleClearPlan"
          >
            <SvgIcon name="trash" :size="13" />
            <span>清空分幕计划</span>
          </button>
        </div>
      </section>

      <!-- Section 2: Visual Beat Draft & Management Cards -->
      <section class="ink-gal-prep-section ink-gal-prep-beats" data-ink-gal-prep-beats>
        <!-- Dirty Draft Bar -->
        <div
          v-if="galDirectorState.draftDirty"
          class="ink-gal-prep-dirty-bar"
          data-ink-gal-prep-dirty-bar
        >
          <span class="ink-gal-prep-dirty-text">有未保存的分幕修改</span>
          <div class="ink-gal-prep-dirty-actions">
            <button
              type="button"
              class="ink-gal-prep-mini-btn"
              :disabled="isBusy"
              data-ink-action="gal-discard-draft"
              @click="discardGalDraft()"
            >
              放弃修改
            </button>
            <button
              type="button"
              class="ink-gal-prep-mini-btn ink-gal-prep-mini-btn--accent"
              :disabled="!canSaveDraft"
              data-ink-action="gal-save-draft-inline"
              @click="handleSaveDraft"
            >
              仅保存分幕
            </button>
          </div>
        </div>

        <!-- Unmapped Beat Warning Banner -->
        <div
          v-if="hasUnmappedBeats"
          class="ink-gal-prep-alert ink-gal-prep-alert--warn"
          role="alert"
          data-ink-gal-prep-unmapped-alert
        >
          <SvgIcon name="alert" :size="14" />
          <span>存在未定位的分幕，请先为其重新指定起始句</span>
        </div>

        <!-- Case A: Editable Beat Draft Cards -->
        <div v-if="draftBeats.length > 0" class="ink-gal-prep-card-list">
          <article
            v-for="(beat, idx) in draftBeats"
            :key="beat.id"
            class="ink-gal-prep-card"
            :class="{ 'ink-gal-prep-card--unmapped': isBeatUnmapped(beat) }"
            :data-ink-gal-prep-beat="beat.id"
            :data-ink-gal-beat-unmapped="isBeatUnmapped(beat) ? 'true' : undefined"
          >
            <div class="ink-gal-prep-card-head">
              <button
                v-if="beatThumbnail(beat)"
                type="button"
                class="ink-gal-prep-thumb"
                :disabled="isBeatThumbDisabled(beat)"
                :title="beatThumbTooltip(beat)"
                :aria-label="beatThumbTooltip(beat)"
                data-ink-action="gal-preview-beat"
                @click="handlePreviewBeat(beat)"
              >
                <img
                  :src="beatThumbnail(beat)!"
                  :alt="beat.title || `第 ${idx + 1} 幕`"
                />
              </button>

              <div class="ink-gal-prep-card-meta">
                <div class="ink-gal-prep-card-title-row">
                  <span class="ink-gal-prep-beat-idx">第 {{ idx + 1 }} 幕</span>
                  <input
                    type="text"
                    class="ink-gal-prep-title-input"
                    :value="beat.title"
                    :disabled="isBusy"
                    placeholder="输入本幕标题"
                    :aria-label="`第 ${idx + 1} 幕标题`"
                    :data-ink-gal-beat-title="beat.id"
                    @input="handleBeatTitleInput(beat.id, $event)"
                  />
                </div>
                <div class="ink-gal-prep-card-badges">
                  <span class="ink-gal-prep-range-pill" data-ink-gal-beat-range>
                    {{ beatLineRangeLabel(idx) }}
                  </span>
                  <span
                    class="ink-gal-prep-status-badge"
                    :class="beatStatusBadge(beat).cls"
                    data-ink-gal-beat-status
                    :data-ink-gal-beat-unmapped-badge="isBeatUnmapped(beat) ? '' : undefined"
                  >
                    {{ beatStatusBadge(beat).label }}
                  </span>
                  <span
                    class="ink-gal-prep-profile-pill"
                    :class="{
                      'ink-gal-prep-profile-pill--invalid':
                        beatActualProfile(beat).profileId && !isBeatProfileValid(beat),
                      'ink-gal-prep-profile-pill--bound':
                        isBeatProfileValid(beat) && beatActualProfile(beat).differsFromTopSelected,
                    }"
                    :data-ink-gal-beat-profile="beat.id"
                  >
                    {{
                      beatActualProfile(beat).profileId && !isBeatProfileValid(beat)
                        ? `方案已失效：${beatActualProfile(beat).profileName}`
                        : beatActualProfile(beat).differsFromTopSelected
                          ? `按「${beatActualProfile(beat).profileName}」生成`
                          : beatActualProfile(beat).profileName
                    }}
                  </span>
                </div>
              </div>
            </div>

            <div
              v-if="isBeatUnmapped(beat)"
              class="ink-gal-prep-unmapped-box"
              role="alert"
              :data-ink-gal-beat-unmapped-info="beat.id"
            >
              <SvgIcon name="alert" :size="13" />
              <span>
                原定位句已变化，请重新指定起始句<template v-if="beat.originalAnchor?.exact"
                  >：<em>「{{ beat.originalAnchor.exact }}」</em></template
                >
              </span>
            </div>

            <!-- Start Line, Profile & Reuse Controls -->
            <div class="ink-gal-prep-card-controls">
              <label class="ink-gal-prep-inline-field">
                <span class="ink-gal-prep-inline-label">调整起始句</span>
                <select
                  class="ink-gal-prep-select ink-gal-prep-select--sm"
                  :value="isBeatUnmapped(beat) ? '' : String(beat.startLineIndex)"
                  :disabled="isBusy"
                  aria-label="调整起始句"
                  :data-ink-gal-beat-start="beat.id"
                  @change="handleBeatStartLineChange(beat.id, $event)"
                >
                  <option v-if="isBeatUnmapped(beat)" value="" disabled>
                    请选择起始句…
                  </option>
                  <option
                    v-for="line in lines"
                    :key="line.segment.id"
                    :value="String(line.index)"
                    :disabled="isLineOccupiedByOther(line.index, beat.id)"
                  >
                    {{ formatLineOption(line, beat.id) }}
                  </option>
                </select>
              </label>

              <label
                v-if="canSwitchBeatProfile(beat)"
                class="ink-gal-prep-inline-field"
              >
                <span class="ink-gal-prep-inline-label">切换方案</span>
                <select
                  class="ink-gal-prep-select ink-gal-prep-select--sm"
                  :value="isBeatProfileValid(beat) ? beatActualProfile(beat).profileId : ''"
                  :disabled="isBusy"
                  aria-label="切换本幕生图方案"
                  :data-ink-gal-beat-profile-select="beat.id"
                  @change="handleBeatProfileSwitch(beat.id, $event)"
                >
                  <option
                    v-if="!isBeatProfileValid(beat)"
                    value=""
                    disabled
                  >
                    {{ beatActualProfile(beat).profileName }}（方案已失效，请切换）
                  </option>
                  <option
                    v-for="profile in eligibleProfiles"
                    :key="profile.id"
                    :value="profile.id"
                  >
                    {{ profile.name }}
                  </option>
                </select>
              </label>

              <label
                v-if="reusableIllustrations.length > 0"
                class="ink-gal-prep-inline-field"
              >
                <span class="ink-gal-prep-inline-label">已有插画</span>
                <select
                  class="ink-gal-prep-select ink-gal-prep-select--sm"
                  :value="boundReusableId(beat)"
                  :disabled="isBusy"
                  aria-label="绑定已有插画或改为新建草稿"
                  :data-ink-gal-beat-reuse="beat.id"
                  @change="handleBeatReuseChange(beat, $event)"
                >
                  <option value="">改为新建草稿</option>
                  <option
                    v-for="ill in reusableIllustrations"
                    :key="ill.annotationId"
                    :value="ill.annotationId"
                  >
                    绑定已有插画 · {{ ill.label }}
                  </option>
                </select>
              </label>
            </div>

            <!-- Card Action Buttons -->
            <div class="ink-gal-prep-card-actions">
              <button
                type="button"
                class="ink-gal-prep-mini-btn"
                :aria-expanded="expandedBeats[beat.id] ? 'true' : 'false'"
                data-ink-action="gal-toggle-prompt"
                :data-ink-gal-beat-id="beat.id"
                @click="toggleBeatPrompt(beat.id)"
              >
                <SvgIcon name="edit" :size="12" />
                <span>编辑提示词</span>
                <SvgIcon
                  :name="expandedBeats[beat.id] ? 'chevron-up' : 'chevron-down'"
                  :size="12"
                />
              </button>

              <button
                type="button"
                class="ink-gal-prep-mini-btn ink-gal-prep-mini-btn--accent"
                :disabled="isSingleBeatGenDisabled(beat)"
                :title="singleBeatGenTooltip(beat)"
                data-ink-action="gal-generate-beat"
                :data-ink-gal-beat-id="beat.id"
                @click="handleGenerateSingleBeat(beat)"
              >
                <span
                  v-if="isBeatGenerating(beat)"
                  class="ink-spinner ink-gal-btn-spinner"
                  aria-hidden="true"
                />
                <SvgIcon v-else :name="beatHasImage(beat) ? 'refresh' : 'image'" :size="12" />
                <span>{{ beatHasImage(beat) ? '重抽此幕' : '单独生图' }}</span>
              </button>

              <button
                type="button"
                class="ink-gal-prep-mini-btn ink-gal-prep-mini-btn--danger"
                :disabled="isBusy"
                data-ink-action="gal-remove-beat"
                :data-ink-gal-beat-id="beat.id"
                @click="removeGalDraftBeat(beat.id)"
              >
                <SvgIcon name="trash" :size="12" />
                <span>移除此幕</span>
              </button>
            </div>

            <p
              v-if="!beatHasImage(beat) && !beatDisplayPrompt(beat).basePrompt.trim()"
              class="ink-gal-prep-prompt-hint"
              data-ink-gal-beat-empty-prompt
            >
              请展开「编辑提示词」填写正面提示词后再单独生图
            </p>

            <!-- Collapsible Prompt Editor -->
            <div
              v-if="expandedBeats[beat.id]"
              class="ink-gal-prep-prompt-editor"
              :data-ink-gal-beat-editor="beat.id"
            >
              <label class="ink-gal-prep-edit-field">
                <span>画面简述</span>
                <input
                  type="text"
                  class="ink-gal-prep-input"
                  :value="beatDisplayPrompt(beat).summary"
                  :disabled="isBusy"
                  placeholder="本幕构图焦点与动作阶段"
                  :data-ink-gal-beat-summary="beat.id"
                  @input="handleBeatFieldInput(beat.id, 'summary', $event)"
                />
              </label>

              <label class="ink-gal-prep-edit-field">
                <span>正面提示词</span>
                <textarea
                  rows="3"
                  class="ink-gal-prep-textarea"
                  :value="beatDisplayPrompt(beat).basePrompt"
                  :disabled="isBusy"
                  placeholder="输入单图正面提示词（Tag 或描述）"
                  :data-ink-gal-beat-base-prompt="beat.id"
                  @input="handleBeatFieldInput(beat.id, 'basePrompt', $event)"
                />
              </label>

              <label class="ink-gal-prep-edit-field">
                <span>自然语言描述</span>
                <textarea
                  rows="2"
                  class="ink-gal-prep-textarea"
                  :value="beatDisplayPrompt(beat).nlPrompt"
                  :disabled="isBusy"
                  placeholder="可选自然语言画面描述"
                  :data-ink-gal-beat-nl-prompt="beat.id"
                  @input="handleBeatFieldInput(beat.id, 'nlPrompt', $event)"
                />
              </label>

              <label class="ink-gal-prep-edit-field">
                <span>场景负面词</span>
                <input
                  type="text"
                  class="ink-gal-prep-input"
                  :value="beatDisplayPrompt(beat).negative"
                  :disabled="isBusy"
                  placeholder="可选场景负面词"
                  :data-ink-gal-beat-negative="beat.id"
                  @input="handleBeatFieldInput(beat.id, 'negative', $event)"
                />
              </label>

              <div class="ink-gal-prep-shot-grid">
                <label class="ink-gal-prep-edit-field">
                  <span>景别</span>
                  <select
                    class="ink-gal-prep-select ink-gal-prep-select--sm"
                    :value="beatDisplayPrompt(beat).framing"
                    :disabled="isBusy"
                    :data-ink-gal-beat-framing="beat.id"
                    @change="handleBeatShotChange(beat.id, 'framing', $event)"
                  >
                    <option
                      v-for="opt in FRAMING_OPTIONS"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                </label>

                <label class="ink-gal-prep-edit-field">
                  <span>视角</span>
                  <select
                    class="ink-gal-prep-select ink-gal-prep-select--sm"
                    :value="beatDisplayPrompt(beat).angle"
                    :disabled="isBusy"
                    :data-ink-gal-beat-angle="beat.id"
                    @change="handleBeatShotChange(beat.id, 'angle', $event)"
                  >
                    <option
                      v-for="opt in ANGLE_OPTIONS"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                </label>

                <label class="ink-gal-prep-edit-field">
                  <span>衔接</span>
                  <select
                    class="ink-gal-prep-select ink-gal-prep-select--sm"
                    :value="beatDisplayPrompt(beat).relation"
                    :disabled="isBusy"
                    :data-ink-gal-beat-relation="beat.id"
                    @change="handleBeatShotChange(beat.id, 'relation', $event)"
                  >
                    <option
                      v-for="opt in RELATION_OPTIONS"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                </label>
              </div>
            </div>

            <!-- Per-Beat Error Bar -->
            <div
              v-if="beatErrorMessage(beat)"
              class="ink-gal-prep-beat-error"
              role="alert"
              :data-ink-gal-beat-error="beat.id"
            >
              <SvgIcon name="alert" :size="13" />
              <span class="ink-gal-prep-beat-error-text">{{ beatErrorMessage(beat) }}</span>
              <button
                type="button"
                class="ink-gal-prep-mini-btn ink-gal-prep-mini-btn--accent"
                :disabled="isSingleBeatGenDisabled(beat)"
                data-ink-action="gal-retry-beat"
                @click="handleGenerateSingleBeat(beat)"
              >
                重试
              </button>
            </div>
          </article>
        </div>

        <!-- Case B: Derived Existing Illustrations Preview -->
        <div
          v-else-if="!galDirectorState.draft && galDirectorState.readiness?.beats.length"
          class="ink-gal-prep-derived-wrap"
          data-ink-gal-prep-derived
        >
          <p class="ink-gal-prep-derived-note">
            当前按本楼已有插画自动分幕；可点击「AI 自动分幕」或「手动新增一幕」自定义导演分幕计划。
          </p>
          <div class="ink-gal-prep-card-list">
            <div
              v-for="(beat, idx) in galDirectorState.readiness.beats"
              :key="beat.beatId"
              class="ink-gal-prep-derived-card"
              data-ink-gal-derived-beat
            >
              <button
                v-if="derivedBeatHasReadyImage(beat)"
                type="button"
                class="ink-gal-prep-thumb"
                title="点击跳到该幕试看"
                aria-label="点击跳到该幕试看"
                @click="handlePreviewDerivedBeat(idx)"
              >
                <img :src="beat.imagePath!" :alt="beat.title || `第 ${idx + 1} 幕`" />
              </button>
              <div class="ink-gal-prep-derived-info">
                <div class="ink-gal-prep-derived-title">
                  {{ beat.title ? `第 ${idx + 1} 幕 · ${beat.title}` : `第 ${idx + 1} 幕` }}
                </div>
                <div class="ink-gal-prep-card-badges">
                  <span class="ink-gal-prep-range-pill">{{ derivedBeatRangeLabel(beat) }}</span>
                  <span
                    class="ink-gal-prep-status-badge"
                    :class="derivedBeatStatusBadge(beat).cls"
                    data-ink-gal-derived-status
                  >
                    {{ derivedBeatStatusBadge(beat).label }}
                  </span>
                  <span v-if="beat.profileName" class="ink-gal-prep-profile-pill">
                    {{ beat.profileName }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Case C: Empty Beat State -->
        <div v-else class="ink-gal-prep-empty" data-ink-gal-prep-empty>
          <SvgIcon name="sparkles" :size="20" />
          <p v-if="galDirectorState.draft">
            当前分幕草案已清空，可点击「手动新增一幕」、「放弃修改」恢复原计划，或点击「清空分幕计划」恢复按插画自动分幕。
          </p>
          <p v-else>
            暂无分幕计划，点击上方「AI 自动分幕」一键拆幕，或点击「手动新增一幕」自由编排。
          </p>
        </div>
      </section>
    </div>

    <!-- Section 3: Fixed Bottom Budget Board & One-Click Prep Bar -->
    <footer class="ink-gal-prep-footer" data-ink-gal-prep-footer>
      <!-- Budget Summary -->
      <div class="ink-gal-prep-budget" data-ink-gal-prep-budget>
        <div
          v-if="isCheckingReadiness"
          class="ink-gal-prep-budget-row ink-gal-prep-budget-row--checking"
          data-ink-gal-budget-checking
        >
          <span class="ink-spinner ink-gal-btn-spinner" aria-hidden="true" />
          <span>正在核验资源状态…</span>
        </div>
        <template v-else>
          <div class="ink-gal-prep-budget-row" data-ink-gal-budget-images>
            <SvgIcon name="image" :size="13" />
            <span>{{ `画面已就绪 ${imageBudget.ready}/${imageBudget.total} 幕（需新生成 ${imageBudget.missing} 张）` }}</span>
            <span
              v-if="imageBudget.unsavedNew > 0"
              class="ink-gal-prep-budget-tag"
            >
              含 {{ imageBudget.unsavedNew }} 幕未保存新建
            </span>
          </div>
          <div class="ink-gal-prep-budget-row" data-ink-gal-budget-audio>
            <SvgIcon name="volume-2" :size="13" />
            <span>{{ `语音已就绪 ${audioBudget.ready}/${audioBudget.total} 句（需合成 ${audioBudget.missing} 句）` }}</span>
          </div>
        </template>
      </div>

      <!-- Unreachable Server Assets Notice -->
      <div
        v-if="!isCheckingReadiness && unreachableAssetCount > 0"
        class="ink-gal-prep-alert ink-gal-prep-alert--warn"
        role="alert"
        data-ink-gal-prep-unreachable
      >
        <SvgIcon name="alert" :size="14" />
        <span>
          检测到 {{ unreachableAssetCount }} 项服务端资源暂不可达，请检查酒馆服务或网络后重试
        </span>
      </div>

      <!-- Prep Toggles -->
      <div class="ink-gal-prep-toggles" data-ink-gal-prep-options>
        <label
          class="ink-gal-prep-check-row"
          :class="{ 'ink-gal-prep-check-row--disabled': !hasEligibleProfiles }"
          :title="hasEligibleProfiles ? '生成缺失画面' : '无可用单图方案，无法生成画面'"
        >
          <input
            type="checkbox"
            class="ink-gal-prep-checkbox"
            :checked="effectivePrepareImages"
            :disabled="isBusy || !hasEligibleProfiles"
            data-ink-gal-prep-toggle-images
            @change="handleTogglePrepareImages"
          />
          <span>生成缺失画面</span>
        </label>

        <label
          class="ink-gal-prep-check-row"
          :class="{ 'ink-gal-prep-check-row--disabled': !isTtsEnabled }"
        >
          <input
            type="checkbox"
            class="ink-gal-prep-checkbox"
            :checked="effectivePrepareAudio"
            :disabled="isBusy || !isTtsEnabled"
            data-ink-gal-prep-toggle-audio
            @change="handleTogglePrepareAudio"
          />
          <span>生成缺失语音</span>
        </label>
      </div>

      <!-- Missing / Stale Voice Script Notice & Mode Switch -->
      <div
        v-if="showScriptModeNotice"
        class="ink-gal-prep-script-notice"
        data-ink-gal-prep-script-notice
      >
        <span class="ink-gal-prep-script-notice-text">
          将先按「{{ audioScriptModeLabel }}」建立本楼语音剧本
        </span>
        <div class="ink-gal-prep-script-modes" role="group" aria-label="语音剧本模式">
          <button
            type="button"
            class="ink-gal-prep-seg-btn ink-gal-prep-seg-btn--sm"
            :class="{ 'ink-gal-prep-seg-btn--active': galDirectorState.audioScriptMode === 'rule' }"
            :disabled="isBusy"
            data-ink-gal-script-mode="rule"
            @click="handleSetAudioScriptMode('rule')"
          >
            极速规则
          </button>
          <button
            type="button"
            class="ink-gal-prep-seg-btn ink-gal-prep-seg-btn--sm"
            :class="{
              'ink-gal-prep-seg-btn--active': galDirectorState.audioScriptMode === 'director',
            }"
            :disabled="isBusy"
            data-ink-gal-script-mode="director"
            @click="handleSetAudioScriptMode('director')"
          >
            LLM 导演
          </button>
        </div>
      </div>

      <!-- Dual Progress Bars -->
      <div
        v-if="galDirectorState.phase === 'preparing'"
        class="ink-gal-prep-progress"
        data-ink-gal-prep-progress
      >
        <div
          v-if="galDirectorState.imageProgress.total > 0"
          class="ink-gal-prep-progress-item"
          data-ink-gal-progress-images
        >
          <div class="ink-gal-prep-progress-label">{{ imageProgressLabel }}</div>
          <div class="ink-gal-prep-progress-track">
            <div
              class="ink-gal-prep-progress-fill"
              :style="{ width: `${imageProgressPct}%` }"
            />
          </div>
        </div>

        <div
          v-if="galDirectorState.audioProgress.total > 0"
          class="ink-gal-prep-progress-item"
          data-ink-gal-progress-audio
        >
          <div class="ink-gal-prep-progress-label">{{ audioProgressLabel }}</div>
          <div class="ink-gal-prep-progress-track">
            <div
              class="ink-gal-prep-progress-fill ink-gal-prep-progress-fill--audio"
              :style="{ width: `${audioProgressPct}%` }"
            />
          </div>
        </div>
      </div>

      <!-- Phase / Error Banners -->
      <div
        v-if="galDirectorState.errorMessage"
        class="ink-gal-prep-alert ink-gal-prep-alert--error"
        role="alert"
        data-ink-gal-prep-error
      >
        <SvgIcon name="alert" :size="14" />
        <span>{{ galDirectorState.errorMessage }}</span>
      </div>
      <div
        v-else-if="galDirectorState.phase === 'done' && galDirectorState.readiness?.allReady === true"
        class="ink-gal-prep-alert ink-gal-prep-alert--done"
        data-ink-gal-prep-done
      >
        <SvgIcon name="check-circle" :size="14" />
        <span>本楼已准备完毕，随时可丝滑放映</span>
      </div>
      <div
        v-else-if="galDirectorState.phase === 'done'"
        class="ink-gal-prep-alert ink-gal-prep-alert--muted"
        data-ink-gal-prep-partial-done
      >
        <SvgIcon name="info" :size="14" />
        <span>{{ galDirectorState.statusMessage || '当前任务已完成，仍有未就绪资源' }}</span>
      </div>
      <div
        v-else-if="galDirectorState.phase === 'cancelled'"
        class="ink-gal-prep-alert ink-gal-prep-alert--muted"
        data-ink-gal-prep-cancelled
      >
        <SvgIcon name="info" :size="14" />
        <span>备场已停止，已完成资源已自动保留</span>
      </div>
      <div
        v-else-if="galDirectorState.phase === 'planning'"
        class="ink-gal-prep-alert ink-gal-prep-alert--busy"
        data-ink-gal-prep-planning
      >
        <span class="ink-spinner ink-gal-btn-spinner" aria-hidden="true" />
        <span>正在规划剧情分幕…</span>
      </div>
      <div
        v-else-if="galDirectorState.phase === 'idle' && galDirectorState.statusMessage"
        class="ink-gal-prep-alert ink-gal-prep-alert--muted"
        data-ink-gal-prep-status
      >
        <SvgIcon name="info" :size="14" />
        <span>{{ galDirectorState.statusMessage }}</span>
      </div>

      <!-- Footer Action Bar -->
      <div class="ink-gal-prep-actions">
        <button
          v-if="isBusy"
          type="button"
          class="ink-gal-prep-btn ink-gal-prep-btn--danger ink-gal-prep-btn--full"
          data-ink-action="gal-cancel-prep"
          @click="cancelGalPrep()"
        >
          <SvgIcon name="square" :size="13" />
          <span>停止备场</span>
        </button>

        <template v-else>
          <button
            type="button"
            class="ink-gal-prep-btn"
            :class="{ 'ink-gal-prep-btn--highlight': galDirectorState.draftDirty }"
            :disabled="!canSaveDraft"
            data-ink-action="gal-save-draft"
            @click="handleSaveDraft"
          >
            <span>仅保存分幕</span>
          </button>

          <button
            type="button"
            class="ink-gal-prep-btn ink-gal-prep-btn--primary"
            :disabled="!canStartPrep"
            data-ink-action="gal-start-prep"
            @click="handleStartPrep"
          >
            <SvgIcon name="sparkles" :size="13" />
            <span>一键备场</span>
          </button>

          <button
            type="button"
            class="ink-gal-prep-btn ink-gal-prep-btn--show"
            :disabled="!canStartShow"
            data-ink-action="gal-start-show"
            @click="handleStartShow"
          >
            <SvgIcon name="play" :size="13" />
            <span>{{ galDirectorState.draftDirty ? '保存并开始放映' : '开始 GAL 放映' }}</span>
          </button>
        </template>
      </div>
    </footer>
  </aside>
</template>
