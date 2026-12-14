<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import { renderStoryboardSvg, storyboardImageSize } from '../core/storyboard';
import type {
  AnnotationTargetKey,
  ImageDimensions,
  SentenceAnnotation,
  StoryboardPage,
} from '../core/types';
import { lightboxState, openLightbox } from '../floor/lightboxState';
import { getChatId, tryGetStContext } from '../st/context';
import { getMessageBucket, getMessageInkframe, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import { onFloorRefresh } from '../state/pipeline';
import { activeChatIdRef } from '../state/settings';
import { activeConfirmRef } from './components/confirmState';
import { InkButton, SvgIcon, useToast } from './components';
import { isImeComposing, resolvedThemeRef } from './shadow';
import {
  closeComicViewerModal,
  comicViewerState,
  openStoryboardModal,
  type ComicViewerPayload,
} from './studioState';

type ViewerZoomMode = 'fit' | '100' | '150';

interface ComicViewerSession {
  chatId: string;
  messageId: number;
  messageRef: STMessage;
  messageUid?: string;
  swipeId: string;
  swipeUid?: string;
  pageId: string;
}

const ZOOM_OPTIONS: ReadonlyArray<{ value: ViewerZoomMode; label: string }> = [
  { value: 'fit', label: '适应' },
  { value: '100', label: '100%' },
  { value: '150', label: '150%' },
];

const toast = useToast();

let detachFloorRefresh: (() => void) | null = null;
const bucketRevision = ref(0);
const activeSession = ref<ComicViewerSession | null>(null);
const zoomMode = ref<ViewerZoomMode>('fit');
const stageTheme = ref<'paper' | 'ink'>('paper');

function isSessionStillLive(session: ComicViewerSession | null): boolean {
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
  return Boolean(bucket?.storyboards?.some((item) => item.id === session.pageId));
}

function invalidateSession(message: string): void {
  activeSession.value = null;
  closeComicViewerModal();
  toast.warning(message);
}

function initializeFromPayload(payload: ComicViewerPayload): void {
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
    closeComicViewerModal();
    toast.warning('原楼层或漫画页已变更，无法打开阅读器');
    return;
  }

  const rawMsg = toRaw(msg);
  const bucket = getMessageBucket(rawMsg, payload.swipeId);
  const targetExists = Boolean(bucket?.storyboards?.some((item) => item.id === payload.pageId));
  if (!targetExists) {
    activeSession.value = null;
    closeComicViewerModal();
    toast.warning('原楼层或漫画页已变更，无法打开阅读器');
    return;
  }

  activeSession.value = {
    chatId,
    messageId: payload.messageId,
    messageRef: rawMsg,
    messageUid: getMessageInkframe(rawMsg)?.messageUid,
    swipeId: payload.swipeId,
    swipeUid: bucket?.swipeUid,
    pageId: payload.pageId,
  };
  zoomMode.value = 'fit';
  stageTheme.value = resolvedThemeRef.value === 'dark' ? 'ink' : 'paper';
  bucketRevision.value += 1;
}

function handleWindowKeydown(event: KeyboardEvent): void {
  if (!comicViewerState.open) return;
  if (activeConfirmRef.value || lightboxState.open) return;
  if (isImeComposing(event)) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeComicViewerModal();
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
  () => [comicViewerState.open, comicViewerState.payload] as const,
  ([isOpen, payload]) => {
    if (isOpen && payload) {
      initializeFromPayload(payload);
      if (comicViewerState.open) {
        attachKeyListener();
      }
    } else if (!isOpen) {
      activeSession.value = null;
      detachKeyListener();
    }
  },
  { immediate: true },
);

onMounted(() => {
  detachFloorRefresh = onFloorRefresh(() => {
    if (!comicViewerState.open || !activeSession.value) return;
    if (!isSessionStillLive(activeSession.value)) {
      invalidateSession('原楼层或漫画页已变更，阅读器已自动关闭');
      return;
    }
    bucketRevision.value += 1;
  });
});

onBeforeUnmount(() => {
  detachFloorRefresh?.();
  detachFloorRefresh = null;
  detachKeyListener();
});

watch(activeChatIdRef, (nextChatId) => {
  if (!comicViewerState.open || !activeSession.value) return;
  if (
    (nextChatId && nextChatId !== activeSession.value.chatId) ||
    !isSessionStillLive(activeSession.value)
  ) {
    invalidateSession('当前聊天已切换，阅读器已自动关闭');
  }
});

const currentBucket = computed(() => {
  void bucketRevision.value;
  const session = activeSession.value;
  if (!session) return undefined;
  return getMessageBucket(session.messageRef, session.swipeId);
});

const floorAnnotations = computed<SentenceAnnotation[]>(() => {
  void bucketRevision.value;
  return [...(currentBucket.value?.annotations ?? [])];
});

const currentPage = computed<StoryboardPage | null>(() => {
  void bucketRevision.value;
  const session = activeSession.value;
  if (!session) return null;
  return currentBucket.value?.storyboards?.find((item) => item.id === session.pageId) ?? null;
});

const imageSizesMap = computed<Record<string, ImageDimensions>>(() => {
  const map: Record<string, ImageDimensions> = {};
  for (const ann of floorAnnotations.value) {
    for (const cand of ann.candidates) {
      if (!cand.path || map[cand.path]) continue;
      const size = storyboardImageSize(cand);
      if (size) map[cand.path] = size;
    }
  }
  for (const panel of currentPage.value?.panels ?? []) {
    if (!panel.imagePath || map[panel.imagePath]) continue;
    const size = storyboardImageSize(panel.imageSize);
    if (size) map[panel.imagePath] = size;
  }
  return map;
});

