<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  BackendType,
  CandidateLineage,
  FinalPromptSnapshot,
  GenerationParamsSnapshot,
  ImageCandidate,
  ImageHistoryEntry,
  SentenceAnnotation,
  VisualCritique,
  VisualFactCategory,
} from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerImagePath } from '../st/files';
import { getMessageBucket, getSwipeId } from '../st/storage';
import {
  deleteImageHistoryEntry,
  toggleImageHistoryStar,
} from '../state/imageHistory';
import { onFloorRefresh, selectAnnotationCandidate } from '../state/pipeline';
import { activeChatIdRef, chatSettings, settings } from '../state/settings';
import { isEditableTarget, isImeComposing } from '../ui/shadow';
import { activeConfirmRef } from '../ui/components/confirmState';
import {
  InkButton,
  InkSelect,
  SvgIcon,
  useConfirm,
  useToast,
  type InkSelectOption,
} from '../ui/components';
import { openStoryboardModal, storyboardModalState } from '../ui/studioState';
import {
  closeSettings,
  copyTextToClipboard,
  persistChatSettings,
  persistSettings,
} from '../ui/uiState';
import {
  closeLightbox,
  getLiveHistoryLightboxEntries,
  lightboxState,
  removeHistoryLightboxEntry,
  resolveDefaultCompareRightId,
  setLightboxCompareMode,
  setLightboxCompareRightCandidate,
  setLightboxLeftCandidate,
  stepLightboxCandidate,
  syncLightboxAnnotation,
} from './lightboxState';

const toast = useToast();
const { confirm } = useConfirm();

const drawerOpen = ref(false);
const workflowOpen = ref(false);
const imageBroken = ref(false);
const touchStart = ref<{ x: number; y: number } | null>(null);
const bindMode = ref<'profile' | 'char' | 'char-ref' | null>(null);
const selectedBindProfileId = ref('');
const selectedBindCharKey = ref('');
const splitPos = ref(50);
const compareFrameRef = ref<HTMLElement | null>(null);
const isDraggingCurtain = ref(false);
let activeCurtainPointerId: number | null = null;
let capturedCurtainEl: HTMLElement | null = null;
let activeCurtainTouchId: number | null = null;
let detachFloorRefresh: (() => void) | null = null;

const FACT_FIELD_LABELS: Record<VisualFactCategory | 'owner', string> = {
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
};

const LINEAGE_OP_LABELS: Record<CandidateLineage['operation'], string> = {
  generate: '初次生成',
  img2img: '以图生图',
  edit: '定向修图',
  inpaint: '局部重绘',
};

interface LightboxDisplayItem {
  id: string;
  path: string;
  createdAt?: number;
  quote: string;
  backendType: BackendType;
  profileId?: string;
  profileName: string;
  stylePresetId?: string;
  stylePresetName: string;
  modelOrWorkflow: string;
  seed?: number;
  width?: number;
  height?: number;
  durationMs?: number;
  finalPromptSnapshot: FinalPromptSnapshot;
  paramsSnapshot?: GenerationParamsSnapshot;
  lineage?: CandidateLineage;
  critique?: VisualCritique;
  historyEntry?: ImageHistoryEntry;
}

const isHistoryMode = computed(() => lightboxState.mode === 'history');

const liveHistoryEntries = computed<ImageHistoryEntry[]>(() =>
  isHistoryMode.value ? getLiveHistoryLightboxEntries() : [],
);

const totalCount = computed(() =>
  isHistoryMode.value
    ? liveHistoryEntries.value.length
    : (lightboxState.annotation?.candidates.length ?? 0),
);

const currentIndex = computed<number>(() => {
  if (totalCount.value === 0) return -1;
  if (isHistoryMode.value) {
    const idx = liveHistoryEntries.value.findIndex(
      (item) => item.id === lightboxState.historyEntryId,
    );
    return idx >= 0 ? idx : 0;
  }
  const candidates = lightboxState.annotation?.candidates ?? [];
  const idx = candidates.findIndex((item) => item.id === lightboxState.candidateId);
  return idx >= 0 ? idx : 0;
});

const currentHistoryEntry = computed<ImageHistoryEntry | null>(() => {
  if (!isHistoryMode.value || currentIndex.value < 0) return null;
  return liveHistoryEntries.value[currentIndex.value] ?? null;
});

const currentItem = computed<LightboxDisplayItem | null>(() => {
  if (currentIndex.value < 0) return null;

  if (isHistoryMode.value) {
    const entry = currentHistoryEntry.value;
    if (!entry) return null;
    const snap = entry.paramsSnapshot;
    const profileName =
      snap?.profileName ||
      entry.profileName ||
      settings.profiles.find((p) => p.id === entry.profileId)?.name ||
      '未记录';
    const stylePresetId = snap?.stylePresetId ?? entry.stylePresetId;
    const stylePresetName =
      snap?.stylePresetName ||
      entry.stylePresetName ||
      (stylePresetId ? settings.stylePresets.find((s) => s.id === stylePresetId)?.name : '') ||
      '未记录';

    return {
      id: entry.id,
      path: entry.path,
      createdAt: entry.createdAt,
      quote: entry.quote ?? '',
      backendType: snap?.backendType ?? entry.backendType,
      profileId: snap?.profileId ?? entry.profileId,
      profileName,
      stylePresetId,
      stylePresetName,
      modelOrWorkflow: snap?.modelOrWorkflow ?? entry.modelOrWorkflow,
      seed: snap?.seed ?? entry.seed,
      width: snap?.width ?? entry.width,
      height: snap?.height ?? entry.height,
      durationMs: snap?.durationMs ?? entry.durationMs,
      finalPromptSnapshot: entry.finalPromptSnapshot,
      paramsSnapshot: snap,
      historyEntry: entry,
    };
  }

  const annotation = lightboxState.annotation;
  const candidate = annotation?.candidates[currentIndex.value];
  if (!annotation || !candidate) return null;

  const snap = candidate.paramsSnapshot;
  const profileId = snap?.profileId ?? candidate.profileId;
  const profileName =
    snap?.profileName ||
    settings.profiles.find((p) => p.id === profileId)?.name ||
    profileId ||
    '未记录';
  const stylePresetId = snap?.stylePresetId;
  const stylePresetName =
    snap?.stylePresetName ||
    (stylePresetId ? settings.stylePresets.find((s) => s.id === stylePresetId)?.name : '') ||
    '未记录';

  return {
    id: candidate.id,
    path: candidate.path,
    createdAt: candidate.createdAt,
    quote: candidate.quoteSnapshot ?? annotation.anchor.exact,
    backendType: snap?.backendType ?? candidate.backendType,
    profileId,
    profileName,
    stylePresetId,
    stylePresetName,
    modelOrWorkflow: snap?.modelOrWorkflow ?? candidate.modelOrWorkflow,
    seed: snap?.seed ?? candidate.seed,
    width: snap?.width ?? candidate.width,
    height: snap?.height ?? candidate.height,
    durationMs: snap?.durationMs,
    finalPromptSnapshot: candidate.finalPromptSnapshot,
    paramsSnapshot: snap,
    lineage: candidate.lineage,
    critique: candidate.critique,
  };
});

const hasMultiple = computed(() => totalCount.value > 1);

const annotationCandidates = computed<ImageCandidate[]>(() =>
  isHistoryMode.value ? [] : (lightboxState.annotation?.candidates ?? []),
);

const canCompare = computed(() => !isHistoryMode.value && annotationCandidates.value.length >= 2);
const compareActive = computed(() => canCompare.value && lightboxState.compareMode);

const leftCandidate = computed<ImageCandidate | null>(() => {
  if (!canCompare.value) return null;
  const list = annotationCandidates.value;
  return list.find((item) => item.id === lightboxState.candidateId) ?? list[0] ?? null;
});

