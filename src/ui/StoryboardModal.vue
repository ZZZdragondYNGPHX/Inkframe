<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, toRaw, watch } from 'vue';
import { resolveEffectiveCharacters } from '../core/charExpand';
import { resolveVisibleAnchor } from '../core/continuity';
import {
  findBoundStylePreset,
  isProfileCompatibleWithLock,
  resolveStoryboardLock,
} from '../core/presets';
import {
  createStoryboardFromAnnotations,
  createStoryboardFromSingleImage,
  renderStoryboardSvg,
  renderStoryboardToPng,
  storyboardImageSize,
} from '../core/storyboard';
import { cleanMessageText } from '../core/textCleaner';
import type {
  AnnotationTargetKey,
  BackendType,
  CritiqueFinding,
  ImageCandidate,
  ImageDimensions,
  PromptDraft,
  SentenceAnnotation,
  ShotSpec,
  StoryboardBubbleStyle,
  StoryboardOverlay,
  StoryboardPage,
  StoryboardPanel,
  StoryboardReadingOrder,
  StoryboardTemplateId,
  VisualState,
} from '../core/types';
import { openLightbox } from '../floor/lightboxState';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerImagePath } from '../st/files';
import { getMessageBucket, getMessageInkframe, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import {
  applyCritiqueRepairPlan,
  cancelAnnotationTask,
  cancelStoryboardGeneration,
  deleteStoryboardPageForMessage,
  generateImageForAnnotation,
  generateMissingPanelsForStoryboard,
  generateNextMissingPanelForStoryboard,
  getVisualStateForMessage,
  isComicPlanAnnotationId,
  isContinuityEnabled,
  onFloorRefresh,
  rerunPromptForAnnotation,
  runComicPageForMessage,
  runVisionCritiqueForCandidate,
  saveAndApplyCritiqueRepair,
  saveManualCritique,
  saveStoryboardPageForMessage,
  storyboardBatchAnnotationId,
  updateAnnotationDraft,
  updateStoryboardPageConfig,
  uploadStoryboardPngForMessage,
  type MessageTargetGuard,
} from '../state/pipeline';
import { runtimeEntries, runtimeKey } from '../state/runtime';
import { activeChatIdRef, chatSettings, settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkModal,
  InkSelect,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
  type InkSelectOption,
} from './components';
import DraftPromptEditor from './DraftPromptEditor.vue';
import { isImeComposing } from './shadow';
import {
  closeStoryboardModal,
  setStoryboardHasUnsavedDraft,
  storyboardModalState,
  type StoryboardModalPayload,
} from './studioState';
import { createUid, downloadBlobFile, formatBackendLabel } from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

const TEMPLATE_META: ReadonlyArray<{
  id: StoryboardTemplateId;
  label: string;
  panelCount: number;
}> = [
  { id: 'ln-spread', label: '轻小说插页', panelCount: 1 },
  { id: 'duet-split', label: '双镜对照', panelCount: 2 },
  { id: 'hero-inset', label: '主镜加细节', panelCount: 3 },
  { id: 'comic-triptych', label: '上二下通栏', panelCount: 3 },
  { id: 'comic-quad', label: '经典四格页', panelCount: 4 },
  { id: 'four-koma', label: '四格条漫', panelCount: 4 },
];

const ORDER_OPTIONS: ReadonlyArray<{ value: StoryboardReadingOrder; label: string }> = [
  { value: 'ltr', label: '从左到右' },
  { value: 'rtl', label: '日漫右向左' },
  { value: 'vertical', label: '竖向条漫' },
];

const OVERLAY_STYLE_OPTIONS: ReadonlyArray<{ value: StoryboardBubbleStyle; label: string }> = [
  { value: 'speech', label: '对白气泡' },
  { value: 'narration', label: '旁白框' },
  { value: 'sfx', label: '拟声词' },
  { value: 'caption', label: '墨签' },
];

const DEFAULT_PANEL_CROPS: ReadonlyArray<StoryboardPanel['crop']> = [
  { cx: 0.36, cy: 0.56, zoom: 1.75 },
  { cx: 0.56, cy: 0.34, zoom: 1.4 },
  { cx: 0.66, cy: 0.44, zoom: 1.2 },
  { cx: 0.5, cy: 0.5, zoom: 1 },
];

interface FloorCandidateOption {
  key: string;
  annotationId: string;
  candidateId: string;
  path: string;
  quote: string;
  imageSize?: ImageDimensions;
  label: string;
}

interface StoryboardSession {
  sessionToken: number;
  chatId: string;
  messageId: number;
  messageRef: STMessage;
  messageUid?: string;
  swipeId: string;
  swipeUid?: string;
}

interface PanelBindingBaseline {
  annotationId?: string;
  candidateId?: string;
  imagePath?: string;
}

type StoryboardEditorTab = 'prompt' | 'panel' | 'page';
type StoryboardStageZoom = 'fit' | 'wide';

let sessionSeq = 0;
let panelSelectionSeq = 0;
let saveOpSeq = 0;
let uploadOpSeq = 0;
let comicPageOpSeq = 0;
let missingOpSeq = 0;
let nextPanelOpSeq = 0;
let pageConfigOpSeq = 0;
let critiqueOpSeq = 0;
let deletingPageTarget: { sessionToken: number; pageId: string } | null = null;
let detachFloorRefresh: (() => void) | null = null;
let detachHeaderMenuListeners: (() => void) | null = null;
const syncedBindings = new Map<string, PanelBindingBaseline>();

const bucketRevision = ref(0);
const activeSession = ref<StoryboardSession | null>(null);
const targetInvalidated = ref(false);
const draftRevision = ref(0);
const hasUnsavedDraft = ref(false);
const openedFromSaved = ref(false);
const draftPage = ref<StoryboardPage | null>(null);
const stashedPanels = ref<StoryboardPanel[]>([]);
const activePanelIndex = ref(0);
const activeEditorTab = ref<StoryboardEditorTab>('prompt');
const lastPanelSubTab = ref<'prompt' | 'panel'>('prompt');
const headerMenuOpen = ref(false);
const headerMenuAnchorRef = ref<HTMLElement | null>(null);
const stageTheme = ref<'paper' | 'ink'>('paper');
const stageZoom = ref<StoryboardStageZoom>('fit');
const guidedMode = ref(false);
const guidedIndex = ref(0);
const saving = ref(false);
const exportingPng = ref(false);
const uploadingPng = ref(false);
const generatingComicPage = ref(false);
const settledComicRunToken = ref<string | null>(null);
const generatingMissingPages = reactive(new Map<string, number>());
const generatingNextPanelPages = reactive(new Map<string, number>());
const updatingPageConfig = ref(false);
const generatingPanelKeys = reactive(new Set<string>());
const rerunningPanelKeys = reactive(new Set<string>());
const critiqueBusy = ref(false);
const activePanelPreviewOpen = ref(false);

watch(
  hasUnsavedDraft,
  (dirty) => {
    setStoryboardHasUnsavedDraft(dirty);
  },
  { immediate: true, flush: 'sync' },
);

const generatingMissing = computed<boolean>(() =>
  Boolean(draftPage.value && generatingMissingPages.has(draftPage.value.id)),
);
const generatingNextPanel = computed<boolean>(() =>
  Boolean(draftPage.value && generatingNextPanelPages.has(draftPage.value.id)),
);

function extractPanelBinding(panel: StoryboardPanel): PanelBindingBaseline {
  return {
    annotationId: panel.annotationId || undefined,
    candidateId: panel.candidateId || undefined,
    imagePath: panel.imagePath || undefined,
  };
}

function sameBinding(
  panel: StoryboardPanel,
  baseline: PanelBindingBaseline | undefined,
): boolean {
  if (!baseline) return false;
  return (
    (panel.annotationId || undefined) === (baseline.annotationId || undefined) &&
    (panel.candidateId || undefined) === (baseline.candidateId || undefined) &&
    (panel.imagePath || undefined) === (baseline.imagePath || undefined)
  );
}

function rebuildSyncedBindings(page: StoryboardPage | null): void {
  syncedBindings.clear();
  if (!page) return;
  for (const panel of page.panels) {
    syncedBindings.set(panel.id, extractPanelBinding(panel));
  }
}

function panelGenKey(sessionToken: number, pageId: string, annotationId: string): string {
  return `${sessionToken}::${pageId}::${annotationId}`;
}

function hasGeneratingPanelKeysForPage(sessionToken: number, pageId: string): boolean {
  const prefix = `${sessionToken}::${pageId}::`;
  for (const key of generatingPanelKeys) {
    if (key.startsWith(prefix)) return true;
  }
  return false;
}

function closeHeaderMenu(): void {
  headerMenuOpen.value = false;
}

function toggleHeaderMenu(): void {
  headerMenuOpen.value = !headerMenuOpen.value;
}

function runHeaderMenuAction(action: () => void): void {
  closeHeaderMenu();
  action();
}

function handleHeaderMenuOutsidePointerDown(event: Event): void {
  const anchor = headerMenuAnchorRef.value;
  if (!anchor) {
    closeHeaderMenu();
    return;
  }
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.length > 0) {
    if (path.includes(anchor)) return;
  } else if (event.target instanceof Node && anchor.contains(event.target)) {
    return;
  }
  closeHeaderMenu();
}

function handleHeaderMenuKeydown(event: Event): void {
  if (!headerMenuOpen.value) return;
  const keyEvent = event as KeyboardEvent;
  if (keyEvent.key !== 'Escape' || isImeComposing(keyEvent)) return;
  keyEvent.preventDefault();
  keyEvent.stopPropagation();
  closeHeaderMenu();
}

function attachHeaderMenuListeners(): void {
  detachHeaderMenuListeners?.();
  const rootNode = headerMenuAnchorRef.value?.getRootNode();
  const targets = new Set<EventTarget>();
  if (rootNode && (rootNode instanceof ShadowRoot || rootNode instanceof Document)) {
    targets.add(rootNode);
  }
  if (typeof document !== 'undefined') {
    targets.add(document);
  }
  for (const target of targets) {
    target.addEventListener('pointerdown', handleHeaderMenuOutsidePointerDown, true);
    target.addEventListener('mousedown', handleHeaderMenuOutsidePointerDown, true);
    target.addEventListener('keydown', handleHeaderMenuKeydown, true);
  }
  detachHeaderMenuListeners = () => {
    for (const target of targets) {
      target.removeEventListener('pointerdown', handleHeaderMenuOutsidePointerDown, true);
      target.removeEventListener('mousedown', handleHeaderMenuOutsidePointerDown, true);
      target.removeEventListener('keydown', handleHeaderMenuKeydown, true);
    }
    detachHeaderMenuListeners = null;
  };
}

watch(headerMenuOpen, (open) => {
  if (open) {
    attachHeaderMenuListeners();
  } else {
    detachHeaderMenuListeners?.();
  }
});

function toggleStageZoom(): void {
  stageZoom.value = stageZoom.value === 'fit' ? 'wide' : 'fit';
}

function toggleStageTheme(): void {
  stageTheme.value = stageTheme.value === 'paper' ? 'ink' : 'paper';
}

const isPageEditorGroup = computed<boolean>(() => activeEditorTab.value === 'page');

function selectPrimaryEditorGroup(group: 'panel-group' | 'page'): void {
  if (group === 'page') {
    activeEditorTab.value = 'page';
  } else if (activeEditorTab.value === 'page') {
    activeEditorTab.value = lastPanelSubTab.value;
  }
}

function resetTransientOps(): void {
  ++saveOpSeq;
  ++uploadOpSeq;
  ++comicPageOpSeq;
  ++missingOpSeq;
  ++nextPanelOpSeq;
  ++pageConfigOpSeq;
  ++critiqueOpSeq;
  saving.value = false;
  uploadingPng.value = false;
  generatingComicPage.value = false;
  settledComicRunToken.value = null;
  generatingMissingPages.clear();
  generatingNextPanelPages.clear();
  updatingPageConfig.value = false;
  generatingPanelKeys.clear();
  rerunningPanelKeys.clear();
  critiqueBusy.value = false;
  activePanelPreviewOpen.value = false;
  closeHeaderMenu();
  deletingPageTarget = null;
}

function markDraftDirty(): void {
  draftRevision.value += 1;
  hasUnsavedDraft.value = true;
}

function buildGuard(session: StoryboardSession, expectedUpdatedAt?: number): MessageTargetGuard {
  return {
    chatId: session.chatId,
    messageRef: session.messageRef,
    messageUid: session.messageUid,
    swipeUid: session.swipeUid,
    ...(expectedUpdatedAt !== undefined ? { expectedUpdatedAt } : {}),
  };
}

function isSessionStillLive(session: StoryboardSession | null): boolean {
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
  if (
    session.swipeUid !== undefined &&
    getMessageBucket(msg, session.swipeId)?.swipeUid !== session.swipeUid
  ) {
    return false;
  }
  return true;
}

function invalidateSession(message: string): void {
  targetInvalidated.value = true;
  activeSession.value = null;
  draftPage.value = null;
  openedFromSaved.value = false;
  hasUnsavedDraft.value = false;
  stashedPanels.value = [];
  guidedMode.value = false;
  resetTransientOps();
  syncedBindings.clear();
  closeStoryboardModal();
  toast.warning(message);
}

onMounted(() => {
  detachFloorRefresh = onFloorRefresh(() => {
    if (!storyboardModalState.open || !activeSession.value) return;
    if (!isSessionStillLive(activeSession.value)) {
      invalidateSession('原楼层或分支已变更，分镜工坊已自动关闭');
      return;
    }
    bucketRevision.value += 1;
    const isSelfDeletingCurrentPage =
      deletingPageTarget !== null &&
      deletingPageTarget.sessionToken === activeSession.value.sessionToken &&
      deletingPageTarget.pageId === draftPage.value?.id;
    if (
      openedFromSaved.value &&
      draftPage.value &&
      !isDraftPageSaved.value &&
      !isSelfDeletingCurrentPage
    ) {
      invalidateSession('当前分镜页已不存在或已回滚，分镜工坊已自动关闭');
      return;
    }
    syncSavedPanelImagesIntoDraft();
  });
});

