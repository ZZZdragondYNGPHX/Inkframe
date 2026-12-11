<script setup lang="ts">
import { computed } from 'vue';
import type { AnnotationSessionState } from './types';
import { InkButton, SvgIcon } from '../ui/components';

const props = defineProps<{
  session: AnnotationSessionState;
}>();

const emit = defineEmits<{
  remove: [id: string];
  clear: [];
  confirm: [];
  cancel: [];
  clearRangeAnchor: [];
}>();

const count = computed(() => props.session.selections.length);
const hasSelections = computed(() => count.value > 0);
const hasRangeAnchor = computed(() => props.session.rangeAnchorToken !== null);

const idleHint = computed(() =>
  props.session.inputMode === 'mobile'
    ? '轻点句子快选，或长按选择起止范围'
    : '按住左键拖过句子即可涂亮加入队列',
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
        role="listitem"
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
          @click="emit('remove', item.id)"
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
</template>
