<script lang="ts">
export { appCss } from './uiState';
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { AnnotationSessionState } from '../annotation/types';
import AnnotationBar from '../annotation/AnnotationBar.vue';
import Lightbox from '../floor/Lightbox.vue';
import { debugLogs } from '../state/debugLog';
import { branchImpacts } from '../state/pipeline';
import { settings } from '../state/settings';
import {
  InkConfirm,
  InkModal,
  InkToast,
  SvgIcon,
} from './components';
import CharactersPage from './CharactersPage.vue';
import ComicPageViewerModal from './ComicPageViewerModal.vue';
import ConnectionsPage from './ConnectionsPage.vue';
import ContinuityPage from './ContinuityPage.vue';
import DebugLogPage from './DebugLogPage.vue';
import GalleryPage from './GalleryPage.vue';
import GalStageModal from './GalStageModal.vue';
import IllustrationStudioModal from './IllustrationStudioModal.vue';
import MiniAudioPlayer from './MiniAudioPlayer.vue';
import PresetsPage from './PresetsPage.vue';
import ProfilesPage from './ProfilesPage.vue';
import QuickAvatarModal from './QuickAvatarModal.vue';
import SettingsPage from './SettingsPage.vue';
import StoryboardModal from './StoryboardModal.vue';
import TextCleaningPage from './TextCleaningPage.vue';
import VoicePage from './VoicePage.vue';
import {
  SETTINGS_NAV_GROUPS,
  SETTINGS_NAV_ITEMS,
  closeSettings,
  resolvePrimarySettingsTab,
  uiState,
  type CleaningSubTab,
  type GallerySubTab,
  type ProfilesSubTab,
  type SettingsPrimaryTabId,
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

const navButtonRefs = ref<Record<string, HTMLButtonElement | null>>({});

const effectivePrimaryTab = computed<SettingsPrimaryTabId>(() =>
  resolvePrimarySettingsTab(uiState.activeTab),
);

const effectiveProfilesSubTab = computed<ProfilesSubTab>(() =>
  uiState.activeTab === 'presets' ? 'llm-presets' : uiState.profilesSubTab,
);

const effectiveGallerySubTab = computed<GallerySubTab>(() =>
  uiState.activeTab === 'continuity' ? 'continuity' : uiState.gallerySubTab,
);

const effectiveCleaningSubTab = computed<CleaningSubTab>(() =>
  uiState.activeTab === 'debug' ? 'debug' : uiState.cleaningSubTab,
);

const isWideContent = computed(() => effectivePrimaryTab.value === 'gallery');

const profilesSubTabs = computed<
  ReadonlyArray<{ id: ProfilesSubTab; label: string; badge?: number }>
>(() => [
  { id: 'profiles', label: '模型方案', badge: settings.profiles.length || undefined },
  { id: 'llm-presets', label: '提示词预设', badge: settings.llmPresets.length || undefined },
  { id: 'style-presets', label: '画风预设', badge: settings.stylePresets.length || undefined },
]);

const gallerySubTabs = computed<
  ReadonlyArray<{ id: GallerySubTab; label: string; badge?: number; warning?: boolean }>
>(() => [
  { id: 'gallery', label: '历史画廊' },
  {
    id: 'continuity',
    label: '视觉账本',
    badge: branchImpacts.size > 0 ? branchImpacts.size : undefined,
    warning: branchImpacts.size > 0,
  },
]);

const cleaningSubTabs = computed<
  ReadonlyArray<{ id: CleaningSubTab; label: string; badge?: number }>
>(() => [
  { id: 'cleaning', label: '标签清洗' },
  {
    id: 'debug',
    label: '调试日志',
    badge: debugLogs.length > 0 ? debugLogs.length : undefined,
  },
]);

function getNavBadge(id: SettingsPrimaryTabId): number | undefined {
  if (id === 'gallery' && branchImpacts.size > 0) return branchImpacts.size;
  if (id === 'cleaning' && debugLogs.length > 0) return debugLogs.length;
  return undefined;
}

function handleModalOpenChange(next: boolean): void {
  if (!next) closeSettings();
}

function handlePrimaryTabChange(nextId: SettingsPrimaryTabId): void {
  uiState.activeTab = nextId;
}

function selectProfilesSubTab(sub: ProfilesSubTab): void {
  uiState.activeTab = 'profiles';
  uiState.profilesSubTab = sub;
}

function selectGallerySubTab(sub: GallerySubTab): void {
  uiState.activeTab = 'gallery';
  uiState.gallerySubTab = sub;
}

function selectCleaningSubTab(sub: CleaningSubTab): void {
  uiState.activeTab = 'cleaning';
  uiState.cleaningSubTab = sub;
}

function handleNavKeydown(event: KeyboardEvent, currentId: SettingsPrimaryTabId): void {
  const len = SETTINGS_NAV_ITEMS.length;
  if (len === 0) return;
  const currentIndex = SETTINGS_NAV_ITEMS.findIndex((item) => item.id === currentId);
  if (currentIndex === -1) return;

  let nextIndex = -1;
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    nextIndex = (currentIndex + 1) % len;
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    nextIndex = (currentIndex - 1 + len) % len;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = len - 1;
  }

  if (nextIndex !== -1) {
    event.preventDefault();
    event.stopPropagation();
    const target = SETTINGS_NAV_ITEMS[nextIndex];
    if (target) {
      handlePrimaryTabChange(target.id);
      navButtonRefs.value[target.id]?.focus();
    }
  }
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
          </div>
        </template>

        <div class="ink-settings-shell">
          <nav class="ink-settings-nav" aria-label="设置中心导航" role="tablist">
            <div
              v-for="group in SETTINGS_NAV_GROUPS"
              :key="group.id"
              class="ink-nav-group"
              :data-ink-nav-group="group.id"
            >
              <div class="ink-nav-group-label" aria-hidden="true">{{ group.label }}</div>
              <button
                v-for="item in group.items"
                :key="item.id"
                :ref="(el) => { navButtonRefs[item.id] = el as HTMLButtonElement | null; }"
                type="button"
                role="tab"
                class="ink-nav-item"
                :class="{ 'ink-nav-item--active': effectivePrimaryTab === item.id }"
                :aria-selected="effectivePrimaryTab === item.id ? 'true' : 'false'"
                :tabindex="effectivePrimaryTab === item.id ? 0 : -1"
                :data-ink-nav-tab="item.id"
                @click="handlePrimaryTabChange(item.id)"
                @keydown="handleNavKeydown($event, item.id)"
              >
                <SvgIcon :name="item.icon" :size="15" />
                <span class="ink-nav-item-label ink-nav-item-label--desktop">{{ item.label }}</span>
                <span class="ink-nav-item-label ink-nav-item-label--mobile">{{ item.mobileLabel }}</span>
                <span
                  v-if="getNavBadge(item.id) !== undefined"
                  class="ink-nav-badge"
                  :class="{ 'ink-nav-badge--warning': item.id === 'gallery' }"
                >
                  {{ getNavBadge(item.id) }}
                </span>
              </button>
            </div>
          </nav>

          <main class="ink-settings-content" data-ink-settings-content>
            <div
              class="ink-settings-content-inner"
              :class="{ 'ink-settings-content-inner--wide': isWideContent }"
            >
              <!-- Composite Hub Sub-Navigation Bars -->
              <div
                v-if="effectivePrimaryTab === 'profiles'"
                class="ink-hub-subnav"
                role="tablist"
                aria-label="生图与预设子页"
                data-ink-hub-subnav="profiles"
              >
                <button
                  v-for="tab in profilesSubTabs"
                  :key="tab.id"
                  type="button"
                  role="tab"
                  class="ink-hub-subnav-btn"
                  :class="{ 'ink-hub-subnav-btn--active': effectiveProfilesSubTab === tab.id }"
                  :aria-selected="effectiveProfilesSubTab === tab.id ? 'true' : 'false'"
                  :data-ink-hub-subtab="tab.id"
                  @click="selectProfilesSubTab(tab.id)"
                >
                  <span>{{ tab.label }}</span>
                  <span v-if="tab.badge !== undefined" class="ink-hub-subnav-badge">
                    {{ tab.badge }}
                  </span>
                </button>
              </div>

              <div
                v-else-if="effectivePrimaryTab === 'gallery'"
                class="ink-hub-subnav"
                role="tablist"
                aria-label="画廊与账本子页"
                data-ink-hub-subnav="gallery"
              >
                <button
                  v-for="tab in gallerySubTabs"
                  :key="tab.id"
                  type="button"
                  role="tab"
                  class="ink-hub-subnav-btn"
                  :class="{ 'ink-hub-subnav-btn--active': effectiveGallerySubTab === tab.id }"
                  :aria-selected="effectiveGallerySubTab === tab.id ? 'true' : 'false'"
                  :data-ink-hub-subtab="tab.id"
                  @click="selectGallerySubTab(tab.id)"
                >
                  <span>{{ tab.label }}</span>
                  <span
                    v-if="tab.badge !== undefined"
                    class="ink-hub-subnav-badge"
                    :class="{ 'ink-hub-subnav-badge--warning': tab.warning }"
                  >
                    {{ tab.badge }}
                  </span>
                </button>
              </div>

              <div
                v-else-if="effectivePrimaryTab === 'cleaning'"
                class="ink-hub-subnav"
                role="tablist"
                aria-label="清洗与日志子页"
                data-ink-hub-subnav="cleaning"
              >
                <button
                  v-for="tab in cleaningSubTabs"
                  :key="tab.id"
                  type="button"
                  role="tab"
                  class="ink-hub-subnav-btn"
                  :class="{ 'ink-hub-subnav-btn--active': effectiveCleaningSubTab === tab.id }"
                  :aria-selected="effectiveCleaningSubTab === tab.id ? 'true' : 'false'"
                  :data-ink-hub-subtab="tab.id"
                  @click="selectCleaningSubTab(tab.id)"
                >
                  <span>{{ tab.label }}</span>
                  <span v-if="tab.badge !== undefined" class="ink-hub-subnav-badge">
                    {{ tab.badge }}
                  </span>
                </button>
              </div>

              <!-- Active Page Content -->
              <SettingsPage v-if="effectivePrimaryTab === 'settings'" />
              <ConnectionsPage v-else-if="effectivePrimaryTab === 'connections'" />
              <template v-else-if="effectivePrimaryTab === 'profiles'">
                <ProfilesPage v-if="effectiveProfilesSubTab === 'profiles'" />
                <PresetsPage
                  v-else-if="effectiveProfilesSubTab === 'llm-presets'"
                  embedded
                  controlled-sub-tab="llm"
                />
                <PresetsPage v-else embedded controlled-sub-tab="style" />
              </template>
              <VoicePage v-else-if="effectivePrimaryTab === 'voice'" />
              <CharactersPage v-else-if="effectivePrimaryTab === 'characters'" />
              <template v-else-if="effectivePrimaryTab === 'gallery'">
                <GalleryPage v-if="effectiveGallerySubTab === 'gallery'" />
                <ContinuityPage v-else />
              </template>
              <template v-else-if="effectivePrimaryTab === 'cleaning'">
                <TextCleaningPage v-if="effectiveCleaningSubTab === 'cleaning'" />
                <DebugLogPage v-else />
              </template>
            </div>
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
    <MiniAudioPlayer />
    <QuickAvatarModal />
    <Lightbox />
    <IllustrationStudioModal />
    <StoryboardModal />
    <ComicPageViewerModal />
    <GalStageModal />
    <InkConfirm />
    <InkToast />
  </div>
</template>
