<script setup lang="ts">
import { dismissToast, toastItemsRef } from './toastState';
import type { ToastType } from './toastState';
import SvgIcon from './SvgIcon.vue';
import type { IconName } from './SvgIcon.vue';

withDefaults(
  defineProps<{
    position?: 'top-right' | 'bottom-center';
  }>(),
  {
    position: 'top-right',
  },
);

const ICON_BY_TYPE: Record<ToastType, IconName> = {
  info: 'info',
  success: 'check',
  warning: 'alert',
  error: 'x-circle',
};
</script>

<template>
  <div
    class="ink-toast-region"
    :class="`ink-toast-region--${position}`"
    role="region"
    aria-label="通知提示"
    aria-live="polite"
  >
    <TransitionGroup name="ink-toast">
      <div
        v-for="item in toastItemsRef"
        :key="item.id"
        class="ink-toast"
        :class="`ink-toast--${item.type}`"
        :role="item.type === 'error' ? 'alert' : 'status'"
      >
        <span class="ink-toast-icon">
          <SvgIcon :name="ICON_BY_TYPE[item.type]" :size="15" />
        </span>
        <span class="ink-toast-message">{{ item.message }}</span>
        <button
          type="button"
          class="ink-toast-close"
          aria-label="关闭通知"
          @click="dismissToast(item.id)"
        >
          <SvgIcon name="close" :size="13" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
