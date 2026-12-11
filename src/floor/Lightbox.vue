<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { ImageCandidate } from '../core/types';
import { isImeComposing } from '../ui/shadow';
import { InkButton, SvgIcon, useToast } from '../ui/components';
import { closeLightbox, lightboxState, stepLightboxCandidate } from './lightboxState';

const toast = useToast();
const drawerOpen = ref(false);
const touchStart = ref<{ x: number; y: number } | null>(null);

const candidates = computed<ImageCandidate[]>(() => lightboxState.annotation?.candidates ?? []);

const currentIndex = computed<number>(() => {
  if (candidates.value.length === 0) return -1;
  const idx = candidates.value.findIndex((item) => item.id === lightboxState.candidateId);
  return idx >= 0 ? idx : 0;
});

const currentCandidate = computed<ImageCandidate | null>(() => {
  if (currentIndex.value < 0) return null;
  return candidates.value[currentIndex.value] ?? null;
});

const hasMultiple = computed(() => candidates.value.length > 1);

const quoteText = computed(() => lightboxState.annotation?.anchor.exact ?? '');

const dimensionsText = computed(() => {
  const c = currentCandidate.value;
  if (!c || !c.width || !c.height) return '未记录';
  return `${c.width} × ${c.height}`;
});

const seedText = computed(() => {
  const seed = currentCandidate.value?.seed;
  return seed !== undefined ? String(seed) : '未记录';
});

function formatSnapshotForCopy(candidate: ImageCandidate): string {
  const snap = candidate.finalPromptSnapshot;
  const lines: string[] = [];
  if (snap.positive) lines.push(`[Positive]\n${snap.positive}`);
  if (snap.nl) lines.push(`[NL]\n${snap.nl}`);
  if (snap.negative) lines.push(`[Negative]\n${snap.negative}`);
  if (snap.charCaptions && snap.charCaptions.length > 0) {
    const charLines = snap.charCaptions.map((cap, i) => {
      const negPart = cap.negative ? `\n  - ${cap.negative}` : '';
      return `#${i + 1} + ${cap.positive}${negPart}`;
    });
    lines.push(`[CharCaptions]\n${charLines.join('\n')}`);
  }
  return lines.join('\n\n');
}

async function copyPromptSnapshot(): Promise<void> {
  const candidate = currentCandidate.value;
  if (!candidate) return;
  const text = formatSnapshotForCopy(candidate);
  if (!text) {
    toast.warning('当前候选没有可复制的提示词快照');
    return;
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      textarea.remove();
      if (!ok) throw new Error('copy command failed');
    } else {
      throw new Error('clipboard unavailable');
    }
    toast.success('已复制提示词快照');
  } catch {
    toast.error('复制失败，请手动选中文本复制');
  }
}

