<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, toRaw, watch } from 'vue';
import {
  audioPlayerState,
  pause,
  resume,
  setPlaybackRate,
} from '../audio/player';
import { resolveEffectiveCharacters } from '../core/charExpand';
import {
  buildStoryLayout,
  buildTheaterLayout,
  type StoryAnnotationAttachment,
  type StoryComicAttachment,
  type TheaterBlock,
} from '../core/floorLayout';
import {
  SPEECH_EMOTIONS,
  type AudioCandidate,
  type FloorStageViewMode,
  type SentenceAnnotation,
  type ShotSpec,
  type SpeechEmotion,
  type SpeechSegment,
  type SpeechSegmentKind,
  type StoryboardPage,
  type TtsReadingMode,
  type TtsScriptMode,
  type VoiceScript,
} from '../core/types';
import { filterPlayableSegments } from '../core/voiceScript';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerAudioPath } from '../st/files';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import {
  beginFloorStagePregen,
  failFloorStagePregen,
  finishFloorStagePregen,
  floorSegmentDraftKey,
  floorStageKey,
  floorStageState,
  openQuickAvatarModal,
  requestLocatePlayingSegment,
  setFloorSegmentDraft,
  setFloorStageScriptMode,
  setKaraokeFollowing,
  type VoiceSegmentEditDraft,
} from '../state/floorStageState';
import {
  branchImpacts,
  cancelStoryboardGeneration,
  deleteStoryboardPageForMessage,
  generateAndSaveCharacterAvatar,
  generateMissingPanelsForStoryboard,
  generateNextMissingPanelForStoryboard,
  generatingAvatarIds,
  isComicPlanAnnotationId,
  storyboardBatchAnnotationId,
} from '../state/pipeline';
import type { FloorActionHandlers } from '../state/pipelineContract';
import { runtimeEntries, runtimeKey, type PendingComicPlanMeta } from '../state/runtime';
import { chatSettings, settings } from '../state/settings';
import {
  assertVoiceSynthesisReady,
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
  type InkSelectOption,
} from '../ui/components';
import { resolvedThemeRef } from '../ui/shadow';
import type {
  IllustrationStudioAdvancedSection,
  IllustrationStudioTabId,
} from '../ui/studioState';
import {
  commitChatOverrides,
  formatSpeechEmotionLabel,
  openSettings,
} from '../ui/uiState';
import ComicPageCard from './ComicPageCard.vue';
import IllustrationCard from './IllustrationCard.vue';
import KaraokeText from './KaraokeText.vue';
import { closeLightboxIfMatches } from './lightboxState';

const props = withDefaults(
  defineProps<{
    chatId: string;
    messageId: number;
    swipeId: string;
    message: STMessage;
    revision: number;
    viewMode: 'story' | 'theater';
    handlers: FloorActionHandlers;
    isAnnotating?: boolean;
    annotationMode?: 'illustration' | 'comic';
    orphanExpandSeq?: number;
    onSwitchViewMode: (mode: FloorStageViewMode) => void;
    onAnnotate: (mode: 'illustration' | 'comic') => void;
    onOpenAnnotationLightbox: (annotation: SentenceAnnotation, candidateId?: string | null) => void;
    onSyncAndRerun: (annotationId: string) => void;
    onDismissDrift: (annotationId: string) => void;
  }>(),
  {
    isAnnotating: false,
    annotationMode: 'illustration',
    orphanExpandSeq: 0,
  },
);

const toast = useToast();
const { confirm } = useConfirm();

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

const KIND_OPTIONS: InkSelectOption<SpeechSegmentKind>[] = [
  { value: 'dialogue', label: '对白' },
  { value: 'narration', label: '旁白' },
  { value: 'thought', label: '独白' },
];

const EMOTION_OPTIONS: InkSelectOption<SpeechEmotion>[] = SPEECH_EMOTIONS.map((emotion) => ({
  value: emotion,
  label: formatSpeechEmotionLabel(emotion),
}));

const stageRootRef = ref<HTMLElement | null>(null);
const moreMenuOpen = ref(false);
const moreTriggerRef = ref<HTMLButtonElement | null>(null);
const moreMenuRef = ref<HTMLDivElement | null>(null);
const orphanedExpanded = ref(false);
const expandedRefineBlockId = ref<string | null>(null);
const brokenAvatars = reactive<Record<string, boolean>>({});
const savingDraftCounts = reactive<Record<string, number>>({});
const draftVersions = new Map<string, number>();
let expressiveEditSeq = 0;
let isUnmounted = false;

// ============================================================================
// Cloning Helpers (STMessage is non-reactive; fresh snapshots keep cards synced)
// ============================================================================

function cloneShot(shot: ShotSpec): ShotSpec {
  return {
    ...shot,
    subjects: shot.subjects.map((subject) => ({ ...subject })),
    references: shot.references.map((ref) => ({ ...ref })),
  };
}

function cloneAnnotation(ann: SentenceAnnotation): SentenceAnnotation {
  return {
    ...ann,
    anchor: {
      ...ann.anchor,
      ...(ann.anchor.semanticUnits
        ? {
            semanticUnits: ann.anchor.semanticUnits.map((unit) => ({
              ...unit,
              ...(unit.aliases ? { aliases: [...unit.aliases] } : {}),
            })),
          }
        : {}),
    },
    draft: {
      ...ann.draft,
      characters: ann.draft.characters.map((slot) => ({ ...slot })),
      ...(ann.draft.shot ? { shot: cloneShot(ann.draft.shot) } : {}),
    },
    candidates: ann.candidates.map((candidate) => ({
      ...candidate,
      ...(candidate.quoteSnapshot !== undefined ? { quoteSnapshot: candidate.quoteSnapshot } : {}),
      finalPromptSnapshot: {
        ...candidate.finalPromptSnapshot,
        charCaptions: candidate.finalPromptSnapshot.charCaptions?.map((cap) => ({
          ...cap,
          ...(cap.center ? { center: { ...cap.center } } : {}),
        })),
      },
      ...(candidate.paramsSnapshot
        ? {
            paramsSnapshot: {
              ...candidate.paramsSnapshot,
              ...(candidate.paramsSnapshot.naiParams
                ? { naiParams: { ...candidate.paramsSnapshot.naiParams } }
                : {}),
              ...(candidate.paramsSnapshot.openaiParams
                ? { openaiParams: { ...candidate.paramsSnapshot.openaiParams } }
                : {}),
            },
          }
        : {}),
      ...(candidate.lineage
        ? {
            lineage: {
              ...candidate.lineage,
              ...(candidate.lineage.usedFacts
                ? { usedFacts: candidate.lineage.usedFacts.map((fact) => ({ ...fact })) }
                : {}),
              ...(candidate.lineage.referencePaths
                ? { referencePaths: [...candidate.lineage.referencePaths] }
                : {}),
            },
          }
        : {}),
      ...(candidate.critique
        ? {
            critique: {
              ...candidate.critique,
              findings: candidate.critique.findings.map((finding) => ({ ...finding })),
            },
          }
        : {}),
    })),
  };
}

function cloneStoryboardPage(page: StoryboardPage): StoryboardPage {
  return {
    id: page.id,
    title: page.title,
    template: page.template,
    readingOrder: page.readingOrder,
    createdAt: page.createdAt,
    updatedAt: page.updatedAt,
    ...(page.profileId ? { profileId: page.profileId } : {}),
    ...(page.backendType ? { backendType: page.backendType } : {}),
    ...(page.sourceExcerpt !== undefined ? { sourceExcerpt: page.sourceExcerpt } : {}),
    ...(page.sourceSelections ? { sourceSelections: [...page.sourceSelections] } : {}),
    ...(page.sourceAnchors ? { sourceAnchors: page.sourceAnchors.map((a) => ({ ...a })) } : {}),
    ...(page.exportedPath ? { exportedPath: page.exportedPath } : {}),
    panels: page.panels.map((panel) => ({
      id: panel.id,
      ...(panel.annotationId ? { annotationId: panel.annotationId } : {}),
      ...(panel.candidateId ? { candidateId: panel.candidateId } : {}),
      ...(panel.imagePath ? { imagePath: panel.imagePath } : {}),
      ...(panel.imageSize ? { imageSize: { ...panel.imageSize } } : {}),
      ...(panel.quote ? { quote: panel.quote } : {}),
      crop: {
        cx: panel.crop.cx,
        cy: panel.crop.cy,
        zoom: panel.crop.zoom,
      },
      overlays: panel.overlays.map((overlay) => ({ ...overlay })),
    })),
  };
}

// ============================================================================
// Stage Theme, Layout & Voice State
// ============================================================================

const resolvedStageStyle = computed<'paper' | 'dark'>(() => {
  const pref = settings.floorStageStyle ?? 'auto';
  if (pref === 'paper') return 'paper';
  if (pref === 'dark') return 'dark';
  return resolvedThemeRef.value === 'light' ? 'paper' : 'dark';
});

const ttsEnabled = computed(() => settings.ttsEnabled !== false);

const currentFloorKey = computed(() =>
  floorStageKey(props.chatId, props.message, props.swipeId),
);

const effectiveReadingMode = computed<TtsReadingMode>(
  () => chatSettings.ttsReadingModeOverride ?? settings.ttsReadingMode ?? 'audiobook',
);

const mergedCharacters = computed(() => {
  void props.revision;
  return resolveEffectiveCharacters(
    settings.globalCharacters,
    chatSettings.characters,
    chatSettings.enabledGlobalQualifiers,
  );
});

const committedScript = computed(() => {
  void props.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;
  return getCommittedVoiceScript(props.message, props.swipeId) ?? null;
});

const isScriptStale = computed(() => {
  void props.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;
  if (!committedScript.value) return false;
  return isVoiceScriptStale(props.message, committedScript.value);
});

const selectedScriptMode = computed<TtsScriptMode>(() => {
  void props.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;
  const key = currentFloorKey.value;
  if (floorStageState.scriptModeByFloor[key]) {
    return floorStageState.scriptModeByFloor[key]!;
  }
  return (
    committedScript.value?.mode ??
    chatSettings.ttsScriptModeOverride ??
    settings.ttsScriptMode ??
    'rule'
  );
});

function toComicPlanningPhase(
  entry: ReturnType<typeof runtimeEntries.get>,
): 'queued' | 'prompting' | 'saving' | null {
  if (!entry || entry.phase === 'error') return null;
  if (entry.phase === 'saving') return 'saving';
  if (entry.phase === 'queued') return 'queued';
  return 'prompting';
}