const rightCandidate = computed<ImageCandidate | null>(() => {
  if (!canCompare.value) return null;
  const list = annotationCandidates.value;
  const leftId = leftCandidate.value?.id ?? null;
  const candidateRightId = lightboxState.compareRightCandidateId;
  const rightId =
    candidateRightId && candidateRightId !== leftId && list.some((item) => item.id === candidateRightId)
      ? candidateRightId
      : resolveDefaultCompareRightId(list, leftId);
  return list.find((item) => item.id === rightId) ?? list[0] ?? null;
});

const leftIndex = computed(() => {
  if (!leftCandidate.value) return -1;
  return annotationCandidates.value.findIndex((item) => item.id === leftCandidate.value!.id);
});

const rightIndex = computed(() => {
  if (!rightCandidate.value) return -1;
  return annotationCandidates.value.findIndex((item) => item.id === rightCandidate.value!.id);
});

const leftClipStyle = computed(() => ({
  clipPath: `inset(0 ${Number((100 - splitPos.value).toFixed(2))}% 0 0)`,
}));

const parentCandidateIndex = computed<number>(() => {
  const parentId = currentItem.value?.lineage?.parentCandidateId;
  if (!parentId || isHistoryMode.value) return -1;
  return annotationCandidates.value.findIndex((item) => item.id === parentId);
});

const critiqueCounts = computed(() => {
  const findings = currentItem.value?.critique?.findings;
  if (!findings) return null;
  let pass = 0;
  let fail = 0;
  let notVisible = 0;
  let uncertain = 0;
  for (const item of findings) {
    if (item.status === 'pass') pass += 1;
    else if (item.status === 'fail') fail += 1;
    else if (item.status === 'not_visible') notVisible += 1;
    else uncertain += 1;
  }
  return { pass, fail, notVisible, uncertain };
});

const comfyWorkflowInfo = computed(() => {
  const item = currentItem.value;
  if (!item || item.backendType !== 'comfyui') return null;
  const raw = (item.modelOrWorkflow || '').trim();
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const nodeCount = Object.keys(parsed as Record<string, unknown>).length;
      return {
        raw,
        formatted: JSON.stringify(parsed, null, 2),
        summary: nodeCount > 0 ? `ComfyUI 工作流（${nodeCount} 节点）` : 'ComfyUI 工作流',
      };
    }
    return {
      raw,
      formatted: JSON.stringify(parsed, null, 2),
      summary: 'ComfyUI 工作流',
    };
  } catch {
    return {
      raw,
      formatted: raw,
      summary: raw.length > 64 ? 'ComfyUI 工作流' : raw,
    };
  }
});

const formattedModelOrWorkflow = computed(() => {
  const item = currentItem.value;
  if (!item) return '未记录';
  if (item.backendType === 'comfyui') {
    return comfyWorkflowInfo.value?.summary ?? 'ComfyUI 工作流';
  }
  return (item.modelOrWorkflow || '').trim() || '未记录';
});

const dimensionsText = computed(() => {
  const item = currentItem.value;
  if (!item || !item.width || !item.height) return '未记录';
  return `${item.width} × ${item.height}`;
});

const seedText = computed(() => {
  const seed = currentItem.value?.seed;
  return seed !== undefined ? String(seed) : '未记录';
});

const durationText = computed(() => {
  const ms = currentItem.value?.durationMs;
  if (ms === undefined || !Number.isFinite(ms)) return '';
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.round(ms)}ms`;
});

const createdAtText = computed(() => {
  const ts = currentItem.value?.createdAt;
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
});

const naiParams = computed(() => currentItem.value?.paramsSnapshot?.naiParams ?? null);
const openaiParams = computed(() => currentItem.value?.paramsSnapshot?.openaiParams ?? null);

function formatBackendLabel(backend: BackendType): string {
  if (backend === 'nai') return 'NovelAI';
  if (backend === 'openai') return 'OpenAI 兼容';
  return 'ComfyUI';
}

function formatOpenAiSizeParam(sizeParam: 'size' | 'aspect_ratio' | 'none'): string {
  if (sizeParam === 'size') return '像素尺寸 (size)';
  if (sizeParam === 'aspect_ratio') return '纵横比 (aspect_ratio)';
  return '不发送 (none)';
}

function formatFactField(field: string, category?: VisualFactCategory): string {
  if (Object.hasOwn(FACT_FIELD_LABELS, field)) {
    return FACT_FIELD_LABELS[field as keyof typeof FACT_FIELD_LABELS];
  }
  if (category && Object.hasOwn(FACT_FIELD_LABELS, category)) {
    return FACT_FIELD_LABELS[category];
  }
  return field;
}

function formatLineageOperation(op: CandidateLineage['operation']): string {
  return LINEAGE_OP_LABELS[op] ?? op;
}

const currentChatId = computed<string>(() => {
  if (activeChatIdRef.value) return activeChatIdRef.value;
  const ctx = tryGetStContext();
  return ctx ? getChatId(ctx) : '';
});

const canLocateFloor = computed(() => {
  const entry = currentHistoryEntry.value;
  if (!entry || entry.messageId === undefined || !entry.chatId) return false;
  const cid = currentChatId.value;
  return Boolean(cid && cid === entry.chatId);
});

const canOpenStoryboard = computed(() => {
  if (!currentItem.value) return false;
  if (isHistoryMode.value) {
    return canLocateFloor.value && currentHistoryEntry.value?.messageId !== undefined;
  }
  return Boolean(lightboxState.annotation);
});

const profileBindOptions = computed<InkSelectOption<string>[]>(() =>
  settings.profiles.map((profile) => ({
    value: profile.id,
    label: profile.name,
    thumbnail: profile.coverImage,
  })),
);

const charBindOptions = computed<InkSelectOption<string>[]>(() => [
  ...settings.globalCharacters.map((card) => ({
    value: `global:${card.id}`,
    label: `@${card.name}`,
    thumbnail: card.avatarImage || card.referenceImage,
    group: '全局角色',
  })),
  ...chatSettings.characters.map((card) => ({
    value: `chat:${card.id}`,
    label: `@${card.name}`,
    thumbnail: card.avatarImage || card.referenceImage,
    group: '当前聊天',
  })),
]);

function isDesktopViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return !window.matchMedia('(max-width: 767px)').matches;
}

function formatSnapshotForCopy(snapshot: FinalPromptSnapshot): string {
  const lines: string[] = [];
  if (snapshot.positive) lines.push(`[Positive]\n${snapshot.positive}`);
  if (snapshot.nl) lines.push(`[NL]\n${snapshot.nl}`);
  if (snapshot.negative) lines.push(`[Negative]\n${snapshot.negative}`);
  if (snapshot.charCaptions && snapshot.charCaptions.length > 0) {
    const charLines = snapshot.charCaptions.map((cap, i) => {
      const negPart = cap.negative ? `\n  - ${cap.negative}` : '';
      return `#${i + 1} + ${cap.positive}${negPart}`;
    });
    lines.push(`[CharCaptions]\n${charLines.join('\n')}`);
  }
  return lines.join('\n\n');
}

async function copyPromptSnapshot(): Promise<void> {
  const item = currentItem.value;
  if (!item) return;
  const text = formatSnapshotForCopy(item.finalPromptSnapshot);
  if (!text) {
    toast.warning('没有可复制的提示词');
    return;
  }
  const ok = await copyTextToClipboard(text);
  if (ok) toast.success('已复制提示词');
  else toast.error('复制失败');
}

async function copySeed(): Promise<void> {
  const seed = currentItem.value?.seed;
  if (seed === undefined) return;
  const ok = await copyTextToClipboard(String(seed));
  if (ok) toast.success(`已复制 Seed：${seed}`);
  else toast.error('复制失败');
}

async function copyWorkflowJson(): Promise<void> {
  const info = comfyWorkflowInfo.value;
  if (!info) return;
  const ok = await copyTextToClipboard(info.formatted);
  if (ok) toast.success('已复制工作流');
  else toast.error('复制失败');
}

