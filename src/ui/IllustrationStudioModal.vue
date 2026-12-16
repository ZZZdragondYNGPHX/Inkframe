<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import type {
  AnnotationRuntimeEntry,
  AnnotationTargetKey,
  CritiqueFinding,
  ImpactDetail,
  ModelProfile,
  PromptDraft,
  SemanticUnitRole,
  SentenceAnnotation,
  ShotSpec,
  StylePreset,
  VisualFactCategory,
  VisualState,
} from '../core/types';
import { resolveAnchor, type DriftedUnit } from '../core/anchor';
import { resolveEffectiveCharacters } from '../core/charExpand';
import { resolveVisibleAnchor } from '../core/continuity';
import { summarizeShotSpec } from '../core/director';
import { extractBlockAwareDomText } from '../core/domText';
import { findBoundStylePreset } from '../core/presets';
import { resolveDimensions } from '../core/promptAssemble';
import { cleanMessageText } from '../core/textCleaner';
import { closeLightboxIfMatches, openLightbox } from '../floor/lightboxState';
import { getChatId, tryGetStContext } from '../st/context';
import { getMessageBucket, getMessageInkframe, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import {
  applyCritiqueRepairPlan,
  branchImpacts,
  cancelAnnotationTask,
  deleteAnnotation,
  dismissAnnotationDrift,
  generateImageForAnnotation,
  getVisualStateForMessage,
  isContinuityEnabled,
  onFloorRefresh,
  rerunPromptForAnnotation,
  runVisionCritiqueForCandidate,
  saveAndApplyCritiqueRepair,
  saveManualCritique,
  selectAnnotationCandidate,
  setSceneAnchorForMessage,
  startEditFromCandidate,
  syncAnnotationAnchorAndRerunPrompt,
  updateAnnotationDraft,
} from '../state/pipeline';
import { runtimeEntries, runtimeKey } from '../state/runtime';
import { activeChatIdRef, chatSettings, settings } from '../state/settings';
import {
  InkButton,
  InkModal,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import DraftPromptEditor from './DraftPromptEditor.vue';
import { isImeComposing } from './shadow';
import {
  closeIllustrationStudioModal,
  illustrationStudioState,
  jumpToChatMessage,
  openStoryboardModal,
  type IllustrationStudioAdvancedSection,
  type IllustrationStudioPayload,
  type IllustrationStudioTabId,
} from './studioState';
import { openSettings } from './uiState';

interface StudioSession {
  sessionToken: number;
  chatId: string;
  messageId: number;
  messageRef: STMessage;
  messageUid?: string;
  swipeId: string;
  swipeUid?: string;
  annotationId: string;
}

interface SemanticDriftInfo {
  matchedText: string;
  retentionScore: number;
  driftedUnits: DriftedUnit[];
}

type StudioRuntimeEntry = AnnotationRuntimeEntry & {
  pendingDraft?: unknown;
  pendingImage?: unknown;
  pendingCandidate?: unknown;
};

const SEMANTIC_ROLE_LABELS: Record<SemanticUnitRole, string> = {
  subject: '主体',
  action: '动作',
  object: '客体',
  state: '状态',
  setting: '环境',
};

const FACT_FIELD_LABELS: Record<VisualFactCategory | 'owner' | 'reference', string> = {
  wardrobe: '服装',
  hair: '发型',
  condition: '状态',
  held_item: '持有物',
  location: '地点',
  time_of_day: '时间',
  weather: '天气',
  lighting: '光线',
  atmosphere: '氛围',
  prop: '道具',
  owner: '归属',
  reference: '参考图',
};

const toast = useToast();
const { confirm } = useConfirm();

let sessionSeq = 0;
let critiqueOpSeq = 0;
let deleteOpSeq = 0;
let detachFloorRefresh: (() => void) | null = null;
let detachMenuListeners: (() => void) | null = null;

const bucketRevision = ref(0);
const activeSession = ref<StudioSession | null>(null);
const closingForDeleteToken = ref<number | null>(null);
const deleting = ref(false);
const previewOpen = ref(false);
const critiqueBusy = ref(false);
const editorTabRequest = ref<IllustrationStudioTabId>('basic');
const editorSectionRequest = ref<IllustrationStudioAdvancedSection | null>(null);
const editorSectionTrigger = ref(0);
const openMenu = ref<'header' | 'stage' | null>(null);
const headerMenuAnchorRef = ref<HTMLElement | null>(null);
const stageMenuAnchorRef = ref<HTMLElement | null>(null);

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

function isSessionStillLive(session: StudioSession | null): boolean {
  if (!session) return false;
  const ctx = tryGetStContext();
  if (!ctx) return false;
  if (getChatId(ctx) !== session.chatId) return false;
  if (activeChatIdRef.value && session.chatId && activeChatIdRef.value !== session.chatId) {
    return false;
  }
  const msg = ctx.chat?.[session.messageId];
  if (!msg || msg.is_system) return false;
  if (toRaw(msg) !== toRaw(session.messageRef)) return false;
  if (getSwipeId(msg) !== session.swipeId) return false;
  if (
    session.messageUid !== undefined &&
    getMessageInkframe(msg)?.messageUid !== session.messageUid
  ) {
    return false;
  }
  const bucket = getMessageBucket(msg, session.swipeId);
  if (session.swipeUid !== undefined && bucket?.swipeUid !== session.swipeUid) {
    return false;
  }
  return Boolean(bucket?.annotations.some((item) => item.id === session.annotationId));
}

function closeOpenMenu(): void {
  openMenu.value = null;
}

function toggleMenu(which: 'header' | 'stage'): void {
  openMenu.value = openMenu.value === which ? null : which;
}

function runMenuAction(action: () => void): void {
  closeOpenMenu();
  action();
}

function handleMenuOutsidePointerDown(event: Event): void {
  const anchor =
    openMenu.value === 'header'
      ? headerMenuAnchorRef.value
      : openMenu.value === 'stage'
        ? stageMenuAnchorRef.value
        : null;
  if (!anchor) {
    closeOpenMenu();
    return;
  }
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.length > 0) {
    if (path.includes(anchor)) return;
  } else if (event.target instanceof Node && anchor.contains(event.target)) {
    return;
  }
  closeOpenMenu();
}

function handleMenuKeydown(event: Event): void {
  if (!openMenu.value) return;
  const keyEvent = event as KeyboardEvent;
  if (keyEvent.key !== 'Escape' || isImeComposing(keyEvent)) return;
  keyEvent.preventDefault();
  keyEvent.stopPropagation();
  closeOpenMenu();
}

function attachMenuListeners(which: 'header' | 'stage'): void {
  detachMenuListeners?.();
  const anchor = which === 'header' ? headerMenuAnchorRef.value : stageMenuAnchorRef.value;
  const rootNode = anchor?.getRootNode();
  const targets = new Set<EventTarget>();
  if (rootNode && (rootNode instanceof ShadowRoot || rootNode instanceof Document)) {
    targets.add(rootNode);
  }
  if (typeof document !== 'undefined') {
    targets.add(document);
  }
  for (const target of targets) {
    target.addEventListener('pointerdown', handleMenuOutsidePointerDown, true);
    target.addEventListener('mousedown', handleMenuOutsidePointerDown, true);
    target.addEventListener('keydown', handleMenuKeydown, true);
  }
  detachMenuListeners = () => {
    for (const target of targets) {
      target.removeEventListener('pointerdown', handleMenuOutsidePointerDown, true);
      target.removeEventListener('mousedown', handleMenuOutsidePointerDown, true);
      target.removeEventListener('keydown', handleMenuKeydown, true);
    }
    detachMenuListeners = null;
  };
}

watch(openMenu, (menu) => {
  if (menu) {
    attachMenuListeners(menu);
  } else {
    detachMenuListeners?.();
  }
});

function resetLocalState(): void {
  ++critiqueOpSeq;
  ++deleteOpSeq;
  critiqueBusy.value = false;
  deleting.value = false;
  previewOpen.value = false;
  closingForDeleteToken.value = null;
  closeOpenMenu();
}

function invalidateSession(message: string): void {
  activeSession.value = null;
  resetLocalState();
  closeIllustrationStudioModal();
  toast.warning(message);
}

function initializeFromPayload(payload: IllustrationStudioPayload): void {
  resetLocalState();
  const ctx = tryGetStContext();
  const chatId = ctx ? getChatId(ctx) : '';
  const msg = ctx?.chat?.[payload.messageId];
  const invalidBase =
    !ctx ||
    !msg ||
    msg.is_system ||
    getSwipeId(msg) !== payload.swipeId ||
    (payload.chatId !== undefined && payload.chatId !== chatId);

  if (invalidBase) {
    activeSession.value = null;
    closeIllustrationStudioModal();
    toast.warning('原楼层或标注已变更，无法打开单图工坊');
    return;
  }

  const rawMsg = toRaw(msg);
  const bucket = getMessageBucket(rawMsg, payload.swipeId);
  const targetExists = Boolean(bucket?.annotations.some((item) => item.id === payload.annotationId));
  if (!targetExists) {
    activeSession.value = null;
    closeIllustrationStudioModal();
    toast.warning('原楼层或标注已变更，无法打开单图工坊');
    return;
  }

  activeSession.value = {
    sessionToken: ++sessionSeq,
    chatId,
    messageId: payload.messageId,
    messageRef: rawMsg,
    messageUid: getMessageInkframe(rawMsg)?.messageUid,
    swipeId: payload.swipeId,
    swipeUid: bucket?.swipeUid,
    annotationId: payload.annotationId,
  };
  editorTabRequest.value = payload.initialTab ?? 'basic';
  editorSectionRequest.value = payload.openSection ?? null;
  editorSectionTrigger.value += 1;
  bucketRevision.value += 1;
}

watch(
  () => [illustrationStudioState.open, illustrationStudioState.payload] as const,
  ([isOpen, payload]) => {
    if (isOpen && payload) {
      initializeFromPayload(payload);
    } else if (!isOpen) {
      activeSession.value = null;
      resetLocalState();
    }
  },
  { immediate: true },
);

onMounted(() => {
  detachFloorRefresh = onFloorRefresh(() => {
    if (!illustrationStudioState.open || !activeSession.value) return;
    if (closingForDeleteToken.value === activeSession.value.sessionToken) return;
    if (!isSessionStillLive(activeSession.value)) {
      invalidateSession('原楼层或标注已变更，单图工坊已自动关闭');
      return;
    }
    bucketRevision.value += 1;
  });
});

onBeforeUnmount(() => {
  detachFloorRefresh?.();
  detachFloorRefresh = null;
  detachMenuListeners?.();
});

watch(activeChatIdRef, (nextChatId) => {
  if (!illustrationStudioState.open || !activeSession.value) return;
  if (closingForDeleteToken.value === activeSession.value.sessionToken) return;
  if (
    (nextChatId && nextChatId !== activeSession.value.chatId) ||
    !isSessionStillLive(activeSession.value)
  ) {
    invalidateSession('原楼层或标注已变更，单图工坊已自动关闭');
  }
});

function getFloorDomText(messageId: number): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const mesEl = document.querySelector<HTMLElement>(`#chat .mes[mesid="${messageId}"]`);
  if (!mesEl) return undefined;
  const mesText = mesEl.querySelector<HTMLElement>('.mes_text') ?? mesEl;
  return extractBlockAwareDomText(mesText).text;
}

