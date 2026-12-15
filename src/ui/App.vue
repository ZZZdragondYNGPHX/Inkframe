<script lang="ts">
export { appCss } from './uiState';
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { AnnotationSessionState } from '../annotation/types';
import AnnotationBar from '../annotation/AnnotationBar.vue';
import Lightbox from '../floor/Lightbox.vue';
import { debugLogs } from '../state/debugLog';
import { branchImpacts } from '../state/pipeline';
import { resolveVoiceLlmConnection, settings } from '../state/settings';
import {
  InkButton,
  InkConfirm,
  InkModal,
  InkTabs,
  InkToast,
  SvgIcon,
} from './components';
import type { InkTabItem } from './components';
import BookReaderModal from './BookReaderModal.vue';
import CharactersPage from './CharactersPage.vue';
import ComicPageViewerModal from './ComicPageViewerModal.vue';
import ConnectionsPage from './ConnectionsPage.vue';
import ContinuityPage from './ContinuityPage.vue';
import DebugLogPage from './DebugLogPage.vue';
import GalleryPage from './GalleryPage.vue';
import IllustrationStudioModal from './IllustrationStudioModal.vue';
import MiniAudioPlayer from './MiniAudioPlayer.vue';
import PresetsPage from './PresetsPage.vue';
import ProfilesPage from './ProfilesPage.vue';
import SettingsPage from './SettingsPage.vue';
import StoryboardModal from './StoryboardModal.vue';
import TextCleaningPage from './TextCleaningPage.vue';
import VoicePage from './VoicePage.vue';
import VoiceWorkbench from './VoiceWorkbench.vue';
import { openBookReaderModal } from './studioState';
import {
  SETTINGS_NAV_ITEMS,
  closeSettings,
  uiState,
  type SettingsTabId,
} from './uiState';

defineProps<{
  annotationSession?: AnnotationSessionState | null;
}>();

const emit = defineEmits<{
  annotationSelect: [id: string];
  annotationRemove: [id: string];
  annotationClear: [];
  annotationConfirm: [];
  annotationConfirmComic: [];
  annotationCancel: [];
  annotationSelectProfile: [profileId: string];
}>();

const isMobileViewport = ref(false);
let mediaQuery: MediaQueryList | null = null;

function syncViewport(): void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  isMobileViewport.value = window.matchMedia('(max-width: 768px)').matches;
}

onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(max-width: 768px)');
    isMobileViewport.value = mediaQuery.matches;
    mediaQuery.addEventListener?.('change', syncViewport);
  }
});

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener?.('change', syncViewport);
});

const navTabs = computed<InkTabItem[]>(() =>
  SETTINGS_NAV_ITEMS.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
    badge:
      item.id === 'debug' && debugLogs.length > 0
        ? debugLogs.length
        : item.id === 'continuity' && branchImpacts.size > 0
          ? branchImpacts.size
          : undefined,
  })),
);

const activeProfileName = computed(
  () =>
    settings.profiles.find(
      (p) => p.id === settings.activeProfileId && p.mode === 'illustration',
    )?.name ?? '未配置',
);

const activeComicProfileName = computed(
  () =>
    settings.profiles.find(
      (p) => p.id === settings.comicProfileId && p.mode === 'comic',
    )?.name ?? '未配置',
);

const activeLlmName = computed(
  () => settings.llmConnections.find((c) => c.id === settings.activeLlmConnectionId)?.name ?? '未配置',
);

const voiceLlmSummary = computed(() => {
  if (settings.voiceLlmConnectionId) {
    return (
      settings.llmConnections.find((c) => c.id === settings.voiceLlmConnectionId)?.name ?? '未配置'
    );
  }
  const resolved = resolveVoiceLlmConnection(settings);
  return resolved ? `${resolved.name}（跟随）` : '未配置';
});

const activeTtsProfileName = computed(
  () => settings.ttsProfiles?.find((p) => p.id === settings.activeTtsProfileId)?.name ?? '未配置',
);

function handleModalOpenChange(next: boolean): void {
  if (!next) closeSettings();
}

function handleTabChange(nextId: string): void {
  uiState.activeTab = nextId as SettingsTabId;
}

function handleOpenBookReader(): void {
  closeSettings();
  openBookReaderModal();
}

function handleAnnotationSelect(id: string): void {
  emit('annotationSelect', id);
}

function handleAnnotationRemove(id: string): void {
  emit('annotationRemove', id);
}

function handleAnnotationClear(): void {
  emit('annotationClear');
}

function handleAnnotationConfirm(): void {
  emit('annotationConfirm');
}

function handleAnnotationConfirmComic(): void {
  emit('annotationConfirmComic');
}