function downloadOriginal(): void {
  const item = currentItem.value;
  if (!item || typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = item.path;
  link.download = item.path.split('/').pop() || `sceneweave-${item.id}.png`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function openBindProfile(): void {
  if (bindMode.value === 'profile') {
    bindMode.value = null;
    return;
  }
  if (settings.profiles.length === 0) {
    toast.warning('请先创建模型方案');
    return;
  }
  const preferredId = currentItem.value?.profileId;
  selectedBindProfileId.value =
    (preferredId && settings.profiles.some((p) => p.id === preferredId) ? preferredId : null) ??
    settings.profiles[0]!.id;
  bindMode.value = 'profile';
}

function confirmBindProfile(): void {
  const item = currentItem.value;
  if (!item) return;
  if (!isServerImagePath(item.path)) {
    toast.error('图片路径无效，无法设为预览图');
    return;
  }
  const target = settings.profiles.find((p) => p.id === selectedBindProfileId.value);
  if (!target) {
    toast.warning('请选择目标模型方案');
    return;
  }
  const hadPrevious = Object.hasOwn(target, 'coverImage');
  const previous = target.coverImage;
  target.coverImage = item.path;
  if (!persistSettings(toast)) {
    if (hadPrevious) target.coverImage = previous;
    else delete target.coverImage;
    return;
  }
  bindMode.value = null;
  toast.success(`已设为「${target.name}」预览图`);
}

function resolveDefaultCharBindKey(): string {
  const options = charBindOptions.value;
  if (options.length === 0) return '';
  const slots = lightboxState.annotation?.draft.characters ?? [];
  for (const slot of slots) {
    if (slot.cardId) {
      const chatKey = `chat:${slot.cardId}`;
      if (options.some((opt) => opt.value === chatKey)) return chatKey;
      const globalKey = `global:${slot.cardId}`;
      if (options.some((opt) => opt.value === globalKey)) return globalKey;
    }
    const label = `@${slot.name}`;
    const byName = options.find((opt) => opt.label === label);
    if (byName) return byName.value;
  }
  return options[0]!.value;
}

function openBindChar(): void {
  if (bindMode.value === 'char') {
    bindMode.value = null;
    return;
  }
  if (charBindOptions.value.length === 0) return;
  selectedBindCharKey.value = resolveDefaultCharBindKey();
  bindMode.value = 'char';
}

function openBindCharRef(openDrawerPanel = false): void {
  if (charBindOptions.value.length === 0) {
    toast.warning('请先创建角色卡');
    return;
  }
  if (!openDrawerPanel && bindMode.value === 'char-ref') {
    bindMode.value = null;
    return;
  }
  if (openDrawerPanel) {
    drawerOpen.value = true;
  }
  selectedBindCharKey.value = resolveDefaultCharBindKey();
  bindMode.value = 'char-ref';
}

async function confirmBindCharField(field: 'avatarImage' | 'referenceImage'): Promise<void> {
  const item = currentItem.value;
  if (!item) return;
  const labelText = field === 'referenceImage' ? '参考图' : '头像';
  if (!isServerImagePath(item.path)) {
    toast.error(`当前图片路径无效，无法设为${labelText}`);
    return;
  }
  const sepIdx = selectedBindCharKey.value.indexOf(':');
  const scope = sepIdx >= 0 ? selectedBindCharKey.value.slice(0, sepIdx) : 'global';
  const id = sepIdx >= 0 ? selectedBindCharKey.value.slice(sepIdx + 1) : selectedBindCharKey.value;
  const list = scope === 'chat' ? chatSettings.characters : settings.globalCharacters;
  const card = list.find((c) => c.id === id);
  if (!card) {
    toast.warning('请选择目标角色卡');
    return;
  }
  const previous = card[field];
  card[field] = item.path;

  if (scope === 'chat') {
    const saved = await persistChatSettings(toast);
    if (!saved) {
      card[field] = previous;
      return;
    }
  } else if (!persistSettings(toast)) {
    card[field] = previous;
    return;
  }
  bindMode.value = null;
  toast.success(`已设为「@${card.name}」${labelText}`);
}

async function confirmBindChar(): Promise<void> {
  await confirmBindCharField('avatarImage');
}

async function confirmBindCharRef(): Promise<void> {
  await confirmBindCharField('referenceImage');
}

async function handleOpenStoryboard(): Promise<void> {
  const item = currentItem.value;
  if (!item) return;

  const targetPayload = isHistoryMode.value
    ? (() => {
        const entry = currentHistoryEntry.value;
        if (!entry || entry.messageId === undefined || !canLocateFloor.value) return null;
        return {
          isHistory: true as const,
          chatId: entry.chatId,
          messageId: entry.messageId,
          swipeId: entry.swipeId ?? '0',
          annotationId: entry.annotationId,
          candidateId: entry.id,
        };
      })()
    : (() => {
        const annotation = lightboxState.annotation;
        if (!annotation) return null;
        const target = lightboxState.target;
        return {
          isHistory: false as const,
          chatId: target?.chatId,
          messageId: target?.messageId ?? 0,
          swipeId: target?.swipeId ?? '0',
          annotationId: target?.annotationId ?? annotation.id,
          candidateId: item.id,
        };
      })();

  if (!targetPayload) return;

  if (storyboardModalState.open && storyboardModalState.hasUnsavedDraft) {
    const accepted = await confirm({
      title: '切换漫画工坊',
      message: '漫画工坊有未保存修改，切换为一图多格将覆盖当前草稿，是否继续？',
      confirmText: '继续切换',
      cancelText: '取消',
    });
    if (!accepted || !lightboxState.open) return;
  }

  closeLightbox();
  if (targetPayload.isHistory) {
    closeSettings();
  }
  openStoryboardModal({
    chatId: targetPayload.chatId,
    messageId: targetPayload.messageId,
    swipeId: targetPayload.swipeId,
    annotationId: targetPayload.annotationId,
    candidateId: targetPayload.candidateId,
  });
}

function toggleCompare(): void {
  if (!canCompare.value) return;
  const next = !lightboxState.compareMode;
  setLightboxCompareMode(next);
  if (next) {
    splitPos.value = 50;
  }
}

function compareWithParent(parentId: string): void {
  if (!canCompare.value) return;
  setLightboxCompareMode(true);
  setLightboxCompareRightCandidate(parentId);
  splitPos.value = 50;
}

function stepCompareSide(side: 'left' | 'right', delta: 1 | -1): void {
  const list = annotationCandidates.value;
  if (list.length < 2) return;
  const currentId = side === 'left' ? leftCandidate.value?.id : rightCandidate.value?.id;
  const otherId = side === 'left' ? rightCandidate.value?.id : leftCandidate.value?.id;
  const currentIdx = Math.max(
    0,
    list.findIndex((item) => item.id === currentId),
  );
  let nextIdx = (currentIdx + delta + list.length) % list.length;
  if (list.length > 2 && list[nextIdx]?.id === otherId) {
    nextIdx = (nextIdx + delta + list.length) % list.length;
  }
  const nextId = list[nextIdx]!.id;
  if (side === 'left') {
    setLightboxLeftCandidate(nextId);
  } else {
    setLightboxCompareRightCandidate(nextId);
  }
}

async function adoptCompareCandidate(side: 'left' | 'right'): Promise<void> {
  const chosen = side === 'left' ? leftCandidate.value : rightCandidate.value;
  const annotation = lightboxState.annotation;
  const target = lightboxState.target ? { ...lightboxState.target } : null;
  if (!chosen || !annotation || !target) {
    toast.error('当前灯箱未绑定楼层标注，无法采用候选');
    return;
  }
  const chosenIdx = annotation.candidates.findIndex((item) => item.id === chosen.id);
  const ctx = tryGetStContext();
  if (!ctx || getChatId(ctx) !== target.chatId) {
    toast.warning('当前聊天已切换，无法采用候选');
    return;
  }
  try {
    await selectAnnotationCandidate(
      target.messageId,
      target.swipeId,
      target.annotationId,
      chosen.id,
    );
  } catch (error) {
    toast.error(error instanceof Error ? error.message : String(error));
    return;
  }
  toast.success(`已采用${side === 'left' ? '左图' : '右图'}（#${chosenIdx + 1}）`);
}

function clampSplit(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, Number(value.toFixed(1))));
}

