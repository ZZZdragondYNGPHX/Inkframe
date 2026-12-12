<script setup lang="ts">
import { onMounted, ref } from 'vue';
import InkButton from './InkButton.vue';
import SvgIcon from './SvgIcon.vue';

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    backLabel?: string;
  }>(),
  {
    backLabel: '返回',
  },
);

const emit = defineEmits<{
  back: [];
}>();

const rootEl = ref<HTMLElement | null>(null);

onMounted(() => {
  const scrollContainer = rootEl.value?.closest<HTMLElement>('.ink-settings-content');
  if (scrollContainer) {
    scrollContainer.scrollTop = 0;
  }
});
</script>

<template>
  <div ref="rootEl" class="ink-subpage">
    <div class="ink-subpage-bar">
      <div class="ink-subpage-bar-left">
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="subpage-back"
          aria-label="取消编辑"
          @click="emit('back')"
        >
          <SvgIcon name="chevron-left" :size="15" />
          <span>{{ backLabel }}</span>
        </InkButton>
        <div class="ink-subpage-heading">
          <span v-if="subtitle" class="ink-subpage-crumb">{{ subtitle }}</span>
          <h4 class="ink-subpage-title">{{ title }}</h4>
        </div>
      </div>
      <div v-if="$slots.actions" class="ink-subpage-bar-actions">
        <slot name="actions" />
      </div>
    </div>
    <div class="ink-subpage-body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="ink-subpage-foot">
      <slot name="footer" />
    </div>
  </div>
</template>
