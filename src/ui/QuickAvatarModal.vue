<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { closeQuickAvatarModal, floorStageState } from '../state/floorStageState';
import { createQuickChatCharacterAndAvatar } from '../state/pipeline';
import { chatSettings } from '../state/settings';
import { InkButton, InkInput, InkModal, InkTextarea, SvgIcon, useToast } from './components';

const toast = useToast();

const name = ref('');
const staticTags = ref('');
const staticNatural = ref('');
const briefNote = ref('');
const submitting = ref(false);
let activeAbort: AbortController | null = null;

const matchedExistingCard = computed(() => {
  const normalize = (raw: string) => raw.trim().replace(/^@+/, '').trim().toLowerCase();
  const target = normalize(name.value);
  if (!target) return null;
  return chatSettings.characters.find((card) => normalize(card.name) === target) ?? null;
});

function resetForm(): void {
  name.value = floorStageState.quickAvatarModal.speakerName || '';
  staticTags.value = '';
  staticNatural.value = '';
  briefNote.value = '';
}

function abortActive(): void {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
}

watch(
  () => [floorStageState.quickAvatarModal.open, floorStageState.quickAvatarModal.speakerName] as const,
  ([open]) => {
    if (open) {
      resetForm();
    } else {
      abortActive();
      submitting.value = false;
    }
  },
  { immediate: true },
);

function handleClose(): void {
  abortActive();
  submitting.value = false;
  closeQuickAvatarModal();
}

function handleOpenChange(open: boolean): void {
  if (!open) handleClose();
}

async function handleSubmit(): Promise<void> {
  if (submitting.value) return;
  const cleanName = name.value.trim().replace(/^@+/, '').trim();
  if (!cleanName) {
    toast.warning('请填写角色名称');
    return;
  }
  abortActive();
  const controller = new AbortController();
  activeAbort = controller;
  submitting.value = true;
  try {
    const trimmedTags = staticTags.value.trim();
    const trimmedNatural = staticNatural.value.trim();
    const trimmedBrief = briefNote.value.trim();
    const result = await createQuickChatCharacterAndAvatar({
      name: cleanName,
      staticTags: trimmedTags || undefined,
      staticNatural: trimmedNatural || undefined,
      briefNote: trimmedBrief || undefined,
      signal: controller.signal,
    });
    if (activeAbort !== controller || controller.signal.aborted) return;
    toast.success(`已为「${result.card.name}」建卡并生成头像`);
    closeQuickAvatarModal();
  } catch (error) {
    if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return;
    }
    toast.error(`生成头像失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (activeAbort === controller) {
      activeAbort = null;
      submitting.value = false;
    }
  }
}

onBeforeUnmount(() => {
  abortActive();
});
</script>

<template>
  <InkModal
    :open="floorStageState.quickAvatarModal.open"
    title="新建角色卡并生成头像"
    subtitle="该角色尚未建卡，补充外貌描述后将自动加入当前聊天角色名录并生成 1 张通用头像"
    width="md"
    data-ink-quick-avatar-modal
    @update:open="handleOpenChange"
  >
    <div class="ink-quick-avatar-form" data-ink-quick-avatar-form>
      <InkInput
        v-model="name"
        label="角色名称"
        placeholder="例如：白露"
        :disabled="submitting"
        data-ink-input="quick-avatar-name"
      />

      <div
        v-if="matchedExistingCard"
        class="ink-quick-avatar-notice"
        role="status"
        data-ink-quick-avatar-existing-notice
      >
        <SvgIcon name="info" :size="14" />
        <span>当前聊天已存在同名角色卡「{{ matchedExistingCard.name }}」，留空的外貌与备注将保留原有内容。</span>
      </div>

      <InkTextarea
        v-model="staticTags"
        label="固定外貌标签（NAI / Anima）"
        :rows="2"
        monospace
        :disabled="submitting"
        placeholder="1girl, silver long hair, amber eyes"
        data-ink-input="quick-avatar-tags"
      />

      <InkTextarea
        v-model="staticNatural"
        label="自然语言外貌描述（留空回退标签）"
        :rows="2"
        :disabled="submitting"
        placeholder="A young woman with long silver hair and amber eyes"
        data-ink-input="quick-avatar-natural"
      />

      <InkInput
        v-model="briefNote"
        label="身份备注（可选）"
        placeholder="例如：书店店主，气质沉静"
        :disabled="submitting"
        data-ink-input="quick-avatar-brief"
      />
    </div>

    <template #footer>
      <InkButton
        variant="ghost"
        size="sm"
        data-ink-action="quick-avatar-cancel"
        @click="handleClose"
      >
        取消
      </InkButton>
      <InkButton
        variant="primary"
        size="sm"
        :loading="submitting"
        :disabled="submitting"
        data-ink-action="quick-avatar-submit"
        @click="handleSubmit"
      >
        <SvgIcon name="sparkles" :size="13" />
        <span>{{ submitting ? '建卡并生成中…' : '新建并生成头像' }}</span>
      </InkButton>
    </template>
  </InkModal>
</template>
