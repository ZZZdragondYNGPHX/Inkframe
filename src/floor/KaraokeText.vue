<script setup lang="ts">
import { computed } from 'vue';
import { audioPlayerState } from '../audio/player';
import { computeKaraokeProgress } from '../core/floorLayout';

const props = defineProps<{
  text: string;
  active: boolean;
}>();

const parts = computed(() => {
  if (!props.active) return null;
  const chars = Array.from(props.text);
  const { revealedChars, charProgress } = computeKaraokeProgress(
    props.text,
    audioPlayerState.currentTime,
    audioPlayerState.duration,
  );
  const lit = chars.slice(0, revealedChars).join('');
  const current = revealedChars < chars.length ? chars[revealedChars]! : '';
  const rest = revealedChars < chars.length ? chars.slice(revealedChars + 1).join('') : '';
  return {
    lit,
    current,
    rest,
    pct: Math.round(charProgress * 100),
  };
});
</script>

<template>
  <template v-if="parts">
    <span class="ink-karaoke-lit" data-ink-karaoke-part="lit">{{ parts.lit }}</span>
    <span
      class="ink-karaoke-head"
      data-ink-karaoke-part="head"
      :style="{ '--ink-kp': `${parts.pct}%` }"
    >{{ parts.current }}</span>
    <span class="ink-karaoke-rest" data-ink-karaoke-part="rest">{{ parts.rest }}</span>
  </template>
  <template v-else>{{ text }}</template>
</template>