const pageSvg = computed<string>(() => {
  const page = currentPage.value;
  if (!page) return '';
  return renderStoryboardSvg(page, {
    theme: stageTheme.value,
    imageSizes: imageSizesMap.value,
  });
});

const hasAnyPanelImage = computed<boolean>(() =>
  Boolean(currentPage.value?.panels.some((panel) => Boolean(panel.imagePath))),
);

function handleBackdropClick(event: MouseEvent): void {
  if (event.target === event.currentTarget) {
    closeComicViewerModal();
  }
}

function handleOpenStoryboard(): void {
  const session = activeSession.value;
  const page = currentPage.value;
  if (!session || !page) return;
  const payload = {
    chatId: session.chatId,
    messageId: session.messageId,
    swipeId: session.swipeId,
    pageId: page.id,
  };
  closeComicViewerModal();
  openStoryboardModal(payload);
}

function handleStageClick(event: MouseEvent): void {
  const target = event.target as Element | null;
  const panelGroup = target?.closest?.('[data-panel-index]');
  if (!panelGroup || !currentPage.value || !activeSession.value) return;
  const idx = Number(panelGroup.getAttribute('data-panel-index'));
  if (!Number.isSafeInteger(idx) || idx < 0 || idx >= currentPage.value.panels.length) return;
  const panel = currentPage.value.panels[idx];
  if (!panel?.imagePath || !panel.annotationId) return;

  const ann = floorAnnotations.value.find((item) => item.id === panel.annotationId);
  if (!ann || ann.candidates.length === 0) return;

  const resolvedCandidateId =
    (panel.candidateId && ann.candidates.some((c) => c.id === panel.candidateId)
      ? panel.candidateId
      : null) ??
    ann.candidates.find((c) => c.path === panel.imagePath)?.id ??
    ann.selectedCandidateId;

  const lightboxTarget: AnnotationTargetKey = {
    chatId: activeSession.value.chatId,
    messageId: activeSession.value.messageId,
    swipeId: activeSession.value.swipeId,
    annotationId: ann.id,
  };
  openLightbox(
    JSON.parse(JSON.stringify(ann)) as SentenceAnnotation,
    resolvedCandidateId,
    lightboxTarget,
  );
}
</script>

<template>
  <div
    v-if="comicViewerState.open && currentPage && activeSession"
    class="ink-cv-backdrop"
    role="dialog"
    aria-modal="true"
    :aria-label="`${currentPage.title || '漫画分镜页'} 全屏阅读`"
    data-ink-comic-viewer
    @click="handleBackdropClick"
  >
    <!-- Top Floating Reader Bar -->
    <header class="ink-cv-topbar">
      <div class="ink-cv-title-wrap">
        <span class="ink-cv-title-icon" aria-hidden="true">
          <SvgIcon name="layout" :size="16" />
        </span>
        <h2 class="ink-cv-title" :title="currentPage.title || '漫画分镜页'">
          {{ currentPage.title || '漫画分镜页' }}
        </h2>
        <span class="ink-cv-count-pill">
          {{ currentPage.panels.length }} 格
        </span>
      </div>

      <div class="ink-cv-controls">
        <!-- Zoom Toggle -->
        <div class="ink-cv-segmented" role="radiogroup" aria-label="缩放比例">
          <button
            v-for="opt in ZOOM_OPTIONS"
            :key="opt.value"
            type="button"
            class="ink-cv-seg-btn"
            :class="{ 'ink-cv-seg-btn--active': zoomMode === opt.value }"
            :aria-pressed="zoomMode === opt.value ? 'true' : 'false'"
            :data-ink-cv-zoom="opt.value"
            @click="zoomMode = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>

        <!-- Stage Paper / Ink Theme Toggle -->
        <div class="ink-cv-segmented" role="radiogroup" aria-label="画页底色">
          <button
            type="button"
            class="ink-cv-seg-btn"
            :class="{ 'ink-cv-seg-btn--active': stageTheme === 'paper' }"
            :aria-pressed="stageTheme === 'paper' ? 'true' : 'false'"
            data-ink-cv-theme="paper"
            @click="stageTheme = 'paper'"
          >
            暖纸
          </button>
          <button
            type="button"
            class="ink-cv-seg-btn"
            :class="{ 'ink-cv-seg-btn--active': stageTheme === 'ink' }"
            :aria-pressed="stageTheme === 'ink' ? 'true' : 'false'"
            data-ink-cv-theme="ink"
            @click="stageTheme = 'ink'"
          >
            暗墨
          </button>
        </div>

        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="cv-open-storyboard"
          @click="handleOpenStoryboard"
        >
          <SvgIcon name="layout" :size="13" />
          <span>打开工坊</span>
        </InkButton>

        <button
          type="button"
          class="ink-lightbox-icon-btn"
          title="关闭阅读器 (Esc)"
          aria-label="关闭阅读器"
          data-ink-action="cv-close"
          @click="closeComicViewerModal()"
        >
          <SvgIcon name="close" :size="16" />
        </button>
      </div>
    </header>

    <!-- Scrollable Fullscreen SVG Canvas -->
    <div class="ink-cv-stage-scroll" @click="handleBackdropClick">
      <div
        class="ink-cv-svg-wrap"
        :class="`ink-cv-svg-wrap--${zoomMode}`"
        data-ink-cv-stage
        @click.stop="handleStageClick"
        v-html="pageSvg"
      />
    </div>

    <!-- Subtle Bottom Interaction Hint -->
    <footer class="ink-cv-footer">
      <span class="ink-cv-hint">
        {{
          hasAnyPanelImage
            ? '点击任意已出图画格可放大查看单格原图'
            : '当前漫画页暂无已出图画格，可点击上方「打开工坊」生成'
        }}
      </span>
    </footer>
  </div>
</template>
