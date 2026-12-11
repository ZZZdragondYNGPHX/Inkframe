<script setup lang="ts">
import SvgIcon from './SvgIcon.vue';
import type { IconName } from './SvgIcon.vue';

withDefaults(
  defineProps<{
    icon?: IconName;
    title: string;
    description?: string;
    compact?: boolean;
  }>(),
  {
    icon: 'sparkles',
    compact: false,
  },
);
</script>

<template>
  <div class="ink-empty" :class="{ 'ink-empty--compact': compact }">
    <div class="ink-empty-medallion" aria-hidden="true">
      <slot name="icon">
        <SvgIcon :name="icon" :size="compact ? 18 : 22" />
      </slot>
    </div>

    <h3 class="ink-empty-title">{{ title }}</h3>
    <p v-if="description" class="ink-empty-desc">{{ description }}</p>

    <div v-if="$slots.default || $slots.secondary" class="ink-empty-actions">
      <slot />
      <slot name="secondary" />
    </div>
  </div>
</template>