function handleAnnotationCancel(): void {
  emit('annotationCancel');
}

function handleAnnotationSelectProfile(profileId: string): void {
  emit('annotationSelectProfile', profileId);
}
</script>

<template>
  <div class="ink-app-root" data-ink-app-root>
    <!-- Main Settings Center Modal -->
    <div class="ink-app-settings-modal">
      <InkModal
        :open="uiState.open"
        title="SceneWeave 设置中心"
        width="xl"
        @update:open="handleModalOpenChange"
      >
        <template #header>
          <div class="ink-settings-header-bar">
            <div class="ink-settings-brand">
              <span class="ink-settings-brand-mark" aria-hidden="true">
                <SvgIcon name="highlighter" :size="17" />
              </span>
              <div class="ink-settings-brand-text">
                <h2 class="ink-settings-brand-title">SceneWeave</h2>
              </div>
            </div>

            <InkButton
              variant="secondary"
              size="sm"
              data-ink-action="open-book-reader"
              @click="handleOpenBookReader"
            >
              <SvgIcon name="book" :size="14" />
              <span>阅读插画本</span>
            </InkButton>
          </div>
        </template>

        <div class="ink-settings-shell">
          <nav class="ink-settings-nav" aria-label="设置中心导航">
            <InkTabs
              :model-value="uiState.activeTab"
              :tabs="navTabs"
              :orientation="isMobileViewport ? 'horizontal' : 'vertical'"
              @update:model-value="handleTabChange"
            />

            <div class="ink-settings-nav-summary">
              <div class="ink-settings-nav-meta">
                <span class="ink-settings-nav-meta-label">默认单图</span>
                <span class="ink-settings-nav-meta-value" :title="activeProfileName">
                  {{ activeProfileName }}
                </span>
              </div>
              <div class="ink-settings-nav-meta">
                <span class="ink-settings-nav-meta-label">默认漫画</span>
                <span class="ink-settings-nav-meta-value" :title="activeComicProfileName">
                  {{ activeComicProfileName }}
                </span>
              </div>
              <div class="ink-settings-nav-meta">
                <span class="ink-settings-nav-meta-label">生图 LLM</span>
                <span class="ink-settings-nav-meta-value" :title="activeLlmName">
                  {{ activeLlmName }}
                </span>
              </div>
              <div class="ink-settings-nav-meta">
                <span class="ink-settings-nav-meta-label">语音 LLM</span>
                <span class="ink-settings-nav-meta-value" :title="voiceLlmSummary">
                  {{ voiceLlmSummary }}
                </span>
              </div>
              <div class="ink-settings-nav-meta">
                <span class="ink-settings-nav-meta-label">默认语音</span>
                <span class="ink-settings-nav-meta-value" :title="activeTtsProfileName">
                  {{ activeTtsProfileName }}
                </span>
              </div>
            </div>
          </nav>

          <main class="ink-settings-content" data-ink-settings-content>
            <ConnectionsPage v-if="uiState.activeTab === 'connections'" />
            <ProfilesPage v-else-if="uiState.activeTab === 'profiles'" />
            <VoicePage v-else-if="uiState.activeTab === 'voice'" />
            <PresetsPage v-else-if="uiState.activeTab === 'presets'" />
            <CharactersPage v-else-if="uiState.activeTab === 'characters'" />
            <ContinuityPage v-else-if="uiState.activeTab === 'continuity'" />
            <TextCleaningPage v-else-if="uiState.activeTab === 'cleaning'" />
            <GalleryPage v-else-if="uiState.activeTab === 'gallery'" />
            <DebugLogPage v-else-if="uiState.activeTab === 'debug'" />
            <SettingsPage v-else />
          </main>
        </div>
      </InkModal>
    </div>

    <!-- Optional Floating Annotation Queue Bar -->
    <div
      v-if="annotationSession && annotationSession.active"
      class="ink-app-ann-bar-dock"
      data-ink-app-annotation-dock
    >
      <AnnotationBar
        :session="annotationSession"
        @select="handleAnnotationSelect"
        @remove="handleAnnotationRemove"
        @clear="handleAnnotationClear"
        @confirm="handleAnnotationConfirm"
        @confirm-comic="handleAnnotationConfirmComic"
        @cancel="handleAnnotationCancel"
        @select-profile="handleAnnotationSelectProfile"
      />
    </div>

    <!-- Global Overlays -->
    <VoiceWorkbench />
    <MiniAudioPlayer />
    <Lightbox />
    <IllustrationStudioModal />
    <StoryboardModal />
    <ComicPageViewerModal />
    <BookReaderModal />
    <InkConfirm />
    <InkToast />
  </div>
</template>