onBeforeUnmount(() => {
  detachFloorRefresh?.();
  detachFloorRefresh = null;
  detachHeaderMenuListeners?.();
});

watch(activeChatIdRef, (nextChatId) => {
  if (!storyboardModalState.open || !activeSession.value) return;
  if (
    (nextChatId && nextChatId !== activeSession.value.chatId) ||
    !isSessionStillLive(activeSession.value)
  ) {
    invalidateSession('当前聊天已切换，分镜工坊已自动关闭');
  }
});

function clonePage(page: StoryboardPage): StoryboardPage {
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

const currentBucket = computed(() => {
  void bucketRevision.value;
  const session = activeSession.value;
  if (!session) return undefined;
  return getMessageBucket(session.messageRef, session.swipeId);
});

const floorAnnotations = computed<SentenceAnnotation[]>(() => {
  void bucketRevision.value;
  return (currentBucket.value?.annotations ?? []).map(
    (ann) => JSON.parse(JSON.stringify(ann)) as SentenceAnnotation,
  );
});

const floorAnnotationIdSet = computed<Set<string>>(
  () => new Set(floorAnnotations.value.map((ann) => ann.id)),
);

const savingStoryboardPageIds = computed<Set<string>>(() => {
  const session = activeSession.value;
  const ids = new Set<string>();
  if (!session) return ids;
  for (const entry of runtimeEntries.values()) {
    if (
      entry.target.chatId === session.chatId &&
      entry.target.messageId === session.messageId &&
      entry.target.swipeId === session.swipeId &&
      isComicPlanAnnotationId(entry.target.annotationId) &&
      entry.phase === 'saving' &&
      entry.savingStoryboardPageId
    ) {
      ids.add(entry.savingStoryboardPageId);
    }
  }
  return ids;
});

const savedPages = computed<StoryboardPage[]>(() => {
  void bucketRevision.value;
  const savingIds = savingStoryboardPageIds.value;
  return (currentBucket.value?.storyboards ?? []).filter((page) => !savingIds.has(page.id));
});

const floorCandidates = computed<FloorCandidateOption[]>(() => {
  const out: FloorCandidateOption[] = [];
  floorAnnotations.value.forEach((ann, annIdx) => {
    ann.candidates.forEach((cand, candIdx) => {
      if (!cand.path) return;
      const isSelected = ann.selectedCandidateId === cand.id;
      const snippet = (cand.quoteSnapshot ?? ann.anchor.exact).replace(/\s+/g, ' ').trim();
      const shortQuote = snippet.slice(0, 18) + (snippet.length > 18 ? '…' : '');
      out.push({
        key: `${ann.id}::${cand.id}`,
        annotationId: ann.id,
        candidateId: cand.id,
        path: cand.path,
        quote: cand.quoteSnapshot ?? ann.anchor.exact,
        imageSize: storyboardImageSize(cand),
        label: `句 ${annIdx + 1} · 图 ${candIdx + 1}${isSelected ? ' (定稿)' : ''}${shortQuote ? ` · ${shortQuote}` : ''}`,
      });
    });
  });
  return out;
});

const imageSizesMap = computed<Record<string, ImageDimensions>>(() => {
  const map: Record<string, ImageDimensions> = {};
  for (const item of floorCandidates.value) {
    if (item.imageSize && !map[item.path]) {
      map[item.path] = item.imageSize;
    }
  }
  return map;
});

const panelImageSelectOptions = computed<InkSelectOption<string>[]>(() => [
  { value: '__empty__', label: '留白画格（无图片）' },
  ...floorCandidates.value.map((item) => ({
    value: item.key,
    label: item.label,
    thumbnail: item.path,
  })),
]);

const activePanel = computed<StoryboardPanel | null>(() => {
  const page = draftPage.value;
  if (!page || page.panels.length === 0) return null;
  const idx = Math.max(0, Math.min(activePanelIndex.value, page.panels.length - 1));
  return page.panels[idx] ?? null;
});

const activePanelImageKey = computed<string>(() => {
  const panel = activePanel.value;
  if (!panel?.imagePath) return '__empty__';
  const exact = floorCandidates.value.find(
    (c) =>
      (!panel.annotationId || c.annotationId === panel.annotationId) &&
      (!panel.candidateId || c.candidateId === panel.candidateId) &&
      c.path === panel.imagePath,
  );
  if (exact) return exact.key;
  const byPath = floorCandidates.value.find((c) => c.path === panel.imagePath);
  return byPath?.key ?? '__empty__';
});

const previewSvg = computed<string>(() => {
  const page = draftPage.value;
  if (!page) return '';
  return renderStoryboardSvg(page, {
    theme: stageTheme.value,
    highlightPanelIndex: guidedMode.value ? guidedIndex.value : undefined,
    imageSizes: imageSizesMap.value,
  });
});

const isDraftPageSaved = computed<boolean>(() => {
  const pageId = draftPage.value?.id;
  if (!pageId) return false;
  return savedPages.value.some((item) => item.id === pageId);
});

const linkedAnnotations = computed<SentenceAnnotation[]>(() => {
  const page = draftPage.value;
  if (!page) return [];
  const seen = new Set<string>();
  const out: SentenceAnnotation[] = [];
  for (const panel of page.panels) {
    if (!panel.annotationId || seen.has(panel.annotationId)) continue;
    const ann = floorAnnotations.value.find((item) => item.id === panel.annotationId);
    if (ann) {
      seen.add(ann.id);
      out.push(ann);
    }
  }
  return out;
});

const lockedBackend = computed<BackendType | undefined>(() => {
  const page = draftPage.value;
  if (!page) return undefined;
  return resolveStoryboardLock(page, linkedAnnotations.value, settings.profiles).backendType;
});

const lockedBackendLabel = computed(() =>
  lockedBackend.value ? formatBackendLabel(lockedBackend.value) : '未锁定后端',
);

const pageProfileOptions = computed<InkSelectOption<string>[]>(() => {
  const backend = lockedBackend.value;
  return settings.profiles
    .filter((profile) => isProfileCompatibleWithLock(profile, 'comic', backend))
    .map((profile) => {
      const styleName = findBoundStylePreset(settings, profile)?.name;
      const modelText =
        profile.backendType === 'nai'
          ? profile.naiParams?.model ?? 'NovelAI'
          : profile.backendType === 'openai'
            ? profile.openaiParams?.model || 'OpenAI 兼容'
            : `ComfyUI · ${profile.promptMode}`;
      return {
        value: profile.id,
        label: profile.name,
        subtitle: styleName ? `${modelText} · ${styleName}` : modelText,
        thumbnail: profile.coverImage,
      };
    });
});

const currentPageProfileId = computed<string>(() => {
  const candidateId =
    draftPage.value?.profileId ??
    linkedAnnotations.value.find((ann) => ann.draft.profileId)?.draft.profileId ??
    '';
  if (!candidateId) return '';
  return pageProfileOptions.value.some((option) => option.value === candidateId) ? candidateId : '';
});

const hasPageSourceExcerpt = computed<boolean>(() =>
  Boolean(
    draftPage.value?.sourceAnchors?.length ||
    draftPage.value?.sourceSelections?.some((item) => item.trim()) ||
    draftPage.value?.sourceExcerpt?.trim(),
  ),
);

type RuntimeEntryValue = NonNullable<ReturnType<typeof runtimeEntries.get>>;

function isRuntimeOwnedByPage(entry: RuntimeEntryValue, pageId: string): boolean {
  if (entry.storyboardPageId !== undefined) {
    return entry.storyboardPageId === pageId;
  }
  return (
    floorAnnotations.value.find((ann) => ann.id === entry.target.annotationId)?.comicPageId ===
    pageId
  );
}

function isEntryCancellable(entry: RuntimeEntryValue): boolean {
  if (entry.phase === 'prompting') return !entry.pendingDraft;
  return (
    (entry.phase === 'queued' || entry.phase === 'generating') &&
    !entry.pendingImage &&
    !entry.pendingCandidate
  );
}

function collectMissingAnnotationIds(page: StoryboardPage): string[] {
  const existingIds = floorAnnotationIdSet.value;
  return [
    ...new Set(
      page.panels
        .filter((panel) =>
          Boolean(panel.annotationId && !panel.imagePath && existingIds.has(panel.annotationId)),
        )
        .map((panel) => panel.annotationId!),
    ),
  ];
}

const missingPanelCount = computed<number>(() => {
  const page = draftPage.value;
  if (!page) return 0;
  const existingIds = floorAnnotationIdSet.value;
  return page.panels.filter((panel) =>
    Boolean(panel.annotationId && !panel.imagePath && existingIds.has(panel.annotationId)),
  ).length;
});

const isComicPlanning = computed<boolean>(() => {
  if (generatingComicPage.value) return true;
  const session = activeSession.value;
  if (!session) return false;
  for (const entry of runtimeEntries.values()) {
    if (
      entry.target.chatId !== session.chatId ||
      entry.target.messageId !== session.messageId ||
      entry.target.swipeId !== session.swipeId ||
      !isComicPlanAnnotationId(entry.target.annotationId) ||
      entry.phase === 'error'
    ) {
      continue;
    }
    if (settledComicRunToken.value && entry.runToken === settledComicRunToken.value) {
      continue;
    }
    return true;
  }
  return false;
});

const nextMissingPanelInfo = computed<{
  index: number;
  panelId: string;
  annotationId: string;
} | null>(() => {
  const page = draftPage.value;
  if (!page) return null;
  const session = activeSession.value;
  const existingIds = floorAnnotationIdSet.value;
  for (let index = 0; index < page.panels.length; index += 1) {
    const panel = page.panels[index]!;
    if (!panel.annotationId || panel.imagePath || !existingIds.has(panel.annotationId)) continue;
    if (session) {
      const entry = runtimeEntries.get(
        runtimeKey({
          chatId: session.chatId,
          messageId: session.messageId,
          swipeId: session.swipeId,
          annotationId: panel.annotationId,
        }),
      );
      if (entry && entry.phase !== 'error') continue;
    }
    return { index, panelId: panel.id, annotationId: panel.annotationId };
  }
  return null;
});

const isStoryboardBatchActive = computed<boolean>(() => {
  const session = activeSession.value;
  const page = draftPage.value;
  if (!session || !page) return false;
  return runtimeEntries.has(
    runtimeKey({
      chatId: session.chatId,
      messageId: session.messageId,
      swipeId: session.swipeId,
      annotationId: storyboardBatchAnnotationId(page.id),
    }),
  );
});

function isPageGenerating(pageId: string, panels?: readonly StoryboardPanel[]): boolean {
  if (generatingMissingPages.has(pageId) || generatingNextPanelPages.has(pageId)) {
    return true;
  }
  const session = activeSession.value;
  if (!session) return false;
  if (hasGeneratingPanelKeysForPage(session.sessionToken, pageId)) {
    return true;
  }
  const batchId = storyboardBatchAnnotationId(pageId);
  if (
    runtimeEntries.has(
      runtimeKey({
        chatId: session.chatId,
        messageId: session.messageId,
        swipeId: session.swipeId,
        annotationId: batchId,
      }),
    )
  ) {
    return true;
  }
  for (const entry of runtimeEntries.values()) {
    if (
      entry.target.chatId !== session.chatId ||
      entry.target.messageId !== session.messageId ||
      entry.target.swipeId !== session.swipeId ||
      entry.target.annotationId === batchId ||
      entry.phase === 'error'
    ) {
      continue;
    }
    if (isRuntimeOwnedByPage(entry, pageId)) {
      return true;
    }
  }
  if (panels) {
    for (const panel of panels) {
      if (!panel.annotationId) continue;
      const entry = runtimeEntries.get(
        runtimeKey({
          chatId: session.chatId,
          messageId: session.messageId,
          swipeId: session.swipeId,
          annotationId: panel.annotationId,
        }),
      );
      if (!entry || entry.phase === 'error') continue;
      if (
        entry.storyboardPageId === undefined
          ? isRuntimeOwnedByPage(entry, pageId) ||
            !floorAnnotations.value.find((ann) => ann.id === panel.annotationId)?.comicPageId
          : entry.storyboardPageId === pageId
      ) {
        return true;
      }
    }
  }
  return false;
}

const anyPanelGenerating = computed<boolean>(() => {
  const page = draftPage.value;
  if (!page) return false;
  return isPageGenerating(page.id, page.panels);
});

const hasCancellableGeneration = computed<boolean>(() => {
  if (isStoryboardBatchActive.value) return true;
  const session = activeSession.value;
  const page = draftPage.value;
  if (!session || !page) return false;
  const batchId = storyboardBatchAnnotationId(page.id);
  for (const entry of runtimeEntries.values()) {
    if (
      entry.target.chatId !== session.chatId ||
      entry.target.messageId !== session.messageId ||
      entry.target.swipeId !== session.swipeId ||
      entry.target.annotationId === batchId
    ) {
      continue;
    }
    if (!isEntryCancellable(entry)) continue;
    if (isRuntimeOwnedByPage(entry, page.id)) {
      return true;
    }
  }
  return false;
});

const activePanelRuntime = computed(() => {
  const session = activeSession.value;
  const annotationId = activePanel.value?.annotationId;
  if (!session || !annotationId) return undefined;
  return runtimeEntries.get(
    runtimeKey({
      chatId: session.chatId,
      messageId: session.messageId,
      swipeId: session.swipeId,
      annotationId,
    }),
  );
});

const activePanelBusyPhase = computed<'prompting' | 'queued' | 'generating' | 'saving' | null>(() => {
  const entry = activePanelRuntime.value;
  if (!entry) return null;
  const phase = entry.phase as string;
  if (phase === 'saving') return 'saving';
  if (phase === 'prompting') return entry.pendingDraft ? 'saving' : 'prompting';
  if (phase === 'queued' || phase === 'generating') {
    if (entry.pendingImage || entry.pendingCandidate) return 'saving';
    return phase;
  }
  return null;
});

const canCancelActivePanel = computed<boolean>(() => {
  const page = draftPage.value;
  const entry = activePanelRuntime.value;
  const phase = activePanelBusyPhase.value;
  if (!page || !entry) return false;
  if (phase !== 'prompting' && phase !== 'queued' && phase !== 'generating') return false;
  if (entry.storyboardPageId !== undefined) {
    return entry.storyboardPageId === page.id;
  }
  const ann = floorAnnotations.value.find((item) => item.id === entry.target.annotationId);
  return ann?.comicPageId === page.id;
});

const isActivePanelBusy = computed<boolean>(() => {
  if (activePanelBusyPhase.value !== null) return true;
  const session = activeSession.value;
  const page = draftPage.value;
  const annotationId = activePanel.value?.annotationId;
  if (!session || !page || !annotationId) return false;
  return generatingPanelKeys.has(panelGenKey(session.sessionToken, page.id, annotationId));
});

const activePanelNeedsRetrySave = computed<boolean>(() => {
  const entry = activePanelRuntime.value;
  return Boolean(
    entry &&
      entry.phase === 'error' &&
      (entry.failedPhase === 'saving' || entry.pendingImage || entry.pendingCandidate),
  );
});

const activePanelAnnotation = computed<SentenceAnnotation | null>(() => {
  const annId = activePanel.value?.annotationId;
  if (!annId) return null;
  return floorAnnotations.value.find((item) => item.id === annId) ?? null;
});

const activePanelCandidate = computed<ImageCandidate | null>(() => {
  const panel = activePanel.value;
  const ann = activePanelAnnotation.value;
  if (!panel || !ann || ann.candidates.length === 0) return null;
  if (panel.candidateId) {
    const byId = ann.candidates.find((cand) => cand.id === panel.candidateId);
    if (byId) return byId;
  }
  if (panel.imagePath) {
    const byPath = ann.candidates.find((cand) => cand.path === panel.imagePath);
    if (byPath) return byPath;
  }
  if (ann.selectedCandidateId) {
    return ann.candidates.find((cand) => cand.id === ann.selectedCandidateId) ?? null;
  }
  return null;
});

const canOpenActivePanelLightbox = computed<boolean>(() =>
  Boolean(activePanel.value?.imagePath && activePanelAnnotation.value && activePanelCandidate.value),
);

const activePanelConnection = computed(() => {
  const ann = activePanelAnnotation.value;
  if (!ann) return undefined;
  const profile = settings.profiles.find((p) => p.id === ann.draft.profileId);
  if (!profile) return undefined;
  return settings.imageConnections.find(
    (conn) => conn.id === profile.connectionId && conn.type === profile.backendType,
  );
});

const activePanelPreviousShot = computed<ShotSpec | undefined>(() => {
  const page = draftPage.value;
  if (!page || activePanelIndex.value <= 0) return undefined;
  for (let i = activePanelIndex.value - 1; i >= 0; i -= 1) {
    const annId = page.panels[i]?.annotationId;
    if (!annId) continue;
    const ann = floorAnnotations.value.find((item) => item.id === annId);
    if (ann?.draft.shot) return ann.draft.shot;
  }
  return undefined;
});

const activePanelLedgerState = computed<VisualState | undefined>(() => {
  void bucketRevision.value;
  void settings.continuityEnabled;
  void chatSettings.continuityOverride;
  void settings.globalCharacters;
  void chatSettings.characters;
  void chatSettings.enabledGlobalQualifiers;
  const session = activeSession.value;
  const ann = activePanelAnnotation.value;
  if (!activePanelPreviewOpen.value || !isContinuityEnabled() || !session || !ann) {
    return undefined;
  }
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

const activePanelQuote = computed<string>(
  () => activePanel.value?.quote || activePanelAnnotation.value?.anchor.exact || '',
);

const activePanelIsForeignBusy = computed<boolean>(() => {
  const page = draftPage.value;
  const entry = activePanelRuntime.value;
  if (!page || !entry || activePanelBusyPhase.value === null) return false;
  return !isRuntimeOwnedByPage(entry, page.id);
});

const isRerunningActivePanelPrompt = computed<boolean>(() => {
  const session = activeSession.value;
  const page = draftPage.value;
  const annId = activePanel.value?.annotationId;
  if (!session || !page || !annId) return false;
  return rerunningPanelKeys.has(panelGenKey(session.sessionToken, page.id, annId));
});

const activePanelNeedsRetryPromptSave = computed<boolean>(() => {
  const entry = activePanelRuntime.value;
  return Boolean(
    entry &&
      entry.phase === 'error' &&
      entry.failedPhase === 'prompting' &&
      entry.retryPromptSave === true,
  );
});

const activePanelStatus = computed<{
  label: string;
  state: 'busy' | 'done' | 'error' | 'pending';
}>(() => {
  if (activePanelIsForeignBusy.value) {
    return { label: '他页生图中…', state: 'busy' };
  }
  const phase = activePanelBusyPhase.value;
  if (phase === 'prompting' || isRerunningActivePanelPrompt.value) {
    return { label: '写词中…', state: 'busy' };
  }
  if (phase === 'queued') {
    const pos = activePanelRuntime.value?.queuePosition;
    return {
      label: typeof pos === 'number' && pos > 0 ? `排队 #${pos}` : '排队中…',
      state: 'busy',
    };
  }
  if (phase === 'generating' || isActivePanelBusy.value) {
    return { label: '生图中…', state: 'busy' };
  }
  if (phase === 'saving') {
    return { label: '保存中…', state: 'busy' };
  }
  if (activePanelRuntime.value?.phase === 'error') {
    return { label: '失败', state: 'error' };
  }
  if (activePanel.value?.imagePath) {
    return { label: '已出图', state: 'done' };
  }
  return { label: '待生图', state: 'pending' };
});

const activePanelGenerateLabel = computed<string>(() => {
  const phase = activePanelBusyPhase.value;
  if (phase === 'prompting') return '写词中…';
  if (phase === 'queued') {
    const pos = activePanelRuntime.value?.queuePosition;
    return typeof pos === 'number' && pos > 0 ? `排队中 (#${pos})` : '排队中…';
  }
  if (phase === 'generating') return '生图中…';
  if (phase === 'saving') return '保存中…';
  if (isActivePanelBusy.value) return '生图中…';
  if (activePanelNeedsRetrySave.value) return '重试保存';
  return activePanel.value?.imagePath ? '重抽本格' : '生成本格';
});

watch(activeEditorTab, (tab) => {
  if (tab === 'prompt' || tab === 'panel') {
    lastPanelSubTab.value = tab;
  }
  if (tab !== 'prompt') {
    activePanelPreviewOpen.value = false;
  }
});

function syncSavedPanelImagesIntoDraft(): void {
  const page = draftPage.value;
  if (!page) return;
  const savedPage = savedPages.value.find((item) => item.id === page.id);
  if (!savedPage) return;

  let syncedAnyChange = false;
  let hasBlockedConflict = false;

  for (const panel of [...page.panels, ...stashedPanels.value]) {
    const savedPanel = savedPage.panels.find((item) => item.id === panel.id);
    if (!savedPanel) continue;

    const baseline = syncedBindings.get(panel.id);
    const savedChanged = !sameBinding(savedPanel, baseline);

    if (sameBinding(panel, baseline)) {
      if (savedChanged) {
        if (savedPanel.imagePath) {
          panel.imagePath = savedPanel.imagePath;
          if (savedPanel.candidateId) {
            panel.candidateId = savedPanel.candidateId;
          } else {
            delete panel.candidateId;
          }
          if (savedPanel.imageSize) {
            panel.imageSize = { ...savedPanel.imageSize };
          } else {
            delete panel.imageSize;
          }
        } else {
          delete panel.imagePath;
          delete panel.candidateId;
          delete panel.imageSize;
        }
        syncedBindings.set(panel.id, extractPanelBinding(panel));
        syncedAnyChange = true;
      }
    } else if (savedChanged) {
      hasBlockedConflict = true;
    }
  }

  const draftPanelIds = new Set([...page.panels, ...stashedPanels.value].map((p) => p.id));
  for (const savedPanel of savedPage.panels) {
    if (draftPanelIds.has(savedPanel.id)) continue;
    if (syncedBindings.has(savedPanel.id) && !sameBinding(savedPanel, syncedBindings.get(savedPanel.id))) {
      syncedBindings.set(savedPanel.id, extractPanelBinding(savedPanel));
      syncedAnyChange = true;
    }
  }

  if (syncedAnyChange && !hasBlockedConflict) {
    page.updatedAt = savedPage.updatedAt;
  }
}

function resolveExactTargetCandidate(
  payload: StoryboardModalPayload,
): FloorCandidateOption | undefined {
  if (payload.annotationId && payload.candidateId) {
    return floorCandidates.value.find(
      (c) => c.annotationId === payload.annotationId && c.candidateId === payload.candidateId,
    );
  }
  if (payload.candidateId) {
    return floorCandidates.value.find((c) => c.candidateId === payload.candidateId);
  }
  if (payload.annotationId) {
    const ann = floorAnnotations.value.find((a) => a.id === payload.annotationId);
    if (!ann) return undefined;
    const chosenId = ann.selectedCandidateId ?? ann.candidates.at(-1)?.id;
    if (!chosenId) return undefined;
    return floorCandidates.value.find(
      (c) => c.annotationId === ann.id && c.candidateId === chosenId,
    );
  }
  return undefined;
}

function makeFallbackEmptyPage(title: string): StoryboardPage {
  const now = Date.now();
  return {
    id: createUid('sb'),
    title,
    template: 'ln-spread',
    readingOrder: 'ltr',
    createdAt: now,
    updatedAt: now,
    panels: [
      {
        id: createUid('panel'),
        crop: { cx: 0.5, cy: 0.5, zoom: 1 },
        overlays: [],
      },
    ],
  };
}

function selectPanelIndex(idx: number): void {
  const len = draftPage.value?.panels.length ?? 0;
  if (len === 0) return;
  const clamped = Math.max(0, Math.min(idx, len - 1));
  panelSelectionSeq += 1;
  activePanelIndex.value = clamped;
  if (guidedMode.value) {
    guidedIndex.value = clamped;
  }
}

function clampIndices(): void {
  const len = draftPage.value?.panels.length ?? 0;
  if (len === 0) {
    activePanelIndex.value = 0;
    guidedIndex.value = 0;
    return;
  }
  activePanelIndex.value = Math.max(0, Math.min(activePanelIndex.value, len - 1));
  guidedIndex.value = Math.max(0, Math.min(guidedIndex.value, len - 1));
}

function resolveDefaultEditorTab(
  page: StoryboardPage | null,
  preferPanel = false,
): StoryboardEditorTab {
  if (preferPanel || !page) return 'panel';
  const hasLinkedDraft = page.panels.some((panel) =>
    Boolean(panel.annotationId && floorAnnotationIdSet.value.has(panel.annotationId)),
  );
  return hasLinkedDraft ? 'prompt' : 'panel';
}

function initializeFromPayload(payload: StoryboardModalPayload): void {
  bucketRevision.value += 1;
  targetInvalidated.value = false;
  draftRevision.value = 0;
  hasUnsavedDraft.value = false;
  openedFromSaved.value = false;
  resetTransientOps();
  exportingPng.value = false;
  syncedBindings.clear();
  stashedPanels.value = [];
  panelSelectionSeq += 1;
  activePanelIndex.value = 0;
  stageZoom.value = 'fit';
  guidedMode.value = false;
  guidedIndex.value = 0;

  const ctx = tryGetStContext();
  const chatId = ctx ? getChatId(ctx) : '';
  const msg = ctx?.chat?.[payload.messageId];
  const targetMissing =
    !ctx ||
    !msg ||
    msg.is_system ||
    getSwipeId(msg) !== payload.swipeId ||
    (payload.chatId !== undefined && payload.chatId !== chatId);

  if (targetMissing) {
    activeSession.value = null;
    draftPage.value = null;
    if (payload.annotationId || payload.candidateId || payload.pageId) {
      targetInvalidated.value = true;
      closeStoryboardModal();
      toast.warning('原楼层或候选已变更，无法编排');
    }
    return;
  }

  const rawMsg = toRaw(msg);
  activeSession.value = {
    sessionToken: ++sessionSeq,
    chatId,
    messageId: payload.messageId,
    messageRef: rawMsg,
    messageUid: getMessageInkframe(rawMsg)?.messageUid,
    swipeId: payload.swipeId,
    swipeUid: getMessageBucket(rawMsg, payload.swipeId)?.swipeUid,
  };
  bucketRevision.value += 1;

  if (payload.initialPage) {
    draftPage.value = clonePage(payload.initialPage);
    clampIndices();
    activeEditorTab.value = resolveDefaultEditorTab(draftPage.value);
    const saved = savedPages.value.find((p) => p.id === draftPage.value?.id);
    if (saved) {
      openedFromSaved.value = true;
      rebuildSyncedBindings(draftPage.value);
      syncSavedPanelImagesIntoDraft();
    } else {
      openedFromSaved.value = false;
      syncedBindings.clear();
    }
    return;
  }

  if (payload.pageId) {
    const found = savedPages.value.find((p) => p.id === payload.pageId);
    if (found) {
      draftPage.value = clonePage(found);
      openedFromSaved.value = true;
      clampIndices();
      activeEditorTab.value = resolveDefaultEditorTab(draftPage.value);
      rebuildSyncedBindings(found);
      return;
    }
    activeSession.value = null;
    draftPage.value = null;
    targetInvalidated.value = true;
    closeStoryboardModal();
    toast.warning('原楼层或候选已变更，无法编排');
    return;
  }

  if (payload.annotationId || payload.candidateId) {
    const exact = resolveExactTargetCandidate(payload);
    if (!exact) {
      activeSession.value = null;
      draftPage.value = null;
      targetInvalidated.value = true;
      closeStoryboardModal();
      toast.warning('原楼层或候选已变更，无法编排');
      return;
    }
    draftPage.value = clonePage(
      createStoryboardFromSingleImage({
        imagePath: exact.path,
        imageSize: exact.imageSize,
        quote: exact.quote,
        annotationId: exact.annotationId,
        candidateId: exact.candidateId,
        title: `第 ${payload.messageId} 楼 · 一图多格`,
      }),
    );
    openedFromSaved.value = false;
    clampIndices();
    activeEditorTab.value = resolveDefaultEditorTab(draftPage.value, true);
    syncedBindings.clear();
    return;
  }

  if (savedPages.value.length > 0) {
    const firstSaved = savedPages.value[0]!;
    draftPage.value = clonePage(firstSaved);
    openedFromSaved.value = true;
    clampIndices();
    activeEditorTab.value = resolveDefaultEditorTab(draftPage.value);
    rebuildSyncedBindings(firstSaved);
    return;
  }

  const built = createStoryboardFromAnnotations(floorAnnotations.value, {
    title: `第 ${payload.messageId} 楼分镜`,
  });
  draftPage.value =
    built.panels.length > 0 ? clonePage(built) : makeFallbackEmptyPage(`第 ${payload.messageId} 楼分镜`);
  clampIndices();
  activeEditorTab.value = resolveDefaultEditorTab(draftPage.value);
  syncedBindings.clear();
}

watch(
  () => [storyboardModalState.open, storyboardModalState.payload] as const,
  ([isOpen, payload]) => {
    if (isOpen && payload) {
      initializeFromPayload(payload);
    } else if (!isOpen) {
      activeSession.value = null;
      draftPage.value = null;
      openedFromSaved.value = false;
      hasUnsavedDraft.value = false;
      stashedPanels.value = [];
      stageZoom.value = 'fit';
      guidedMode.value = false;
      targetInvalidated.value = false;
      resetTransientOps();
      syncedBindings.clear();
    }
  },
  { immediate: true },
);

function handleModalOpenChange(open: boolean): void {
  if (!open) closeStoryboardModal();
}

function handleSwitchToSingleImage(): void {
  if (anyPanelGenerating.value) return;
  const payload = storyboardModalState.payload;
  if (!payload || !activeSession.value) return;

  let source: FloorCandidateOption | undefined;
  const current = activePanel.value;
  if (current?.imagePath) {
    source =
      floorCandidates.value.find(
        (c) =>
          c.path === current.imagePath &&
          (!current.candidateId || c.candidateId === current.candidateId),
      ) ?? {
        key: 'current',
        annotationId: current.annotationId ?? '',
        candidateId: current.candidateId ?? '',
        path: current.imagePath,
        quote: current.quote ?? '',
        imageSize: imageSizesMap.value[current.imagePath],
        label: '',
      };
  }
  source ??= resolveExactTargetCandidate(payload) ?? floorCandidates.value[0];
  if (!source) {
    toast.warning('当前楼层暂无可用插画，无法生成一图多格');
    return;
  }

  const next = createStoryboardFromSingleImage({
    imagePath: source.path,
    imageSize: source.imageSize,
    quote: source.quote,
    annotationId: source.annotationId || undefined,
    candidateId: source.candidateId || undefined,
    title: draftPage.value?.title?.trim() || `第 ${payload.messageId} 楼 · 一图多格`,
  });
  draftPage.value = clonePage(next);
  openedFromSaved.value = false;
  markDraftDirty();
  syncedBindings.clear();
  stashedPanels.value = [];
  panelSelectionSeq += 1;
  activePanelIndex.value = 0;
  guidedIndex.value = 0;
  toast.success('已切换为一图多格');
}

function handleSwitchToMultiAnnotation(): void {
  if (anyPanelGenerating.value) return;
  const payload = storyboardModalState.payload;
  if (!payload || !activeSession.value) return;
  const built = createStoryboardFromAnnotations(floorAnnotations.value, {
    title: draftPage.value?.title?.trim() || `第 ${payload.messageId} 楼多镜分镜`,
    readingOrder: draftPage.value?.readingOrder ?? 'ltr',
  });
  if (built.panels.length === 0) {
    toast.warning('当前楼层暂无已生成插画的标注');
    return;
  }
  draftPage.value = clonePage(built);
  openedFromSaved.value = false;
  markDraftDirty();
  syncedBindings.clear();
  stashedPanels.value = [];
  panelSelectionSeq += 1;
  activePanelIndex.value = 0;
  guidedIndex.value = 0;
  toast.success(`已按本楼 ${built.panels.length} 镜排布成页`);
}

function handleLoadSavedPage(page: StoryboardPage): void {
  draftPage.value = clonePage(page);
  openedFromSaved.value = true;
  draftRevision.value += 1;
  hasUnsavedDraft.value = false;
  rebuildSyncedBindings(page);
  stashedPanels.value = [];
  panelSelectionSeq += 1;
  activePanelIndex.value = 0;
  guidedIndex.value = 0;
}

async function handlePageConfigChange(patch: {
  profileId: string;
}): Promise<void> {
  if (
    updatingPageConfig.value ||
    saving.value ||
    uploadingPng.value ||
    isComicPlanning.value ||
    anyPanelGenerating.value
  ) {
    return;
  }
  const session = activeSession.value;
  const page = draftPage.value;
  if (!session || !page || !isDraftPageSaved.value) return;
  if (!ensureSessionLive()) return;

  const startToken = session.sessionToken;
  const targetPageId = page.id;
  const opId = ++pageConfigOpSeq;
  updatingPageConfig.value = true;
  try {
    const updated = await updateStoryboardPageConfig(
      session.messageId,
      session.swipeId,
      targetPageId,
      patch,
      buildGuard(session, page.updatedAt),
    );
    if (activeSession.value?.sessionToken !== startToken) return;
    bucketRevision.value += 1;
    if (draftPage.value?.id === targetPageId) {
      draftPage.value.profileId = updated.profileId;
      if (updated.backendType) {
        draftPage.value.backendType = updated.backendType;
      }
      draftPage.value.updatedAt = updated.updatedAt;
    }
    toast.success('已更新本页配置');
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(`更新本页配置失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (pageConfigOpSeq === opId) {
      updatingPageConfig.value = false;
    }
  }
}

async function handleGenerateComicPage(options: { usePageExcerpt?: boolean } = {}): Promise<void> {
  if (
    isComicPlanning.value ||
    saving.value ||
    uploadingPng.value ||
    generatingMissing.value ||
    generatingNextPanel.value ||
    updatingPageConfig.value
  ) {
    return;
  }
  const session = activeSession.value;
  if (!session || !ensureSessionLive()) return;

  const originToken = session.sessionToken;
  const originPageId = draftPage.value?.id ?? null;
  const originRevision = draftRevision.value;
  const hadUnsavedDraft = hasUnsavedDraft.value;
  const explicitAnchors =
    options.usePageExcerpt && draftPage.value?.sourceAnchors?.length
      ? draftPage.value.sourceAnchors.map((anchor) => ({ ...anchor }))
      : undefined;
  const rawSourceSelections =
    !explicitAnchors && options.usePageExcerpt && draftPage.value?.sourceSelections?.length
      ? draftPage.value.sourceSelections.filter((item) => item.trim())
      : [];
  const explicitSelections = rawSourceSelections.length > 0 ? rawSourceSelections : undefined;
  const explicitExcerpt =
    !explicitAnchors &&
    !explicitSelections &&
    options.usePageExcerpt &&
    draftPage.value?.sourceExcerpt?.trim()
      ? draftPage.value.sourceExcerpt
      : undefined;
  const expectedBackendType = options.usePageExcerpt ? lockedBackend.value : undefined;
  const rawPageProfileId =
    draftPage.value?.profileId ||
    linkedAnnotations.value.find((ann) => ann.draft.profileId)?.draft.profileId;
  if (options.usePageExcerpt && expectedBackendType) {
    const rawPageProfile = rawPageProfileId
      ? settings.profiles.find((profile) => profile.id === rawPageProfileId)
      : undefined;
    if (rawPageProfile && rawPageProfile.backendType !== expectedBackendType) {
      toast.error('当前方案后端与本页锁定后端不一致，请先切换同后端漫画方案');
      return;
    }
  }
  const explicitProfileId = options.usePageExcerpt
    ? currentPageProfileId.value || rawPageProfileId || undefined
    : currentPageProfileId.value || undefined;
  const opId = ++comicPageOpSeq;
  let pageCreatedHandled = false;
  settledComicRunToken.value = null;
  generatingComicPage.value = true;
  try {
    await runComicPageForMessage(session.messageId, {
      swipeId: session.swipeId,
      ...(explicitAnchors ? { sourceAnchors: explicitAnchors } : {}),
      ...(explicitSelections ? { selections: explicitSelections } : {}),
      ...(explicitExcerpt !== undefined ? { text: explicitExcerpt } : {}),
      ...(explicitProfileId ? { profileId: explicitProfileId } : {}),
      ...(expectedBackendType ? { expectedBackendType } : {}),
      onPageCreated: (createdPage) => {
        pageCreatedHandled = true;
        if (comicPageOpSeq === opId) {
          const entry = runtimeEntries.get(
            runtimeKey({
              chatId: session.chatId,
              messageId: session.messageId,
              swipeId: session.swipeId,
              annotationId: '$comic-page',
            }),
          );
          if (entry?.runToken) {
            settledComicRunToken.value = entry.runToken;
          }
          generatingComicPage.value = false;
        }
        if (
          !storyboardModalState.open ||
          activeSession.value?.sessionToken !== originToken ||
          !isSessionStillLive(session)
        ) {
          return;
        }
        bucketRevision.value += 1;
        const stillOnOriginUnmodified =
          !hadUnsavedDraft &&
          (draftPage.value?.id ?? null) === originPageId &&
          draftRevision.value === originRevision;
        if (stillOnOriginUnmodified) {
          draftPage.value = clonePage(createdPage);
          openedFromSaved.value = true;
          draftRevision.value = 0;
          hasUnsavedDraft.value = false;
          stashedPanels.value = [];
          panelSelectionSeq += 1;
          activePanelIndex.value = 0;
          guidedIndex.value = 0;
          clampIndices();
          rebuildSyncedBindings(createdPage);
          toast.success(`已生成「${createdPage.title}」`);
        } else {
          toast.success('新漫画页已生成，可在页签切换');
        }
      },
    });
  } catch (error) {
    if (activeSession.value?.sessionToken === originToken) {
      toast.error(`拆镜失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (!pageCreatedHandled && comicPageOpSeq === opId) {
      generatingComicPage.value = false;
    }
  }
}

async function handleGenerateMissingPanels(): Promise<void> {
  if (
    generatingMissing.value ||
    generatingNextPanel.value ||
    anyPanelGenerating.value ||
    isComicPlanning.value ||
    saving.value ||
    uploadingPng.value
  ) {
    return;
  }
  const session = activeSession.value;
  const page = draftPage.value;
  const originPageId = page?.id;
  if (!session || !page || !originPageId || !isDraftPageSaved.value || missingPanelCount.value === 0) {
    return;
  }
  if (!ensureSessionLive()) return;

  const startToken = session.sessionToken;
  const opId = ++missingOpSeq;
  const missingIds = collectMissingAnnotationIds(page);
  if (missingIds.length === 0) return;
  generatingMissingPages.set(originPageId, opId);
  try {
    await generateMissingPanelsForStoryboard(
      session.messageId,
      session.swipeId,
      originPageId,
      missingIds,
    );
    if (
      !storyboardModalState.open ||
      activeSession.value?.sessionToken !== startToken ||
      !isSessionStillLive(session)
    ) {
      return;
    }
    const firstError = missingIds
      .map((id) =>
        runtimeEntries.get(
          runtimeKey({
            chatId: session.chatId,
            messageId: session.messageId,
            swipeId: session.swipeId,
            annotationId: id,
          }),
        ),
      )
      .find((entry) => entry?.phase === 'error' && entry.errorMessage);
    if (firstError?.errorMessage) {
      toast.error(`补生缺图失败：${firstError.errorMessage}`);
    }
    bucketRevision.value += 1;
    syncSavedPanelImagesIntoDraft();
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(`补生缺图失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (generatingMissingPages.get(originPageId) === opId) {
      generatingMissingPages.delete(originPageId);
    }
  }
}

async function handleGenerateNextMissingPanel(): Promise<void> {
  if (
    anyPanelGenerating.value ||
    isComicPlanning.value ||
    saving.value ||
    uploadingPng.value ||
    !isDraftPageSaved.value ||
    !nextMissingPanelInfo.value
  ) {
    return;
  }
  const session = activeSession.value;
  const page = draftPage.value;
  const originPageId = page?.id;
  const info = nextMissingPanelInfo.value;
  if (!session || !page || !originPageId || !info) return;
  if (!ensureSessionLive()) return;

  const startToken = session.sessionToken;
  const opId = ++nextPanelOpSeq;
  const missingIds = collectMissingAnnotationIds(page);
  if (missingIds.length === 0) return;

  const targetPanelId = info.panelId;
  const targetIndex = info.index;
  selectPanelIndex(targetIndex);
  const startPanelSeq = panelSelectionSeq;

  generatingNextPanelPages.set(originPageId, opId);
  try {
    const generatedId = await generateNextMissingPanelForStoryboard(
      session.messageId,
      session.swipeId,
      originPageId,
      missingIds,
    );
    if (
      !storyboardModalState.open ||
      activeSession.value?.sessionToken !== startToken ||
      !isSessionStillLive(session)
    ) {
      return;
    }
    if (generatedId) {
      if (
        panelSelectionSeq === startPanelSeq &&
        draftPage.value?.id === originPageId &&
        draftPage.value.panels.length > 0
      ) {
        const panels = draftPage.value.panels;
        const matchedIndex =
          generatedId === info.annotationId
            ? panels.findIndex((panel) => panel.id === targetPanelId)
            : panels.findIndex((panel) => panel.annotationId === generatedId);
        const nextIndex =
          matchedIndex >= 0
            ? matchedIndex
            : Math.max(0, Math.min(targetIndex, panels.length - 1));
        activePanelIndex.value = nextIndex;
        if (guidedMode.value) guidedIndex.value = nextIndex;
      }
      const entry = runtimeEntries.get(
        runtimeKey({
          chatId: session.chatId,
          messageId: session.messageId,
          swipeId: session.swipeId,
          annotationId: generatedId,
        }),
      );
      if (entry?.phase === 'error' && entry.errorMessage) {
        toast.error(`单格生图失败：${entry.errorMessage}`);
      }
    }
    bucketRevision.value += 1;
    syncSavedPanelImagesIntoDraft();
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(`单格生图失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (generatingNextPanelPages.get(originPageId) === opId) {
      generatingNextPanelPages.delete(originPageId);
    }
  }
}

function handleCancelStoryboardGeneration(): void {
  const session = activeSession.value;
  const page = draftPage.value;
  if (!session || !page) return;
  cancelStoryboardGeneration(session.messageId, session.swipeId, page.id, {
    chatId: session.chatId,
  });
  bucketRevision.value += 1;
}

function handleOpenActivePanelLightbox(): void {
  const session = activeSession.value;
  const ann = activePanelAnnotation.value;
  const panel = activePanel.value;
  const cand = activePanelCandidate.value;
  if (!session || !ann || !panel?.imagePath || !cand || !ensureSessionLive()) return;
  const target: AnnotationTargetKey = {
    chatId: session.chatId,
    messageId: session.messageId,
    swipeId: session.swipeId,
    annotationId: ann.id,
  };
  openLightbox(
    JSON.parse(JSON.stringify(ann)) as SentenceAnnotation,
    panel.candidateId || cand.id,
    target,
  );
}

function handleActivePanelPreviewChange(open: boolean): void {
  activePanelPreviewOpen.value = open;
}

async function handleUpdateActivePanelDraft(patch: Partial<PromptDraft>): Promise<void> {
  const session = activeSession.value;
  const ann = activePanelAnnotation.value;
  if (!session || !ann || !ensureSessionLive()) return;
  const startToken = session.sessionToken;
  try {
    await updateAnnotationDraft(session.messageId, session.swipeId, ann.id, patch);
    if (activeSession.value?.sessionToken !== startToken) return;
    bucketRevision.value += 1;
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      bucketRevision.value += 1;
      toast.error(error instanceof Error ? error.message : String(error));
    }
  }
}

async function handleRerunActivePanelPrompt(): Promise<void> {
  if (
    isActivePanelBusy.value ||
    isRerunningActivePanelPrompt.value ||
    isComicPlanning.value ||
    isStoryboardBatchActive.value ||
    generatingMissing.value ||
    generatingNextPanel.value
  ) {
    return;
  }
  const session = activeSession.value;
  const page = draftPage.value;
  const ann = activePanelAnnotation.value;
  if (!session || !page || !ann || !ensureSessionLive()) return;

  const startToken = session.sessionToken;
  const rerunKey = panelGenKey(startToken, page.id, ann.id);
  if (rerunningPanelKeys.has(rerunKey)) return;

  const retrySave = activePanelNeedsRetryPromptSave.value;
  rerunningPanelKeys.add(rerunKey);
  try {
    await rerunPromptForAnnotation(
      session.messageId,
      session.swipeId,
      ann.id,
      {
        ...(retrySave ? { retrySave: true } : {}),
        storyboardPageId: page.id,
      },
    );
    if (activeSession.value?.sessionToken !== startToken || !isSessionStillLive(session)) {
      return;
    }
    const entry = runtimeEntries.get(
      runtimeKey({
        chatId: session.chatId,
        messageId: session.messageId,
        swipeId: session.swipeId,
        annotationId: ann.id,
      }),
    );
    if (entry?.phase === 'error' && entry.errorMessage) {
      toast.error(`重写提示词失败：${entry.errorMessage}`);
    }
    bucketRevision.value += 1;
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(`重写提示词失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    rerunningPanelKeys.delete(rerunKey);
  }
}

async function runActivePanelCritiqueTask<T>(
  task: (session: StoryboardSession, annotationId: string) => Promise<T>,
  onSuccess?: (result: T) => void,
): Promise<void> {
  if (critiqueBusy.value) return;
  const session = activeSession.value;
  const ann = activePanelAnnotation.value;
  if (!session || !ann || !ensureSessionLive()) return;
  const startToken = session.sessionToken;
  const opId = ++critiqueOpSeq;
  critiqueBusy.value = true;
  try {
    const result = await task(session, ann.id);
    if (activeSession.value?.sessionToken !== startToken) return;
    bucketRevision.value += 1;
    onSuccess?.(result);
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  } finally {
    if (critiqueOpSeq === opId) {
      critiqueBusy.value = false;
    }
  }
}

function handleRunActivePanelVisionCritique(candidateId: string): void {
  void runActivePanelCritiqueTask((session, annotationId) =>
    runVisionCritiqueForCandidate(session.messageId, session.swipeId, annotationId, candidateId),
  );
}

function handleSaveActivePanelManualCritique(
  candidateId: string,
  findings: CritiqueFinding[],
): void {
  void runActivePanelCritiqueTask(
    (session, annotationId) =>
      saveManualCritique(session.messageId, session.swipeId, annotationId, candidateId, findings),
    () => {
      toast.success('已保存质检核查');
    },
  );
}

function handleApplyActivePanelCritiqueRepair(
  candidateId: string,
  options: { useBaseImage: boolean },
): void {
  void runActivePanelCritiqueTask(
    (session, annotationId) =>
      applyCritiqueRepairPlan(
        session.messageId,
        session.swipeId,
        annotationId,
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

function handleSaveAndApplyActivePanelCritiqueRepair(
  candidateId: string,
  findings: CritiqueFinding[],
  options: { useBaseImage: boolean },
): void {
  void runActivePanelCritiqueTask(
    (session, annotationId) =>
      saveAndApplyCritiqueRepair(
        session.messageId,
        session.swipeId,
        annotationId,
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

function handleCancelActivePanel(): void {
  const session = activeSession.value;
  const annotationId = activePanel.value?.annotationId;
  if (!session || !annotationId || !canCancelActivePanel.value) {
    return;
  }
  cancelAnnotationTask(session.messageId, session.swipeId, annotationId, {
    expectedStoryboardPageId: draftPage.value?.id,
  });
}

async function handleGenerateActivePanel(): Promise<void> {
  if (
    isStoryboardBatchActive.value ||
    generatingMissing.value ||
    generatingNextPanel.value ||
    isRerunningActivePanelPrompt.value
  ) {
    return;
  }
  const session = activeSession.value;
  const page = draftPage.value;
  const panel = activePanel.value;
  const annotationId = panel?.annotationId;
  if (!session || !page || !panel || !annotationId || !isDraftPageSaved.value) return;
  const startToken = session.sessionToken;
  const originPageId = page.id;
  const genKey = panelGenKey(startToken, originPageId, annotationId);
  if (generatingPanelKeys.has(genKey) || activePanelBusyPhase.value !== null || isComicPlanning.value) {
    return;
  }
  if (!ensureSessionLive()) return;

  const retrySave = activePanelNeedsRetrySave.value;
  generatingPanelKeys.add(genKey);
  try {
    await generateImageForAnnotation(session.messageId, session.swipeId, annotationId, {
      trigger: 'manual',
      selectCandidate: true,
      storyboardPageId: originPageId,
      ...(retrySave ? { retrySave: true } : {}),
      targetPanel: {
        pageId: originPageId,
        panelId: panel.id,
        expectedCandidateId: panel.candidateId,
        expectedImagePath: panel.imagePath,
      },
    });
    if (
      !storyboardModalState.open ||
      activeSession.value?.sessionToken !== startToken ||
      !isSessionStillLive(session)
    ) {
      return;
    }
    const entry = runtimeEntries.get(
      runtimeKey({
        chatId: session.chatId,
        messageId: session.messageId,
        swipeId: session.swipeId,
        annotationId,
      }),
    );
    if (entry?.phase === 'error' && entry.errorMessage) {
      toast.error(`画格生图失败：${entry.errorMessage}`);
    }
    bucketRevision.value += 1;
    syncSavedPanelImagesIntoDraft();
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(`画格生图失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    generatingPanelKeys.delete(genKey);
  }
}

async function handleDeleteSavedPage(page: StoryboardPage): Promise<void> {
  if (
    saving.value ||
    uploadingPng.value ||
    isComicPlanning.value ||
    anyPanelGenerating.value ||
    isPageGenerating(page.id, page.panels)
  ) {
    return;
  }
  const session = activeSession.value;
  if (!session || !ensureSessionLive()) return;
  const startToken = session.sessionToken;

  const accepted = await confirm({
    title: '删除分镜页',
    message: `确定删除分镜页「${page.title}」吗？原楼层插画不会被删除。`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  if (
    !storyboardModalState.open ||
    activeSession.value?.sessionToken !== startToken ||
    !isSessionStillLive(session)
  ) {
    toast.warning('原楼层或会话已变更，已取消删除分镜页');
    return;
  }

  deletingPageTarget = { sessionToken: startToken, pageId: page.id };
  try {
    await deleteStoryboardPageForMessage(
      session.messageId,
      session.swipeId,
      page.id,
      buildGuard(session),
    );
    if (activeSession.value?.sessionToken !== startToken) return;
    bucketRevision.value += 1;
    if (draftPage.value?.id === page.id) {
      if (savedPages.value.length > 0) {
        const nextSaved = savedPages.value[0]!;
        draftPage.value = clonePage(nextSaved);
        openedFromSaved.value = true;
        rebuildSyncedBindings(nextSaved);
      } else {
        const built = createStoryboardFromAnnotations(floorAnnotations.value, {
          title: `第 ${session.messageId} 楼分镜`,
        });
        draftPage.value =
          built.panels.length > 0 ? clonePage(built) : makeFallbackEmptyPage(`第 ${session.messageId} 楼分镜`);
        openedFromSaved.value = false;
        syncedBindings.clear();
      }
      stashedPanels.value = [];
      draftRevision.value += 1;
      hasUnsavedDraft.value = false;
      panelSelectionSeq += 1;
      clampIndices();
    }
    toast.success(`已删除「${page.title}」`);
  } catch (error) {
    toast.error(`删除失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (
      deletingPageTarget?.sessionToken === startToken &&
      deletingPageTarget?.pageId === page.id
    ) {
      deletingPageTarget = null;
    }
  }
}

function handleTitleInput(value: string): void {
  if (!draftPage.value) return;
  draftPage.value.title = value;
  markDraftDirty();
}

function handleReadingOrderChange(order: StoryboardReadingOrder): void {
  if (!draftPage.value) return;
  draftPage.value.readingOrder = order;
  markDraftDirty();
}

function handleSelectTemplate(templateId: StoryboardTemplateId): void {
  if (anyPanelGenerating.value) return;
  const page = draftPage.value;
  if (!page) return;
  page.template = templateId;
  const targetCount = TEMPLATE_META.find((t) => t.id === templateId)?.panelCount ?? 1;
  if (page.panels.length > targetCount) {
    const trimmed = page.panels.splice(targetCount);
    stashedPanels.value = [...trimmed, ...stashedPanels.value];
  } else if (page.panels.length < targetCount) {
    const baseImage = page.panels[0] ?? null;
    while (page.panels.length < targetCount) {
      const restored = stashedPanels.value.shift();
      if (restored) {
        page.panels.push(restored);
        continue;
      }
      const idx = page.panels.length;
      const candidate = floorCandidates.value[idx];
      const crop = DEFAULT_PANEL_CROPS[idx % DEFAULT_PANEL_CROPS.length]!;
      const panelImageSize = candidate?.imageSize ?? (!candidate ? baseImage?.imageSize : undefined);
      page.panels.push({
        id: createUid('panel'),
        annotationId: candidate?.annotationId ?? baseImage?.annotationId,
        candidateId: candidate?.candidateId ?? baseImage?.candidateId,
        imagePath: candidate?.path ?? baseImage?.imagePath,
        ...(panelImageSize ? { imageSize: { ...panelImageSize } } : {}),
        quote: candidate?.quote,
        crop: { ...crop },
        overlays: [],
      });
    }
  }
  markDraftDirty();
  syncSavedPanelImagesIntoDraft();
  panelSelectionSeq += 1;
  clampIndices();
}

function handleAddPanel(): void {
  if (anyPanelGenerating.value) return;
  const page = draftPage.value;
  if (!page) return;
  const fallback = floorCandidates.value[page.panels.length] ?? floorCandidates.value[0];
  page.panels.push({
    id: createUid('panel'),
    ...(fallback
      ? {
          annotationId: fallback.annotationId,
          candidateId: fallback.candidateId,
          imagePath: fallback.path,
          ...(fallback.imageSize ? { imageSize: { ...fallback.imageSize } } : {}),
          quote: fallback.quote,
        }
      : {}),
    crop: { cx: 0.5, cy: 0.5, zoom: 1 },
    overlays: [],
  });
  markDraftDirty();
  selectPanelIndex(page.panels.length - 1);
}

function handleRemoveActivePanel(): void {
  if (anyPanelGenerating.value) return;
  const page = draftPage.value;
  if (!page || page.panels.length <= 1) return;
  page.panels.splice(activePanelIndex.value, 1);
  markDraftDirty();
  syncSavedPanelImagesIntoDraft();
  panelSelectionSeq += 1;
  clampIndices();
}

function syncPanelQuoteOverlays(
  panel: StoryboardPanel,
  previousQuote: string,
  nextQuote: string,
): void {
  const prev = previousQuote.trim();
  if (!prev) return;
  const next = nextQuote.trim();
  const legacyTruncated = prev.length > 28 ? prev.slice(0, 28).trim() : '';
  const nextOverlays: StoryboardOverlay[] = [];
  for (const overlay of panel.overlays) {
    const trimmed = overlay.text.trim();
    const matchesPreviousQuote =
      trimmed === prev || (legacyTruncated !== '' && trimmed === legacyTruncated);
    if (matchesPreviousQuote) {
      if (next) {
        overlay.text = next;
        nextOverlays.push(overlay);
      }
    } else {
      nextOverlays.push(overlay);
    }
  }
  panel.overlays = nextOverlays;
}

function handlePanelImageChange(value: string | number): void {
  if (anyPanelGenerating.value) return;
  const panel = activePanel.value;
  if (!panel) return;
  const key = String(value);
  const previousQuote = panel.quote?.trim() ?? '';
  if (key === '__empty__') {
    delete panel.imagePath;
    delete panel.imageSize;
    delete panel.annotationId;
    delete panel.candidateId;
    delete panel.quote;
    syncPanelQuoteOverlays(panel, previousQuote, '');
    markDraftDirty();
    return;
  }
  const picked = floorCandidates.value.find((c) => c.key === key);
  if (!picked) return;
  const nextQuote = picked.quote.trim();
  panel.imagePath = picked.path;
  if (picked.imageSize) {
    panel.imageSize = { ...picked.imageSize };
  } else {
    delete panel.imageSize;
  }
  panel.annotationId = picked.annotationId;
  panel.candidateId = picked.candidateId;
  if (nextQuote) {
    panel.quote = picked.quote;
  } else {
    delete panel.quote;
  }
  syncPanelQuoteOverlays(panel, previousQuote, nextQuote);
  markDraftDirty();
}

function handleCropInput(field: 'cx' | 'cy' | 'zoom', event: Event): void {
  const panel = activePanel.value;
  if (!panel) return;
  const num = Number((event.target as HTMLInputElement).value);
  if (!Number.isFinite(num)) return;
  panel.crop[field] = num;
  markDraftDirty();
}

function resetActiveCrop(): void {
  const panel = activePanel.value;
  if (!panel) return;
  panel.crop = { cx: 0.5, cy: 0.5, zoom: 1 };
  markDraftDirty();
}

function handleAddOverlay(): void {
  const panel = activePanel.value;
  if (!panel) return;
  const next: StoryboardOverlay = {
    id: createUid('ov'),
    style: 'speech',
    text: panel.quote?.trim() || '新对白',
    x: 0.5,
    y: 0.24,
    maxWidth: 0.68,
    tailX: 0.54,
    tailY: 0.44,
  };
  panel.overlays.push(next);
  markDraftDirty();
}

function handleRemoveOverlay(overlayId: string): void {
  const panel = activePanel.value;
  if (!panel) return;
  const idx = panel.overlays.findIndex((o) => o.id === overlayId);
  if (idx >= 0) {
    panel.overlays.splice(idx, 1);
    markDraftDirty();
  }
}

function handleOverlayStyleChange(overlay: StoryboardOverlay, style: StoryboardBubbleStyle): void {
  overlay.style = style;
  if (style === 'speech') {
    overlay.tailX ??= Math.min(0.9, overlay.x + 0.08);
    overlay.tailY ??= Math.min(0.92, overlay.y + 0.2);
  }
  markDraftDirty();
}

function handleOverlayTextInput(overlay: StoryboardOverlay, value: string): void {
  overlay.text = value;
  markDraftDirty();
}

function handleOverlayNumberInput(
  overlay: StoryboardOverlay,
  field: 'x' | 'y' | 'maxWidth',
  event: Event,
): void {
  const num = Number((event.target as HTMLInputElement).value);
  if (!Number.isFinite(num)) return;
  overlay[field] = num;
  markDraftDirty();
}

function handleStageClick(event: MouseEvent): void {
  const target = event.target as Element | null;
  const panelGroup = target?.closest?.('[data-panel-index]');
  if (!panelGroup) return;
  const idx = Number(panelGroup.getAttribute('data-panel-index'));
  if (Number.isSafeInteger(idx) && draftPage.value && idx >= 0 && idx < draftPage.value.panels.length) {
    selectPanelIndex(idx);
  }
}

function setGuidedMode(enabled: boolean): void {
  guidedMode.value = enabled;
  if (enabled) {
    guidedIndex.value = activePanelIndex.value;
    clampIndices();
  }
}

function stepGuided(delta: number): void {
  const len = draftPage.value?.panels.length ?? 0;
  if (len === 0) return;
  const nextIdx = Math.max(0, Math.min(len - 1, guidedIndex.value + delta));
  panelSelectionSeq += 1;
  guidedIndex.value = nextIdx;
  activePanelIndex.value = nextIdx;
}

function ensureSessionLive(): boolean {
  const session = activeSession.value;
  if (!session || !isSessionStillLive(session)) {
    invalidateSession('当前聊天或目标楼层已变更，请重新打开分镜工坊后再保存');
    return false;
  }
  return true;
}

function areAllPanelsFinalized(page: StoryboardPage): boolean {
  if (page.panels.length === 0) return false;
  const adopted = floorAnnotations.value.flatMap((ann) => {
    if (ann.manuallyHidden || !ann.selectedCandidateId) return [];
    const cand = ann.candidates.find((c) => c.id === ann.selectedCandidateId);
    if (!cand || !isServerImagePath(cand.path)) return [];
    return [{ annotationId: ann.id, candidateId: cand.id, path: cand.path }];
  });
  return page.panels.every((panel) => {
    if (!panel.annotationId && !panel.candidateId && !panel.imagePath) return false;
    return adopted.some(
      (item) =>
        (!panel.annotationId || panel.annotationId === item.annotationId) &&
        (!panel.candidateId || panel.candidateId === item.candidateId) &&
        (!panel.imagePath || panel.imagePath === item.path),
    );
  });
}

function buildPersistablePage(): StoryboardPage {
  const page = clonePage(draftPage.value!);
  page.title = page.title.trim() || '分镜页';
  page.updatedAt = Date.now();
  return page;
}

function safeFilename(title: string): string {
  const clean = title.trim().replace(/[\\/:*?"<>|]+/g, '_').slice(0, 48);
  return `${clean || 'sceneweave-storyboard'}.png`;
}

async function handleSavePage(): Promise<StoryboardPage | null> {
  if (saving.value || uploadingPng.value || isComicPlanning.value || anyPanelGenerating.value) {
    return null;
  }
  const session = activeSession.value;
  if (!session || !draftPage.value) return null;
  if (!ensureSessionLive()) return null;

  const liveSavedPages = getMessageBucket(session.messageRef, session.swipeId)?.storyboards ?? [];
  const currentlySaved = liveSavedPages.some((item) => item.id === draftPage.value!.id);
  if (openedFromSaved.value && !currentlySaved) {
    invalidateSession('当前分镜页已不存在或已回滚，分镜工坊已自动关闭');
    return null;
  }

  const startToken = session.sessionToken;
  const startRevision = draftRevision.value;
  const opId = ++saveOpSeq;
  const guard = currentlySaved
    ? buildGuard(session, draftPage.value.updatedAt)
    : buildGuard(session);
  const page = buildPersistablePage();

  saving.value = true;
  try {
    await saveStoryboardPageForMessage(session.messageId, session.swipeId, page, guard);
    if (activeSession.value?.sessionToken !== startToken) {
      return null;
    }
    bucketRevision.value += 1;
    const persisted = savedPages.value.find((item) => item.id === page.id) ?? page;
    rebuildSyncedBindings(persisted);
    if (draftRevision.value === startRevision) {
      draftPage.value = clonePage(persisted);
      openedFromSaved.value = true;
      hasUnsavedDraft.value = false;
    } else if (draftPage.value?.id === persisted.id) {
      openedFromSaved.value = true;
      draftPage.value.updatedAt = persisted.updatedAt;
    }
    toast.success(
      areAllPanelsFinalized(persisted)
        ? '已保存分镜页，将自动融入插画本'
        : '已保存分镜页（含未定稿画格，仅定稿图将出现在插画本）',
    );
    return persisted;
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(`保存失败：${error instanceof Error ? error.message : String(error)}`);
    }
    return null;
  } finally {
    if (saveOpSeq === opId) {
      saving.value = false;
    }
  }
}

async function handleExportPng(): Promise<void> {
  if (!draftPage.value || exportingPng.value) return;
  const snapshotPage = clonePage(draftPage.value);
  const snapshotFilename = safeFilename(snapshotPage.title);
  const snapshotTheme = stageTheme.value;
  const snapshotSizes = { ...imageSizesMap.value };

  exportingPng.value = true;
  try {
    const result = await renderStoryboardToPng(snapshotPage, {
      theme: snapshotTheme,
      imageSizes: snapshotSizes,
    });
    const bytesCopy = new Uint8Array(result.bytes.byteLength);
    bytesCopy.set(result.bytes);
    const blob = new Blob([bytesCopy], { type: result.mimeType });
    const ok = downloadBlobFile(snapshotFilename, blob);
    if (ok) {
      toast.success(`已导出高清 PNG (${result.width}×${result.height})`);
    } else {
      toast.error('当前环境不支持自动下载 PNG');
    }
  } catch (error) {
    toast.error(`导出 PNG 失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    exportingPng.value = false;
  }
}

async function handleUploadPngToHost(): Promise<void> {
  if (saving.value || uploadingPng.value || isComicPlanning.value || anyPanelGenerating.value) return;
  const session = activeSession.value;
  if (!session || !draftPage.value) return;
  if (!ensureSessionLive()) return;

  const liveSavedPages = getMessageBucket(session.messageRef, session.swipeId)?.storyboards ?? [];
  const currentlySaved = liveSavedPages.some((item) => item.id === draftPage.value!.id);
  if (openedFromSaved.value && !currentlySaved) {
    invalidateSession('当前分镜页已不存在或已回滚，分镜工坊已自动关闭');
    return;
  }

  const startToken = session.sessionToken;
  const startRevision = draftRevision.value;
  const opId = ++uploadOpSeq;
  const baseGuard = buildGuard(session);
  const saveGuard = currentlySaved
    ? buildGuard(session, draftPage.value.updatedAt)
    : baseGuard;
  const page = buildPersistablePage();
  const snapshotTheme = stageTheme.value;
  const snapshotSizes = { ...imageSizesMap.value };

  uploadingPng.value = true;
  try {
    await saveStoryboardPageForMessage(session.messageId, session.swipeId, page, saveGuard);
    if (activeSession.value?.sessionToken !== startToken || !isSessionStillLive(session)) {
      return;
    }
    bucketRevision.value += 1;
    const savedAfterPhaseOne = savedPages.value.find((item) => item.id === page.id) ?? page;
    rebuildSyncedBindings(savedAfterPhaseOne);
    if (draftPage.value?.id === page.id) {
      openedFromSaved.value = true;
      draftPage.value.updatedAt = savedAfterPhaseOne.updatedAt;
    }
    const rendered = await renderStoryboardToPng(page, {
      theme: snapshotTheme,
      imageSizes: snapshotSizes,
    });
    if (activeSession.value?.sessionToken !== startToken || !isSessionStillLive(session)) {
      return;
    }
    const path = await uploadStoryboardPngForMessage(
      session.messageId,
      session.swipeId,
      page.id,
      {
        bytes: rendered.bytes,
        extension: 'png',
      },
      { ...baseGuard, expectedUpdatedAt: page.updatedAt },
    );
    if (activeSession.value?.sessionToken !== startToken) {
      return;
    }
    bucketRevision.value += 1;
    const persisted = savedPages.value.find((item) => item.id === page.id);
    const nextPage = persisted ?? { ...clonePage(page), exportedPath: path, updatedAt: Date.now() };
    rebuildSyncedBindings(nextPage);
    if (draftRevision.value === startRevision) {
      draftPage.value = clonePage(nextPage);
      hasUnsavedDraft.value = false;
    } else if (draftPage.value?.id === nextPage.id) {
      draftPage.value.updatedAt = nextPage.updatedAt;
    }
    toast.success('已上传分镜合成图到酒馆服务端');
  } catch (error) {
    if (activeSession.value?.sessionToken === startToken) {
      toast.error(`上传合成图失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (uploadOpSeq === opId) {
      uploadingPng.value = false;
    }
  }
}
</script>

<template>
  <div class="ink-storyboard-modal-host" data-ink-storyboard-modal>
    <InkModal
      :open="storyboardModalState.open"
      title="漫画工坊"
      width="xl"
      @update:open="handleModalOpenChange"
    >
      <template #header>
        <div class="ink-sb-header-bar">
          <div class="ink-settings-brand">
            <span class="ink-settings-brand-mark" aria-hidden="true">
              <SvgIcon name="layout" :size="17" />
            </span>
            <div class="ink-settings-brand-text">
              <h2 class="ink-settings-brand-title">漫画工坊</h2>
              <p v-if="storyboardModalState.payload" class="ink-settings-brand-sub">
                第 {{ storyboardModalState.payload.messageId }} 楼
              </p>
            </div>
          </div>

          <div class="ink-sb-mode-actions">
            <InkButton
              variant="secondary"
              size="sm"
              :loading="isComicPlanning"
              :disabled="!activeSession || targetInvalidated || saving || uploadingPng || generatingMissing || generatingNextPanel || updatingPageConfig"
              data-ink-action="ai-comic-page"
              @click="handleGenerateComicPage()"
            >
              <SvgIcon name="sparkles" :size="13" />
              <span>AI 拆镜</span>
            </InkButton>
            <InkButton
              v-if="hasCancellableGeneration"
              variant="secondary"
              size="sm"
              data-ink-action="cancel-storyboard-generation"
              @click="handleCancelStoryboardGeneration"
            >
              <SvgIcon name="x-circle" :size="13" />
              <span>停止生图</span>
            </InkButton>
            <InkButton
              v-else-if="isDraftPageSaved && missingPanelCount > 0"
              variant="secondary"
              size="sm"
              :loading="generatingMissing"
              :disabled="!activeSession || targetInvalidated || saving || uploadingPng || isComicPlanning || generatingNextPanel || anyPanelGenerating"
              data-ink-action="generate-missing-panels"
              @click="handleGenerateMissingPanels"
            >
              <SvgIcon name="image" :size="13" />
              <span>补图 ({{ missingPanelCount }})</span>
            </InkButton>

            <div ref="headerMenuAnchorRef" class="ink-menu-anchor">
              <InkButton
                variant="secondary"
                size="sm"
                aria-haspopup="menu"
                :aria-expanded="headerMenuOpen ? 'true' : 'false'"
                data-ink-action="sb-header-more"
                @click="toggleHeaderMenu"
              >
                <SvgIcon name="more-horizontal" :size="14" />
                <span>更多</span>
              </InkButton>

              <Transition name="ink-dropdown">
                <div
                  v-if="headerMenuOpen"
                  class="ink-dropdown-menu"
                  role="menu"
                  aria-label="漫画工坊更多操作"
                >
                  <button
                    v-if="isDraftPageSaved && missingPanelCount > 0 && nextMissingPanelInfo"
                    type="button"
                    role="menuitem"
                    class="ink-dropdown-item"
                    :disabled="!activeSession || targetInvalidated || saving || uploadingPng || isComicPlanning || anyPanelGenerating"
                    data-ink-action="generate-next-panel"
                    @click="runHeaderMenuAction(handleGenerateNextMissingPanel)"
                  >
                    <SvgIcon name="sparkles" :size="14" />
                    <span>生第 {{ nextMissingPanelInfo.index + 1 }} 格</span>
                  </button>
                  <div
                    v-if="isDraftPageSaved && missingPanelCount > 0 && nextMissingPanelInfo"
                    class="ink-dropdown-sep"
                    role="separator"
                  />
                  <button
                    type="button"
                    role="menuitem"
                    class="ink-dropdown-item"
                    :disabled="floorCandidates.length === 0 || anyPanelGenerating"
                    data-ink-action="sb-mode-single"
                    @click="runHeaderMenuAction(handleSwitchToSingleImage)"
                  >
                    <SvgIcon name="wand" :size="14" />
                    <span>一图多格</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    class="ink-dropdown-item"
                    :disabled="floorCandidates.length === 0 || anyPanelGenerating"
                    data-ink-action="sb-mode-multi"
                    @click="runHeaderMenuAction(handleSwitchToMultiAnnotation)"
                  >
                    <SvgIcon name="columns" :size="14" />
                    <span>多镜成页</span>
                  </button>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </template>

      <div v-if="draftPage" class="ink-sb-workbench ink-sb-shell">
        <!-- Left Column: Live SVG Preview Stage -->
        <section class="ink-sb-stage-col ink-sb-stage">
          <div class="ink-sb-stage-bar">
            <div class="ink-segmented" role="tablist" aria-label="分镜预览模式">
              <button
                type="button"
                role="tab"
                class="ink-segmented-btn"
                :class="{ 'ink-segmented-btn--active': !guidedMode }"
                :aria-selected="!guidedMode ? 'true' : 'false'"
                data-ink-sb-view="full"
                @click="setGuidedMode(false)"
              >
                整页视图
              </button>
              <button
                type="button"
                role="tab"
                class="ink-segmented-btn"
                :class="{ 'ink-segmented-btn--active': guidedMode }"
                :aria-selected="guidedMode ? 'true' : 'false'"
                data-ink-sb-view="guided"
                @click="setGuidedMode(true)"
              >
                逐格揭晓
              </button>
            </div>

            <div v-if="guidedMode && draftPage.panels.length > 0" class="ink-sb-guided-nav">
              <InkButton
                variant="ghost"
                size="sm"
                icon-only
                aria-label="上一格"
                :disabled="guidedIndex <= 0"
                data-ink-action="sb-guided-prev"
                @click="stepGuided(-1)"
              >
                <SvgIcon name="chevron-left" :size="15" />
              </InkButton>
              <span class="ink-sb-guided-progress" data-ink-sb-guided-progress>
                {{ guidedIndex + 1 }} / {{ draftPage.panels.length }}
              </span>
              <InkButton
                variant="ghost"
                size="sm"
                icon-only
                aria-label="下一格"
                :disabled="guidedIndex >= draftPage.panels.length - 1"
                data-ink-action="sb-guided-next"
                @click="stepGuided(1)"
              >
                <SvgIcon name="chevron-right" :size="15" />
              </InkButton>
            </div>

            <div class="ink-sb-stage-actions">
              <InkButton
                variant="ghost"
                size="sm"
                :aria-pressed="stageZoom === 'wide' ? 'true' : 'false'"
                :title="stageZoom === 'fit' ? '点击放大预览' : '点击恢复适应画布'"
                :data-ink-sb-zoom="stageZoom"
                @click="toggleStageZoom"
              >
                <SvgIcon :name="stageZoom === 'fit' ? 'search' : 'minimize-2'" :size="13" />
                <span>{{ stageZoom === 'fit' ? '适应' : '放大' }}</span>
              </InkButton>

              <InkButton
                variant="ghost"
                size="sm"
                :aria-pressed="stageTheme === 'ink' ? 'true' : 'false'"
                :title="stageTheme === 'paper' ? '点击切换暗墨底色' : '点击切换暖纸底色'"
                :data-ink-sb-theme="stageTheme"
                @click="toggleStageTheme"
              >
                <SvgIcon :name="stageTheme === 'paper' ? 'sun' : 'moon'" :size="13" />
                <span>{{ stageTheme === 'paper' ? '暖纸' : '暗墨' }}</span>
              </InkButton>

              <InkButton
                v-if="canOpenActivePanelLightbox"
                variant="secondary"
                size="sm"
                data-ink-action="sb-open-panel-lightbox"
                @click="handleOpenActivePanelLightbox"
              >
                <SvgIcon name="expand" :size="13" />
                <span>看原图</span>
              </InkButton>
            </div>
          </div>

          <div class="ink-sb-preview-wrap">
            <div
              class="ink-sb-svg-stage"
              :class="{ 'ink-sb-svg-stage--wide': stageZoom === 'wide' }"
              data-ink-sb-preview
              @click="handleStageClick"
              v-html="previewSvg"
            />
          </div>
        </section>

        <!-- Right Column: 3-Tab Studio Editor Panel -->
        <aside class="ink-sb-editor-col">
          <!-- Saved Storyboards Bar -->
          <div v-if="savedPages.length > 0" class="ink-sb-block" data-ink-sb-saved-list>
            <div class="ink-sb-block-head">
              <span class="ink-field-label">本楼已保存分镜（{{ savedPages.length }}）</span>
            </div>
            <div class="ink-sb-saved-pills">
              <div
                v-for="page in savedPages"
                :key="page.id"
                class="ink-sb-saved-pill"
                :class="{ 'ink-sb-saved-pill--active': draftPage.id === page.id }"
                :data-ink-sb-saved-id="page.id"
              >
                <button
                  type="button"
                  class="ink-sb-saved-pill-btn"
                  @click="handleLoadSavedPage(page)"
                >
                  <span>{{ page.title }}</span>
                  <span class="ink-filter-count">{{ page.panels.length }}格</span>
                </button>
                <button
                  type="button"
                  class="ink-sb-saved-pill-del"
                  aria-label="删除此分镜页"
                  title="删除此分镜页"
                  :disabled="
                    saving ||
                    uploadingPng ||
                    isComicPlanning ||
                    anyPanelGenerating ||
                    isPageGenerating(page.id, page.panels) ||
                    targetInvalidated
                  "
                  data-ink-action="sb-delete-saved"
                  @click="handleDeleteSavedPage(page)"
                >
                  <SvgIcon name="close" :size="12" />
                </button>
              </div>
            </div>
          </div>

          <!-- 2-Segment Primary Group Navigation Bar -->
          <div
            class="ink-sb-editor-tabs ink-card-editor-tabs"
            role="tablist"
            aria-label="漫画工坊编辑分组"
            data-ink-sb-editor-tabs
          >
            <button
              type="button"
              role="tab"
              class="ink-card-editor-tab"
              :class="{ 'ink-card-editor-tab--active': !isPageEditorGroup }"
              :aria-selected="!isPageEditorGroup ? 'true' : 'false'"
              data-ink-sb-group="panel"
              @click="selectPrimaryEditorGroup('panel-group')"
            >
              <span>当前画格</span>
            </button>
            <button
              type="button"
              role="tab"
              class="ink-card-editor-tab"
              :class="{ 'ink-card-editor-tab--active': isPageEditorGroup }"
              :aria-selected="isPageEditorGroup ? 'true' : 'false'"
              data-ink-sb-group="page"
              data-ink-sb-tab="page"
              @click="selectPrimaryEditorGroup('page')"
            >
              <span>整页排版</span>
            </button>
          </div>

          <!-- Primary Group 1: Current Panel (Unified Panel Selector + Secondary Subnav) -->
          <template v-if="!isPageEditorGroup">
            <div class="ink-sb-panel-strip" data-ink-sb-panel-strip>
              <div class="ink-sb-panel-tabs" role="tablist" aria-label="分镜画格切换">
                <button
                  v-for="(panel, idx) in draftPage.panels"
                  :key="panel.id"
                  type="button"
                  role="tab"
                  class="ink-filter-pill"
                  :class="{ 'ink-filter-pill--active': activePanelIndex === idx }"
                  :aria-selected="activePanelIndex === idx ? 'true' : 'false'"
                  :data-ink-sb-panel-tab="idx"
                  @click="selectPanelIndex(idx)"
                >
                  格 {{ idx + 1 }}
                </button>
              </div>
              <div class="ink-sb-panel-strip-actions">
                <InkButton
                  variant="ghost"
                  size="sm"
                  :disabled="anyPanelGenerating"
                  data-ink-action="sb-add-panel"
                  @click="handleAddPanel"
                >
                  <SvgIcon name="plus" :size="13" />
                  <span>加一格</span>
                </InkButton>
                <InkButton
                  v-if="draftPage.panels.length > 1"
                  variant="ghost"
                  size="sm"
                  :disabled="anyPanelGenerating"
                  data-ink-action="sb-remove-panel"
                  @click="handleRemoveActivePanel"
                >
                  <SvgIcon name="trash" :size="13" />
                  <span>删此格</span>
                </InkButton>
              </div>
            </div>

            <div
              class="ink-hub-subnav ink-sb-panel-subnav"
              role="tablist"
              aria-label="当前画格编辑视图"
              data-ink-sb-panel-subnav
            >
              <button
                type="button"
                role="tab"
                class="ink-hub-subnav-btn"
                :class="{ 'ink-hub-subnav-btn--active': activeEditorTab === 'prompt' }"
                :aria-selected="activeEditorTab === 'prompt' ? 'true' : 'false'"
                data-ink-sb-tab="prompt"
                @click="activeEditorTab = 'prompt'"
              >
                <span>提示词与导演</span>
              </button>
              <button
                type="button"
                role="tab"
                class="ink-hub-subnav-btn"
                :class="{ 'ink-hub-subnav-btn--active': activeEditorTab === 'panel' }"
                :aria-selected="activeEditorTab === 'panel' ? 'true' : 'false'"
                data-ink-sb-tab="panel"
                @click="activeEditorTab = 'panel'"
              >
                <span>画面与气泡</span>
              </button>
            </div>

            <!-- Sub-Tab 1: Per-Panel Prompt & Director Editor -->
            <div
              v-if="activeEditorTab === 'prompt'"
              class="ink-sb-tab-pane"
              role="tabpanel"
              data-ink-sb-pane="prompt"
            >
              <div class="ink-sb-block">
                <template v-if="activePanel">
                  <div class="ink-sb-panel-prompt-head">
                    <div class="ink-sb-panel-prompt-title">
                      <span class="ink-card-badge ink-card-badge--accent">格 {{ activePanelIndex + 1 }}</span>
                      <span
                        class="ink-card-badge"
                        :class="{
                          'ink-comic-progress--busy': activePanelStatus.state === 'busy',
                          'ink-comic-progress--done': activePanelStatus.state === 'done',
                          'ink-sb-status-error': activePanelStatus.state === 'error',
                        }"
                        data-ink-sb-panel-status
                      >
                        {{ activePanelStatus.label }}
                      </span>
                    </div>
                  </div>

                  <p
                    v-if="activePanelQuote"
                    class="ink-sb-panel-prompt-quote"
                    :title="activePanelQuote"
                    data-ink-sb-panel-quote
                  >
                    {{ activePanelQuote }}
                  </p>

                  <p
                    v-if="activePanelRuntime?.phase === 'error' && activePanelRuntime.errorMessage"
                    class="ink-sb-panel-prompt-error"
                    role="alert"
                    data-ink-sb-panel-error
                  >
                    {{ activePanelRuntime.errorMessage }}
                  </p>

                  <div v-if="activePanelAnnotation" class="ink-sb-panel-prompt-actions">
                    <InkButton
                      variant="secondary"
                      size="sm"
                      :loading="isRerunningActivePanelPrompt"
                      :disabled="
                        !activeSession ||
                        targetInvalidated ||
                        isActivePanelBusy ||
                        isRerunningActivePanelPrompt ||
                        isComicPlanning ||
                        isStoryboardBatchActive ||
                        generatingMissing ||
                        generatingNextPanel
                      "
                      data-ink-action="rerun-active-panel-prompt"
                      @click="handleRerunActivePanelPrompt"
                    >
                      <SvgIcon name="refresh" :size="13" />
                      <span>{{ activePanelNeedsRetryPromptSave ? '重试保存' : '重写提示词' }}</span>
                    </InkButton>

                    <InkButton
                      variant="primary"
                      size="sm"
                      :loading="isActivePanelBusy"
                      :disabled="
                        !activeSession ||
                        targetInvalidated ||
                        isComicPlanning ||
                        !isDraftPageSaved ||
                        isStoryboardBatchActive ||
                        generatingMissing ||
                        generatingNextPanel ||
                        isRerunningActivePanelPrompt
                      "
                      :title="!isDraftPageSaved ? '请先保存后再生成' : undefined"
                      data-ink-action="generate-active-panel"
                      @click="handleGenerateActivePanel"
                    >
                      <SvgIcon :name="activePanel.imagePath || activePanelNeedsRetrySave ? 'refresh' : 'sparkles'" :size="13" />
                      <span>{{ activePanelGenerateLabel }}</span>
                    </InkButton>

                    <InkButton
                      v-if="canCancelActivePanel"
                      variant="secondary"
                      size="sm"
                      data-ink-action="cancel-active-panel"
                      @click="handleCancelActivePanel"
                    >
                      <SvgIcon name="x-circle" :size="13" />
                      <span>取消</span>
                    </InkButton>

                    <InkButton
                      v-if="canOpenActivePanelLightbox"
                      variant="ghost"
                      size="sm"
                      data-ink-action="sb-open-panel-lightbox"
                      @click="handleOpenActivePanelLightbox"
                    >
                      <SvgIcon name="expand" :size="13" />
                      <span>看原图</span>
                    </InkButton>
                  </div>

                  <DraftPromptEditor
                    v-if="activePanelAnnotation"
                    :annotation="activePanelAnnotation"
                    :profiles="settings.profiles"
                    :style-presets="settings.stylePresets"
                    :llm-presets="settings.llmPresets"
                    :global-characters="settings.globalCharacters"
                    :chat-characters="chatSettings.characters"
                    :enabled-global-qualifiers="chatSettings.enabledGlobalQualifiers"
                    :connection="activePanelConnection"
                    :previous-shot="activePanelPreviousShot"
                    :ledger-state="activePanelLedgerState"
                    :selected-candidate="activePanelCandidate"
                    :critique-busy="critiqueBusy"
                    :busy="isActivePanelBusy || isRerunningActivePanelPrompt"
                    :show-profile-selector="false"
                    :on-save-draft="handleUpdateActivePanelDraft"
                    @run-vision-critique="handleRunActivePanelVisionCritique"
                    @save-manual-critique="handleSaveActivePanelManualCritique"
                    @apply-critique-repair="handleApplyActivePanelCritiqueRepair"
                    @save-and-apply-critique-repair="handleSaveAndApplyActivePanelCritiqueRepair"
                    @preview-change="handleActivePanelPreviewChange"
                  />

                  <div v-else class="ink-sb-panel-prompt-empty" data-ink-sb-panel-prompt-empty>
                    此画格未关联独立提示词草稿，可在「画面与气泡」中选择楼层已有候选图
                  </div>
                </template>
              </div>
            </div>

            <!-- Sub-Tab 2: Panel Image, Crop & Vector Overlays -->
            <div
              v-else
              class="ink-sb-tab-pane"
              role="tabpanel"
              data-ink-sb-pane="panel"
            >
              <!-- Panel Image & Crop Focus Editor -->
              <div class="ink-sb-block">
                <template v-if="activePanel">
                  <InkSelect
                    :model-value="activePanelImageKey"
                    :options="panelImageSelectOptions"
                    label="当前格画面（可替换本楼候选）"
                    size="sm"
                    :disabled="anyPanelGenerating"
                    data-ink-select="sb-panel-image"
                    @update:model-value="handlePanelImageChange"
                  />

                  <div v-if="activePanel.annotationId" class="ink-sb-panel-gen-row">
                    <InkButton
                      variant="secondary"
                      size="sm"
                      :loading="isActivePanelBusy"
                      :disabled="
                        !activeSession ||
                        targetInvalidated ||
                        isComicPlanning ||
                        !isDraftPageSaved ||
                        isStoryboardBatchActive ||
                        generatingMissing ||
                        generatingNextPanel ||
                        isRerunningActivePanelPrompt
                      "
                      :title="!isDraftPageSaved ? '请先保存后再生成' : undefined"
                      data-ink-action="generate-active-panel"
                      @click="handleGenerateActivePanel"
                    >
                      <SvgIcon :name="activePanel.imagePath ? 'refresh' : 'sparkles'" :size="13" />
                      <span>{{ activePanelGenerateLabel }}</span>
                    </InkButton>
                    <InkButton
                      v-if="canCancelActivePanel"
                      variant="secondary"
                      size="sm"
                      data-ink-action="cancel-active-panel"
                      @click="handleCancelActivePanel"
                    >
                      <SvgIcon name="x-circle" :size="13" />
                      <span>取消</span>
                    </InkButton>
                  </div>

                  <div class="ink-sb-crop-grid">
                    <div class="ink-sb-slider-row">
                      <span class="ink-sb-slider-label">水平焦点 X</span>
                      <input
                        type="range"
                        class="ink-range"
                        min="0"
                        max="1"
                        step="0.01"
                        :value="activePanel.crop.cx"
                        aria-label="水平焦点"
                        data-ink-range="sb-crop-cx"
                        @input="handleCropInput('cx', $event)"
                      />
                      <span class="ink-range-value">{{ Math.round(activePanel.crop.cx * 100) }}%</span>
                    </div>

                    <div class="ink-sb-slider-row">
                      <span class="ink-sb-slider-label">垂直焦点 Y</span>
                      <input
                        type="range"
                        class="ink-range"
                        min="0"
                        max="1"
                        step="0.01"
                        :value="activePanel.crop.cy"
                        aria-label="垂直焦点"
                        data-ink-range="sb-crop-cy"
                        @input="handleCropInput('cy', $event)"
                      />
                      <span class="ink-range-value">{{ Math.round(activePanel.crop.cy * 100) }}%</span>
                    </div>

                    <div class="ink-sb-slider-row">
                      <span class="ink-sb-slider-label">缩放倍率</span>
                      <input
                        type="range"
                        class="ink-range"
                        min="1"
                        max="3"
                        step="0.05"
                        :value="activePanel.crop.zoom"
                        aria-label="缩放倍率"
                        data-ink-range="sb-crop-zoom"
                        @input="handleCropInput('zoom', $event)"
                      />
                      <span class="ink-range-value">{{ activePanel.crop.zoom.toFixed(2) }}×</span>
                    </div>

                    <div class="ink-sb-crop-foot">
                      <InkButton variant="ghost" size="sm" @click="resetActiveCrop">
                        重置裁切
                      </InkButton>
                    </div>
                  </div>
                </template>
              </div>

              <!-- Vector Text Overlays Editor -->
              <div v-if="activePanel" class="ink-sb-block">
                <div class="ink-sb-block-head">
                  <span class="ink-field-label">
                    矢量文字层（{{ activePanel.overlays.length }}）
                  </span>
                  <InkButton
                    variant="secondary"
                    size="sm"
                    data-ink-action="sb-add-overlay"
                    @click="handleAddOverlay"
                  >
                    <SvgIcon name="message-circle" :size="13" />
                    <span>新增文字层</span>
                  </InkButton>
                </div>

                <div v-if="activePanel.overlays.length === 0" class="ink-continuity-empty-line">
                  当前画格暂无对白、旁白或拟声词。
                </div>

                <div v-else class="ink-sb-overlay-list">
                  <div
                    v-for="(overlay, oIdx) in activePanel.overlays"
                    :key="overlay.id"
                    class="ink-sb-overlay-card"
                    :data-ink-sb-overlay-idx="oIdx"
                  >
                    <div class="ink-sb-overlay-head">
                      <div class="ink-sb-overlay-styles">
                        <button
                          v-for="styleOpt in OVERLAY_STYLE_OPTIONS"
                          :key="styleOpt.value"
                          type="button"
                          class="ink-continuity-chip"
                          :class="{ 'ink-continuity-chip--active': overlay.style === styleOpt.value }"
                          :data-ink-sb-overlay-style="styleOpt.value"
                          @click="handleOverlayStyleChange(overlay, styleOpt.value)"
                        >
                          {{ styleOpt.label }}
                        </button>
                      </div>
                      <InkButton
                        variant="ghost"
                        size="sm"
                        icon-only
                        aria-label="删除文字层"
                        data-ink-action="sb-remove-overlay"
                        @click="handleRemoveOverlay(overlay.id)"
                      >
                        <SvgIcon name="trash" :size="13" />
                      </InkButton>
                    </div>

                    <InkTextarea
                      :model-value="overlay.text"
                      :rows="2"
                      placeholder="输入对白、旁白、拟声词或墨签..."
                      data-ink-input="sb-overlay-text"
                      @update:model-value="handleOverlayTextInput(overlay, $event)"
                    />

                    <div class="ink-sb-overlay-sliders">
                      <div class="ink-sb-slider-row">
                        <span class="ink-sb-slider-label">横坐标 X</span>
                        <input
                          type="range"
                          class="ink-range"
                          min="0"
                          max="1"
                          step="0.01"
                          :value="overlay.x"
                          aria-label="文字横坐标"
                          @input="handleOverlayNumberInput(overlay, 'x', $event)"
                        />
                        <span class="ink-range-value">{{ Math.round(overlay.x * 100) }}%</span>
                      </div>
                      <div class="ink-sb-slider-row">
                        <span class="ink-sb-slider-label">纵坐标 Y</span>
                        <input
                          type="range"
                          class="ink-range"
                          min="0"
                          max="1"
                          step="0.01"
                          :value="overlay.y"
                          aria-label="文字纵坐标"
                          @input="handleOverlayNumberInput(overlay, 'y', $event)"
                        />
                        <span class="ink-range-value">{{ Math.round(overlay.y * 100) }}%</span>
                      </div>
                      <div class="ink-sb-slider-row">
                        <span class="ink-sb-slider-label">气泡宽度</span>
                        <input
                          type="range"
                          class="ink-range"
                          min="0.2"
                          max="0.95"
                          step="0.01"
                          :value="overlay.maxWidth ?? 0.72"
                          aria-label="文字宽度"
                          @input="handleOverlayNumberInput(overlay, 'maxWidth', $event)"
                        />
                        <span class="ink-range-value">
                          {{ Math.round((overlay.maxWidth ?? 0.72) * 100) }}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- Primary Group 2: Page Layout, Reading Order & Page Profile Config -->
          <div
            v-else
            class="ink-sb-tab-pane"
            role="tabpanel"
            data-ink-sb-pane="page"
          >
            <!-- Title, Layout Templates & Reading Order -->
            <div class="ink-sb-block">
              <InkInput
                :model-value="draftPage.title"
                label="分镜页标题"
                size="sm"
                placeholder="例如：雨夜书店的相遇"
                data-ink-input="sb-title"
                @update:model-value="handleTitleInput"
              />

              <div class="ink-field">
                <span class="ink-field-label">版式模板</span>
                <div class="ink-sb-template-pills" role="radiogroup" aria-label="分镜版式模板">
                  <button
                    v-for="tpl in TEMPLATE_META"
                    :key="tpl.id"
                    type="button"
                    class="ink-filter-pill"
                    :class="{ 'ink-filter-pill--active': draftPage.template === tpl.id }"
                    :disabled="anyPanelGenerating"
                    :data-ink-sb-template="tpl.id"
                    @click="handleSelectTemplate(tpl.id)"
                  >
                    <span>{{ tpl.label }}</span>
                  </button>
                </div>
              </div>

              <div class="ink-field">
                <span class="ink-field-label">阅读方向</span>
                <div class="ink-segmented" role="radiogroup" aria-label="分镜阅读方向">
                  <button
                    v-for="opt in ORDER_OPTIONS"
                    :key="opt.value"
                    type="button"
                    class="ink-segmented-btn"
                    :class="{ 'ink-segmented-btn--active': draftPage.readingOrder === opt.value }"
                    :data-ink-sb-order="opt.value"
                    @click="handleReadingOrderChange(opt.value)"
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Per-Page Model Profile & Style Preset (Current Page Only) -->
            <div class="ink-sb-block" data-ink-sb-page-config>
              <div class="ink-sb-block-head">
                <span class="ink-field-label">本页配置</span>
                <InkButton
                  v-if="hasPageSourceExcerpt"
                  variant="secondary"
                  size="sm"
                  :loading="isComicPlanning"
                  :disabled="
                    !activeSession ||
                    targetInvalidated ||
                    saving ||
                    uploadingPng ||
                    generatingMissing ||
                    generatingNextPanel ||
                    updatingPageConfig
                  "
                  data-ink-action="resplit-comic-page"
                  @click="handleGenerateComicPage({ usePageExcerpt: true })"
                >
                  <SvgIcon name="refresh" :size="12" />
                  <span>重拆</span>
                </InkButton>
              </div>

              <div class="ink-sb-page-config-grid">
                <InkSelect
                  :model-value="currentPageProfileId"
                  :options="pageProfileOptions"
                  label="本页方案"
                  size="sm"
                  placeholder="选择方案..."
                  :disabled="
                    !isDraftPageSaved ||
                    !activeSession ||
                    targetInvalidated ||
                    saving ||
                    uploadingPng ||
                    isComicPlanning ||
                    anyPanelGenerating ||
                    updatingPageConfig
                  "
                  data-ink-select="sb-page-profile"
                  @update:model-value="(val) => handlePageConfigChange({ profileId: String(val) })"
                />
                <span class="ink-field-hint" data-ink-sb-profile-lock-hint>
                  已锁定：分镜漫画 · {{ lockedBackendLabel }}（仅可切换同后端漫画方案，画风随方案生效）
                </span>
              </div>

              <span v-if="!isDraftPageSaved" class="ink-field-hint">
                保存后可切换本页配置
              </span>
            </div>
          </div>
        </aside>
      </div>

      <InkEmptyState
        v-else
        icon="layout"
        title="未找到目标楼层"
        description="请返回楼层重新打开漫画工坊。"
      />

      <template #footer>
        <div class="ink-sb-footer-bar">
          <div class="ink-sb-footer-meta">
            <span v-if="draftPage?.exportedPath" class="ink-badge ink-badge--success">
              <SvgIcon name="check" :size="11" />
              <span>已上传</span>
            </span>
          </div>

          <div class="ink-page-actions">
            <InkButton
              variant="secondary"
              size="sm"
              :loading="saving"
              :disabled="!draftPage || targetInvalidated || uploadingPng || isComicPlanning || anyPanelGenerating"
              :title="anyPanelGenerating ? '画格生图中，完成后可保存或上传' : undefined"
              data-ink-action="sb-save"
              @click="handleSavePage"
            >
              <SvgIcon name="bookmark" :size="13" />
              <span>保存</span>
            </InkButton>
            <InkButton
              variant="secondary"
              size="sm"
              :loading="exportingPng"
              :disabled="!draftPage || targetInvalidated"
              data-ink-action="sb-export-png"
              @click="handleExportPng"
            >
              <SvgIcon name="download" :size="13" />
              <span>导出</span>
            </InkButton>
            <InkButton
              variant="primary"
              size="sm"
              :loading="uploadingPng"
              :disabled="!draftPage || targetInvalidated || saving || isComicPlanning || anyPanelGenerating"
              :title="anyPanelGenerating ? '画格生图中，完成后可保存或上传' : undefined"
              data-ink-action="sb-upload-png"
              @click="handleUploadPngToHost"
            >
              <SvgIcon name="upload" :size="13" />
              <span>上传</span>
            </InkButton>
          </div>
        </div>
      </template>
    </InkModal>
  </div>
</template>