function nudgeSplit(delta: number): void {
  splitPos.value = clampSplit(splitPos.value + delta);
}

function updateSplitFromClientX(clientX: number): void {
  const frame = compareFrameRef.value;
  if (!frame) return;
  const rect = frame.getBoundingClientRect();
  if (rect.width <= 0) return;
  splitPos.value = clampSplit(((clientX - rect.left) / rect.width) * 100);
}

function releaseCurtainCapture(): void {
  const el = capturedCurtainEl;
  const pointerId = activeCurtainPointerId;
  capturedCurtainEl = null;
  if (el && pointerId !== null && typeof el.releasePointerCapture === 'function') {
    try {
      if (typeof el.hasPointerCapture !== 'function' || el.hasPointerCapture(pointerId)) {
        el.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore if pointer capture is already released.
    }
  }
}

function detachCurtainListeners(): void {
  if (typeof window === 'undefined') return;
  window.removeEventListener('pointermove', handleCurtainPointerMove, true);
  window.removeEventListener('pointerup', handleCurtainPointerEnd, true);
  window.removeEventListener('pointercancel', handleCurtainPointerEnd, true);
  window.removeEventListener('touchmove', handleCurtainTouchMove, true);
  window.removeEventListener('touchend', handleCurtainTouchEnd, true);
  window.removeEventListener('touchcancel', handleCurtainTouchEnd, true);
}

function handleCurtainPointerMove(event: PointerEvent): void {
  if (!isDraggingCurtain.value) return;
  if (
    activeCurtainPointerId !== null &&
    event.pointerId !== undefined &&
    event.pointerId !== activeCurtainPointerId
  ) {
    return;
  }
  updateSplitFromClientX(event.clientX);
}

function handleCurtainPointerEnd(event: PointerEvent): void {
  if (!isDraggingCurtain.value) return;
  if (
    activeCurtainPointerId !== null &&
    event.pointerId !== undefined &&
    event.pointerId !== activeCurtainPointerId
  ) {
    return;
  }
  releaseCurtainCapture();
  isDraggingCurtain.value = false;
  activeCurtainPointerId = null;
  detachCurtainListeners();
}

function handleCurtainLostPointerCapture(event: PointerEvent): void {
  if (!isDraggingCurtain.value) return;
  if (
    activeCurtainPointerId !== null &&
    event.pointerId !== undefined &&
    event.pointerId !== activeCurtainPointerId
  ) {
    return;
  }
  capturedCurtainEl = null;
  isDraggingCurtain.value = false;
  activeCurtainPointerId = null;
  detachCurtainListeners();
}

function handleCurtainTouchMove(event: TouchEvent): void {
  if (!isDraggingCurtain.value) return;
  const touch =
    activeCurtainTouchId !== null
      ? Array.from(event.touches).find((t) => t.identifier === activeCurtainTouchId)
      : event.touches[0];
  if (!touch) return;
  updateSplitFromClientX(touch.clientX);
}

function handleCurtainTouchEnd(event: TouchEvent): void {
  if (!isDraggingCurtain.value) return;
  if (
    activeCurtainTouchId !== null &&
    event.changedTouches.length > 0 &&
    !Array.from(event.changedTouches).some((t) => t.identifier === activeCurtainTouchId)
  ) {
    return;
  }
  isDraggingCurtain.value = false;
  activeCurtainTouchId = null;
  detachCurtainListeners();
}

function startCurtainPointerDrag(event: PointerEvent): void {
  if (event.button !== undefined && event.button !== 0) return;
  if (isDraggingCurtain.value) return;
  event.preventDefault();
  event.stopPropagation();
  isDraggingCurtain.value = true;
  activeCurtainPointerId = event.pointerId ?? null;
  const targetEl = event.currentTarget as HTMLElement | null;
  if (targetEl && event.pointerId !== undefined && typeof targetEl.setPointerCapture === 'function') {
    try {
      targetEl.setPointerCapture(event.pointerId);
      capturedCurtainEl = targetEl;
    } catch {
      capturedCurtainEl = null;
    }
  }
  updateSplitFromClientX(event.clientX);
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', handleCurtainPointerMove, true);
    window.addEventListener('pointerup', handleCurtainPointerEnd, true);
    window.addEventListener('pointercancel', handleCurtainPointerEnd, true);
  }
}

function startCurtainTouchDrag(event: TouchEvent): void {
  if (isDraggingCurtain.value) return;
  event.stopPropagation();
  const touch = event.touches[0];
  if (!touch) return;
  isDraggingCurtain.value = true;
  activeCurtainTouchId = touch.identifier ?? null;
  updateSplitFromClientX(touch.clientX);
  if (typeof window !== 'undefined') {
    window.addEventListener('touchmove', handleCurtainTouchMove, { capture: true, passive: true });
    window.addEventListener('touchend', handleCurtainTouchEnd, { capture: true, passive: true });
    window.addEventListener('touchcancel', handleCurtainTouchEnd, { capture: true, passive: true });
  }
}

function handleCurtainHandleKeydown(event: KeyboardEvent): void {
  if (!compareActive.value) return;
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    event.stopPropagation();
    nudgeSplit(event.shiftKey ? -5 : -2);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
    nudgeSplit(event.shiftKey ? 5 : 2);
  } else if (event.key === 'Home') {
    event.preventDefault();
    event.stopPropagation();
    splitPos.value = 0;
  } else if (event.key === 'End') {
    event.preventDefault();
    event.stopPropagation();
    splitPos.value = 100;
  }
}

async function handleToggleStar(): Promise<void> {
  const entry = currentHistoryEntry.value;
  if (!entry) return;
  try {
    const nextStarred = await toggleImageHistoryStar(entry.id);
    const snapshot = lightboxState.historyEntries.find((item) => item.id === entry.id);
    if (snapshot) snapshot.starred = nextStarred;
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '操作失败');
  }
}

