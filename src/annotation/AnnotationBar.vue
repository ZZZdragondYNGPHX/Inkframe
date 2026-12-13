<script setup lang="ts">
import { computed } from 'vue';
import type { AnnotationSessionState } from './types';
import { settings } from '../state/settings';
import { InkButton, SvgIcon } from '../ui/components';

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
  clearRangeAnchor: [];
}>();

const isComicMode = computed(() => props.session.mode === 'comic');
const modeLabel = computed(() => (isComicMode.value ? '漫画' : '图片'));

const resolvedProfile = computed(() => {
  const explicit = props.session.profileId
    ? settings.profiles.find((p) => p.id === props.session.profileId)
    : undefined;
  if (explicit) return explicit;
  const fallbackId = isComicMode.value
    ? settings.comicProfileId || settings.activeProfileId
    : settings.activeProfileId;
  return settings.profiles.find((p) => p.id === fallbackId) ?? settings.profiles[0];
});

const profileName = computed(() => resolvedProfile.value?.name ?? props.session.profileId ?? '未选方案');

const styleName = computed(() => {
  const styleId = props.session.stylePresetId || resolvedProfile.value?.defaultStylePresetId || '';
  if (!styleId) return '';
  return settings.stylePresets.find((s) => s.id === styleId)?.name ?? '';
});

const count = computed(() => props.session.selections.length);
const hasSelections = computed(() => count.value > 0);
const hasRangeAnchor = computed(() => props.session.rangeAnchorToken != null);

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
        <span
          class="ink-ann-config-pill"
          data-ink-ann-config
          :title="styleName ? `${modeLabel} · ${profileName} · ${styleName}` : `${modeLabel} · ${profileName}`"
        >
          <span class="ink-ann-config-mode" data-ink-ann-mode-label>{{ modeLabel }}</span>
          <span class="ink-ann-config-sep" aria-hidden="true">·</span>
          <span class="ink-ann-config-val">{{ profileName }}</span>
          <template v-if="styleName">
            <span class="ink-ann-config-sep" aria-hidden="true">·</span>
            <span class="ink-ann-config-style">{{ styleName }}</span>
          </template>
        </span>
        <span v-if="!hasSelections && !hasRangeAnchor" class="ink-ann-bar-hint">
          {{ idleHint }}
        </span>
      </div>

      <div
        v-if="hasRangeAnchor"
        class="ink-ann-bar-anchor-tip"
        role="status"
        aria-live="polite"
      >
        <span>已选起点，请轻点结束位置</span>
        <button
          type="button"
          class="ink-ann-bar-anchor-clear"
          data-ink-action="clear-range-anchor"
          @click="emit('clearRangeAnchor')"
        >
          取消起点
        </button>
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
          <span>拆成漫画页</span>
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