const layoutData = computed(() => {
  void props.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;

  const bucket = getMessageBucket(props.message, props.swipeId);
  const annotations = (bucket?.annotations ?? []).map(cloneAnnotation);
  const storyboards = (bucket?.storyboards ?? []).map(cloneStoryboardPage);

  const activeComicPlanEntries = [...runtimeEntries.values()]
    .filter(
      (rt) =>
        rt.target.chatId === props.chatId &&
        rt.target.messageId === props.messageId &&
        rt.target.swipeId === props.swipeId &&
        isComicPlanAnnotationId(rt.target.annotationId) &&
        rt.phase !== 'error',
    )
    .sort(
      (a, b) =>
        a.startedAt - b.startedAt ||
        (a.queuePosition ?? 0) - (b.queuePosition ?? 0) ||
        a.target.annotationId.localeCompare(b.target.annotationId),
    );

  const pendingComicPlans = activeComicPlanEntries.map((rt) => {
    const planMeta: PendingComicPlanMeta = rt.pendingComicPlan ?? {
      excerpt: '',
      profileName:
        settings.profiles.find((p) => p.id === settings.comicProfileId && p.mode === 'comic')
          ?.name ??
        settings.profiles.find((p) => p.mode === 'comic')?.name ??
        '',
    };
    return {
      cardKey: rt.target.annotationId,
      planningMeta: { ...planMeta },
      planningPhase: toComicPlanningPhase(rt) ?? 'prompting',
      savingStoryboardPageId: rt.phase === 'saving' ? rt.savingStoryboardPageId : undefined,
      createdAt: rt.startedAt,
    };
  });

  const baseInput = {
    message: props.message,
    textCleaning: settings.textCleaning,
    characters: mergedCharacters.value,
    annotations,
    storyboards,
    pendingComicPlans,
  };

  if (props.viewMode === 'theater') {
    return {
      story: null,
      theater: buildTheaterLayout({
        ...baseInput,
        voiceScript: committedScript.value,
        readingMode: effectiveReadingMode.value,
      }),
    };
  }
  return {
    story: buildStoryLayout(baseInput),
    theater: null,
  };
});

const storyLayout = computed(() => layoutData.value.story);
const theaterLayout = computed(() => layoutData.value.theater);

const activeFallbackAnnotations = computed<StoryAnnotationAttachment[]>(
  () => storyLayout.value?.fallbackAnnotations ?? theaterLayout.value?.fallbackAnnotations ?? [],
);
const activeFallbackComics = computed<StoryComicAttachment[]>(
  () => storyLayout.value?.fallbackComics ?? theaterLayout.value?.fallbackComics ?? [],
);
const activeOrphanedAnnotations = computed<SentenceAnnotation[]>(
  () => storyLayout.value?.orphanedAnnotations ?? theaterLayout.value?.orphanedAnnotations ?? [],
);

watch(
  () => props.orphanExpandSeq,
  (seq) => {
    if (seq > 0) orphanedExpanded.value = true;
  },
);

// ============================================================================
// Voice Runtime & Playback Status
// ============================================================================

const floorVoiceEntries = computed(() =>
  [...voiceRuntimeEntries.values()].filter(
    (entry) =>
      entry.chatId === props.chatId &&
      entry.messageId === props.messageId &&
      entry.swipeId === props.swipeId,
  ),
);

const isAnalyzing = computed(() =>
  floorVoiceEntries.value.some((entry) => entry.phase === 'analyzing'),
);

const isPregenning = computed(() => Boolean(floorStageState.pregenTokens[currentFloorKey.value]));

const floorError = computed(
  () =>
    floorVoiceEntries.value.find((entry) => entry.phase === 'error' && !entry.segmentId)
      ?.errorMessage ?? '',
);

const currentPregenError = computed(
  () => floorStageState.pregenErrors[currentFloorKey.value]?.message ?? '',
);

function segmentRuntimeEntry(segmentId: string) {
  return floorVoiceEntries.value.find((entry) => entry.segmentId === segmentId);
}

const isCurrentFloorInPlayer = computed(
  () =>
    audioPlayerState.status !== 'idle' &&
    audioPlayerState.status !== 'error' &&
    audioPlayerState.chatId === props.chatId &&
    audioPlayerState.messageId === props.messageId &&
    audioPlayerState.swipeId === props.swipeId,
);

const isFloorPlaying = computed(
  () => isCurrentFloorInPlayer.value && audioPlayerState.status === 'playing',
);

const isFloorLoading = computed(
  () => isCurrentFloorInPlayer.value && audioPlayerState.status === 'loading',
);

const isFloorPaused = computed(
  () => isCurrentFloorInPlayer.value && audioPlayerState.status === 'paused',
);

function isSegmentActiveInPlayer(segmentId: string): boolean {
  return (
    isCurrentFloorInPlayer.value &&
    audioPlayerState.currentSegmentId === segmentId &&
    (audioPlayerState.status === 'playing' ||
      audioPlayerState.status === 'loading' ||
      audioPlayerState.status === 'paused')
  );
}

function isBlockActiveInPlayer(block: TheaterBlock): boolean {
  return (
    isCurrentFloorInPlayer.value &&
    block.segments.some((seg) => seg.id === audioPlayerState.currentSegmentId)
  );
}

const readySegmentCount = computed(() => {
  void props.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;
  const segs = committedScript.value?.segments ?? [];
  return segs.filter((seg) =>
    Boolean(seg.selectedCandidateId && seg.candidates.some((c) => c.id === seg.selectedCandidateId)),
  ).length;
});

const theaterStatusLabel = computed(() => {
  void props.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;
  if (isAnalyzing.value) return '分析中…';
  if (isPregenning.value) return '预生成中…';
  if (!committedScript.value) return '极速预览';
  if (isScriptStale.value) return '正文已变';
  const total = committedScript.value.segments.length;
  return `已就绪 ${readySegmentCount.value}/${total}`;
});

const theaterStatusTone = computed<'busy' | 'preview' | 'stale' | 'ready'>(() => {
  void props.revision;
  void voiceDataRevision.value;
  void floorStageState.revision;
  if (isAnalyzing.value || isPregenning.value) return 'busy';
  if (!committedScript.value) return 'preview';
  if (isScriptStale.value) return 'stale';
  return 'ready';
});

const rateLabel = computed(() => {
  const r = audioPlayerState.playbackRate;
  return Number.isInteger(r) ? `${r}.0x` : `${r}x`;
});

const showLocatePlayingBtn = computed(
  () => isCurrentFloorInPlayer.value && !floorStageState.karaokeFollowing,
);

// Auto-follow active playing segment when karaokeFollowing is enabled
watch(
  () => [
    isCurrentFloorInPlayer.value,
    floorStageState.karaokeFollowing,
    audioPlayerState.currentSegmentId,
    props.viewMode,
  ] as const,
  ([inPlayer, following, segId, mode]) => {
    if (!inPlayer || !following || !segId || mode !== 'theater') return;
    void nextTick(() => {
      const root = stageRootRef.value;
      if (!root) return;
      const target = Array.from(root.querySelectorAll<HTMLElement>('[data-ink-seg-id]')).find(
        (el) => el.getAttribute('data-ink-seg-id') === segId,
      );
      target?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    });
  },
);

// ============================================================================
// Avatar Helpers & Actions
// ============================================================================

function hasValidAvatar(path: string | undefined): boolean {
  return Boolean(path && !brokenAvatars[path]);
}

function markAvatarBroken(path: string | undefined): void {
  if (path) brokenAvatars[path] = true;
}

function effectiveCardForBlock(block: TheaterBlock) {
  const card = block.characterCard;
  if (!card) return undefined;
  return mergedCharacters.value.find((item) => item.id === card.id);
}

function isAvatarGenerating(block: TheaterBlock): boolean {
  const card = effectiveCardForBlock(block);
  if (!card) return false;
  return generatingAvatarIds.has(card.id);
}

