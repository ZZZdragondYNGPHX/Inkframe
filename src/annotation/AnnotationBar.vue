<script setup lang="ts">
import { computed } from 'vue';
import type { AnnotationSessionState } from './types';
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

const count = computed(() => props.session.selections.length);
const hasSelections = computed(() => count.value > 0);
const hasRangeAnchor = computed(() => props.session.rangeAnchorToken != null);

const idleHint = computed(() =>
  props.session.inputMode === 'mobile'
    ? '轻点选句、长按划词，拖动水滴手柄可微调范围'
    : '按住左键拖选片段，拖动手柄可微调范围',
);
</script>

<template>
  <div
    v-if="session.active"
    class="ink-ann-bar"
    role="region"
    aria-label="句子标注待确认栏"
  >
    <div class="ink-ann-bar-top">
      <div class="ink-ann-bar-status">
        <span class="ink-ann-bar-badge">
          <SvgIcon name="highlighter" :size="13" />
          <span>已选 {{ count }} 处</span>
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
          variant="secondary"
          size="sm"
          :disabled="!hasSelections"
          data-ink-action="confirm-comic"
          @click="emit('confirmComic')"
        >
          <SvgIcon name="layout" :size="14" />
          <span>拆成漫画页</span>
        </InkButton>

        <InkButton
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
