<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import type { BackendType, ImageHistoryEntry } from '../core/types';
import { openHistoryLightbox } from '../floor/lightboxState';
import { getChatId, tryGetStContext } from '../st/context';
import {
  clearImageHistory,
  deleteImageHistoryEntries,
  imageHistoryEntries,
  imageHistoryError,
  imageHistoryLoaded,
  imageHistoryLoading,
  loadImageHistory,
  toggleImageHistoryStar,
} from '../state/imageHistory';
import { activeChatIdRef, settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  SvgIcon,
  useConfirm,
  useToast,
  type InkSelectOption,
} from './components';
import { openBookReaderModal } from './studioState';
import { closeSettings } from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

type GalleryScope = 'all' | 'chat' | 'starred';

const scope = ref<GalleryScope>('all');
const styleFilter = ref('__all__');
const profileFilter = ref('__all__');
const backendFilter = ref<'__all__' | BackendType>('__all__');
const searchQuery = ref('');
const brokenIds = reactive<Record<string, boolean>>({});

onMounted(() => {
  if (!imageHistoryLoaded.value && !imageHistoryLoading.value) {
    void loadImageHistory().catch(() => {});
  }
});

const currentChatId = computed<string>(() => {
  if (activeChatIdRef.value) return activeChatIdRef.value;
  const ctx = tryGetStContext();
  return ctx ? getChatId(ctx) : '';
});

const styleFilterOptions = computed<InkSelectOption<string>[]>(() => {
  const map = new Map<string, string>();
  for (const preset of settings.stylePresets) {
    map.set(preset.id, preset.name);
  }
  for (const entry of imageHistoryEntries) {
    const id = entry.stylePresetId ?? entry.paramsSnapshot?.stylePresetId;
    if (!id || map.has(id)) continue;
    map.set(id, entry.stylePresetName ?? entry.paramsSnapshot?.stylePresetName ?? id);
  }
  return [
    { value: '__all__', label: '全部画风' },
    ...Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    })),
  ];
});

const profileFilterOptions = computed<InkSelectOption<string>[]>(() => {
  const map = new Map<string, { label: string; thumbnail?: string }>();
  for (const profile of settings.profiles) {
    map.set(profile.id, { label: profile.name, thumbnail: profile.coverImage });
  }
  for (const entry of imageHistoryEntries) {
    if (!entry.profileId || map.has(entry.profileId)) continue;
    map.set(entry.profileId, { label: entry.profileName || entry.profileId });
  }
  return [
    { value: '__all__', label: '全部方案' },
    ...Array.from(map.entries()).map(([value, info]) => ({
      value,
      label: info.label,
      thumbnail: info.thumbnail,
    })),
  ];
});

const BACKEND_FILTER_OPTIONS: InkSelectOption<'__all__' | BackendType>[] = [
  { value: '__all__', label: '全部后端' },
  { value: 'nai', label: 'NovelAI' },
  { value: 'comfyui', label: 'ComfyUI' },
  { value: 'openai', label: 'OpenAI 兼容' },
];

const starredCount = computed(() =>
  imageHistoryEntries.reduce((acc, entry) => acc + (entry.starred ? 1 : 0), 0),
);

const unstarredCount = computed(() => imageHistoryEntries.length - starredCount.value);

const currentChatCount = computed(() => {
  const cid = currentChatId.value;
  if (!cid) return 0;
  return imageHistoryEntries.reduce((acc, entry) => acc + (entry.chatId === cid ? 1 : 0), 0);
});

const activeBrokenIds = computed<string[]>(() => {
  const existing = new Set(imageHistoryEntries.map((e) => e.id));
  return Object.keys(brokenIds).filter((id) => brokenIds[id] && existing.has(id));
});