const currentBucket = computed(() => {
  void bucketRevision.value;
  const session = activeSession.value;
  if (!session) return undefined;
  return getMessageBucket(session.messageRef, session.swipeId);
});

const annotation = computed<SentenceAnnotation | null>(() => {
  void bucketRevision.value;
  const session = activeSession.value;
  if (!session) return null;
  const found = currentBucket.value?.annotations.find((item) => item.id === session.annotationId);
  return found ? (JSON.parse(JSON.stringify(found)) as SentenceAnnotation) : null;
});

const runtime = computed<StudioRuntimeEntry | undefined>(() => {
  const session = activeSession.value;
  if (!session) return undefined;
  return runtimeEntries.get(
    runtimeKey({
      chatId: session.chatId,
      messageId: session.messageId,
      swipeId: session.swipeId,
      annotationId: session.annotationId,
    }),
  ) as StudioRuntimeEntry | undefined;
});

const activeProfile = computed<ModelProfile | undefined>(() => {
  const ann = annotation.value;
  if (!ann) return undefined;
  return settings.profiles.find((profile) => profile.id === ann.draft.profileId);
});

const boundStyle = computed<StylePreset | undefined>(() =>
  activeProfile.value ? findBoundStylePreset(settings, activeProfile.value) : undefined,
);

const activeConnection = computed(() =>
  activeProfile.value
    ? settings.imageConnections.find(
        (conn) =>
          conn.id === activeProfile.value!.connectionId &&
          conn.type === activeProfile.value!.backendType,
      )
    : undefined,
);