function downloadOriginal(): void {
  const candidate = currentCandidate.value;
  if (!candidate || typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = candidate.path;
  link.download = candidate.path.split('/').pop() || `inkframe-${candidate.id}.png`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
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
  () => lightboxState.open,
  (isOpen) => {
    if (isOpen) {
      drawerOpen.value = false;
      attachKeyListener();
    } else {
      drawerOpen.value = false;
      detachKeyListener();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  detachKeyListener();
});
</script>

<template>
  <div
    v-if="lightboxState.open && currentCandidate"
    class="ink-lightbox-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="插图全屏灯箱"
    data-ink-lightbox
  >
    <!-- Top Controls Bar -->
    <header class="ink-lightbox-topbar">
      <div class="ink-lightbox-title-wrap">
        <span class="ink-lightbox-counter" data-ink-lightbox-counter>
          {{ currentIndex + 1 }} / {{ candidates.length }}
        </span>
        <span v-if="quoteText" class="ink-lightbox-quote" :title="quoteText">
          {{ quoteText }}
        </span>
      </div>

      <div class="ink-lightbox-top-actions">
        <button
          type="button"
          class="ink-lightbox-icon-btn"
          :class="{ 'ink-lightbox-icon-btn--active': drawerOpen }"
          data-ink-action="toggle-drawer"
          :aria-expanded="drawerOpen ? 'true' : 'false'"
          title="参数与提示词快照"
          @click="drawerOpen = !drawerOpen"
        >
          <SvgIcon name="info" :size="15" />
          <span>参数快照</span>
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

    <!-- Main Stage + Optional Snapshot Drawer -->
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
          aria-label="上一张候选"
          @click.stop="stepLightboxCandidate(-1)"
        >
          <SvgIcon name="chevron-left" :size="20" />
        </button>

        <img
          class="ink-lightbox-img"
          :src="currentCandidate.path"
          :alt="quoteText || '插图预览'"
        />

        <button
          v-if="hasMultiple"
          type="button"
          class="ink-lightbox-nav ink-lightbox-nav--next"
          data-ink-action="next"
          title="下一张 (→)"
          aria-label="下一张候选"
          @click.stop="stepLightboxCandidate(1)"
        >
          <SvgIcon name="chevron-right" :size="20" />
        </button>
      </div>

      <!-- Prompt Snapshot & Generation Metadata Drawer -->
      <aside
        v-if="drawerOpen"
        class="ink-lightbox-drawer"
        aria-label="参数与提示词快照抽屉"
        data-ink-lightbox-drawer
      >
        <div class="ink-lightbox-drawer-head">
          <h3 class="ink-lightbox-drawer-title">参数与提示词快照</h3>
          <InkButton
            variant="ghost"
            size="sm"
            icon-only
            aria-label="收起快照抽屉"
            @click="drawerOpen = false"
          >
            <SvgIcon name="close" :size="15" />
          </InkButton>
        </div>

        <div class="ink-lightbox-drawer-body">
          <div class="ink-lightbox-meta-grid">
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">后端</span>
              <span class="ink-lightbox-meta-value">
                {{ currentCandidate.backendType === 'nai' ? 'NovelAI' : 'ComfyUI' }}
              </span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">模型 / 工作流</span>
              <span class="ink-lightbox-meta-value" :title="currentCandidate.modelOrWorkflow">
                {{ currentCandidate.modelOrWorkflow || '未记录' }}
              </span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">尺寸</span>
              <span class="ink-lightbox-meta-value">{{ dimensionsText }}</span>
            </div>
            <div class="ink-lightbox-meta-cell">
              <span class="ink-lightbox-meta-label">种子 (Seed)</span>
              <span class="ink-lightbox-meta-value">{{ seedText }}</span>
            </div>
          </div>

          <div class="ink-card-preview-section">
            <span class="ink-card-preview-label">Positive</span>
            <pre class="ink-card-preview-code">{{
              currentCandidate.finalPromptSnapshot.positive || '（空）'
            }}</pre>
          </div>

          <div
            v-if="
              currentCandidate.finalPromptSnapshot.nl !== undefined &&
              currentCandidate.finalPromptSnapshot.nl !== ''
            "
            class="ink-card-preview-section"
          >
            <span class="ink-card-preview-label">NL</span>
            <pre class="ink-card-preview-code">{{ currentCandidate.finalPromptSnapshot.nl }}</pre>
          </div>

          <div class="ink-card-preview-section">
            <span class="ink-card-preview-label">Negative</span>
            <pre class="ink-card-preview-code">{{
              currentCandidate.finalPromptSnapshot.negative || '（空）'
            }}</pre>
          </div>

          <div
            v-if="
              currentCandidate.finalPromptSnapshot.charCaptions &&
              currentCandidate.finalPromptSnapshot.charCaptions.length > 0
            "
            class="ink-card-preview-section"
          >
            <span class="ink-card-preview-label">
              角色分栏 (charCaptions · {{ currentCandidate.finalPromptSnapshot.charCaptions.length }})
            </span>
            <pre
              v-for="(cap, idx) in currentCandidate.finalPromptSnapshot.charCaptions"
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
