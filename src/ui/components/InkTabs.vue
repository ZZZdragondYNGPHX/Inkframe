<script lang="ts">
import type { IconName } from './SvgIcon.vue';

export interface InkTabItem {
  id: string;
  label: string;
  icon?: IconName;
  badge?: number | string;
  disabled?: boolean;
}
</script>

<script setup lang="ts">
import { ref } from 'vue';
import SvgIcon from './SvgIcon.vue';

const tabButtonRefs = ref<Array<HTMLButtonElement | null>>([]);

const props = withDefaults(
  defineProps<{
    modelValue: string;
    tabs: readonly InkTabItem[];
    orientation?: 'horizontal' | 'vertical';
  }>(),
  {
    orientation: 'horizontal',
  },
);

const emit = defineEmits<{
  'update:modelValue': [id: string];
  change: [id: string];
}>();

function selectTab(tab: InkTabItem): void {
  if (tab.disabled || tab.id === props.modelValue) return;
  emit('update:modelValue', tab.id);
  emit('change', tab.id);
}

function handleKeydown(event: KeyboardEvent, currentIndex: number): void {
  const prevKey = props.orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
  const nextKey = props.orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';

  let nextIdx = -1;
  const len = props.tabs.length;
  if (len === 0) return;

  if (event.key === nextKey) {
    for (let step = 1; step <= len; step += 1) {
      const idx = (currentIndex + step) % len;
      if (!props.tabs[idx]?.disabled) {
        nextIdx = idx;
        break;
      }
    }
  } else if (event.key === prevKey) {
    for (let step = 1; step <= len; step += 1) {
      const idx = (currentIndex - step + len) % len;
      if (!props.tabs[idx]?.disabled) {
        nextIdx = idx;
        break;
      }
    }
  } else if (event.key === 'Home') {
    nextIdx = props.tabs.findIndex((t) => !t.disabled);
  } else if (event.key === 'End') {
    for (let i = len - 1; i >= 0; i -= 1) {
      if (!props.tabs[i]?.disabled) {
        nextIdx = i;
        break;
      }
    }
  }

  if (nextIdx !== -1) {
    event.preventDefault();
    event.stopPropagation();
    const targetTab = props.tabs[nextIdx];
    if (targetTab) {
      selectTab(targetTab);
      tabButtonRefs.value[nextIdx]?.focus();
    }
  }
}
</script>

<template>
  <div
    role="tablist"
    class="ink-tabs"
    :class="`ink-tabs--${orientation}`"
    :aria-orientation="orientation"
  >
    <button
      v-for="(tab, index) in tabs"
      :key="tab.id"
      :ref="(el) => { tabButtonRefs[index] = el as HTMLButtonElement | null; }"
      type="button"
      role="tab"
      class="ink-tab"
      :class="{
        'ink-tab--active': tab.id === modelValue,
        'ink-tab--disabled': Boolean(tab.disabled),
      }"
      :disabled="tab.disabled"
      :aria-selected="tab.id === modelValue ? 'true' : 'false'"
      :tabindex="tab.id === modelValue ? 0 : -1"
      @click="selectTab(tab)"
      @keydown="handleKeydown($event, index)"
    >
      <SvgIcon v-if="tab.icon" :name="tab.icon" :size="15" />
      <span class="ink-tab-label">{{ tab.label }}</span>
      <span
        v-if="tab.badge !== undefined && tab.badge !== null && tab.badge !== ''"
        class="ink-tab-badge"
      >
        {{ tab.badge }}
      </span>
    </button>
  </div>
</template>