const dimensions = computed(() => {
  const ann = annotation.value;
  if (!ann) return { width: 832, height: 1216 };
  return resolveDimensions(
    ann.draft.sizePreset,
    ann.draft.customWidth ?? activeProfile.value?.defaultCustomWidth,
    ann.draft.customHeight ?? activeProfile.value?.defaultCustomHeight,
  );
});

const headerSubtitle = computed(() => {
  const session = activeSession.value;
  const ann = annotation.value;
  if (!session || !ann) return '';
  const profileName = activeProfile.value?.name || ann.draft.profileId || '未选方案';
  const styleName = boundStyle.value?.name || '未绑定画风';
  return `第 ${session.messageId} 楼 · ${profileName} · ${styleName} · ${dimensions.value.width}×${dimensions.value.height}`;
});

const profileStyleBadgeText = computed(() => {
  const ann = annotation.value;
  if (!ann) return '';
  const profileName = activeProfile.value?.name || ann.draft.profileId;
  return boundStyle.value ? `${profileName} · ${boundStyle.value.name}` : profileName;
});

const skeletonAspectStyle = computed(() => ({
  aspectRatio: `${dimensions.value.width} / ${dimensions.value.height}`,
}));

const selectedCandidate = computed(() => {
  const ann = annotation.value;
  if (!ann || !ann.selectedCandidateId) return null;
  return ann.candidates.find((item) => item.id === ann.selectedCandidateId) ?? null;
});

watch(selectedCandidate, (cand) => {
  if (!cand && openMenu.value === 'stage') {
    closeOpenMenu();
  }
});

const selectedIndex = computed(() => {
  const ann = annotation.value;
  const chosen = selectedCandidate.value;
  if (!ann || !chosen) return -1;
  return ann.candidates.findIndex((item) => item.id === chosen.id);
});

const hasCandidates = computed(() => (annotation.value?.candidates.length ?? 0) > 0);
const isHidden = computed(
  () => annotation.value !== null && annotation.value.selectedCandidateId === null && hasCandidates.value,
);
const isEmptyDraft = computed<boolean>(() => {
  const ann = annotation.value;
  if (!ann) return true;
  return !ann.draft.basePrompt.trim() && !(ann.draft.nlPrompt ?? '').trim();
});

const isRetryPromptSave = computed<boolean>(
  () =>
    runtime.value?.phase === 'error' &&
    runtime.value?.failedPhase === 'prompting' &&
    runtime.value?.retryPromptSave === true,
);

const isRetryImageSave = computed<boolean>(
  () =>
    runtime.value?.phase === 'error' &&
    (runtime.value?.failedPhase === 'saving' ||
      Boolean(runtime.value?.pendingImage || runtime.value?.pendingCandidate)),
);

const busyPhase = computed<'prompting' | 'queued' | 'generating' | 'saving' | null>(() => {
  const entry = runtime.value;
  if (!entry) return null;
  const phase = entry.phase;
  if (phase === 'saving') return 'saving';
  if (phase === 'prompting') return entry.pendingDraft ? 'saving' : 'prompting';
  if (phase === 'queued' || phase === 'generating') {
    if (entry.pendingImage || entry.pendingCandidate) return 'saving';
    return phase;
  }
  return null;
});

const isBusy = computed(() => busyPhase.value !== null);
const isError = computed(() => runtime.value?.phase === 'error');

const busyLabel = computed(() => {
  if (busyPhase.value === 'prompting') return '正在生成提示词…';
  if (busyPhase.value === 'queued') {
    const pos = runtime.value?.queuePosition;
    return pos !== undefined && pos > 0 ? `排队第 ${pos} 位` : '排队中…';
  }
  if (busyPhase.value === 'generating') return '绘图中…';
  if (busyPhase.value === 'saving') return '保存中…';
  return '';
});

const shotSummary = computed(() =>
  annotation.value?.draft.shot ? summarizeShotSpec(annotation.value.draft.shot) : '',
);

const anchorAnalysis = computed(() => {
  void bucketRevision.value;
  const session = activeSession.value;
  const ann = annotation.value;
  if (!session || !ann) {
    return { isOrphaned: false, driftInfo: null as SemanticDriftInfo | null };
  }
  const characters = resolveEffectiveCharacters(
    settings.globalCharacters,
    chatSettings.characters,
    chatSettings.enabledGlobalQualifiers,
  );
  const rawText = session.messageRef.mes ?? '';
  const domText = getFloorDomText(session.messageId);

  let resolution = domText !== undefined
    ? resolveAnchor(domText, ann.anchor, { characters })
    : resolveAnchor(rawText, ann.anchor, { characters });
  if (resolution.status === 'orphaned' && domText !== undefined && rawText !== domText) {
    resolution = resolveAnchor(rawText, ann.anchor, { characters });
  }

  if (resolution.status === 'orphaned') {
    return { isOrphaned: true, driftInfo: null as SemanticDriftInfo | null };
  }

  const driftInfo: SemanticDriftInfo | null =
    resolution.semanticStatus === 'drifted' && !resolution.driftDismissed
      ? {
          matchedText: resolution.matchedText,
          retentionScore: resolution.retentionScore,
          driftedUnits: resolution.driftedUnits.map((unit) => ({
            ...unit,
            ...(unit.aliases ? { aliases: [...unit.aliases] } : {}),
          })),
        }
      : null;

  return { isOrphaned: false, driftInfo };
});

const isOrphaned = computed(() => anchorAnalysis.value.isOrphaned);
const driftInfo = computed(() => anchorAnalysis.value.driftInfo);
const showDriftBanner = computed(() => Boolean(driftInfo.value && !isOrphaned.value));

const impact = computed(() => {
  const session = activeSession.value;
  if (!session) return null;
  return branchImpacts.get(session.annotationId) ?? null;
});