function handleLocateFloor(): void {
  const entry = currentHistoryEntry.value;
  if (!entry || entry.messageId === undefined || typeof document === 'undefined') return;

  const ctx = tryGetStContext();
  const liveChatId = ctx ? getChatId(ctx) : '';
  if (!entry.chatId || !liveChatId || liveChatId !== entry.chatId) {
    toast.info('当前聊天已切换，无法定位原楼层');
    return;
  }

  closeLightbox();
  closeSettings();

  let targetEl: HTMLElement | null = null;
  if (entry.annotationId) {
    const candidates = document.querySelectorAll<HTMLElement>('[data-inkframe-card-id]');
    for (const el of candidates) {
      if (el.getAttribute('data-inkframe-card-id') === entry.annotationId) {
        targetEl = el;
        break;
      }
    }
  }
  if (!targetEl) {
    targetEl = document.querySelector<HTMLElement>(`#chat .mes[mesid="${entry.messageId}"]`);
  }

  if (!targetEl) {
    toast.info('当前页面未找到对应楼层');
    return;
  }

  if (typeof targetEl.scrollIntoView === 'function') {
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  const cardEl = targetEl.shadowRoot?.querySelector<HTMLElement>('.ink-card');
  if (cardEl) {
    cardEl.classList.remove('ink-card--flash');
    cardEl.classList.add('ink-card--flash');
    setTimeout(() => cardEl.classList.remove('ink-card--flash'), 1200);
  }
}

async function handleDeleteHistory(): Promise<void> {
  const entry = currentHistoryEntry.value;
  if (!entry) return;
  const accepted = await confirm({
    title: '删除历史记录',
    message: '仅移除这条画廊记录，不会删除原图文件。',
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  try {
    await deleteImageHistoryEntry(entry.id);
    removeHistoryLightboxEntry(entry.id);
    toast.success('已删除记录');
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '删除失败');
  }
}

function handleBackdropClick(event: MouseEvent): void {
  if (event.target === event.currentTarget) {
    closeLightbox();
  }
}

function handleTouchStart(event: TouchEvent): void {
  if (compareActive.value || isDraggingCurtain.value) {
    touchStart.value = null;
    return;
  }
  const touch = event.touches[0];
  if (!touch) return;
  touchStart.value = { x: touch.clientX, y: touch.clientY };
}

function handleTouchEnd(event: TouchEvent): void {
  if (compareActive.value || isDraggingCurtain.value || !touchStart.value || !hasMultiple.value) {
    touchStart.value = null;
    return;
  }
  const touch = event.changedTouches[0];
  if (!touch) {
    touchStart.value = null;
    return;
  }
  const dx = touch.clientX - touchStart.value.x;
  const dy = touch.clientY - touchStart.value.y;
  touchStart.value = null;

  if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    stepLightboxCandidate(dx < 0 ? 1 : -1);
  }
}

function shouldYieldKeyToControl(event: KeyboardEvent): boolean {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  const nodes: EventTarget[] = path.length > 0 ? path : event.target ? [event.target] : [];

  for (const node of nodes) {
    if (!(node instanceof Element)) continue;

    if (
      (event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight' ||
        event.key === 'Home' ||
        event.key === 'End') &&
      (node.hasAttribute('data-ink-split-slider') ||
        node.hasAttribute('data-ink-compare-handle') ||
        node.getAttribute('role') === 'slider')
    ) {
      return true;
    }

    if (isEditableTarget(node)) {
      return true;
    }

    if (
      node.getAttribute('data-ink-select-open') === 'true' ||
      (node.classList.contains('ink-select-dropdown') &&
        !node.classList.contains('ink-dropdown-leave-active')) ||
      (node.classList.contains('ink-select-menu') &&
        !node.classList.contains('ink-dropdown-leave-active')) ||
      node.classList.contains('ink-select-trigger--open') ||
      (node.classList.contains('ink-select') &&
        node.querySelector(
          '.ink-select-menu:not(.ink-dropdown-leave-active), .ink-select-dropdown:not(.ink-dropdown-leave-active), .ink-select-trigger--open, [aria-expanded="true"], [data-ink-select-open="true"]',
        ) !== null)
    ) {
      return true;
    }
  }
  return false;
}

function handleWindowKeydown(event: KeyboardEvent): void {
  if (activeConfirmRef.value) return;
  if (!lightboxState.open) return;
  if (isImeComposing(event)) return;
  if (shouldYieldKeyToControl(event)) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeLightbox();
  } else if (compareActive.value && (event.key === '[' || (event.shiftKey && event.key === 'ArrowLeft'))) {
    event.preventDefault();
    event.stopPropagation();
    nudgeSplit(-5);
  } else if (compareActive.value && (event.key === ']' || (event.shiftKey && event.key === 'ArrowRight'))) {
    event.preventDefault();
    event.stopPropagation();
    nudgeSplit(5);
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    event.stopPropagation();
    stepLightboxCandidate(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
    stepLightboxCandidate(1);
  }
}

function attachKeyListener(): void {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleWindowKeydown, true);
  }
}

function detachKeyListener(): void {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleWindowKeydown, true);
  }
}

watch(
  [() => lightboxState.open, () => lightboxState.mode],
  ([isOpen, mode]) => {
    bindMode.value = null;
    workflowOpen.value = false;
    imageBroken.value = false;
    splitPos.value = 50;
    releaseCurtainCapture();
    isDraggingCurtain.value = false;
    activeCurtainPointerId = null;
    activeCurtainTouchId = null;
    detachCurtainListeners();
    if (isOpen) {
      drawerOpen.value = mode === 'history' ? isDesktopViewport() : false;
      attachKeyListener();
    } else {
      drawerOpen.value = false;
      detachKeyListener();
    }
  },
  { immediate: true },
);

watch(
  () => currentItem.value?.id,
  () => {
    imageBroken.value = false;
    workflowOpen.value = false;
    bindMode.value = null;
  },
);

onMounted(() => {
  detachFloorRefresh = onFloorRefresh((messageId) => {
    if (!lightboxState.open || lightboxState.mode !== 'annotation' || !lightboxState.target) return;
    const target = lightboxState.target;
    if (messageId !== undefined && messageId !== target.messageId) return;
    const ctx = tryGetStContext();
    if (!ctx || getChatId(ctx) !== target.chatId) return;
    const msg = ctx.chat?.[target.messageId];
    if (!msg || getSwipeId(msg) !== target.swipeId) return;
    const latest = getMessageBucket(msg, target.swipeId)?.annotations.find(
      (item) => item.id === target.annotationId,
    );
    if (latest) {
      syncLightboxAnnotation(target, JSON.parse(JSON.stringify(latest)) as SentenceAnnotation);
    }
  });
});

onBeforeUnmount(() => {
  detachFloorRefresh?.();
  detachFloorRefresh = null;
  releaseCurtainCapture();
  isDraggingCurtain.value = false;
  activeCurtainPointerId = null;
  activeCurtainTouchId = null;
  detachKeyListener();
  detachCurtainListeners();
});
</script>