const filteredEntries = computed<ImageHistoryEntry[]>(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const cid = currentChatId.value;

  return imageHistoryEntries.filter((entry) => {
    if (scope.value === 'starred' && !entry.starred) return false;
    if (scope.value === 'chat') {
      if (!cid || entry.chatId !== cid) return false;
    }

    if (styleFilter.value !== '__all__') {
      const sid = entry.stylePresetId ?? entry.paramsSnapshot?.stylePresetId ?? '';
      if (sid !== styleFilter.value) return false;
    }

    if (profileFilter.value !== '__all__' && entry.profileId !== profileFilter.value) {
      return false;
    }

    if (backendFilter.value !== '__all__' && entry.backendType !== backendFilter.value) {
      return false;
    }

    if (q) {
      const haystack = [
        entry.finalPromptSnapshot.positive,
        entry.finalPromptSnapshot.nl ?? '',
        entry.finalPromptSnapshot.negative,
        entry.quote ?? '',
        entry.stylePresetName ?? entry.paramsSnapshot?.stylePresetName ?? '',
        entry.profileName,
        entry.seed !== undefined ? String(entry.seed) : '',
      ]
        .join('\n')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
});

const hasActiveFilters = computed(
  () =>
    scope.value !== 'all' ||
    styleFilter.value !== '__all__' ||
    profileFilter.value !== '__all__' ||
    backendFilter.value !== '__all__' ||
    searchQuery.value.trim().length > 0,
);

function resetFilters(): void {
  scope.value = 'all';
  styleFilter.value = '__all__';
  profileFilter.value = '__all__';
  backendFilter.value = '__all__';
  searchQuery.value = '';
}

function markBroken(id: string): void {
  brokenIds[id] = true;
}

function handleOpenEntry(entry: ImageHistoryEntry): void {
  openHistoryLightbox(filteredEntries.value, entry.id);
}

function handleCardKeydown(event: KeyboardEvent, entry: ImageHistoryEntry): void {
  if (event.target !== event.currentTarget) return;
  event.preventDefault();
  handleOpenEntry(entry);
}

async function handleToggleStar(id: string): Promise<void> {
  try {
    await toggleImageHistoryStar(id);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '操作失败');
  }
}

async function handleCleanBroken(): Promise<void> {
  const ids = activeBrokenIds.value;
  if (ids.length === 0) return;

  const accepted = await confirm({
    title: '清理失效记录',
    message: `确定清理 ${ids.length} 条加载失败的记录吗？仅清理画廊记录，不删除原图文件。`,
    confirmText: '确认清理',
    danger: true,
  });
  if (!accepted) return;

  try {
    const removed = await deleteImageHistoryEntries(ids);
    for (const id of ids) delete brokenIds[id];
    toast.success(`已清理 ${removed} 条失效记录`);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '清理失败');
  }
}

async function handleClearUnstarred(): Promise<void> {
  if (unstarredCount.value === 0) return;

  const accepted = await confirm({
    title: '清空未收藏记录',
    message: `将清理 ${unstarredCount.value} 条未收藏记录，保留已收藏项。仅清记录，不删原图。`,
    confirmText: '确认清空',
    danger: true,
  });
  if (!accepted) return;

  try {
    const removed = await clearImageHistory({ keepStarred: true });
    for (const key of Object.keys(brokenIds)) delete brokenIds[key];
    toast.success(`已清理 ${removed} 条未收藏记录`);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '清空失败');
  }
}

async function handleClearAll(): Promise<void> {
  if (imageHistoryEntries.length === 0) return;

  const accepted = await confirm({
    title: '清空全部记录',
    message: `将清理全部 ${imageHistoryEntries.length} 条画廊记录（含已收藏）。仅清记录，不删原图。`,
    confirmText: '确认清空',
    danger: true,
  });
  if (!accepted) return;

  try {
    const removed = await clearImageHistory({ keepStarred: false });
    for (const key of Object.keys(brokenIds)) delete brokenIds[key];
    toast.success(`已清空 ${removed} 条记录`);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '清空失败');
  }
}

function handleRetryLoad(): void {
  void loadImageHistory({ force: true }).catch(() => {});
}

function handleOpenBookReader(): void {
  closeSettings();
  openBookReaderModal();
}

function cardMetaTitle(entry: ImageHistoryEntry): string {
  return (
    entry.stylePresetName ||
    entry.paramsSnapshot?.stylePresetName ||
    entry.profileName ||
    (entry.backendType === 'nai'
      ? 'NovelAI'
      : entry.backendType === 'openai'
        ? 'OpenAI 兼容'
        : 'ComfyUI')
  );
}