const previousShot = computed<ShotSpec | undefined>(() => {
  void bucketRevision.value;
  const session = activeSession.value;
  const bucket = currentBucket.value;
  const currentAnn = annotation.value;
  if (!session || !bucket || !currentAnn) return undefined;

  const activePanelIdsByPage = new Map<string, Set<string>>();
  for (const page of bucket.storyboards ?? []) {
    const ids = new Set<string>();
    for (const panel of page.panels) {
      if (panel.annotationId) ids.add(panel.annotationId);
    }
    activePanelIdsByPage.set(page.id, ids);
  }

  const standalone = bucket.annotations.filter(
    (item) => !(item.comicPageId && activePanelIdsByPage.get(item.comicPageId)?.has(item.id)),
  );
  if (standalone.length <= 1) return undefined;

  const characters = resolveEffectiveCharacters(
    settings.globalCharacters,
    chatSettings.characters,
    chatSettings.enabledGlobalQualifiers,
  );
  const rawText = session.messageRef.mes ?? '';
  const domText = getFloorDomText(session.messageId);

  const anchored: Array<{ ann: SentenceAnnotation; start: number }> = [];
  const orphaned: SentenceAnnotation[] = [];

  for (const item of standalone) {
    let res = domText !== undefined
      ? resolveAnchor(domText, item.anchor, { characters })
      : resolveAnchor(rawText, item.anchor, { characters });
    if (res.status === 'orphaned' && domText !== undefined && rawText !== domText) {
      res = resolveAnchor(rawText, item.anchor, { characters });
    }
    if (res.status === 'orphaned') {
      orphaned.push(item);
    } else {
      anchored.push({ ann: item, start: res.start });
    }
  }

  anchored.sort((a, b) => a.start - b.start || a.ann.createdAt - b.ann.createdAt);
  const ordered = [...anchored.map((entry) => entry.ann), ...orphaned];

  let lastShot: ShotSpec | undefined;
  for (const item of ordered) {
    if (item.id === currentAnn.id) return lastShot;
    if (item.draft.shot) lastShot = item.draft.shot;
  }
  return undefined;
});

const ledgerState = computed<VisualState | undefined>(() => {
  void bucketRevision.value;
  void branchImpacts.size;
  void settings.continuityEnabled;
  void chatSettings.continuityOverride;
  void settings.globalCharacters;
  void chatSettings.characters;
  void chatSettings.enabledGlobalQualifiers;
  const session = activeSession.value;
  const ann = annotation.value;
  if (!previewOpen.value || !isContinuityEnabled() || !session || !ann) return undefined;

  const rawText = session.messageRef.mes ?? '';
  const characters = resolveEffectiveCharacters(
    settings.globalCharacters,
    chatSettings.characters,
    chatSettings.enabledGlobalQualifiers,
  );
  const cleaned = cleanMessageText(rawText, settings.textCleaning);
  const range = resolveVisibleAnchor(cleaned, ann.anchor, characters);
  let cutOffset = 0;
  if (range) {
    const last = cleaned.sourceOffsets[range.end - 1];
    if (last !== undefined && last >= 0) cutOffset = last + 1;
  }
  return getVisualStateForMessage(session.messageId, cutOffset, ann.id);
});

function formatFactField(field: string): string {
  if (Object.hasOwn(FACT_FIELD_LABELS, field)) {
    return FACT_FIELD_LABELS[field as keyof typeof FACT_FIELD_LABELS];
  }
  return field;
}

function formatImpactReasonText(reason: ImpactDetail): string {
  if (reason.reason === 'fact_cleared') return '已清除';
  if (reason.reason === 'fact_transferred') return `转交给 ${reason.currentValue ?? '他人'}`;
  if (reason.reason === 'reference_missing') return '参考图失效';
  if (reason.reason === 'history_diverged') return '分支变动';
  if (reason.currentValue) return `${reason.previousValue} → ${reason.currentValue}`;
  return reason.previousValue;
}

function handleOpenChange(next: boolean): void {
  if (!next) closeIllustrationStudioModal();
}

function handlePreviewChange(open: boolean): void {
  previewOpen.value = open;
}

function ensureSessionActive(): StudioSession | null {
  const session = activeSession.value;
  if (!session || !isSessionStillLive(session)) {
    invalidateSession('原楼层或标注已变更，单图工坊已自动关闭');
    return null;
  }
  return session;
}

async function runSessionTask<T>(
  task: (session: StudioSession) => Promise<T> | T,
  onSuccess?: (result: T) => void,
): Promise<void> {
  const session = ensureSessionActive();
  if (!session) return;
  const startToken = session.sessionToken;
  try {
    const result = await task(session);
    if (activeSession.value?.sessionToken !== startToken) return;
    bucketRevision.value += 1;
    onSuccess?.(result);
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      bucketRevision.value += 1;
      toast.error(errorMessage(error));
    }
  }
}

async function runCritiqueTask<T>(
  task: (session: StudioSession) => Promise<T>,
  onSuccess?: (result: T) => void,
): Promise<void> {
  if (critiqueBusy.value) return;
  const session = ensureSessionActive();
  if (!session) return;
  const startToken = session.sessionToken;
  const opId = ++critiqueOpSeq;
  critiqueBusy.value = true;
  try {
    const result = await task(session);
    if (activeSession.value?.sessionToken !== startToken) return;
    bucketRevision.value += 1;
    onSuccess?.(result);
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(errorMessage(error));
    }
  } finally {
    if (critiqueOpSeq === opId) {
      critiqueBusy.value = false;
    }
  }
}

function handleUpdateDraft(patch: Partial<PromptDraft>): Promise<void> {
  return runSessionTask((session) =>
    updateAnnotationDraft(session.messageId, session.swipeId, session.annotationId, patch),
  );
}

function handleGenerate(options?: { retrySave?: boolean }): void {
  void runSessionTask((session) =>
    generateImageForAnnotation(session.messageId, session.swipeId, session.annotationId, options),
  );
}

function handleRerunPrompt(options?: { retrySave?: boolean }): void {
  void runSessionTask((session) =>
    rerunPromptForAnnotation(session.messageId, session.swipeId, session.annotationId, options),
  );
}

function handleSyncAndRerun(): void {
  void runSessionTask((session) => {
    const domText = getFloorDomText(session.messageId);
    return syncAnnotationAnchorAndRerunPrompt(
      session.messageId,
      session.swipeId,
      session.annotationId,
      domText !== undefined ? { domText } : undefined,
    );
  });
}

function handleDismissDrift(): void {
  void runSessionTask((session) => {
    const domText = getFloorDomText(session.messageId);
    return dismissAnnotationDrift(
      session.messageId,
      session.swipeId,
      session.annotationId,
      domText !== undefined ? { domText } : undefined,
    );
  });
}

function handleCancelTask(): void {
  const session = ensureSessionActive();
  if (!session) return;
  cancelAnnotationTask(session.messageId, session.swipeId, session.annotationId);
}

function handleRetry(): void {
  const failedPhase = runtime.value?.failedPhase;
  if (failedPhase === 'prompting') {
    handleRerunPrompt(runtime.value?.retryPromptSave === true ? { retrySave: true } : undefined);
    return;
  }
  if (failedPhase === 'saving' || isRetryImageSave.value) {
    handleGenerate({ retrySave: true });
    return;
  }
  if (failedPhase === 'generating') {
    handleGenerate();
    return;
  }
  if (isEmptyDraft.value && !hasCandidates.value) {
    handleRerunPrompt();
  } else {
    handleGenerate();
  }
}