<template>
  <div
    v-if="lightboxState.open && currentItem"
    class="ink-lightbox-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="插图全屏灯箱"
    data-ink-lightbox
    :data-ink-lightbox-mode="lightboxState.mode"
  >
    <!-- Top Controls Bar -->
    <header class="ink-lightbox-topbar">
      <div class="ink-lightbox-title-wrap">
        <span class="ink-lightbox-counter" data-ink-lightbox-counter>
          {{ currentIndex + 1 }} / {{ totalCount }}
        </span>
        <span v-if="currentItem.quote" class="ink-lightbox-quote" :title="currentItem.quote">
          {{ currentItem.quote }}
        </span>
      </div>

      <div class="ink-lightbox-top-actions">
        <button
          v-if="canCompare"
          type="button"
          class="ink-lightbox-icon-btn"
          :class="{ 'ink-lightbox-icon-btn--active': compareActive }"
          data-ink-action="toggle-compare"
          :aria-pressed="compareActive ? 'true' : 'false'"
          title="拉帘对比候选图"
          @click="toggleCompare"
        >
          <SvgIcon name="columns" :size="15" />
          <span>拉帘对比</span>
        </button>

        <button
          v-if="canOpenStoryboard"
          type="button"
          class="ink-lightbox-icon-btn"
          data-ink-action="open-storyboard"
          title="编为分镜"
          @click="handleOpenStoryboard"
        >
          <SvgIcon name="layout" :size="15" />
          <span>编为分镜</span>
        </button>

        <button
          v-if="charBindOptions.length > 0"
          type="button"
          class="ink-lightbox-icon-btn"
          :class="{ 'ink-lightbox-icon-btn--active': drawerOpen && bindMode === 'char-ref' }"
          data-ink-action="open-bind-char-ref"
          title="设为角色参考图"
          @click="openBindCharRef(true)"
        >
          <SvgIcon name="target" :size="15" />
          <span>角色参考</span>
        </button>

        <button
          v-if="isHistoryMode && currentHistoryEntry"
          type="button"
          class="ink-lightbox-icon-btn"
          :class="{ 'ink-lightbox-icon-btn--starred': currentHistoryEntry.starred }"
          data-ink-action="toggle-star"
          :title="currentHistoryEntry.starred ? '取消收藏' : '收藏'"
          :aria-label="currentHistoryEntry.starred ? '取消收藏' : '收藏'"
          @click="handleToggleStar"
        >
          <SvgIcon :name="currentHistoryEntry.starred ? 'star-filled' : 'star'" :size="15" />
        </button>

        <button
          v-if="isHistoryMode && canLocateFloor"
          type="button"
          class="ink-lightbox-icon-btn"
          data-ink-action="locate-floor"
          title="定位原楼层"
          @click="handleLocateFloor"
        >
          <SvgIcon name="external-link" :size="14" />
          <span>定位楼层</span>
        </button>

        <button
          type="button"
          class="ink-lightbox-icon-btn"
          :class="{ 'ink-lightbox-icon-btn--active': drawerOpen }"
          data-ink-action="toggle-drawer"
          :aria-expanded="drawerOpen ? 'true' : 'false'"
          title="参数与提示词"
          @click="drawerOpen = !drawerOpen"
        >
          <SvgIcon name="info" :size="15" />
          <span>参数</span>
        </button>

        <button
          type="button"
          class="ink-lightbox-icon-btn"
          data-ink-action="download"
          title="下载原图"
          aria-label="下载原图"
          @click="downloadOriginal"
        >
          <SvgIcon name="download" :size="15" />
        </button>

        <button
          v-if="isHistoryMode"
          type="button"
          class="ink-lightbox-icon-btn ink-lightbox-icon-btn--danger"
          data-ink-action="delete-history"
          title="删除记录"
          aria-label="删除记录"
          @click="handleDeleteHistory"
        >
          <SvgIcon name="trash" :size="15" />
        </button>

        <button
          type="button"
          class="ink-lightbox-icon-btn"
          data-ink-action="close"
          title="关闭 (Esc)"
          aria-label="关闭灯箱"
          @click="closeLightbox"
        >
          <SvgIcon name="close" :size="16" />
        </button>
      </div>
    </header>

    <!-- Main Stage + Snapshot Drawer -->
    <div class="ink-lightbox-main">
      <div
        class="ink-lightbox-stage"
        data-ink-lightbox-stage
        @click="handleBackdropClick"
        @touchstart.passive="handleTouchStart"
        @touchend.passive="handleTouchEnd"
      >
        <!-- Split-Curtain Candidate Compare Mode -->
        <template v-if="compareActive && leftCandidate && rightCandidate">
          <div class="ink-lightbox-compare" data-ink-lightbox-compare @click.stop>
            <div
              ref="compareFrameRef"
              class="ink-lightbox-compare-frame"
              data-ink-compare-frame
              @pointerdown="startCurtainPointerDrag"
              @lostpointercapture="handleCurtainLostPointerCapture"
              @touchstart.passive="startCurtainTouchDrag"
            >
              <!-- Base layer: Right candidate (full) -->
              <img
                class="ink-lightbox-compare-img ink-lightbox-compare-img--right"
                :src="rightCandidate.path"
                :alt="`对比右图 #${rightIndex + 1}`"
                draggable="false"
                data-ink-compare-right-img
              />

              <!-- Clipped top layer: Left candidate -->
              <img
                class="ink-lightbox-compare-img ink-lightbox-compare-img--left"
                :src="leftCandidate.path"
                :alt="`对比左图 #${leftIndex + 1}`"
                :style="leftClipStyle"
                draggable="false"
                data-ink-compare-left-img
              />

              <!-- Corner Candidate Labels -->
              <span class="ink-lightbox-compare-tag ink-lightbox-compare-tag--left">
                左 · #{{ leftIndex + 1 }}
                <template v-if="lightboxState.annotation?.selectedCandidateId === leftCandidate.id">
                  · 当前采用
                </template>
              </span>
              <span class="ink-lightbox-compare-tag ink-lightbox-compare-tag--right">
                右 · #{{ rightIndex + 1 }}
                <template v-if="leftCandidate.lineage?.parentCandidateId === rightCandidate.id">
                  · 父候选
                </template>
                <template
                  v-else-if="lightboxState.annotation?.selectedCandidateId === rightCandidate.id"
                >
                  · 当前采用
                </template>
              </span>

              <!-- Vertical Gold-Tea Curtain Divider & Handle -->
              <div
                class="ink-lightbox-compare-divider"
                :style="{ left: `${splitPos}%` }"
                role="slider"
                tabindex="0"
                aria-label="拉帘对比分隔线"
                :aria-valuenow="Math.round(splitPos)"
                aria-valuemin="0"
                aria-valuemax="100"
                data-ink-compare-handle
                data-ink-split-slider
                @pointerdown="startCurtainPointerDrag"
                @lostpointercapture="handleCurtainLostPointerCapture"
                @touchstart.passive="startCurtainTouchDrag"
                @keydown="handleCurtainHandleKeydown"
              >
                <span class="ink-lightbox-compare-knob" aria-hidden="true">
                  <SvgIcon name="chevron-left" :size="12" />
                  <SvgIcon name="chevron-right" :size="12" />
                </span>
              </div>
            </div>

            <!-- Floating Bottom Compare Control Bar -->
            <div class="ink-lightbox-compare-bar" data-ink-compare-bar>
              <div class="ink-lightbox-compare-side">
                <span class="ink-lightbox-compare-side-label">左图</span>
                <div class="ink-lightbox-compare-stepper">
                  <button
                    type="button"
                    class="ink-lightbox-compare-step-btn"
                    title="左图上一张"
                    aria-label="左图上一张"
                    data-ink-action="compare-left-prev"
                    @click="stepCompareSide('left', -1)"
                  >
                    <SvgIcon name="chevron-left" :size="14" />
                  </button>
                  <span class="ink-lightbox-compare-num" data-ink-compare-left-index>
                    #{{ leftIndex + 1 }}
                  </span>
                  <button
                    type="button"
                    class="ink-lightbox-compare-step-btn"
                    title="左图下一张"
                    aria-label="左图下一张"
                    data-ink-action="compare-left-next"
                    @click="stepCompareSide('left', 1)"
                  >
                    <SvgIcon name="chevron-right" :size="14" />
                  </button>
                </div>
                <InkButton
                  variant="primary"
                  size="sm"
                  data-ink-action="adopt-left"
                  @click="adoptCompareCandidate('left')"
                >
                  <SvgIcon name="check" :size="13" />
                  <span>采用左图</span>
                </InkButton>
              </div>

              <button
                type="button"
                class="ink-lightbox-compare-pct"
                title="重置拉帘至 50%（支持 [ / ] 或 Shift+←/→ 微调）"
                data-ink-compare-pct
                @click="splitPos = 50"
              >
                {{ Math.round(splitPos) }}%
              </button>

              <div class="ink-lightbox-compare-side">
                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="adopt-right"
                  @click="adoptCompareCandidate('right')"
                >
                  <SvgIcon name="check" :size="13" />
                  <span>采用右图</span>
                </InkButton>
                <div class="ink-lightbox-compare-stepper">
                  <button
                    type="button"
                    class="ink-lightbox-compare-step-btn"
                    title="右图上一张"
                    aria-label="右图上一张"
                    data-ink-action="compare-right-prev"
                    @click="stepCompareSide('right', -1)"
                  >
                    <SvgIcon name="chevron-left" :size="14" />
                  </button>
                  <span class="ink-lightbox-compare-num" data-ink-compare-right-index>
                    #{{ rightIndex + 1 }}
                  </span>
                  <button
                    type="button"
                    class="ink-lightbox-compare-step-btn"
                    title="右图下一张"
                    aria-label="右图下一张"
                    data-ink-action="compare-right-next"
                    @click="stepCompareSide('right', 1)"
                  >
                    <SvgIcon name="chevron-right" :size="14" />
                  </button>
                </div>
                <span class="ink-lightbox-compare-side-label">右图</span>
              </div>
            </div>
          </div>
        </template>

        <!-- Single Image Stage -->
        <template v-else>
          <button
            v-if="hasMultiple"
            type="button"
            class="ink-lightbox-nav ink-lightbox-nav--prev"
            data-ink-action="prev"
            title="上一张 (←)"
            aria-label="上一张"
            @click.stop="stepLightboxCandidate(-1)"
          >
            <SvgIcon name="chevron-left" :size="20" />
          </button>

          <img
            v-if="!imageBroken"
            class="ink-lightbox-img"
            :src="currentItem.path"
            :alt="currentItem.quote || '插图预览'"
            @error="imageBroken = true"
          />
          <div v-else class="ink-lightbox-broken" data-ink-lightbox-broken>
            <SvgIcon name="image" :size="32" />
            <span>原图已移除或无法加载</span>
          </div>

          <button
            v-if="hasMultiple"
            type="button"
            class="ink-lightbox-nav ink-lightbox-nav--next"
            data-ink-action="next"
            title="下一张 (→)"
            aria-label="下一张"
            @click.stop="stepLightboxCandidate(1)"
          >
            <SvgIcon name="chevron-right" :size="20" />
          </button>
        </template>
      </div>

      <!-- Generation Params & Prompt Drawer -->
      <aside
        v-if="drawerOpen"
        class="ink-lightbox-drawer"
        aria-label="生成参数与提示词"
        data-ink-lightbox-drawer
      >
        <div class="ink-lightbox-drawer-head">
          <h3 class="ink-lightbox-drawer-title">生成参数与提示词</h3>
          <InkButton
            variant="ghost"
            size="sm"
            icon-only
            aria-label="收起参数栏"
            @click="drawerOpen = false"
          >
            <SvgIcon name="close" :size="15" />
          </InkButton>
        </div>

        <div class="ink-lightbox-drawer-body">
          <!-- Meta Grid -->
          <div class="ink-lightbox-meta-grid">
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">后端</span>
              <span class="ink-lightbox-meta-value">
                {{ formatBackendLabel(currentItem.backendType) }}
              </span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">模型方案</span>
              <span class="ink-lightbox-meta-value" :title="currentItem.profileName">
                {{ currentItem.profileName }}
              </span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">模型 / 工作流</span>
              <span class="ink-lightbox-meta-value" :title="formattedModelOrWorkflow">
                {{ formattedModelOrWorkflow }}
              </span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">画风预设</span>
              <span class="ink-lightbox-meta-value" :title="currentItem.stylePresetName">
                {{ currentItem.stylePresetName }}
              </span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">尺寸</span>
              <span class="ink-lightbox-meta-value">{{ dimensionsText }}</span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">Seed</span>
              <div class="ink-lightbox-seed-row">
                <span class="ink-lightbox-meta-value">{{ seedText }}</span>
                <button
                  v-if="currentItem.seed !== undefined"
                  type="button"
                  class="ink-lightbox-mini-btn"
                  data-ink-action="copy-seed"
                  title="复制 Seed"
                  aria-label="复制 Seed"
                  @click="copySeed"
                >
                  <SvgIcon name="copy" :size="12" />
                </button>
              </div>
            </div>
            <div v-if="durationText" class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">耗时</span>
              <span class="ink-lightbox-meta-value">{{ durationText }}</span>
            </div>
            <div v-if="createdAtText" class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">生成时间</span>
              <span class="ink-lightbox-meta-value">{{ createdAtText }}</span>
            </div>
          </div>

          <!-- NAI Sampling Params Chips -->
          <div v-if="naiParams" class="ink-lightbox-params-section" data-ink-nai-params-snapshot>
            <span class="ink-card-preview-label">采样参数</span>
            <div class="ink-lightbox-param-chips">
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">Steps</span>
                <span class="ink-param-chip-v">{{ naiParams.steps }}</span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">CFG</span>
                <span class="ink-param-chip-v">{{ naiParams.scale }}</span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">Rescale</span>
                <span class="ink-param-chip-v">{{ naiParams.cfgRescale }}</span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">Sampler</span>
                <span class="ink-param-chip-v">{{ naiParams.sampler }}</span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">Schedule</span>
                <span class="ink-param-chip-v">{{ naiParams.noiseSchedule }}</span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">角色分栏</span>
                <span class="ink-param-chip-v">{{ naiParams.useCharCaptions ? '开启' : '关闭' }}</span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">角色坐标</span>
                <span class="ink-param-chip-v">{{ naiParams.useCoords ? '开启' : '关闭' }}</span>
              </span>
              <span
                v-if="!naiParams.model?.startsWith('nai-diffusion-5-') || naiParams.varietyBoost"
                class="ink-param-chip"
              >
                <span class="ink-param-chip-k">Variety+</span>
                <span class="ink-param-chip-v">{{ naiParams.varietyBoost ? '开启' : '关闭' }}</span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">Decrisper</span>
                <span class="ink-param-chip-v">{{ naiParams.decrisper ? '开启' : '关闭' }}</span>
              </span>
              <span
                v-if="!naiParams.model?.startsWith('nai-diffusion-5-') || naiParams.legacyUc"
                class="ink-param-chip"
              >
                <span class="ink-param-chip-k">Legacy UC</span>
                <span class="ink-param-chip-v">{{ naiParams.legacyUc ? '开启' : '关闭' }}</span>
              </span>
            </div>
          </div>

          <!-- OpenAI Image Params Chips -->
          <div
            v-if="openaiParams"
            class="ink-lightbox-params-section"
            data-ink-openai-params-snapshot
          >
            <span class="ink-card-preview-label">OpenAI 兼容参数</span>
            <div class="ink-lightbox-param-chips">
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">接口协议</span>
                <span class="ink-param-chip-v">
                  {{ openaiParams.apiMode === 'chat' ? 'Chat 生图' : 'Images API' }}
                </span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">画幅方式</span>
                <span class="ink-param-chip-v">
                  {{ formatOpenAiSizeParam(openaiParams.sizeParam) }}
                </span>
              </span>
              <span v-if="openaiParams.quality" class="ink-param-chip">
                <span class="ink-param-chip-k">画质</span>
                <span class="ink-param-chip-v">{{ openaiParams.quality }}</span>
              </span>
            </div>
          </div>

          <!-- ComfyUI Workflow JSON (Collapsible) -->
          <div
            v-if="comfyWorkflowInfo"
            class="ink-card-preview-box ink-lightbox-workflow-box"
            data-ink-workflow-section
          >
            <div class="ink-lightbox-workflow-head">
              <button
                type="button"
                class="ink-card-preview-toggle"
                :aria-expanded="workflowOpen ? 'true' : 'false'"
                data-ink-action="toggle-workflow"
                @click="workflowOpen = !workflowOpen"
              >
                <span class="ink-card-preview-toggle-left">
                  <span>工作流 JSON</span>
                </span>
                <SvgIcon
                  name="chevron-down"
                  :size="14"
                  class="ink-card-preview-chevron"
                  :class="{ 'ink-card-preview-chevron--open': workflowOpen }"
                />
              </button>
              <InkButton
                variant="ghost"
                size="sm"
                class="ink-lightbox-workflow-copy"
                data-ink-action="copy-workflow"
                @click="copyWorkflowJson"
              >
                <SvgIcon name="copy" :size="12" />
                <span>复制工作流</span>
              </InkButton>
            </div>
            <div v-if="workflowOpen" class="ink-card-preview-body" data-ink-workflow-body>
              <pre class="ink-card-preview-code ink-lightbox-workflow-code">{{
                comfyWorkflowInfo.formatted
              }}</pre>
            </div>
          </div>

          <!-- Candidate Lineage & Frozen Visual Facts -->
          <div
            v-if="currentItem.lineage"
            class="ink-lightbox-lineage"
            data-ink-lightbox-lineage
          >
            <span class="ink-card-preview-label">候选谱系与视觉事实</span>
            <div class="ink-lightbox-lineage-row">
              <span class="ink-card-badge ink-card-badge--accent">
                <SvgIcon name="git-branch" :size="12" />
                <span v-if="currentItem.lineage.parentCandidateId">
                  源自历史候选微调 · {{ formatLineageOperation(currentItem.lineage.operation) }}
                  <template v-if="parentCandidateIndex >= 0">
                    （#{{ parentCandidateIndex + 1 }}）
                  </template>
                </span>
                <span v-else>
                  {{ formatLineageOperation(currentItem.lineage.operation) }}
                </span>
              </span>
              <InkButton
                v-if="
                  currentItem.lineage.parentCandidateId &&
                  parentCandidateIndex >= 0 &&
                  canCompare
                "
                variant="ghost"
                size="sm"
                data-ink-action="compare-with-parent"
                @click="compareWithParent(currentItem.lineage.parentCandidateId!)"
              >
                <SvgIcon name="columns" :size="12" />
                <span>对照父图</span>
              </InkButton>
            </div>

            <div
              v-if="currentItem.lineage.usedFacts && currentItem.lineage.usedFacts.length > 0"
              class="ink-lightbox-facts"
              data-ink-lightbox-used-facts
            >
              <span
                v-for="(fact, idx) in currentItem.lineage.usedFacts"
                :key="`${fact.factId}-${idx}`"
                class="ink-lightbox-fact-chip"
                :title="fact.sourceQuote || undefined"
              >
                <span class="ink-lightbox-fact-k">{{ fact.entityLabel }}·{{ formatFactField(fact.field, fact.category) }}：</span><span class="ink-lightbox-fact-v">{{ fact.value }}</span>
                <span v-if="fact.sourceMessageId !== undefined" class="ink-lightbox-fact-floor">
                  (第 {{ fact.sourceMessageId }} 楼)
                </span>
              </span>
            </div>
          </div>

          <!-- Critique Summary Snapshot -->
          <div
            v-if="currentItem.critique"
            class="ink-lightbox-critique"
            data-ink-lightbox-critique
          >
            <div class="ink-lightbox-critique-head">
              <span class="ink-card-preview-label">视觉质检摘要</span>
              <span class="ink-card-badge">
                {{ currentItem.critique.source === 'vision' ? 'AI 视觉质检' : '人工核查' }}
              </span>
            </div>
            <div class="ink-lightbox-param-chips">
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">关键事实符合率</span>
                <span class="ink-param-chip-v">
                  {{ Math.round(currentItem.critique.passRate * 100) }}%
                </span>
              </span>
              <span class="ink-param-chip">
                <span class="ink-param-chip-k">可判断覆盖率</span>
                <span class="ink-param-chip-v">
                  {{ Math.round(currentItem.critique.coverageRate * 100) }}%
                </span>
              </span>
              <span v-if="critiqueCounts" class="ink-param-chip">
                <span class="ink-param-chip-k">明细</span>
                <span class="ink-param-chip-v">
                  符合 {{ critiqueCounts.pass }} · 穿帮 {{ critiqueCounts.fail }} · 不可见
                  {{ critiqueCounts.notVisible }}
                </span>
              </span>
            </div>
          </div>

          <!-- Quick Bind Actions (Cover / Avatar / Reference) -->
          <div class="ink-lightbox-bind-section">
            <div class="ink-lightbox-bind-bar">
              <InkButton
                v-if="settings.profiles.length > 0"
                variant="secondary"
                size="sm"
                data-ink-action="set-profile-cover"
                @click="openBindProfile"
              >
                <SvgIcon name="layers" :size="13" />
                <span>设为方案预览</span>
              </InkButton>
              <InkButton
                v-if="charBindOptions.length > 0"
                variant="secondary"
                size="sm"
                data-ink-action="open-bind-char"
                @click="openBindChar"
              >
                <SvgIcon name="user" :size="13" />
                <span>设为角色头像</span>
              </InkButton>
              <InkButton
                v-if="charBindOptions.length > 0"
                variant="secondary"
                size="sm"
                data-ink-action="drawer-bind-char-ref"
                @click="openBindCharRef(false)"
              >
                <SvgIcon name="target" :size="13" />
                <span>设为角色参考图</span>
              </InkButton>
            </div>

            <div
              v-if="bindMode === 'profile'"
              class="ink-lightbox-bind-panel"
              data-ink-bind-panel="profile"
            >
              <InkSelect
                v-model="selectedBindProfileId"
                size="sm"
                :options="profileBindOptions"
                placeholder="选择模型方案"
                data-ink-select="lightbox-cover-profile"
              />
              <div class="ink-lightbox-bind-panel-actions">
                <InkButton variant="ghost" size="sm" @click="bindMode = null">取消</InkButton>
                <InkButton
                  variant="primary"
                  size="sm"
                  data-ink-action="confirm-set-profile-cover"
                  @click="confirmBindProfile"
                >
                  确认
                </InkButton>
              </div>
            </div>

            <div
              v-else-if="bindMode === 'char'"
              class="ink-lightbox-bind-panel"
              data-ink-bind-panel="char"
            >
              <InkSelect
                v-model="selectedBindCharKey"
                size="sm"
                :options="charBindOptions"
                placeholder="选择角色卡"
              />
              <div class="ink-lightbox-bind-panel-actions">
                <InkButton variant="ghost" size="sm" @click="bindMode = null">取消</InkButton>
                <InkButton
                  variant="primary"
                  size="sm"
                  data-ink-action="confirm-bind-char"
                  @click="confirmBindChar"
                >
                  确认
                </InkButton>
              </div>
            </div>

            <div
              v-else-if="bindMode === 'char-ref'"
              class="ink-lightbox-bind-panel"
              data-ink-bind-panel="char-ref"
            >
              <InkSelect
                v-model="selectedBindCharKey"
                size="sm"
                :options="charBindOptions"
                placeholder="选择角色卡（写入参考图）"
              />
              <div class="ink-lightbox-bind-panel-actions">
                <InkButton variant="ghost" size="sm" @click="bindMode = null">取消</InkButton>
                <InkButton
                  variant="primary"
                  size="sm"
                  data-ink-action="confirm-bind-char-ref"
                  @click="confirmBindCharRef"
                >
                  确认设为参考图
                </InkButton>
              </div>
            </div>
          </div>

          <!-- Quote -->
          <div v-if="currentItem.quote" class="ink-lightbox-quote-block">
            <span class="ink-card-preview-label">触发原句</span>
            <blockquote class="ink-lightbox-quote-body">{{ currentItem.quote }}</blockquote>
          </div>

          <!-- Layered Prompts -->
          <div class="ink-card-preview-section">
            <span class="ink-card-preview-label">Positive</span>
            <pre class="ink-card-preview-code">{{
              currentItem.finalPromptSnapshot.positive || '（空）'
            }}</pre>
          </div>

          <div
            v-if="
              currentItem.finalPromptSnapshot.nl !== undefined &&
              currentItem.finalPromptSnapshot.nl !== ''
            "
            class="ink-card-preview-section"
          >
            <span class="ink-card-preview-label">NL</span>
            <pre class="ink-card-preview-code">{{ currentItem.finalPromptSnapshot.nl }}</pre>
          </div>

          <div class="ink-card-preview-section">
            <span class="ink-card-preview-label">Negative</span>
            <pre class="ink-card-preview-code">{{
              currentItem.finalPromptSnapshot.negative || '（空）'
            }}</pre>
          </div>

          <div
            v-if="
              currentItem.finalPromptSnapshot.charCaptions &&
              currentItem.finalPromptSnapshot.charCaptions.length > 0
            "
            class="ink-card-preview-section"
          >
            <span class="ink-card-preview-label">
              角色分栏 ({{ currentItem.finalPromptSnapshot.charCaptions.length }})
            </span>
            <pre
              v-for="(cap, idx) in currentItem.finalPromptSnapshot.charCaptions"
              :key="idx"
              class="ink-card-preview-code"
            >#{{ idx + 1 }} + {{ cap.positive || '（空）' }}{{ cap.negative ? `\n    - ${cap.negative}` : '' }}</pre>
          </div>
        </div>

        <div class="ink-lightbox-drawer-foot">
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="copy-prompt"
            @click="copyPromptSnapshot"
          >
            <SvgIcon name="copy" :size="13" />
            <span>复制提示词</span>
          </InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="drawer-download"
            @click="downloadOriginal"
          >
            <SvgIcon name="download" :size="13" />
            <span>下载原图</span>
          </InkButton>
        </div>
      </aside>
    </div>
  </div>
</template>
