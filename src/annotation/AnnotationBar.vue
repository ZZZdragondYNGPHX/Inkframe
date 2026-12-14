<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { findBoundStylePreset } from '../core/presets';
import type { ModelProfile } from '../core/types';
import { isServerImagePath } from '../st/files';
import { settings } from '../state/settings';
import { InkButton, SvgIcon } from '../ui/components';
import { formatBackendLabel, formatWorkflowModeLabel } from '../ui/uiState';
import { resolveLiveAnnotationProfile } from './mode';
import type { AnnotationSessionState } from './types';

const props = defineProps<{
  session: AnnotationSessionState;
}>();

const emit = defineEmits<{
  select: [id: string];
  remove: [id: string];
  clear: [];
  confirm: [];
  confirmComic: [];
  cancel: [];
  selectProfile: [profileId: string];
}>();

const isComicMode = computed(() => props.session.mode === 'comic');
const modeLabel = computed(() => formatWorkflowModeLabel(props.session.mode));

const modeProfiles = computed<ModelProfile[]>(() =>
  settings.profiles.filter((p) => p.mode === props.session.mode),
);

const resolvedProfile = computed<ModelProfile | undefined>(() =>
  resolveLiveAnnotationProfile(props.session.mode, props.session.profileId),
);

const profileName = computed(() => resolvedProfile.value?.name ?? '未选方案');

function boundStyleName(profile: ModelProfile): string {
  return findBoundStylePreset(settings, profile)?.name ?? '';
}

const activeStyleName = computed(() =>
  resolvedProfile.value ? boundStyleName(resolvedProfile.value) : '',
);

const count = computed(() => props.session.selections.length);
const hasSelections = computed(() => count.value > 0);

const idleHint = computed(() => {
  if (isComicMode.value) {
    return props.session.inputMode === 'mobile'
      ? '点选或长按圈选漫画段落'
      : '拖选要拆成漫画的段落';
  }
  return props.session.inputMode === 'mobile'
    ? '点选句子或长按划词'
    : '拖选片段，手柄可调范围';
});

const profileMenuOpen = ref(false);
const profileMenuContainerRef = ref<HTMLElement | null>(null);
const brokenCovers = reactive<Record<string, boolean>>({});
let detachDismissListeners: (() => void) | null = null;

function hasValidCover(path: string | undefined): boolean {
  return Boolean(path && isServerImagePath(path) && !brokenCovers[path]);
}

function markCoverBroken(path: string | undefined): void {
  if (path) brokenCovers[path] = true;
}

function closeProfileMenu(): void {
  profileMenuOpen.value = false;
}

function toggleProfileMenu(): void {
  profileMenuOpen.value = !profileMenuOpen.value;
}

function handleSelectProfile(profileId: string): void {
  emit('selectProfile', profileId);
  closeProfileMenu();
}

function handleOutsidePointerDown(event: Event): void {
  const container = profileMenuContainerRef.value;
  if (!container) return;
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.length > 0) {
    if (path.includes(container)) return;
  } else if (event.target instanceof Node && container.contains(event.target)) {
    return;
  }
  closeProfileMenu();
}

function handleMenuKeydown(event: KeyboardEvent): void {
  if (!profileMenuOpen.value) return;
  if (event.key === 'Escape' && !event.isComposing) {
    event.preventDefault();
    event.stopPropagation();
    closeProfileMenu();
  }
}

function attachDismissListeners(): void {
  detachDismissListeners?.();
  const container = profileMenuContainerRef.value;
  const rootNode = container?.getRootNode();
  const targets = new Set<EventTarget>();
  if (rootNode && (rootNode instanceof ShadowRoot || rootNode instanceof Document)) {
    targets.add(rootNode);
  }
  if (typeof document !== 'undefined') {
    targets.add(document);
  }

  for (const target of targets) {
    target.addEventListener('pointerdown', handleOutsidePointerDown, true);
    target.addEventListener('mousedown', handleOutsidePointerDown, true);
    target.addEventListener('keydown', handleMenuKeydown as EventListener, true);
  }

  detachDismissListeners = () => {
    for (const target of targets) {
      target.removeEventListener('pointerdown', handleOutsidePointerDown, true);
      target.removeEventListener('mousedown', handleOutsidePointerDown, true);
      target.removeEventListener('keydown', handleMenuKeydown as EventListener, true);
    }
    detachDismissListeners = null;
  };
}

watch(profileMenuOpen, (open) => {
  if (open) {
    attachDismissListeners();
  } else {
    detachDismissListeners?.();
  }
});

watch(
  () => [props.session.active, props.session.mode] as const,
  ([active]) => {
    if (!active || profileMenuOpen.value) {
      closeProfileMenu();
    }
  },
);

onBeforeUnmount(() => {
  detachDismissListeners?.();
});
</script>