function formatShortTime(ts: number): string {
  const diffMs = Date.now() - ts;
  if (diffMs >= 0 && diffMs < 60_000) return '刚刚';
  if (diffMs >= 0 && diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)} 分钟前`;
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  const now = new Date();
  if (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  ) {
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
</script>

<template>
  <div class="ink-page" data-ink-page="gallery">
    <header class="ink-page-header">
      <div class="ink-page-heading">
        <h2 class="ink-page-title">历史画廊</h2>
      </div>
      <div class="ink-page-actions">
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="open-chronicle-book"
          @click="handleOpenBookReader"
        >
          <SvgIcon name="book" :size="13" />
          <span>插画本</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          :disabled="activeBrokenIds.length === 0"
          data-ink-action="clean-broken"
          @click="handleCleanBroken"
        >
          <span>清理失效</span>
          <span v-if="activeBrokenIds.length > 0" class="ink-filter-count">
            ({{ activeBrokenIds.length }})
          </span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          :disabled="unstarredCount === 0"
          data-ink-action="clear-unstarred"
          @click="handleClearUnstarred"
        >
          <span>清空未收藏</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          :disabled="imageHistoryEntries.length === 0"
          data-ink-action="clear-all"
          @click="handleClearAll"
        >
          <SvgIcon name="trash" :size="13" />
          <span>清空全部</span>
        </InkButton>
      </div>
    </header>

    <!-- Toolbar: Scope + Search + Filters -->
    <div class="ink-gallery-toolbar">
      <div class="ink-gallery-toolbar-top">
        <div class="ink-segmented" role="tablist" aria-label="画廊范围">
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': scope === 'all' }"
            :aria-selected="scope === 'all' ? 'true' : 'false'"
            data-ink-gallery-scope="all"
            @click="scope = 'all'"
          >
            <span>全部</span>
            <span class="ink-filter-count">({{ imageHistoryEntries.length }})</span>
          </button>
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': scope === 'chat' }"
            :aria-selected="scope === 'chat' ? 'true' : 'false'"
            data-ink-gallery-scope="chat"
            @click="scope = 'chat'"
          >
            <span>当前聊天</span>
            <span class="ink-filter-count">({{ currentChatCount }})</span>
          </button>
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': scope === 'starred' }"
            :aria-selected="scope === 'starred' ? 'true' : 'false'"
            data-ink-gallery-scope="starred"
            @click="scope = 'starred'"
          >
            <span>已收藏</span>
            <span class="ink-filter-count">({{ starredCount }})</span>
          </button>
        </div>

        <div class="ink-gallery-search">
          <InkInput
            v-model="searchQuery"
            size="sm"
            placeholder="搜索提示词、原句、画风、Seed..."
            data-ink-input="gallery-search"
          >
            <template #prefix>
              <SvgIcon name="search" :size="13" />
            </template>
          </InkInput>
        </div>
      </div>

      <div class="ink-gallery-filters">
        <InkSelect
          v-model="styleFilter"
          size="sm"
          :options="styleFilterOptions"
          data-ink-filter="gallery-style"
        />
        <InkSelect
          v-model="profileFilter"
          size="sm"
          :options="profileFilterOptions"
          data-ink-filter="gallery-profile"
        />
        <InkSelect
          v-model="backendFilter"
          size="sm"
          :options="BACKEND_FILTER_OPTIONS"
          data-ink-filter="gallery-backend"
        />
      </div>
    </div>

    <!-- Error Banner -->
    <div v-if="imageHistoryError" class="ink-callout ink-callout--danger" role="alert">
      <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
      <div class="ink-callout-body">
        <span>{{ imageHistoryError }}</span>
      </div>
      <InkButton
        variant="secondary"
        size="sm"
        data-ink-action="retry-load-history"
        @click="handleRetryLoad"
      >
        重试
      </InkButton>
    </div>

    <!-- Loading -->
    <div
      v-if="imageHistoryLoading && imageHistoryEntries.length === 0"
      class="ink-gallery-loading"
      role="status"
    >
      <span class="ink-spinner" aria-hidden="true" />
      <span>加载中…</span>
    </div>

    <!-- Empty State -->
    <InkEmptyState
      v-else-if="filteredEntries.length === 0"
      icon="image"
      :title="imageHistoryEntries.length === 0 ? '还没有生成记录' : '没有匹配的图片'"
      :description="
        imageHistoryEntries.length === 0
          ? '生图或试画后自动归档到此。'
          : '调整筛选条件或关键词试试。'
      "
    >
      <InkButton v-if="hasActiveFilters" variant="secondary" size="sm" @click="resetFilters">
        重置筛选
      </InkButton>
    </InkEmptyState>

    <!-- Image Grid -->
    <div v-else class="ink-gallery-grid" data-ink-gallery-grid>
      <article
        v-for="entry in filteredEntries"
        :key="entry.id"
        class="ink-gallery-card"
        :data-ink-history-id="entry.id"
      >
        <div
          class="ink-gallery-media"
          role="button"
          tabindex="0"
          data-ink-action="open-history-item"
          @click="handleOpenEntry(entry)"
          @keydown.enter="handleCardKeydown($event, entry)"
          @keydown.space="handleCardKeydown($event, entry)"
        >
          <img
            v-if="!brokenIds[entry.id]"
            class="ink-gallery-img"
            :src="entry.path"
            :alt="entry.quote || cardMetaTitle(entry)"
            loading="lazy"
            @error="markBroken(entry.id)"
          />
          <div v-else class="ink-gallery-broken" data-ink-history-broken>
            <SvgIcon name="image" :size="22" />
            <span>原图已移除</span>
          </div>

          <span
            v-if="entry.source === 'profile-preview' || entry.source === 'style-preview'"
            class="ink-gallery-source-badge"
          >
            试画
          </span>

          <button
            type="button"
            class="ink-gallery-star-btn"
            :class="{ 'ink-gallery-star-btn--active': entry.starred }"
            data-ink-action="toggle-star"
            :aria-label="entry.starred ? '取消收藏' : '收藏'"
            :title="entry.starred ? '取消收藏' : '收藏'"
            @click.stop="handleToggleStar(entry.id)"
            @keydown.enter.stop
            @keydown.space.stop
          >
            <SvgIcon :name="entry.starred ? 'star-filled' : 'star'" :size="14" />
          </button>
        </div>

        <div class="ink-gallery-foot">
          <span class="ink-gallery-title" :title="cardMetaTitle(entry)">
            {{ cardMetaTitle(entry) }}
          </span>
          <span class="ink-gallery-time">{{ formatShortTime(entry.createdAt) }}</span>
        </div>
      </article>
    </div>
  </div>
</template>
