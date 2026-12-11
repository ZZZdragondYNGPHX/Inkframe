<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  BackendType,
  FinalPromptSnapshot,
  GenerationParamsSnapshot,
  ImageHistoryEntry,
} from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerImagePath } from '../st/files';
import {
  deleteImageHistoryEntry,
  toggleImageHistoryStar,
} from '../state/imageHistory';
import { activeChatIdRef, chatSettings, settings } from '../state/settings';
import { isImeComposing } from '../ui/shadow';
import { activeConfirmRef } from '../ui/components/confirmState';
import {
  InkButton,
  InkSelect,
  SvgIcon,
  useConfirm,
  useToast,
  type InkSelectOption,
} from '../ui/components';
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
  stepLightboxCandidate,
} from './lightboxState';

const toast = useToast();
const { confirm } = useConfirm();

const drawerOpen = ref(false);
const workflowOpen = ref(false);
const imageBroken = ref(false);
const touchStart = ref<{ x: number; y: number } | null>(null);
const bindMode = ref<'style' | 'char' | null>(null);
const selectedBindStyleId = ref('');
const selectedBindCharKey = ref('');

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
    quote: annotation.anchor.exact,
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
  };
});

const hasMultiple = computed(() => totalCount.value > 1);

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

const styleBindOptions = computed<InkSelectOption<string>[]>(() =>
  settings.stylePresets.map((preset) => ({
    value: preset.id,
    label: preset.name,
    thumbnail: preset.coverImage,
  })),
);

const charBindOptions = computed<InkSelectOption<string>[]>(() => [
  ...settings.globalCharacters.map((card) => ({
    value: `global:${card.id}`,
    label: `@${card.name}`,
    thumbnail: card.avatarImage,
    group: '全局角色',
  })),
  ...chatSettings.characters.map((card) => ({
    value: `chat:${card.id}`,
    label: `@${card.name}`,
    thumbnail: card.avatarImage,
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
  link.download = item.path.split('/').pop() || `inkframe-${item.id}.png`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function openBindStyle(): void {
  if (bindMode.value === 'style') {
    bindMode.value = null;
    return;
  }
  if (settings.stylePresets.length === 0) {
    toast.warning('请先创建画风预设');
    return;
  }
  const preferredId = currentItem.value?.stylePresetId;
  selectedBindStyleId.value =
    (preferredId && settings.stylePresets.some((p) => p.id === preferredId) ? preferredId : null) ??
    settings.stylePresets[0]!.id;
  bindMode.value = 'style';
}

function confirmBindStyle(): void {
  const item = currentItem.value;
  if (!item) return;
  if (!isServerImagePath(item.path)) {
    toast.error('当前图片路径无效，无法设为封面');
    return;
  }
  const target = settings.stylePresets.find((p) => p.id === selectedBindStyleId.value);
  if (!target) {
    toast.warning('请选择目标画风预设');
    return;
  }
  const previous = target.coverImage;
  target.coverImage = item.path;
  if (!persistSettings(toast)) {
    target.coverImage = previous;
    return;
  }
  bindMode.value = null;
  toast.success(`已设为「${target.name}」封面`);
}

function openBindChar(): void {
  if (bindMode.value === 'char') {
    bindMode.value = null;
    return;
  }
  if (charBindOptions.value.length === 0) return;
  selectedBindCharKey.value = charBindOptions.value[0]!.value;
  bindMode.value = 'char';
}

async function confirmBindChar(): Promise<void> {
  const item = currentItem.value;
  if (!item) return;
  if (!isServerImagePath(item.path)) {
    toast.error('当前图片路径无效，无法设为头像');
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
  const previous = card.avatarImage;
  card.avatarImage = item.path;

  if (scope === 'chat') {
    const saved = await persistChatSettings(toast);
    if (!saved) {
      card.avatarImage = previous;
      return;
    }
  } else if (!persistSettings(toast)) {
    card.avatarImage = previous;
    return;
  }
  bindMode.value = null;
  toast.success(`已设为「@${card.name}」头像`);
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
  const touch = event.touches[0];
  if (!touch) return;
  touchStart.value = { x: touch.clientX, y: touch.clientY };
}

function handleTouchEnd(event: TouchEvent): void {
  if (!touchStart.value || !hasMultiple.value) {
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

function handleWindowKeydown(event: KeyboardEvent): void {
  if (activeConfirmRef.value) return;
  if (!lightboxState.open) return;
  if (isImeComposing(event)) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeLightbox();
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

onBeforeUnmount(() => {
  detachKeyListener();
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
                <span class="ink-param-chip-k">Variety+</span>
                <span class="ink-param-chip-v">{{ naiParams.varietyBoost ? '开启' : '关闭' }}</span>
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

          <!-- Quick Bind Actions (Cover / Avatar) -->
          <div class="ink-lightbox-bind-section">
            <div class="ink-lightbox-bind-bar">
              <InkButton
                v-if="settings.stylePresets.length > 0"
                variant="secondary"
                size="sm"
                data-ink-action="open-bind-style"
                @click="openBindStyle"
              >
                <SvgIcon name="palette" :size="13" />
                <span>设为画风封面</span>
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
            </div>

            <div
              v-if="bindMode === 'style'"
              class="ink-lightbox-bind-panel"
              data-ink-bind-panel="style"
            >
              <InkSelect
                v-model="selectedBindStyleId"
                size="sm"
                :options="styleBindOptions"
                placeholder="选择画风预设"
              />
              <div class="ink-lightbox-bind-panel-actions">
                <InkButton variant="ghost" size="sm" @click="bindMode = null">取消</InkButton>
                <InkButton
                  variant="primary"
                  size="sm"
                  data-ink-action="confirm-bind-style"
                  @click="confirmBindStyle"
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