<template>
  <div
    v-if="session.active"
    class="ink-ann-bar"
    role="region"
    :aria-label="isComicMode ? '漫画段落划选待确认栏' : '句子标注待确认栏'"
    :data-ink-ann-mode="session.mode"
  >
    <div class="ink-ann-bar-top">
      <div class="ink-ann-bar-status">
        <span class="ink-ann-bar-badge">
          <SvgIcon :name="isComicMode ? 'layout' : 'highlighter'" :size="13" />
          <span>已选 {{ count }} 处</span>
        </span>

        <div ref="profileMenuContainerRef" class="ink-ann-profile-switcher">
          <button
            type="button"
            class="ink-ann-config-pill ink-ann-config-pill--interactive"
            :class="{ 'ink-ann-config-pill--open': profileMenuOpen }"
            data-ink-ann-config
            data-ink-action="toggle-ann-profile"
            aria-haspopup="listbox"
            :aria-expanded="profileMenuOpen ? 'true' : 'false'"
            :title="
              activeStyleName
                ? `${modeLabel} · ${profileName} · ${activeStyleName}`
                : `${modeLabel} · ${profileName}`
            "
            @click="toggleProfileMenu"
          >
            <span class="ink-ann-config-mode" data-ink-ann-mode-label>{{ modeLabel }}</span>
            <span class="ink-ann-config-sep" aria-hidden="true">·</span>
            <span class="ink-ann-config-val">{{ profileName }}</span>
            <SvgIcon name="chevron-down" :size="12" class="ink-ann-config-caret" />
          </button>

          <div
            v-if="profileMenuOpen"
            class="ink-ann-profile-menu"
            role="listbox"
            aria-label="切换本次生成方案"
            data-ink-ann-profile-menu
          >
            <div class="ink-ann-profile-menu-hint">
              切换本次生成方案（仅本次生效，不改全局默认）
            </div>

            <div v-if="modeProfiles.length === 0" class="ink-ann-profile-menu-empty">
              暂无可用的{{ modeLabel }}方案
            </div>

            <template v-else>
              <button
                v-for="profile in modeProfiles"
                :key="profile.id"
                type="button"
                role="option"
                class="ink-ann-profile-option"
                :class="{
                  'ink-ann-profile-option--selected': resolvedProfile?.id === profile.id,
                }"
                :aria-selected="resolvedProfile?.id === profile.id ? 'true' : 'false'"
                :data-ink-ann-profile-option="profile.id"
                @click="handleSelectProfile(profile.id)"
              >
                <img
                  v-if="hasValidCover(profile.coverImage)"
                  class="ink-ann-profile-option-thumb"
                  :src="profile.coverImage"
                  :alt="profile.name"
                  loading="lazy"
                  @error="markCoverBroken(profile.coverImage)"
                />
                <span class="ink-ann-profile-option-main">
                  <span class="ink-ann-profile-option-name">{{ profile.name }}</span>
                  <span class="ink-ann-profile-option-meta">
                    <span>{{ formatBackendLabel(profile.backendType) }}</span>
                    <template v-if="boundStyleName(profile)">
                      <span aria-hidden="true">·</span>
                      <span>{{ boundStyleName(profile) }}</span>
                    </template>
                  </span>
                </span>
                <SvgIcon
                  v-if="resolvedProfile?.id === profile.id"
                  name="check"
                  :size="13"
                  class="ink-ann-profile-option-check"
                />
              </button>

              <div v-if="modeProfiles.length === 1" class="ink-ann-profile-menu-note">
                当前模式仅有此方案
              </div>
            </template>
          </div>
        </div>

        <span v-if="!hasSelections" class="ink-ann-bar-hint">
          {{ idleHint }}
        </span>
      </div>
    </div>

    <div v-if="hasSelections" class="ink-ann-bar-chips" role="list">
      <div
        v-for="(item, index) in session.selections"
        :key="item.id"
        class="ink-ann-chip"
        :class="{ 'ink-ann-chip--active': session.activeSelectionId === item.id }"
        :data-ink-chip-id="item.id"
        role="listitem"
        @click="emit('select', item.id)"
      >
        <span class="ink-ann-chip-idx">{{ index + 1 }}</span>
        <span class="ink-ann-chip-text" :title="item.anchor.exact">
          {{ item.preview || item.anchor.exact }}
        </span>
        <button
          type="button"
          class="ink-ann-chip-remove"
          :data-ink-remove-id="item.id"
          :aria-label="`移除第 ${index + 1} 处选句`"
          title="移除此句"
          @click.stop="emit('remove', item.id)"
        >
          <SvgIcon name="close" :size="12" />
        </button>
      </div>
    </div>

    <div class="ink-ann-bar-actions">
      <div class="ink-ann-bar-secondary">
        <InkButton
          variant="ghost"
          size="sm"
          :disabled="!hasSelections"
          data-ink-action="clear"
          @click="emit('clear')"
        >
          清空
        </InkButton>
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="cancel"
          @click="emit('cancel')"
        >
          取消
        </InkButton>
      </div>

      <div class="ink-ann-bar-primary">
        <InkButton
          v-if="isComicMode"
          variant="primary"
          size="sm"
          class="ink-ann-bar-cta"
          :class="{ 'ink-ann-bar-cta--ready': hasSelections }"
          :disabled="!hasSelections"
          data-ink-action="confirm-comic"
          @click="emit('confirmComic')"
        >
          <SvgIcon name="layout" :size="14" />
          <span>拆成漫画页 ({{ count }})</span>
        </InkButton>

        <InkButton
          v-else
          variant="primary"
          size="sm"
          class="ink-ann-bar-cta"
          :class="{ 'ink-ann-bar-cta--ready': hasSelections }"
          :disabled="!hasSelections"
          data-ink-action="confirm"
          @click="emit('confirm')"
        >
          <SvgIcon name="sparkles" :size="14" />
          <span>生成提示词 ({{ count }})</span>
        </InkButton>
      </div>
    </div>
  </div>
</template>