function handleSelectCandidate(candidateId: string | null): void {
  void runSessionTask((session) =>
    selectAnnotationCandidate(session.messageId, session.swipeId, session.annotationId, candidateId),
  );
}

function stepCandidate(delta: 1 | -1): void {
  const ann = annotation.value;
  if (!ann || ann.candidates.length <= 1 || selectedIndex.value < 0) return;
  const nextIndex = (selectedIndex.value + delta + ann.candidates.length) % ann.candidates.length;
  const nextCandidate = ann.candidates[nextIndex];
  if (nextCandidate) {
    handleSelectCandidate(nextCandidate.id);
  }
}

function showLatestCandidate(): void {
  const latest = annotation.value?.candidates.at(-1);
  if (latest) {
    handleSelectCandidate(latest.id);
  }
}

function handleOpenLightbox(): void {
  const session = ensureSessionActive();
  const ann = annotation.value;
  const cand = selectedCandidate.value;
  if (!session || !ann || !cand) return;
  const target: AnnotationTargetKey = {
    chatId: session.chatId,
    messageId: session.messageId,
    swipeId: session.swipeId,
    annotationId: session.annotationId,
  };
  openLightbox(JSON.parse(JSON.stringify(ann)) as SentenceAnnotation, cand.id, target);
}

function handleDownload(): void {
  const candidate = selectedCandidate.value;
  if (!candidate || typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = candidate.path;
  link.download = candidate.path.split('/').pop() || `sceneweave-${candidate.id}.png`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function handleStartEditCandidate(): void {
  const cand = selectedCandidate.value;
  if (!cand) return;
  void runSessionTask(
    (session) =>
      startEditFromCandidate(session.messageId, session.swipeId, session.annotationId, cand.id),
    () => {
      editorTabRequest.value = 'advanced';
      editorSectionRequest.value = 'director';
      editorSectionTrigger.value += 1;
    },
  );
}

function handleSetSceneAnchor(): void {
  const cand = selectedCandidate.value;
  if (!cand) return;
  void runSessionTask(
    (session) => setSceneAnchorForMessage(session.messageId, session.swipeId, cand.path),
    () => {
      toast.success('已设为本场基准图');
    },
  );
}

function handleOpenStoryboard(): void {
  const session = ensureSessionActive();
  const cand = selectedCandidate.value;
  if (!session || !cand) return;
  const payload = {
    chatId: session.chatId,
    messageId: session.messageId,
    swipeId: session.swipeId,
    annotationId: session.annotationId,
    candidateId: cand.id,
  };
  closeIllustrationStudioModal();
  openStoryboardModal(payload);
}

function handleOpenContinuity(): void {
  closeIllustrationStudioModal();
  openSettings('continuity');
}

function handleJumpToSource(targetMessageId: number): void {
  closeIllustrationStudioModal();
  if (!jumpToChatMessage(targetMessageId)) {
    toast.info('当前页面未找到对应楼层');
  }
}

async function handleDelete(): Promise<void> {
  if (deleting.value) return;
  const session = ensureSessionActive();
  if (!session) return;
  const startToken = session.sessionToken;
  const accepted = await confirm({
    title: '删除标注',
    message: '仅移除此句标注与卡片关联，不会删除已保存到磁盘的图片文件。',
    confirmText: '确认删除',
    cancelText: '取消',
    danger: true,
  });
  if (!accepted) return;
  if (activeSession.value?.sessionToken !== startToken) {
    return;
  }
  if (!isSessionStillLive(session)) {
    invalidateSession('原楼层或标注已变更，单图工坊已自动关闭');
    return;
  }

  const opId = ++deleteOpSeq;
  closingForDeleteToken.value = startToken;
  deleting.value = true;
  closeLightboxIfMatches({
    chatId: session.chatId,
    messageId: session.messageId,
    swipeId: session.swipeId,
    annotationId: session.annotationId,
  });
  try {
    await deleteAnnotation(session.messageId, session.swipeId, session.annotationId);
    if (activeSession.value?.sessionToken === startToken) {
      activeSession.value = null;
      resetLocalState();
      closeIllustrationStudioModal();
      toast.success('已删除标注');
    }
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(errorMessage(error));
    }
  } finally {
    if (closingForDeleteToken.value === startToken) {
      closingForDeleteToken.value = null;
    }
    if (deleteOpSeq === opId) {
      deleting.value = false;
    }
  }
}

function handleRunVisionCritique(candidateId: string): void {
  void runCritiqueTask((session) =>
    runVisionCritiqueForCandidate(session.messageId, session.swipeId, session.annotationId, candidateId),
  );
}

function handleSaveManualCritique(candidateId: string, findings: CritiqueFinding[]): void {
  void runCritiqueTask(
    (session) =>
      saveManualCritique(session.messageId, session.swipeId, session.annotationId, candidateId, findings),
    () => {
      toast.success('已保存质检核查');
    },
  );
}

function handleApplyCritiqueRepair(candidateId: string, options: { useBaseImage: boolean }): void {
  void runCritiqueTask(
    (session) =>
      applyCritiqueRepairPlan(
        session.messageId,
        session.swipeId,
        session.annotationId,
        candidateId,
        options,
      ),
    (result) => {
      if (result?.summary) {
        toast.success(`已写入修复草稿：${result.summary}`);
      }
    },
  );
}

function handleSaveAndApplyCritiqueRepair(
  candidateId: string,
  findings: CritiqueFinding[],
  options: { useBaseImage: boolean },
): void {
  void runCritiqueTask(
    (session) =>
      saveAndApplyCritiqueRepair(
        session.messageId,
        session.swipeId,
        session.annotationId,
        candidateId,
        findings,
        options,
      ),
    (result) => {
      if (result?.summary) {
        toast.success(`已写入修复草稿：${result.summary}`);
      }
    },
  );
}

function handleHeaderRerun(): void {
  if (isRetryPromptSave.value) {
    handleRetry();
    return;
  }
  handleRerunPrompt();
}

function handleFooterPrimaryAction(): void {
  if (isBusy.value) {
    if (busyPhase.value !== 'saving') handleCancelTask();
    return;
  }
  if (isEmptyDraft.value) {
    if (isRetryPromptSave.value) handleRetry();
    else handleRerunPrompt();
    return;
  }
  if (isRetryImageSave.value) {
    handleGenerate({ retrySave: true });
    return;
  }
  handleGenerate();
}
</script>

<template>
  <div class="ink-illustration-studio-host" data-ink-illustration-studio-modal>
    <InkModal
      :open="illustrationStudioState.open"
      title="单图工坊"
      width="xl"
      @update:open="handleOpenChange"
    >
      <template #header>
        <div class="ink-is-header-bar">
          <div class="ink-settings-brand">
            <span class="ink-settings-brand-mark" aria-hidden="true">
              <SvgIcon name="image" :size="17" />
            </span>
            <div class="ink-settings-brand-text">
              <h2 class="ink-settings-brand-title">单图工坊</h2>
              <p v-if="headerSubtitle" class="ink-settings-brand-sub" :title="headerSubtitle">
                {{ headerSubtitle }}
              </p>
            </div>
          </div>

          <div v-if="annotation" class="ink-is-header-actions">
            <InkButton
              variant="secondary"
              size="sm"
              :disabled="isBusy"
              data-ink-action="studio-rerun-prompt"
              @click="handleHeaderRerun"
            >
              <SvgIcon name="refresh" :size="13" />
              <span>{{ isRetryPromptSave ? '重试保存' : '重写提示词' }}</span>
            </InkButton>

            <div ref="headerMenuAnchorRef" class="ink-menu-anchor">
              <InkButton
                variant="ghost"
                size="sm"
                icon-only
                title="更多操作"
                aria-label="更多操作"
                aria-haspopup="menu"
                :aria-expanded="openMenu === 'header' ? 'true' : 'false'"
                data-ink-action="studio-header-more"
                @click="toggleMenu('header')"
              >
                <SvgIcon name="more-horizontal" :size="15" />
              </InkButton>

              <Transition name="ink-dropdown">
                <div
                  v-if="openMenu === 'header'"
                  class="ink-dropdown-menu"
                  role="menu"
                  aria-label="单图工坊更多操作"
                >
                  <button
                    v-if="selectedCandidate"
                    type="button"
                    role="menuitem"
                    class="ink-dropdown-item"
                    data-ink-action="studio-open-storyboard"
                    @click="runMenuAction(handleOpenStoryboard)"
                  >
                    <SvgIcon name="layout" :size="14" />
                    <span>编为分镜</span>
                  </button>
                  <div v-if="selectedCandidate" class="ink-dropdown-sep" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    class="ink-dropdown-item ink-dropdown-item--danger"
                    :disabled="deleting"
                    data-ink-action="studio-delete"
                    @click="runMenuAction(handleDelete)"
                  >
                    <SvgIcon name="trash" :size="14" />
                    <span>{{ deleting ? '删除中…' : '删除标注' }}</span>
                  </button>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </template>

      <div v-if="annotation && activeSession" class="ink-is-workbench">
        <!-- Left Column: Visual Stage, Status Banners & Candidate Strip -->
        <section class="ink-is-stage-col">
          <!-- Anchored Source Quote Header -->
          <div class="ink-is-quote-bar">
            <div class="ink-card-quote">
              <span class="ink-card-quote-mark" aria-hidden="true" />
              <span class="ink-is-quote-text" :title="annotation.anchor.exact">
                {{ annotation.anchor.exact }}
              </span>
            </div>
            <span v-if="isOrphaned" class="ink-card-orphan-badge">原文已变动（失锚）</span>
          </div>

          <div class="ink-is-stage-scroll">
            <!-- Status Banners -->
            <div v-if="isError || impact || showDriftBanner" class="ink-is-banners">
              <!-- Error State Banner -->
              <div v-if="isError" class="ink-card-error" role="alert">
                <div class="ink-card-error-body">
                  <SvgIcon name="alert" :size="16" class="ink-card-error-icon" />
                  <div class="ink-card-error-content">
                    <span class="ink-card-error-title">生成遇到问题</span>
                    <span class="ink-card-error-message">
                      {{ runtime?.errorMessage || '任务执行失败，请检查连接或稍后重试。' }}
                    </span>
                  </div>
                </div>
                <div class="ink-card-error-actions">
                  <InkButton
                    variant="secondary"
                    size="sm"
                    data-ink-action="retry"
                    @click="handleRetry"
                  >
                    <SvgIcon name="refresh" :size="13" />
                    <span>重试</span>
                  </InkButton>
                </div>
              </div>

              <!-- Cross-Floor Visual Impact Banner -->
              <div
                v-if="impact"
                class="ink-card-impact-banner"
                :class="{ 'ink-card-impact-banner--high': impact.severity === 'high' }"
                data-ink-impact-banner
                role="status"
              >
                <div class="ink-card-drift-body">
                  <SvgIcon name="git-branch" :size="15" class="ink-card-drift-icon" />
                  <div class="ink-card-drift-content">
                    <span class="ink-card-drift-title">{{ impact.summary }}</span>
                    <div v-if="impact.reasons.length > 0" class="ink-card-drift-tags">
                      <span
                        v-for="(reason, idx) in impact.reasons"
                        :key="`${reason.factId}-${idx}`"
                        class="ink-card-drift-tag ink-card-impact-tag"
                        :class="{
                          'ink-card-drift-tag--negated':
                            reason.reason === 'fact_cleared' || reason.reason === 'reference_missing',
                        }"
                      >
                        <span class="ink-card-drift-tag-role">
                          {{ reason.entityLabel }}·{{ formatFactField(reason.field) }}
                        </span>
                        <span class="ink-card-drift-tag-text" :title="formatImpactReasonText(reason)">
                          {{ formatImpactReasonText(reason) }}
                        </span>
                        <button
                          v-if="reason.sourceMessageId !== undefined"
                          type="button"
                          class="ink-card-impact-source-btn"
                          data-ink-action="jump-to-message"
                          :data-ink-source-message="reason.sourceMessageId"
                          @click="handleJumpToSource(reason.sourceMessageId!)"
                        >
                          查看第 {{ reason.sourceMessageId }} 楼来源
                        </button>
                      </span>
                    </div>
                  </div>
                </div>
                <div class="ink-card-drift-actions">
                  <InkButton
                    variant="secondary"
                    size="sm"
                    :disabled="isBusy"
                    data-ink-action="impact-rerun"
                    @click="handleRerunPrompt()"
                  >
                    <SvgIcon name="refresh" :size="13" />
                    <span>按最新视觉状态重写词</span>
                  </InkButton>
                  <InkButton
                    variant="ghost"
                    size="sm"
                    data-ink-action="open-continuity"
                    @click="handleOpenContinuity"
                  >
                    <SvgIcon name="book" :size="13" />
                    <span>打开视觉账本</span>
                  </InkButton>
                </div>
              </div>

              <!-- Semantic Drift Banner -->
              <div
                v-if="showDriftBanner"
                class="ink-card-drift-banner"
                data-ink-drift-banner
                role="status"
              >
                <div class="ink-card-drift-body">
                  <SvgIcon name="info" :size="15" class="ink-card-drift-icon" />
                  <div class="ink-card-drift-content">
                    <span class="ink-card-drift-title">正文核心语义已变动，原插画可能不再适用</span>
                    <div v-if="driftInfo!.driftedUnits.length > 0" class="ink-card-drift-tags">
                      <span
                        v-for="(unit, idx) in driftInfo!.driftedUnits"
                        :key="`${unit.role}-${unit.text}-${idx}`"
                        class="ink-card-drift-tag"
                        :class="{ 'ink-card-drift-tag--negated': unit.reason === 'negated' }"
                      >
                        <span class="ink-card-drift-tag-role">{{ SEMANTIC_ROLE_LABELS[unit.role] }}</span>
                        <span class="ink-card-drift-tag-text" :title="unit.text">{{ unit.text }}</span>
                        <span v-if="unit.reason === 'negated'" class="ink-card-drift-tag-flag">极性反转</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div class="ink-card-drift-actions">
                  <InkButton
                    variant="secondary"
                    size="sm"
                    :disabled="isBusy"
                    data-ink-action="sync-and-rerun"
                    @click="handleSyncAndRerun"
                  >
                    <SvgIcon name="refresh" :size="13" />
                    <span>按新正文重写词</span>
                  </InkButton>
                  <InkButton
                    variant="ghost"
                    size="sm"
                    data-ink-action="dismiss-drift"
                    @click="handleDismissDrift"
                  >
                    <span>保持原图</span>
                  </InkButton>
                </div>
              </div>
            </div>

            <!-- Main Visual Canvas -->
            <div class="ink-is-stage-main">
              <!-- Busy Skeleton (no active image) -->
              <div
                v-if="isBusy && !selectedCandidate"
                class="ink-card-skeleton ink-is-skeleton"
                :style="skeletonAspectStyle"
                role="status"
                aria-live="polite"
                :data-ink-phase="busyPhase"
              >
                <div class="ink-card-skeleton-center">
                  <span class="ink-card-skeleton-orb" aria-hidden="true">
                    <SvgIcon :name="busyPhase === 'prompting' ? 'sparkles' : 'image'" :size="18" />
                  </span>
                  <span class="ink-card-skeleton-status">{{ busyLabel }}</span>
                  <span class="ink-card-skeleton-meta">
                    {{ profileStyleBadgeText }} · {{ dimensions.width }}×{{ dimensions.height }}
                  </span>
                </div>
                <div v-if="busyPhase !== 'saving'" class="ink-card-skeleton-footer">
                  <InkButton
                    variant="secondary"
                    size="sm"
                    data-ink-action="cancel"
                    @click="handleCancelTask"
                  >
                    <SvgIcon name="x-circle" :size="13" />
                    <span>取消</span>
                  </InkButton>
                </div>
              </div>

              <!-- Selected Candidate High-Res Preview -->
              <div v-else-if="selectedCandidate" class="ink-is-preview-frame" data-ink-state="ready">
                <div class="ink-is-preview-canvas">
                  <img
                    class="ink-is-preview-img"
                    :src="selectedCandidate.path"
                    :alt="annotation.anchor.exact"
                    @click="handleOpenLightbox"
                  />

                  <div v-if="isBusy" class="ink-is-busy-overlay" role="status" aria-live="polite">
                    <span class="ink-spinner" aria-hidden="true" />
                    <span>{{ busyLabel }}</span>
                    <InkButton
                      v-if="busyPhase !== 'saving'"
                      variant="ghost"
                      size="sm"
                      data-ink-action="cancel"
                      @click.stop="handleCancelTask"
                    >
                      取消
                    </InkButton>
                  </div>
                </div>

                <!-- Stage Toolbar -->
                <div class="ink-is-stage-toolbar" role="toolbar" aria-label="画面操作栏">
                  <div v-if="annotation.candidates.length > 1" class="ink-is-toolbar-nav">
                    <InkButton
                      variant="ghost"
                      size="sm"
                      icon-only
                      title="上一张候选"
                      aria-label="上一张候选"
                      data-ink-action="prev-candidate"
                      @click="stepCandidate(-1)"
                    >
                      <SvgIcon name="chevron-left" :size="15" />
                    </InkButton>
                    <span class="ink-is-toolbar-count" data-ink-counter>
                      {{ selectedIndex + 1 }} / {{ annotation.candidates.length }}
                    </span>
                    <InkButton
                      variant="ghost"
                      size="sm"
                      icon-only
                      title="下一张候选"
                      aria-label="下一张候选"
                      data-ink-action="next-candidate"
                      @click="stepCandidate(1)"
                    >
                      <SvgIcon name="chevron-right" :size="15" />
                    </InkButton>
                  </div>

                  <div class="ink-is-toolbar-actions">
                    <InkButton
                      variant="secondary"
                      size="sm"
                      data-ink-action="open-lightbox"
                      @click="handleOpenLightbox"
                    >
                      <SvgIcon name="expand" :size="13" />
                      <span>全屏灯箱</span>
                    </InkButton>
                    <InkButton
                      variant="secondary"
                      size="sm"
                      :disabled="isBusy"
                      data-ink-action="start-edit-candidate"
                      @click="handleStartEditCandidate"
                    >
                      <SvgIcon name="wand" :size="13" />
                      <span>基于此图修改</span>
                    </InkButton>

                    <div ref="stageMenuAnchorRef" class="ink-menu-anchor">
                      <InkButton
                        variant="ghost"
                        size="sm"
                        icon-only
                        title="更多画面操作"
                        aria-label="更多画面操作"
                        aria-haspopup="menu"
                        :aria-expanded="openMenu === 'stage' ? 'true' : 'false'"
                        data-ink-action="studio-stage-more"
                        @click="toggleMenu('stage')"
                      >
                        <SvgIcon name="more-horizontal" :size="15" />
                      </InkButton>

                      <Transition name="ink-dropdown">
                        <div
                          v-if="openMenu === 'stage'"
                          class="ink-dropdown-menu ink-dropdown-menu--up"
                          role="menu"
                          aria-label="更多画面操作"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            class="ink-dropdown-item"
                            data-ink-action="download"
                            @click="runMenuAction(handleDownload)"
                          >
                            <SvgIcon name="download" :size="14" />
                            <span>下载原图</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            class="ink-dropdown-item"
                            data-ink-action="set-scene-anchor"
                            @click="runMenuAction(handleSetSceneAnchor)"
                          >
                            <SvgIcon name="pin" :size="14" />
                            <span>设为本场基准</span>
                          </button>
                          <div class="ink-dropdown-sep" role="separator" />
                          <button
                            type="button"
                            role="menuitem"
                            class="ink-dropdown-item"
                            data-ink-action="hide-image"
                            @click="runMenuAction(() => handleSelectCandidate(null))"
                          >
                            <SvgIcon name="eye-off" :size="14" />
                            <span>隐藏图片</span>
                          </button>
                        </div>
                      </Transition>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Hidden Image State -->
              <div v-else-if="isHidden" class="ink-is-empty-stage" data-ink-state="hidden">
                <span class="ink-is-empty-icon" aria-hidden="true">
                  <SvgIcon name="eye-off" :size="22" />
                </span>
                <p class="ink-is-empty-title">当前插图已隐藏</p>
                <p class="ink-is-empty-desc">
                  已保留 {{ annotation.candidates.length }} 张历史候选，可恢复显示或在下方直接点选。
                </p>
                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="show-image"
                  @click="showLatestCandidate"
                >
                  <SvgIcon name="eye" :size="13" />
                  <span>显示图片</span>
                </InkButton>
              </div>

              <!-- Draft / No Image Yet State -->
              <div v-else class="ink-is-empty-stage" data-ink-state="draft">
                <span class="ink-is-empty-icon" aria-hidden="true">
                  <SvgIcon :name="isEmptyDraft ? 'edit' : 'sparkles'" :size="22" />
                </span>
                <p class="ink-is-empty-title">
                  {{ isEmptyDraft ? '提示词草稿为空' : '尚未生成插图' }}
                </p>
                <p class="ink-is-empty-desc">
                  {{
                    isEmptyDraft
                      ? '可在右侧手动填写提示词，或点击下方「生成提示词」由模型自动撰写。'
                      : '可在右侧微调提示词、角色与导演台站位，确认后点击下方「生成插图」。'
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- Bottom Candidate Thumbnail Strip -->
          <div
            v-if="annotation.candidates.length > 0"
            class="ink-is-thumb-bar"
            data-ink-candidate-strip
          >
            <div class="ink-is-thumb-strip" role="listbox" aria-label="候选图列表">
              <button
                v-for="(cand, idx) in annotation.candidates"
                :key="cand.id"
                type="button"
                role="option"
                class="ink-is-thumb"
                :class="{ 'ink-is-thumb--active': annotation.selectedCandidateId === cand.id }"
                :aria-selected="annotation.selectedCandidateId === cand.id ? 'true' : 'false'"
                :data-ink-candidate-id="cand.id"
                :title="`切换为候选 #${idx + 1}`"
                @click="handleSelectCandidate(cand.id)"
              >
                <img :src="cand.path" :alt="`候选 #${idx + 1}`" loading="lazy" />
                <span class="ink-is-thumb-idx">#{{ idx + 1 }}</span>
                <span
                  v-if="annotation.selectedCandidateId === cand.id"
                  class="ink-is-thumb-badge"
                >
                  定稿
                </span>
              </button>
            </div>
          </div>
        </section>

        <!-- Right Column: Shared Draft Prompt Editor -->
        <aside class="ink-is-editor-col">
          <DraftPromptEditor
            :annotation="annotation"
            :profiles="settings.profiles"
            :style-presets="settings.stylePresets"
            :llm-presets="settings.llmPresets"
            :global-characters="settings.globalCharacters"
            :chat-characters="chatSettings.characters"
            :enabled-global-qualifiers="chatSettings.enabledGlobalQualifiers"
            :connection="activeConnection"
            :previous-shot="previousShot"
            :ledger-state="ledgerState"
            :critique-busy="critiqueBusy"
            :busy="isBusy"
            :initial-tab="editorTabRequest"
            :initial-open-section="editorSectionRequest"
            :section-trigger="editorSectionTrigger"
            :on-save-draft="handleUpdateDraft"
            @run-vision-critique="handleRunVisionCritique"
            @save-manual-critique="handleSaveManualCritique"
            @apply-critique-repair="handleApplyCritiqueRepair"
            @save-and-apply-critique-repair="handleSaveAndApplyCritiqueRepair"
            @preview-change="handlePreviewChange"
          />
        </aside>
      </div>

      <template v-if="annotation" #footer>
        <div class="ink-is-footer-bar">
          <div class="ink-is-footer-meta">
            <span class="ink-card-badge">
              {{ dimensions.width }}×{{ dimensions.height }}
            </span>
            <span class="ink-card-badge">
              {{
                annotation.candidates.length > 0
                  ? `${annotation.candidates.length} 张候选`
                  : '未出图'
              }}
            </span>
            <span v-if="shotSummary" class="ink-is-footer-shot" :title="shotSummary">
              <SvgIcon name="compass" :size="12" />
              <span>{{ shotSummary }}</span>
            </span>
          </div>

          <div class="ink-page-actions">
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="studio-close"
              @click="closeIllustrationStudioModal()"
            >
              关闭
            </InkButton>

            <InkButton
              v-if="isBusy && busyPhase !== 'saving'"
              variant="secondary"
              size="sm"
              data-ink-action="studio-primary"
              @click="handleFooterPrimaryAction"
            >
              <SvgIcon name="x-circle" :size="13" />
              <span>取消</span>
            </InkButton>

            <InkButton
              v-else-if="isBusy && busyPhase === 'saving'"
              variant="secondary"
              size="sm"
              loading
              disabled
              data-ink-action="studio-primary"
            >
              <span>保存中…</span>
            </InkButton>

            <InkButton
              v-else-if="isEmptyDraft"
              variant="primary"
              size="sm"
              data-ink-action="studio-primary"
              @click="handleFooterPrimaryAction"
            >
              <SvgIcon name="refresh" :size="13" />
              <span>{{ isRetryPromptSave ? '重试保存' : '生成提示词' }}</span>
            </InkButton>

            <InkButton
              v-else
              variant="primary"
              size="sm"
              data-ink-action="studio-primary"
              @click="handleFooterPrimaryAction"
            >
              <SvgIcon :name="isRetryImageSave || hasCandidates ? 'refresh' : 'sparkles'" :size="13" />
              <span>
                {{ isRetryImageSave ? '重试保存' : hasCandidates ? '再画一张' : '生成插图' }}
              </span>
            </InkButton>
          </div>
        </div>
      </template>
    </InkModal>
  </div>
</template>