async function handleAvatarAction(block: TheaterBlock): Promise<void> {
  const card = effectiveCardForBlock(block);
  if (!card) {
    openQuickAvatarModal(block.speaker, props.messageId);
    return;
  }
  if (generatingAvatarIds.has(card.id)) return;
  try {
    const result = await generateAndSaveCharacterAvatar(card.id);
    delete brokenAvatars[result.path];
    toast.success(`已更新「${result.card.name}」人物头像`);
  } catch (error) {
    if (!(error instanceof Error && error.name === 'AbortError')) {
      toast.error(`生成头像失败：${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

// ============================================================================
// Theater Toolbar Actions
// ============================================================================

function isCancelledError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

function reportError(prefix: string, error: unknown): void {
  if (isCancelledError(error)) return;
  toast.error(`${prefix}：${error instanceof Error ? error.message : String(error)}`);
}

function handlePlaybackError(prefix: string, error: unknown): void {
  if (error instanceof MissingVoiceScriptError) {
    toast.info(error.message);
    return;
  }
  reportError(prefix, error);
}

function handleSelectScriptMode(mode: TtsScriptMode): void {
  setFloorStageScriptMode(props.chatId, props.message, props.swipeId, mode);
}

async function handleSwitchReadingMode(mode: TtsReadingMode): Promise<void> {
  await commitChatOverrides({ ttsReadingModeOverride: mode }, toast);
}

interface FrozenFloorIdentity {
  chatId: string;
  messageId: number;
  messageRef: STMessage;
  swipeId: string;
  text: string;
  script: VoiceScript | null;
  floorKey: string;
}

function captureFloorIdentity(): FrozenFloorIdentity {
  const messageRef = toRaw(props.message);
  return {
    chatId: props.chatId,
    messageId: props.messageId,
    messageRef,
    swipeId: props.swipeId,
    text: messageRef.mes ?? '',
    script: committedScript.value,
    floorKey: currentFloorKey.value,
  };
}

function isFrozenIdentityIntact(frozen: FrozenFloorIdentity, expectScriptUnchanged = true): boolean {
  if (isUnmounted) return false;
  if (props.chatId !== frozen.chatId) return false;
  if (props.messageId !== frozen.messageId) return false;
  if (toRaw(props.message) !== frozen.messageRef) return false;
  if (props.swipeId !== frozen.swipeId) return false;
  if ((frozen.messageRef.mes ?? '') !== frozen.text) return false;
  const liveCtx = tryGetStContext();
  if (!liveCtx || getChatId(liveCtx) !== frozen.chatId) return false;
  const liveMsg = liveCtx.chat?.[frozen.messageId];
  if (
    !liveMsg ||
    toRaw(liveMsg) !== frozen.messageRef ||
    getSwipeId(liveMsg) !== frozen.swipeId ||
    (liveMsg.mes ?? '') !== frozen.text
  ) {
    return false;
  }
  if (expectScriptUnchanged) {
    const liveScript = getCommittedVoiceScript(frozen.messageRef, frozen.swipeId) ?? null;
    if (liveScript !== frozen.script) return false;
  }
  return true;
}

/**
 * Single confirmation & frozen-identity gate for every script generation / overwrite path
 * (top toolbar rebuild, whole-floor pregen, stale play, stale refine).
 */
async function ensureOrConfirmRebuildScript(options: {
  forceRebuild?: boolean;
  requireSynthesisReady?: boolean;
  mode?: TtsScriptMode;
} = {}): Promise<{ script: VoiceScript; frozen: FrozenFloorIdentity } | null> {
  if (isAnalyzing.value) return null;
  const frozen = captureFloorIdentity();
  if (options.requireSynthesisReady) {
    assertVoiceSynthesisReady();
  }
  const hasExisting = Boolean(frozen.script);
  const stale = Boolean(frozen.script && isVoiceScriptStale(frozen.messageRef, frozen.script));
  const needsRebuild = !hasExisting || stale || Boolean(options.forceRebuild);
  if (!needsRebuild && frozen.script) {
    return { script: frozen.script, frozen };
  }

  if (hasExisting) {
    const accepted = await confirm({
      title: '重新生成配音剧本',
      message: stale
        ? '当前楼层正文已变化，重新生成剧本将覆盖原有精修与候选绑定，是否继续？'
        : '重新生成将覆盖当前楼层的逐句剧本、手工编辑与音频候选绑定，是否继续？',
      confirmText: '重新生成',
      cancelText: '取消',
      danger: true,
    });
    if (!accepted || !isFrozenIdentityIntact(frozen, true)) return null;
    if (options.requireSynthesisReady) {
      assertVoiceSynthesisReady();
    }
  }

  const mode = options.mode ?? selectedScriptMode.value;
  const built = await ensureVoiceScript(frozen.messageId, {
    mode,
    chatId: frozen.chatId,
    messageRef: frozen.messageRef,
    expectedText: frozen.text,
    swipeId: frozen.swipeId,
    forceRebuild: hasExisting,
    onlyIfMissing: !hasExisting,
  });
  if (!isFrozenIdentityIntact(frozen, false)) return null;
  delete floorStageState.pregenErrors[frozen.floorKey];
  return { script: built, frozen };
}

async function handleGenerateOrRebuildScript(): Promise<void> {
  if (isAnalyzing.value) return;
  const hadExisting = Boolean(committedScript.value);
  try {
    const result = await ensureOrConfirmRebuildScript({ forceRebuild: hadExisting });
    if (!result) return;
    toast.success(hadExisting ? '已重新生成配音剧本' : '已生成配音剧本');
  } catch (error) {
    reportError(hadExisting ? '重新生成剧本失败' : '生成剧本失败', error);
  }
}

async function handlePlayOrPauseFloor(): Promise<void> {
  if (isFloorPlaying.value || isFloorLoading.value) {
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
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
  try {
    if (frozen.script && isVoiceScriptStale(frozen.messageRef, frozen.script)) {
      const rebuilt = await ensureOrConfirmRebuildScript({
        forceRebuild: true,
        requireSynthesisReady: true,
      });
      if (!rebuilt) return;
      setKaraokeFollowing(true);
      await playMessageVoice(frozen.messageId, {
        readingMode: effectiveReadingMode.value,
        chatId: frozen.chatId,
        messageRef: frozen.messageRef,
        expectedText: frozen.text,
        swipeId: frozen.swipeId,
      });
      return;
    }
    setKaraokeFollowing(true);
    await playMessageVoice(frozen.messageId, {
      readingMode: effectiveReadingMode.value,
      autoBuildMode: selectedScriptMode.value,
      chatId: frozen.chatId,
      messageRef: frozen.messageRef,
      expectedText: frozen.text,
      swipeId: frozen.swipeId,
    });
  } catch (error) {
    handlePlaybackError('播放失败', error);
  }
}

function handleCycleRate(): void {
  const current = audioPlayerState.playbackRate;
  const idx = PLAYBACK_RATES.findIndex((rate) => Math.abs(rate - current) < 0.01);
  const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length] ?? 1;
  setPlaybackRate(nextRate);
}

async function handlePregenAll(): Promise<void> {
  moreMenuOpen.value = false;
  if (isPregenning.value || isAnalyzing.value) return;
  let token: number | null = null;
  try {
    assertVoiceSynthesisReady();
    const ensured = await ensureOrConfirmRebuildScript({
      forceRebuild: false,
      requireSynthesisReady: true,
    });
    if (!ensured) return;
    const { script, frozen } = ensured;
    token = beginFloorStagePregen(frozen.chatId, frozen.messageRef, frozen.swipeId);
    const playable = filterPlayableSegments(script, effectiveReadingMode.value);
    if (playable.length === 0) {
      finishFloorStagePregen(token);
      toast.info('当前楼层没有可合成的朗读片段');
      return;
    }
    for (const seg of playable) {
      if (!isFrozenIdentityIntact(frozen, false)) break;
      await synthesizeSegmentAudio(props.messageId, frozen.swipeId, seg.id);
    }
    finishFloorStagePregen(token);
    if (isFrozenIdentityIntact(frozen, false)) {
      toast.success(`已完成本楼 ${playable.length} 句音频预生成`);
    }
  } catch (error) {
    if (!isCancelledError(error)) {
      const msg = error instanceof Error ? error.message : String(error);
      if (token !== null) failFloorStagePregen(token, msg);
      toast.error(`预生成音频失败：${msg}`);
    } else if (token !== null) {
      finishFloorStagePregen(token);
    }
  }
}

async function handleDeleteScript(): Promise<void> {
  moreMenuOpen.value = false;
  const frozen = captureFloorIdentity();
  if (!frozen.script) return;
  const frozenCreatedAt = frozen.script.createdAt;
  const accepted = await confirm({
    title: '清空本楼剧本',
    message: '确定清空当前楼层的配音剧本与音频候选绑定吗？',
    confirmText: '确认清空',
    danger: true,
  });
  if (!accepted || !isFrozenIdentityIntact(frozen, true)) return;
  try {
    await deleteMessageVoiceScript(props.messageId, frozen.swipeId, {
      chatId: frozen.chatId,
      scriptCreatedAt: frozenCreatedAt,
    });
    expandedRefineBlockId.value = null;
    toast.success('已清空本楼剧本');
  } catch (error) {
    reportError('清空剧本失败', error);
  }
}

function handleOpenVoiceSettings(): void {
  moreMenuOpen.value = false;
  openSettings('voice');
}

function handleLocatePlaying(): void {
  setKaraokeFollowing(true);
  requestLocatePlayingSegment();
}

// ============================================================================
// Block-Tail Playback & Inline Refine Drawer
// ============================================================================

function matchBlockAfterRebuild(
  blocks: readonly TheaterBlock[],
  targetOffset: number | undefined,
  targetIndex: number,
): TheaterBlock | undefined {
  if (targetOffset !== undefined) {
    const byOffset = blocks.find(
      (b) =>
        b.startOffset !== undefined &&
        b.endOffset !== undefined &&
        b.startOffset <= targetOffset &&
        targetOffset < b.endOffset,
    );
    if (byOffset) return byOffset;
  }
  return blocks[targetIndex] ?? blocks[0];
}

async function confirmAndRebuildStaleScript(
  block: TheaterBlock,
  options: { requireSynthesisReady?: boolean } = {},
): Promise<TheaterBlock | null> {
  const targetOffset = block.startOffset;
  const targetIndex = block.index;
  const rebuilt = await ensureOrConfirmRebuildScript({
    forceRebuild: true,
    requireSynthesisReady: options.requireSynthesisReady,
  });
  if (!rebuilt) return null;
  await nextTick();
  if (!isFrozenIdentityIntact(rebuilt.frozen, false)) return null;
  const blocks = theaterLayout.value?.blocks ?? [];
  return matchBlockAfterRebuild(blocks, targetOffset, targetIndex) ?? null;
}

async function handlePlayBlock(block: TheaterBlock): Promise<void> {
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
  if (frozen.script && isVoiceScriptStale(frozen.messageRef, frozen.script)) {
    if (isAnalyzing.value) return;
    try {
      const matched = await confirmAndRebuildStaleScript(block, { requireSynthesisReady: true });
      if (!matched) return;
      const segIds = matched.segments.map((s) => s.id);
      if (segIds.length === 0) return;
      setKaraokeFollowing(true);
      await playMessageVoice(frozen.messageId, {
        segmentIds: segIds,
        readingMode: effectiveReadingMode.value,
        chatId: frozen.chatId,
        messageRef: frozen.messageRef,
        expectedText: frozen.text,
        swipeId: frozen.swipeId,
      });
    } catch (error) {
      handlePlaybackError('播放本段失败', error);
    }
    return;
  }

  const segIds = block.segments.map((s) => s.id);
  if (segIds.length === 0) return;
  try {
    setKaraokeFollowing(true);
    await playMessageVoice(frozen.messageId, {
      segmentIds: segIds,
      readingMode: effectiveReadingMode.value,
      autoBuildMode: selectedScriptMode.value,
      chatId: frozen.chatId,
      messageRef: frozen.messageRef,
      expectedText: frozen.text,
      swipeId: frozen.swipeId,
    });
  } catch (error) {
    handlePlaybackError('播放本段失败', error);
  }
}

async function handlePlayFromBlock(block: TheaterBlock): Promise<void> {
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
  if (frozen.script && isVoiceScriptStale(frozen.messageRef, frozen.script)) {
    if (isAnalyzing.value) return;
    try {
      const matched = await confirmAndRebuildStaleScript(block, { requireSynthesisReady: true });
      if (!matched) return;
      const first = matched.segments[0];
      if (!first) return;
      setKaraokeFollowing(true);
      await playMessageVoice(frozen.messageId, {
        startSegmentId: first.id,
        readingMode: effectiveReadingMode.value,
        chatId: frozen.chatId,
        messageRef: frozen.messageRef,
        expectedText: frozen.text,
        swipeId: frozen.swipeId,
      });
    } catch (error) {
      handlePlaybackError('从此播放失败', error);
    }
    return;
  }

  const first = block.segments[0];
  if (!first) return;
  try {
    setKaraokeFollowing(true);
    await playMessageVoice(frozen.messageId, {
      startSegmentId: first.id,
      readingMode: effectiveReadingMode.value,
      autoBuildMode: selectedScriptMode.value,
      chatId: frozen.chatId,
      messageRef: frozen.messageRef,
      expectedText: frozen.text,
      swipeId: frozen.swipeId,
    });
  } catch (error) {
    handlePlaybackError('从此播放失败', error);
  }
}

async function handleToggleRefineBlock(block: TheaterBlock): Promise<void> {
  if (isAnalyzing.value) return;
  if (expandedRefineBlockId.value === block.id) {
    expandedRefineBlockId.value = null;
    return;
  }
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, true)) return;
  if (frozen.script && isVoiceScriptStale(frozen.messageRef, frozen.script)) {
    try {
      const matched = await confirmAndRebuildStaleScript(block);
      if (!matched) return;
      expandedRefineBlockId.value = matched.id;
      toast.info('已重新生成配音剧本，可开始精修');
    } catch (error) {
      reportError('重新生成剧本失败', error);
    }
    return;
  }
  if (theaterLayout.value?.isPreview) {
    if (frozen.script) return;
    const targetOffset = block.startOffset;
    const targetIndex = block.index;
    try {
      await ensureVoiceScript(frozen.messageId, {
        mode: 'rule',
        chatId: frozen.chatId,
        messageRef: frozen.messageRef,
        expectedText: frozen.text,
        swipeId: frozen.swipeId,
        forceRebuild: false,
        onlyIfMissing: true,
      });
      await nextTick();
      if (!isFrozenIdentityIntact(frozen, false)) return;
      const blocks = theaterLayout.value?.blocks ?? [];
      const matched = matchBlockAfterRebuild(blocks, targetOffset, targetIndex);
      if (matched) {
        expandedRefineBlockId.value = matched.id;
      }
      toast.info('已固化规则剧本，可开始精修');
    } catch (error) {
      reportError('固化剧本失败', error);
    }
    return;
  }
  expandedRefineBlockId.value = block.id;
}

// ============================================================================
// Segment-Level Editing inside Inline Refine Drawer
// ============================================================================

function draftKeyFor(segmentId: string): string {
  return floorSegmentDraftKey(props.chatId, props.message, props.swipeId, segmentId);
}

function bumpDraftVersion(key: string): number {
  const next = (draftVersions.get(key) ?? 0) + 1;
  draftVersions.set(key, next);
  return next;
}

function isSegmentSaving(segmentId: string): boolean {
  return Boolean(savingDraftCounts[draftKeyFor(segmentId)]);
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
  const existing = floorStageState.drafts[key];
  if (!existing) return baseDraftFromSegment(seg);
  return existing.expressiveTextEdited
    ? existing
    : { ...existing, expressiveText: seg.expressiveText ?? '' };
}

function patchSegmentDraft(seg: SpeechSegment, patch: Partial<VoiceSegmentEditDraft>): void {
  if (isAnalyzing.value) return;
  const key = draftKeyFor(seg.id);
  const current = currentEditDraftFor(seg);
  bumpDraftVersion(key);
  setFloorSegmentDraft(key, {
    ...current,
    ...patch,
    segmentId: seg.id,
  });
}

function handlePauseDraftInput(seg: SpeechSegment, raw: string): void {
  const parsed = raw.trim() === '' ? 0 : Number(raw);
  const safePause = Number.isFinite(parsed) ? Math.max(0, Math.min(1500, Math.round(parsed))) : 0;
  patchSegmentDraft(seg, { pauseAfterMs: safePause });
}

function handleCancelEditSegment(seg: SpeechSegment): void {
  const key = draftKeyFor(seg.id);
  bumpDraftVersion(key);
  setFloorSegmentDraft(key, null);
}

async function handleSaveEditSegment(seg: SpeechSegment): Promise<void> {
  if (isAnalyzing.value) return;
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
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
  const key = draftKeyFor(seg.id);
  const frozenDraft = floorStageState.drafts[key];
  const frozenVersion = draftVersions.get(key) ?? 0;
  const frozenExpressiveVersion = draft.expressiveTextEditVersion ?? 0;

  const nextSpeaker = draft.speaker.trim() || '角色';
  const shouldUpdateSpeaker =
    draft.kind !== 'narration' &&
    (seg.kind === 'narration' || nextSpeaker !== seg.speaker);

  savingDraftCounts[key] = (savingDraftCounts[key] ?? 0) + 1;
  try {
    await updateSpeechSegment(props.messageId, props.swipeId, seg.id, {
      kind: draft.kind,
      ...(shouldUpdateSpeaker ? { speaker: nextSpeaker } : {}),
      emotion: draft.emotion,
      direction: draft.direction.trim(),
      pauseAfterMs,
      spokenText,
      ...(draft.expressiveTextEdited ? { expressiveText: draft.expressiveText.trim() } : {}),
    });
    if ((draftVersions.get(key) ?? 0) === frozenVersion && floorStageState.drafts[key] === frozenDraft) {
      bumpDraftVersion(key);
      setFloorSegmentDraft(key, null);
    } else if (frozenExpressiveVersion > 0) {
      const liveDraft = floorStageState.drafts[key];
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
    const remaining = (savingDraftCounts[key] ?? 1) - 1;
    if (remaining <= 0) delete savingDraftCounts[key];
    else savingDraftCounts[key] = remaining;
  }
}

async function handleAuditionSegment(seg: SpeechSegment): Promise<void> {
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
  try {
    await playMessageVoice(frozen.messageId, {
      startSegmentId: seg.id,
      singleSegment: true,
      chatId: frozen.chatId,
      messageRef: frozen.messageRef,
      expectedText: frozen.text,
      swipeId: frozen.swipeId,
    });
  } catch (error) {
    handlePlaybackError('试听本句失败', error);
  }
}

async function handleRegenSegment(seg: SpeechSegment): Promise<void> {
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
  try {
    await synthesizeSegmentAudio(frozen.messageId, frozen.swipeId, seg.id, {
      forceRegenerate: true,
    });
    toast.success('已重新合成音频');
  } catch (error) {
    reportError('单句重配失败', error);
  }
}

function selectedCandidateOf(seg: SpeechSegment): AudioCandidate | null {
  if (!seg.selectedCandidateId) return null;
  return seg.candidates.find((c) => c.id === seg.selectedCandidateId) ?? null;
}

function selectedCandidateIndex(seg: SpeechSegment): number {
  if (!seg.selectedCandidateId) return -1;
  return seg.candidates.findIndex((c) => c.id === seg.selectedCandidateId);
}

async function handleStepAudioCandidate(seg: SpeechSegment, delta: -1 | 1): Promise<void> {
  if (seg.candidates.length <= 1) return;
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
  const currentIdx = selectedCandidateIndex(seg);
  const baseIdx = currentIdx < 0 ? 0 : currentIdx;
  const nextIdx = (baseIdx + delta + seg.candidates.length) % seg.candidates.length;
  const nextCandidate = seg.candidates[nextIdx];
  if (!nextCandidate) return;
  try {
    await selectSegmentAudioCandidate(frozen.messageId, frozen.swipeId, seg.id, nextCandidate.id);
  } catch (error) {
    reportError('切换候选音频失败', error);
  }
}

async function handlePromoteAudioCandidate(
  seg: SpeechSegment,
  candidate: AudioCandidate,
): Promise<void> {
  const frozen = captureFloorIdentity();
  if (!isFrozenIdentityIntact(frozen, false)) return;
  try {
    await promoteAudioCandidateToServer(frozen.messageId, frozen.swipeId, seg.id, candidate.id);
    toast.success('已落盘同步至酒馆服务端');
  } catch (error) {
    reportError('落盘同步失败', error);
  }
}

async function handleDownloadAudioCandidate(
  seg: SpeechSegment,
  candidate: AudioCandidate,
): Promise<void> {
  if (candidate.storage === 'server') {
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
    link.download = `sceneweave-voice-m${props.messageId}-s${seg.index + 1}.${candidate.extension}`;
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
// Card Binding Helpers (IllustrationCard & ComicPageCard)
// ============================================================================

const reportAsyncError = (error: unknown): void => {
  toast.error(error instanceof Error ? error.message : String(error));
};

function runtimeForAnnotation(annotationId: string) {
  return runtimeEntries.get(
    runtimeKey({
      chatId: props.chatId,
      messageId: props.messageId,
      swipeId: props.swipeId,
      annotationId,
    }),
  );
}

function panelRuntimesForComic(comic: StoryComicAttachment) {
  const map: Record<string, ReturnType<typeof runtimeEntries.get>> = {};
  for (const ann of comic.panelAnnotations) {
    map[ann.id] = runtimeForAnnotation(ann.id);
  }
  return map;
}

function isComicBatchActive(comic: StoryComicAttachment): boolean {
  if (!comic.page) return false;
  return runtimeEntries.has(
    runtimeKey({
      chatId: props.chatId,
      messageId: props.messageId,
      swipeId: props.swipeId,
      annotationId: storyboardBatchAnnotationId(comic.page.id),
    }),
  );
}

function liveComicPlanningPhase(comic: StoryComicAttachment) {
  if (!comic.planningMeta) return null;
  const live = runtimeForAnnotation(comic.cardKey);
  return toComicPlanningPhase(live) ?? comic.planningPhase;
}

function handleGenerateAnnotation(annotationId: string, options?: { retrySave?: boolean }): void {
  void Promise.resolve(
    props.handlers.onGenerateImage(props.messageId, props.swipeId, annotationId, options),
  ).catch(reportAsyncError);
}

function handleRerunPrompt(annotationId: string, options?: { retrySave?: boolean }): void {
  void Promise.resolve(
    props.handlers.onRerunPrompt(props.messageId, props.swipeId, annotationId, options),
  ).catch(reportAsyncError);
}

function handleCancelAnnotation(annotationId: string): void {
  props.handlers.onCancelTask(props.messageId, props.swipeId, annotationId);
}

function handleDeleteAnnotation(annotationId: string): void {
  closeLightboxIfMatches({
    chatId: props.chatId,
    messageId: props.messageId,
    swipeId: props.swipeId,
    annotationId,
  });
  void Promise.resolve(
    props.handlers.onDeleteAnnotation(props.messageId, props.swipeId, annotationId),
  ).catch(reportAsyncError);
}

function handleSelectCandidate(annotationId: string, candidateId: string | null): void {
  void Promise.resolve(
    props.handlers.onSelectCandidate(props.messageId, props.swipeId, annotationId, candidateId),
  ).catch(reportAsyncError);
}

function handleOpenIllustrationStudio(
  annotationId: string,
  options?: {
    initialTab?: IllustrationStudioTabId;
    openSection?: IllustrationStudioAdvancedSection;
  },
): void {
  props.handlers.onOpenIllustrationStudio?.({
    chatId: props.chatId,
    messageId: props.messageId,
    swipeId: props.swipeId,
    annotationId,
    ...(options?.initialTab ? { initialTab: options.initialTab } : {}),
    ...(options?.openSection ? { openSection: options.openSection } : {}),
  });
}

function handleSetSceneAnchor(imagePath: string): void {
  const fn = props.handlers.onSetSceneAnchor;
  if (!fn) return;
  void Promise.resolve(fn(props.messageId, props.swipeId, imagePath))
    .then(() => {
      toast.success('已设为本场基准图');
    })
    .catch(reportAsyncError);
}

function handleStartEditCandidate(annotationId: string, candidateId: string): void {
  const fn = props.handlers.onStartEditFromCandidate;
  const openDirectorStudio = () => {
    handleOpenIllustrationStudio(annotationId, {
      initialTab: 'advanced',
      openSection: 'director',
    });
  };
  if (!fn) {
    openDirectorStudio();
    return;
  }
  void Promise.resolve(fn(props.messageId, props.swipeId, annotationId, candidateId))
    .then(() => {
      openDirectorStudio();
    })
    .catch(reportAsyncError);
}

function handleOpenStoryboardFromAnnotation(annotationId: string, candidateId?: string): void {
  props.handlers.onOpenStoryboard?.({
    messageId: props.messageId,
    swipeId: props.swipeId,
    annotationId,
    candidateId,
  });
}

function handleOpenComicStudio(comic: StoryComicAttachment): void {
  if (!comic.page) return;
  props.handlers.onOpenStoryboard?.({
    messageId: props.messageId,
    swipeId: props.swipeId,
    pageId: comic.page.id,
  });
}

function handleViewComicFullscreen(comic: StoryComicAttachment): void {
  if (!comic.page) return;
  props.handlers.onOpenComicViewer?.({
    chatId: props.chatId,
    messageId: props.messageId,
    swipeId: props.swipeId,
    pageId: comic.page.id,
  });
}

function handleOpenComicPanelLightbox(
  comic: StoryComicAttachment,
  annotationId: string,
  candidateId?: string | null,
): void {
  const ann = comic.panelAnnotations.find((item) => item.id === annotationId);
  if (!ann) return;
  props.onOpenAnnotationLightbox(cloneAnnotation(ann), candidateId);
}

function handleGenerateNextComicPanel(comic: StoryComicAttachment): void {
  if (!comic.page) return;
  void Promise.resolve(
    generateNextMissingPanelForStoryboard(props.messageId, props.swipeId, comic.page.id),
  ).catch(reportAsyncError);
}

function handleCancelComicStoryboard(comic: StoryComicAttachment): void {
  if (!comic.page) return;
  cancelStoryboardGeneration(props.messageId, props.swipeId, comic.page.id, {
    chatId: props.chatId,
  });
}

function handleGenerateMissingComicPanels(comic: StoryComicAttachment): void {
  if (!comic.page) return;
  void Promise.resolve(
    generateMissingPanelsForStoryboard(props.messageId, props.swipeId, comic.page.id),
  ).catch(reportAsyncError);
}

function handleDeleteComicPage(comic: StoryComicAttachment): void {
  if (!comic.page) return;
  void Promise.resolve(
    deleteStoryboardPageForMessage(props.messageId, props.swipeId, comic.page.id, {
      chatId: props.chatId,
      deletePanels: true,
    }),
  ).catch(reportAsyncError);
}

// ============================================================================
// Overflow Menu Outside-Click & Cleanup
// ============================================================================

function isEventInside(event: Event, el: HTMLElement | null): boolean {
  if (!el) return false;
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.includes(el)) return true;
  const target = event.target as Node | null;
  return target !== null && el.contains(target);
}

function handleDocPointerDown(event: Event): void {
  if (!moreMenuOpen.value) return;
  if (isEventInside(event, moreMenuRef.value) || isEventInside(event, moreTriggerRef.value)) return;
  moreMenuOpen.value = false;
}

function handleDocKeyDown(event: KeyboardEvent): void {
  if (!moreMenuOpen.value) return;
  if (event.key === 'Escape') {
    moreMenuOpen.value = false;
    moreTriggerRef.value?.focus();
  }
}

let menuListenersAttached = false;
function detachMenuListeners(): void {
  if (!menuListenersAttached || typeof document === 'undefined') return;
  document.removeEventListener('pointerdown', handleDocPointerDown, true);
  document.removeEventListener('keydown', handleDocKeyDown);
  menuListenersAttached = false;
}

watch(moreMenuOpen, (open) => {
  if (open && !menuListenersAttached && typeof document !== 'undefined') {
    document.addEventListener('pointerdown', handleDocPointerDown, true);
    document.addEventListener('keydown', handleDocKeyDown);
    menuListenersAttached = true;
  } else if (!open) {
    detachMenuListeners();
  }
});

watch(
  () => [props.chatId, props.messageId, props.swipeId] as const,
  () => {
    expandedRefineBlockId.value = null;
    moreMenuOpen.value = false;
    draftVersions.clear();
  },
);

onBeforeUnmount(() => {
  isUnmounted = true;
  detachMenuListeners();
  draftVersions.clear();
});
</script>

<template>
  <section
    ref="stageRootRef"
    class="ink-stage"
    :class="`ink-stage--${viewMode}`"
    :data-stage-style="resolvedStageStyle"
    :data-theme="resolvedStageStyle === 'paper' ? 'light' : 'dark'"
    :data-ink-stage-mode="viewMode"
    :data-ink-stage-message-id="messageId"
  >
    <!-- Top Bar: Story Micro-bar OR Compact Theater Toolbar -->
    <header
      class="ink-stage-toolbar"
      :class="`ink-stage-toolbar--${viewMode}`"
      data-inkframe-ignore="true"
      data-ink-stage-toolbar
    >
      <div class="ink-stage-toolbar-left">
        <div class="ink-stage-view-capsule" role="tablist" aria-label="楼层视图切换">
          <button
            type="button"
            role="tab"
            class="ink-stage-view-btn"
            :aria-selected="'false'"
            data-ink-stage-view-btn="raw"
            @click="onSwitchViewMode('raw')"
          >
            原文
          </button>
          <button
            type="button"
            role="tab"
            class="ink-stage-view-btn"
            :class="{ 'ink-stage-view-btn--active': viewMode === 'story' }"
            :aria-selected="viewMode === 'story' ? 'true' : 'false'"
            data-ink-stage-view-btn="story"
            @click="onSwitchViewMode('story')"
          >
            绘本
          </button>
          <button
            v-if="ttsEnabled"
            type="button"
            role="tab"
            class="ink-stage-view-btn"
            :class="{ 'ink-stage-view-btn--active': viewMode === 'theater' }"
            :aria-selected="viewMode === 'theater' ? 'true' : 'false'"
            data-ink-stage-view-btn="theater"
            @click="onSwitchViewMode('theater')"
          >
            剧场
          </button>
        </div>

        <div class="ink-stage-micro-actions">
          <button
            type="button"
            class="ink-stage-icon-btn"
            :class="{
              'ink-stage-icon-btn--active': isAnnotating && annotationMode === 'illustration',
            }"
            title="单图划词"
            aria-label="单图划词"
            data-inkframe-action="annotate-image"
            @click="onAnnotate('illustration')"
          >
            <SvgIcon name="image" :size="14" />
          </button>
          <button
            type="button"
            class="ink-stage-icon-btn"
            :class="{
              'ink-stage-icon-btn--active': isAnnotating && annotationMode === 'comic',
            }"
            title="分镜漫画划段"
            aria-label="分镜漫画划段"
            data-inkframe-action="annotate-comic"
            @click="onAnnotate('comic')"
          >
            <SvgIcon name="layout" :size="14" />
          </button>
        </div>
      </div>

      <!-- Theater-Only Voice Controls -->
      <div v-if="viewMode === 'theater'" class="ink-stage-toolbar-right" data-ink-theater-toolbar>
        <span
          class="ink-stage-status-pill"
          :class="`ink-stage-status-pill--${theaterStatusTone}`"
          data-ink-stage-script-status
        >
          <span v-if="isAnalyzing || isPregenning" class="ink-spinner ink-spinner--xs" aria-hidden="true" />
          <span v-else-if="isScriptStale" class="ink-stage-stale-dot" data-ink-stage-stale-dot aria-hidden="true" />
          <span>{{ theaterStatusLabel }}</span>
        </span>

        <div class="ink-stage-seg-switch" role="radiogroup" aria-label="剧本模式">
          <button
            type="button"
            class="ink-stage-seg-btn"
            :class="{ 'ink-stage-seg-btn--active': selectedScriptMode === 'rule' }"
            data-ink-stage-script-mode="rule"
            @click="handleSelectScriptMode('rule')"
          >
            规则剧本
          </button>
          <button
            type="button"
            class="ink-stage-seg-btn"
            :class="{ 'ink-stage-seg-btn--active': selectedScriptMode === 'director' }"
            data-ink-stage-script-mode="director"
            @click="handleSelectScriptMode('director')"
          >
            导演剧本
          </button>
        </div>

        <button
          type="button"
          class="ink-stage-primary-btn"
          :class="{ 'ink-stage-primary-btn--stale': isScriptStale }"
          :disabled="isAnalyzing"
          data-ink-action="stage-generate-script"
          @click="handleGenerateOrRebuildScript"
        >
          <span v-if="isAnalyzing" class="ink-spinner ink-spinner--xs" aria-hidden="true" />
          <SvgIcon v-else :name="committedScript ? 'refresh' : 'sparkles'" :size="13" />
          <span>{{ committedScript ? '重新生成' : '生成剧本' }}</span>
        </button>

        <div class="ink-stage-seg-switch" role="radiogroup" aria-label="朗读范围">
          <button
            type="button"
            class="ink-stage-seg-btn"
            :class="{ 'ink-stage-seg-btn--active': effectiveReadingMode === 'audiobook' }"
            data-ink-stage-reading-mode="audiobook"
            @click="handleSwitchReadingMode('audiobook')"
          >
            有声剧
          </button>
          <button
            type="button"
            class="ink-stage-seg-btn"
            :class="{ 'ink-stage-seg-btn--active': effectiveReadingMode === 'gal' }"
            data-ink-stage-reading-mode="gal"
            @click="handleSwitchReadingMode('gal')"
          >
            GAL
          </button>
        </div>

        <button
          type="button"
          class="ink-stage-play-btn"
          :class="{
            'ink-stage-play-btn--playing': isFloorPlaying,
            'ink-stage-play-btn--loading': isFloorLoading,
          }"
          :title="isFloorPlaying ? '暂停本楼播放' : '播放本楼'"
          :aria-label="isFloorPlaying ? '暂停本楼播放' : '播放本楼'"
          data-ink-action="stage-play-floor"
          @click="handlePlayOrPauseFloor"
        >
          <SvgIcon :name="isFloorPlaying ? 'pause' : 'play'" :size="13" />
          <span>{{ isFloorPlaying ? '暂停' : '播放' }}</span>
        </button>

        <button
          type="button"
          class="ink-stage-rate-btn"
          title="切换朗读倍速"
          aria-label="切换朗读倍速"
          data-ink-action="stage-cycle-rate"
          @click="handleCycleRate"
        >
          {{ rateLabel }}
        </button>

        <div class="ink-stage-more-wrap">
          <button
            ref="moreTriggerRef"
            type="button"
            class="ink-stage-icon-btn"
            :class="{ 'ink-stage-icon-btn--active': moreMenuOpen }"
            title="更多配音操作"
            aria-label="更多配音操作"
            aria-haspopup="menu"
            :aria-expanded="moreMenuOpen ? 'true' : 'false'"
            data-ink-action="stage-more-menu"
            @click="moreMenuOpen = !moreMenuOpen"
          >
            <SvgIcon name="more-horizontal" :size="15" />
          </button>

          <div
            v-if="moreMenuOpen"
            ref="moreMenuRef"
            class="ink-stage-more-menu"
            role="menu"
            aria-label="本楼配音菜单"
            data-ink-stage-more-menu
          >
            <button
              type="button"
              class="ink-stage-more-item"
              role="menuitem"
              :disabled="isPregenning || isAnalyzing"
              data-ink-action="stage-pregen-all"
              @click="handlePregenAll"
            >
              <SvgIcon name="volume-2" :size="13" />
              <span>{{ isPregenning ? '整楼预生成中…' : '整楼预生成音频' }}</span>
            </button>
            <button
              type="button"
              class="ink-stage-more-item ink-stage-more-item--danger"
              role="menuitem"
              :disabled="!committedScript || isAnalyzing"
              data-ink-action="stage-delete-script"
              @click="handleDeleteScript"
            >
              <SvgIcon name="trash" :size="13" />
              <span>清空本楼剧本</span>
            </button>
            <button
              type="button"
              class="ink-stage-more-item"
              role="menuitem"
              data-ink-action="stage-voice-settings"
              @click="handleOpenVoiceSettings"
            >
              <SvgIcon name="settings" :size="13" />
              <span>语音设置</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Floor Voice Error Banner (Theater Mode) -->
    <div
      v-if="viewMode === 'theater' && (floorError || currentPregenError)"
      class="ink-stage-error"
      role="alert"
      data-inkframe-ignore="true"
      data-ink-stage-error
    >
      <SvgIcon name="alert" :size="14" />
      <span>{{ floorError || currentPregenError }}</span>
    </div>

    <!-- VIEW 1: STORY VIEW (Clean Light-Novel Prose + Inline Illustrations & Comics) -->
    <div
      v-if="viewMode === 'story' && storyLayout"
      class="ink-stage-story"
      data-ink-stage-text
    >
      <template v-for="para in storyLayout.paragraphs" :key="para.id">
        <p class="ink-stage-p" :data-ink-para-id="para.id">{{ para.text }}</p>

        <div
          v-for="att in para.annotationsAfter"
          :key="att.annotation.id"
          class="ink-stage-card"
          data-inkframe-ignore="true"
          :data-inkframe-card-id="att.annotation.id"
        >
          <IllustrationCard
            :annotation="att.annotation"
            :runtime="runtimeForAnnotation(att.annotation.id)"
            :is-orphaned="false"
            :drift-info="att.driftInfo"
            :impact="branchImpacts.get(att.annotation.id) ?? null"
            :profiles="settings.profiles"
            :style-presets="settings.stylePresets"
            @generate="handleGenerateAnnotation(att.annotation.id, $event)"
            @rerun-prompt="handleRerunPrompt(att.annotation.id, $event)"
            @sync-and-rerun="onSyncAndRerun(att.annotation.id)"
            @dismiss-drift="onDismissDrift(att.annotation.id)"
            @cancel="handleCancelAnnotation(att.annotation.id)"
            @delete="handleDeleteAnnotation(att.annotation.id)"
            @select-candidate="handleSelectCandidate(att.annotation.id, $event)"
            @open-lightbox="onOpenAnnotationLightbox(att.annotation, $event)"
            @open-studio="handleOpenIllustrationStudio(att.annotation.id, $event)"
            @set-scene-anchor="handleSetSceneAnchor"
            @start-edit-candidate="handleStartEditCandidate(att.annotation.id, $event)"
            @open-storyboard="handleOpenStoryboardFromAnnotation(att.annotation.id, $event)"
            @open-continuity="handlers.onOpenContinuity?.(messageId)"
            @jump-to-message="handlers.onJumpToMessage?.($event)"
          />
        </div>

        <div
          v-for="comic in para.comicsAfter"
          :key="comic.cardKey"
          class="ink-stage-card ink-stage-comic-card"
          data-inkframe-ignore="true"
          :data-inkframe-comic-card-id="comic.cardKey"
        >
          <ComicPageCard
            :planning-meta="comic.planningMeta"
            :planning-phase="liveComicPlanningPhase(comic)"
            :page="comic.page"
            :panel-annotations="comic.panelAnnotations"
            :panel-runtimes="panelRuntimesForComic(comic)"
            :batch-active="isComicBatchActive(comic)"
            :profiles="settings.profiles"
            :style-presets="settings.stylePresets"
            @cancel-planning="handleCancelAnnotation(comic.cardKey)"
            @open-studio="handleOpenComicStudio(comic)"
            @view-fullscreen="handleViewComicFullscreen(comic)"
            @open-panel-lightbox="(annId, candId) => handleOpenComicPanelLightbox(comic, annId, candId)"
            @generate-next-panel="handleGenerateNextComicPanel(comic)"
            @cancel-storyboard="handleCancelComicStoryboard(comic)"
            @generate-missing="handleGenerateMissingComicPanels(comic)"
            @delete-page="handleDeleteComicPage(comic)"
          />
        </div>
      </template>
    </div>

    <!-- VIEW 2: THEATER VIEW (Light-Novel Drama Stage with Dual-State Avatar Cards) -->
    <div
      v-else-if="viewMode === 'theater' && theaterLayout"
      class="ink-stage-theater"
      data-ink-stage-theater
    >
      <div
        v-for="block in theaterLayout.blocks"
        :key="block.id"
        class="ink-theater-block"
        :class="[
          `ink-theater-block--${block.kind}`,
          {
            'ink-theater-block--playing': isBlockActiveInPlayer(block),
            'ink-theater-block--skipped-gal':
              effectiveReadingMode === 'gal' && block.kind !== 'dialogue',
          },
        ]"
        :data-ink-theater-block-id="block.id"
        :data-ink-block-kind="block.kind"
      >
        <!-- DIALOGUE BLOCK: Dual-State Avatar Layout -->
        <template v-if="block.kind === 'dialogue'">
          <!-- State A: With Valid Character Avatar -->
          <div
            v-if="block.characterCard && hasValidAvatar(block.characterCard.avatarImage)"
            class="ink-dialogue-row ink-dialogue-row--with-avatar"
            data-ink-avatar-mode="portrait"
          >
            <div class="ink-avatar-frame" data-ink-avatar-frame>
              <img
                class="ink-avatar-img"
                :src="block.characterCard.avatarImage"
                :alt="block.speaker"
                loading="lazy"
                @error="markAvatarBroken(block.characterCard?.avatarImage)"
              />
              <button
                type="button"
                class="ink-avatar-regen-btn"
                :class="{ 'ink-avatar-regen-btn--busy': isAvatarGenerating(block) }"
                :disabled="isAvatarGenerating(block)"
                title="重新生成头像"
                aria-label="重新生成头像"
                data-ink-action="regen-avatar"
                @click="handleAvatarAction(block)"
              >
                <SvgIcon name="refresh" :size="12" />
              </button>
            </div>

            <div class="ink-dialogue-main">
              <div class="ink-dialogue-head">
                <span class="ink-speaker-plate" data-ink-speaker-plate>{{ block.speaker }}</span>
                <span
                  v-if="block.primaryEmotion !== 'neutral'"
                  class="ink-emotion-badge"
                  data-ink-emotion-badge
                >
                  {{ formatSpeechEmotionLabel(block.primaryEmotion) }}
                </span>
                <span
                  v-if="block.directions.length > 0"
                  class="ink-stage-directions"
                  :title="block.directions.join(' · ')"
                  data-ink-block-directions
                >
                  {{ block.directions.join(' · ') }}
                </span>
              </div>

              <div class="ink-dialogue-bubble">
                <p class="ink-dialogue-text">
                  <span
                    v-for="seg in block.segments"
                    :key="seg.id"
                    class="ink-stage-seg"
                    :class="{ 'ink-stage-seg--active': isSegmentActiveInPlayer(seg.id) }"
                    :data-ink-seg-id="seg.id"
                  ><KaraokeText :text="seg.spokenText" :active="isSegmentActiveInPlayer(seg.id)" /></span>
                </p>
                <span class="ink-dialogue-watermark" aria-hidden="true">”</span>
              </div>
            </div>
          </div>

          <!-- State B: Without Avatar (Magazine Banner Speaker Header + Generate Avatar Button) -->
          <div
            v-else
            class="ink-dialogue-row ink-dialogue-row--no-avatar"
            data-ink-avatar-mode="banner"
          >
            <div class="ink-dialogue-head ink-dialogue-head--banner">
              <div class="ink-speaker-banner-group">
                <span class="ink-speaker-banner" data-ink-speaker-banner>{{ block.speaker }}</span>
                <button
                  type="button"
                  class="ink-gen-avatar-btn"
                  :disabled="isAvatarGenerating(block)"
                  data-ink-action="generate-avatar"
                  @click="handleAvatarAction(block)"
                >
                  <span v-if="isAvatarGenerating(block)" class="ink-spinner ink-spinner--xs" aria-hidden="true" />
                  <SvgIcon v-else name="sparkles" :size="12" />
                  <span>{{ isAvatarGenerating(block) ? '生成中…' : '生成头像' }}</span>
                </button>
              </div>
              <div
                v-if="block.primaryEmotion !== 'neutral' || block.directions.length > 0"
                class="ink-dialogue-meta"
              >
                <span
                  v-if="block.primaryEmotion !== 'neutral'"
                  class="ink-emotion-badge"
                  data-ink-emotion-badge
                >
                  {{ formatSpeechEmotionLabel(block.primaryEmotion) }}
                </span>
                <span
                  v-if="block.directions.length > 0"
                  class="ink-stage-directions"
                  :title="block.directions.join(' · ')"
                  data-ink-block-directions
                >
                  {{ block.directions.join(' · ') }}
                </span>
              </div>
            </div>

            <div class="ink-dialogue-bubble ink-dialogue-bubble--full">
              <p class="ink-dialogue-text">
                <span
                  v-for="seg in block.segments"
                  :key="seg.id"
                  class="ink-stage-seg"
                  :class="{ 'ink-stage-seg--active': isSegmentActiveInPlayer(seg.id) }"
                  :data-ink-seg-id="seg.id"
                ><KaraokeText :text="seg.spokenText" :active="isSegmentActiveInPlayer(seg.id)" /></span>
              </p>
              <span class="ink-dialogue-watermark" aria-hidden="true">”</span>
            </div>
          </div>
        </template>

        <!-- NARRATION BLOCK -->
        <div v-else-if="block.kind === 'narration'" class="ink-narration-block">
          <span class="ink-narration-diamond" aria-hidden="true">◇</span>
          <p class="ink-narration-text">
            <span
              v-for="seg in block.segments"
              :key="seg.id"
              class="ink-stage-seg"
              :class="{ 'ink-stage-seg--active': isSegmentActiveInPlayer(seg.id) }"
              :data-ink-seg-id="seg.id"
            ><KaraokeText :text="seg.spokenText" :active="isSegmentActiveInPlayer(seg.id)" /></span>
          </p>
        </div>

        <!-- THOUGHT BLOCK -->
        <div v-else class="ink-thought-block">
          <div class="ink-thought-head">
            <span class="ink-thought-tag">独白</span>
            <span v-if="block.speaker && block.speaker !== 'narrator'" class="ink-thought-speaker">
              {{ block.speaker }}
            </span>
            <span
              v-if="block.primaryEmotion !== 'neutral'"
              class="ink-emotion-badge"
              data-ink-emotion-badge
            >
              {{ formatSpeechEmotionLabel(block.primaryEmotion) }}
            </span>
            <span
              v-if="block.directions.length > 0"
              class="ink-stage-directions"
              :title="block.directions.join(' · ')"
            >
              {{ block.directions.join(' · ') }}
            </span>
          </div>
          <p class="ink-thought-text">
            <span
              v-for="seg in block.segments"
              :key="seg.id"
              class="ink-stage-seg"
              :class="{ 'ink-stage-seg--active': isSegmentActiveInPlayer(seg.id) }"
              :data-ink-seg-id="seg.id"
            ><KaraokeText :text="seg.spokenText" :active="isSegmentActiveInPlayer(seg.id)" /></span>
          </p>
        </div>

        <!-- Block-Tail Playback & Refine Strip -->
        <div class="ink-block-controls" data-inkframe-ignore="true">
          <button
            type="button"
            class="ink-block-ctrl-btn"
            title="仅播放本段"
            data-ink-action="play-block"
            @click="handlePlayBlock(block)"
          >
            <SvgIcon name="volume-2" :size="12" />
            <span>播此段</span>
          </button>
          <button
            type="button"
            class="ink-block-ctrl-btn"
            title="从本段开始连播"
            data-ink-action="play-from-block"
            @click="handlePlayFromBlock(block)"
          >
            <SvgIcon name="play" :size="12" />
            <span>从此播放</span>
          </button>
          <button
            type="button"
            class="ink-block-ctrl-btn"
            :class="{ 'ink-block-ctrl-btn--active': expandedRefineBlockId === block.id }"
            :disabled="isAnalyzing"
            title="精修本段逐句配音参数"
            data-ink-action="refine-block"
            @click="handleToggleRefineBlock(block)"
          >
            <SvgIcon name="edit" :size="12" />
            <span>精修</span>
          </button>
        </div>

        <!-- Inline Lightweight Refine Drawer -->
        <div
          v-if="expandedRefineBlockId === block.id && !theaterLayout.isPreview"
          class="ink-refine-drawer"
          data-inkframe-ignore="true"
          data-ink-refine-drawer
        >
          <div
            v-for="seg in block.segments"
            :key="seg.id"
            class="ink-refine-seg"
            :data-ink-refine-seg-id="seg.id"
          >
            <div class="ink-refine-seg-head">
              <span class="ink-refine-seg-idx">#{{ seg.index + 1 }}</span>
              <div class="ink-refine-seg-quick">
                <button
                  type="button"
                  class="ink-block-ctrl-btn"
                  data-ink-action="refine-audition"
                  @click="handleAuditionSegment(seg)"
                >
                  <SvgIcon name="volume-2" :size="12" />
                  <span>试听</span>
                </button>
                <button
                  type="button"
                  class="ink-block-ctrl-btn"
                  :disabled="segmentRuntimeEntry(seg.id)?.phase === 'synthesizing'"
                  data-ink-action="refine-regen"
                  @click="handleRegenSegment(seg)"
                >
                  <SvgIcon name="refresh" :size="12" />
                  <span>重配</span>
                </button>
              </div>
            </div>

            <div class="ink-refine-grid ink-refine-grid--3">
              <InkSelect
                :model-value="currentEditDraftFor(seg).kind"
                :options="KIND_OPTIONS"
                :disabled="isAnalyzing"
                size="sm"
                label="类型"
                data-ink-select="refine-kind"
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
                data-ink-input="refine-speaker"
                @update:model-value="(val) => patchSegmentDraft(seg, { speaker: val })"
              />
              <InkSelect
                :model-value="currentEditDraftFor(seg).emotion"
                :options="EMOTION_OPTIONS"
                :disabled="isAnalyzing"
                size="sm"
                label="情绪"
                data-ink-select="refine-emotion"
                @update:model-value="
                  (val) => patchSegmentDraft(seg, { emotion: val as SpeechEmotion })
                "
              />
            </div>

            <div class="ink-refine-grid ink-refine-grid--2">
              <InkInput
                :model-value="currentEditDraftFor(seg).direction"
                :disabled="isAnalyzing"
                size="sm"
                label="表演注记"
                placeholder="如：轻声放缓，略带笑意"
                data-ink-input="refine-direction"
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
                data-ink-input="refine-pause"
                @update:model-value="(val) => handlePauseDraftInput(seg, val)"
              />
            </div>

            <InkTextarea
              :model-value="currentEditDraftFor(seg).spokenText"
              :disabled="isAnalyzing"
              :rows="2"
              label="朗读文本"
              data-ink-input="refine-spoken-text"
              @update:model-value="(val) => patchSegmentDraft(seg, { spokenText: val })"
            />

            <InkTextarea
              :model-value="currentEditDraftFor(seg).expressiveText"
              :disabled="isAnalyzing"
              :rows="2"
              label="表现控制文本（Fish Audio / MiMo 可选）"
              placeholder="留空按情绪自动控制；Fish 支持 [pause]/<whisper>...</whisper>，MiMo 支持 (轻笑)/[pause]"
              data-ink-input="refine-expressive-text"
              @update:model-value="
                (val) =>
                  patchSegmentDraft(seg, {
                    expressiveText: val,
                    expressiveTextEdited: true,
                    expressiveTextEditVersion: ++expressiveEditSeq,
                  })
              "
            />

            <div v-if="segmentRuntimeEntry(seg.id)?.phase === 'error'" class="ink-refine-err">
              <SvgIcon name="alert" :size="12" />
              <span>{{ segmentRuntimeEntry(seg.id)?.errorMessage || '合成失败' }}</span>
            </div>

            <!-- Candidate Switcher & Server Promotion -->
            <div v-if="seg.candidates.length > 0" class="ink-refine-candidates">
              <div v-if="seg.candidates.length > 1" class="ink-refine-cand-nav">
                <button
                  type="button"
                  class="ink-stage-icon-btn"
                  title="上一个候选音频"
                  aria-label="上一个候选音频"
                  data-ink-action="refine-prev-cand"
                  @click="handleStepAudioCandidate(seg, -1)"
                >
                  <SvgIcon name="chevron-left" :size="12" />
                </button>
                <span class="ink-refine-cand-count" data-ink-refine-cand-count>
                  {{ Math.max(1, selectedCandidateIndex(seg) + 1) }}/{{ seg.candidates.length }}
                </span>
                <button
                  type="button"
                  class="ink-stage-icon-btn"
                  title="下一个候选音频"
                  aria-label="下一个候选音频"
                  data-ink-action="refine-next-cand"
                  @click="handleStepAudioCandidate(seg, 1)"
                >
                  <SvgIcon name="chevron-right" :size="12" />
                </button>
              </div>

              <template v-if="selectedCandidateOf(seg)">
                <span
                  v-if="selectedCandidateOf(seg)!.storage === 'server'"
                  class="ink-refine-storage ink-refine-storage--server"
                  data-ink-refine-storage="server"
                >
                  <SvgIcon name="shield-check" :size="12" />
                  <span>服务端已同步</span>
                </span>
                <span
                  v-else
                  class="ink-refine-storage ink-refine-storage--cache"
                  data-ink-refine-storage="cache"
                >
                  <span>本机缓存</span>
                </span>

                <InkButton
                  v-if="selectedCandidateOf(seg)!.storage === 'cache'"
                  variant="ghost"
                  size="sm"
                  :loading="segmentRuntimeEntry(seg.id)?.phase === 'uploading'"
                  data-ink-action="refine-promote"
                  @click="handlePromoteAudioCandidate(seg, selectedCandidateOf(seg)!)"
                >
                  <SvgIcon name="upload" :size="12" />
                  <span>落盘服务端</span>
                </InkButton>

                <button
                  v-if="selectedCandidateOf(seg)!.path || selectedCandidateOf(seg)!.cacheKey"
                  type="button"
                  class="ink-stage-icon-btn"
                  title="下载音频"
                  aria-label="下载音频"
                  data-ink-action="refine-download"
                  @click="handleDownloadAudioCandidate(seg, selectedCandidateOf(seg)!)"
                >
                  <SvgIcon name="download" :size="12" />
                </button>
              </template>
            </div>

            <div class="ink-refine-actions">
              <InkButton
                variant="ghost"
                size="sm"
                :disabled="isAnalyzing"
                data-ink-action="refine-cancel"
                @click="handleCancelEditSegment(seg)"
              >
                重置草稿
              </InkButton>
              <InkButton
                variant="primary"
                size="sm"
                :disabled="isAnalyzing"
                :loading="isSegmentSaving(seg.id)"
                data-ink-action="refine-save"
                @click="handleSaveEditSegment(seg)"
              >
                保存修改
              </InkButton>
            </div>
          </div>
        </div>

        <!-- Inline Illustrations & Comics Mounted Beneath This Theater Block -->
        <div
          v-for="att in block.annotationsAfter"
          :key="att.annotation.id"
          class="ink-stage-card"
          data-inkframe-ignore="true"
          :data-inkframe-card-id="att.annotation.id"
        >
          <IllustrationCard
            :annotation="att.annotation"
            :runtime="runtimeForAnnotation(att.annotation.id)"
            :is-orphaned="false"
            :drift-info="att.driftInfo"
            :impact="branchImpacts.get(att.annotation.id) ?? null"
            :profiles="settings.profiles"
            :style-presets="settings.stylePresets"
            @generate="handleGenerateAnnotation(att.annotation.id, $event)"
            @rerun-prompt="handleRerunPrompt(att.annotation.id, $event)"
            @sync-and-rerun="onSyncAndRerun(att.annotation.id)"
            @dismiss-drift="onDismissDrift(att.annotation.id)"
            @cancel="handleCancelAnnotation(att.annotation.id)"
            @delete="handleDeleteAnnotation(att.annotation.id)"
            @select-candidate="handleSelectCandidate(att.annotation.id, $event)"
            @open-lightbox="onOpenAnnotationLightbox(att.annotation, $event)"
            @open-studio="handleOpenIllustrationStudio(att.annotation.id, $event)"
            @set-scene-anchor="handleSetSceneAnchor"
            @start-edit-candidate="handleStartEditCandidate(att.annotation.id, $event)"
            @open-storyboard="handleOpenStoryboardFromAnnotation(att.annotation.id, $event)"
            @open-continuity="handlers.onOpenContinuity?.(messageId)"
            @jump-to-message="handlers.onJumpToMessage?.($event)"
          />
        </div>

        <div
          v-for="comic in block.comicsAfter"
          :key="comic.cardKey"
          class="ink-stage-card ink-stage-comic-card"
          data-inkframe-ignore="true"
          :data-inkframe-comic-card-id="comic.cardKey"
        >
          <ComicPageCard
            :planning-meta="comic.planningMeta"
            :planning-phase="liveComicPlanningPhase(comic)"
            :page="comic.page"
            :panel-annotations="comic.panelAnnotations"
            :panel-runtimes="panelRuntimesForComic(comic)"
            :batch-active="isComicBatchActive(comic)"
            :profiles="settings.profiles"
            :style-presets="settings.stylePresets"
            @cancel-planning="handleCancelAnnotation(comic.cardKey)"
            @open-studio="handleOpenComicStudio(comic)"
            @view-fullscreen="handleViewComicFullscreen(comic)"
            @open-panel-lightbox="(annId, candId) => handleOpenComicPanelLightbox(comic, annId, candId)"
            @generate-next-panel="handleGenerateNextComicPanel(comic)"
            @cancel-storyboard="handleCancelComicStoryboard(comic)"
            @generate-missing="handleGenerateMissingComicPanels(comic)"
            @delete-page="handleDeleteComicPage(comic)"
          />
        </div>
      </div>
    </div>

    <!-- Fallback Unplaced Attachments (Outside [data-ink-stage-text]) -->
    <div
      v-if="activeFallbackAnnotations.length > 0 || activeFallbackComics.length > 0"
      class="ink-stage-fallback"
      data-inkframe-ignore="true"
      data-ink-stage-fallback
    >
      <div
        v-for="att in activeFallbackAnnotations"
        :key="att.annotation.id"
        class="ink-stage-card"
        data-inkframe-ignore="true"
        :data-inkframe-card-id="att.annotation.id"
      >
        <IllustrationCard
          :annotation="att.annotation"
          :runtime="runtimeForAnnotation(att.annotation.id)"
          :is-orphaned="false"
          :drift-info="att.driftInfo"
          :impact="branchImpacts.get(att.annotation.id) ?? null"
          :profiles="settings.profiles"
          :style-presets="settings.stylePresets"
          @generate="handleGenerateAnnotation(att.annotation.id, $event)"
          @rerun-prompt="handleRerunPrompt(att.annotation.id, $event)"
          @sync-and-rerun="onSyncAndRerun(att.annotation.id)"
          @dismiss-drift="onDismissDrift(att.annotation.id)"
          @cancel="handleCancelAnnotation(att.annotation.id)"
          @delete="handleDeleteAnnotation(att.annotation.id)"
          @select-candidate="handleSelectCandidate(att.annotation.id, $event)"
          @open-lightbox="onOpenAnnotationLightbox(att.annotation, $event)"
          @open-studio="handleOpenIllustrationStudio(att.annotation.id, $event)"
          @set-scene-anchor="handleSetSceneAnchor"
          @start-edit-candidate="handleStartEditCandidate(att.annotation.id, $event)"
          @open-storyboard="handleOpenStoryboardFromAnnotation(att.annotation.id, $event)"
          @open-continuity="handlers.onOpenContinuity?.(messageId)"
          @jump-to-message="handlers.onJumpToMessage?.($event)"
        />
      </div>

      <div
        v-for="comic in activeFallbackComics"
        :key="comic.cardKey"
        class="ink-stage-card ink-stage-comic-card"
        data-inkframe-ignore="true"
        :data-inkframe-comic-card-id="comic.cardKey"
      >
        <ComicPageCard
          :planning-meta="comic.planningMeta"
          :planning-phase="liveComicPlanningPhase(comic)"
          :page="comic.page"
          :panel-annotations="comic.panelAnnotations"
          :panel-runtimes="panelRuntimesForComic(comic)"
          :batch-active="isComicBatchActive(comic)"
          :profiles="settings.profiles"
          :style-presets="settings.stylePresets"
          @cancel-planning="handleCancelAnnotation(comic.cardKey)"
          @open-studio="handleOpenComicStudio(comic)"
          @view-fullscreen="handleViewComicFullscreen(comic)"
          @open-panel-lightbox="(annId, candId) => handleOpenComicPanelLightbox(comic, annId, candId)"
          @generate-next-panel="handleGenerateNextComicPanel(comic)"
          @cancel-storyboard="handleCancelComicStoryboard(comic)"
          @generate-missing="handleGenerateMissingComicPanels(comic)"
          @delete-page="handleDeleteComicPage(comic)"
        />
      </div>
    </div>

    <!-- Collapsible Floor-Bottom Orphaned Annotations Zone -->
    <div
      v-if="activeOrphanedAnnotations.length > 0"
      class="ink-orphaned-zone ink-stage-orphaned"
      data-inkframe-ignore="true"
      data-ink-orphaned-zone
    >
      <button
        type="button"
        class="ink-stage-orphaned-toggle"
        :aria-expanded="orphanedExpanded ? 'true' : 'false'"
        data-ink-action="toggle-orphaned"
        @click="orphanedExpanded = !orphanedExpanded"
      >
        <SvgIcon :name="orphanedExpanded ? 'chevron-down' : 'chevron-right'" :size="13" />
        <span>原文已变动的失锚插画（{{ activeOrphanedAnnotations.length }}）</span>
      </button>

      <div v-if="orphanedExpanded" class="ink-stage-orphaned-list" data-ink-orphaned-list>
        <div
          v-for="ann in activeOrphanedAnnotations"
          :key="ann.id"
          class="ink-stage-card"
          data-inkframe-ignore="true"
          :data-inkframe-card-id="ann.id"
        >
          <IllustrationCard
            :annotation="ann"
            :runtime="runtimeForAnnotation(ann.id)"
            :is-orphaned="true"
            :drift-info="null"
            :impact="branchImpacts.get(ann.id) ?? null"
            :profiles="settings.profiles"
            :style-presets="settings.stylePresets"
            @generate="handleGenerateAnnotation(ann.id, $event)"
            @rerun-prompt="handleRerunPrompt(ann.id, $event)"
            @sync-and-rerun="onSyncAndRerun(ann.id)"
            @dismiss-drift="onDismissDrift(ann.id)"
            @cancel="handleCancelAnnotation(ann.id)"
            @delete="handleDeleteAnnotation(ann.id)"
            @select-candidate="handleSelectCandidate(ann.id, $event)"
            @open-lightbox="onOpenAnnotationLightbox(ann, $event)"
            @open-studio="handleOpenIllustrationStudio(ann.id, $event)"
            @set-scene-anchor="handleSetSceneAnchor"
            @start-edit-candidate="handleStartEditCandidate(ann.id, $event)"
            @open-storyboard="handleOpenStoryboardFromAnnotation(ann.id, $event)"
            @open-continuity="handlers.onOpenContinuity?.(messageId)"
            @jump-to-message="handlers.onJumpToMessage?.($event)"
          />
        </div>
      </div>
    </div>

    <!-- Floating Return-to-Playing-Segment Pill (Shown when user scrolled away) -->
    <div v-if="showLocatePlayingBtn" class="ink-stage-locate-bar" data-inkframe-ignore="true">
      <button
        type="button"
        class="ink-stage-locate-btn"
        data-ink-action="stage-locate-playing"
        @click="handleLocatePlaying"
      >
        <SvgIcon name="target" :size="13" />
        <span>回到朗读段</span>
      </button>
    </div>
  </section>
</template>
