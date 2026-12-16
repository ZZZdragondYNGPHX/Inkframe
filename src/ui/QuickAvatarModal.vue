<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  characterIdentityKey,
  normalizeCharacterName,
  normalizeCharacterQualifier,
} from '../core/charExpand';
import { extractCharacterFromCurrentChat } from '../state/characterTools';
import { closeQuickAvatarModal, floorStageState } from '../state/floorStageState';
import { createQuickChatCharacterAndAvatar } from '../state/pipeline';
import { chatSettings } from '../state/settings';
import { InkButton, InkInput, InkModal, InkTextarea, SvgIcon, useToast } from './components';

const toast = useToast();

const name = ref('');
const qualifier = ref('');
const staticTags = ref('');
const staticNatural = ref('');
const briefNote = ref('');
const submitting = ref(false);
const extracting = ref(false);
let activeAbort: AbortController | null = null;
let extractAbort: AbortController | null = null;

const matchedExistingCard = computed(() => {
  const cleanName = normalizeCharacterName(name.value);
  if (!cleanName) return null;
  const targetKey = characterIdentityKey({ name: cleanName, qualifier: qualifier.value });
  return chatSettings.characters.find((card) => characterIdentityKey(card) === targetKey) ?? null;
});

function resetForm(): void {
  name.value = floorStageState.quickAvatarModal.speakerName || '';
  qualifier.value = '';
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

function abortExtract(): void {
  if (extractAbort) {
    extractAbort.abort();
    extractAbort = null;
  }
  extracting.value = false;
}

watch(
  () =>
    [
      floorStageState.quickAvatarModal.open,
      floorStageState.quickAvatarModal.speakerName,
      floorStageState.quickAvatarModal.messageId,
    ] as const,
  ([open]) => {
    if (open) {
      abortExtract();
      resetForm();
    } else {
      abortActive();
      abortExtract();
      submitting.value = false;
    }
  },
  { immediate: true },
);

function handleClose(): void {
  abortActive();
  abortExtract();
  submitting.value = false;
  closeQuickAvatarModal();
}

function handleOpenChange(open: boolean): void {
  if (!open) handleClose();
}

async function handleAiExtract(): Promise<void> {
  if (submitting.value) return;
  if (extracting.value) {
    abortExtract();
    toast.info('已取消上下文外貌提取');
    return;
  }
  const cleanName = normalizeCharacterName(name.value);
  if (!cleanName) {
    toast.warning('请先填写角色名称');
    return;
  }
  abortExtract();
  const controller = new AbortController();
  extractAbort = controller;
  extracting.value = true;
  try {
    const cleanQualifier = normalizeCharacterQualifier(qualifier.value) || undefined;
    const candidate = await extractCharacterFromCurrentChat({
      name: cleanName,
      qualifier: cleanQualifier,
      messageId: floorStageState.quickAvatarModal.messageId ?? undefined,
      signal: controller.signal,
    });
    if (extractAbort !== controller || controller.signal.aborted || !floorStageState.quickAvatarModal.open) {
      return;
    }
    if (!qualifier.value.trim() && candidate.qualifier) {
      qualifier.value = candidate.qualifier;
    }
    if (candidate.staticTraits.tags) {
      staticTags.value = candidate.staticTraits.tags;
    }
    if (candidate.staticTraits.natural) {
      staticNatural.value = candidate.staticTraits.natural;
    }
    if (candidate.briefNote) {
      briefNote.value = candidate.briefNote;
    }
    toast.success('已从当前上下文提取角色外貌');
  } catch (error) {
    if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return;
    }
    toast.error(`提取外貌失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (extractAbort === controller) {
      extractAbort = null;
      extracting.value = false;
    }
  }
}

async function handleSubmit(): Promise<void> {
  if (submitting.value || extracting.value) return;
  const cleanName = normalizeCharacterName(name.value);
  if (!cleanName) {
    toast.warning('请填写角色名称');
    return;
  }
  abortActive();
  const controller = new AbortController();
  activeAbort = controller;
  submitting.value = true;
  try {
    const trimmedQualifier = normalizeCharacterQualifier(qualifier.value);
    const trimmedTags = staticTags.value.trim();
    const trimmedNatural = staticNatural.value.trim();
    const trimmedBrief = briefNote.value.trim();
    const result = await createQuickChatCharacterAndAvatar({
      name: cleanName,
      ...(trimmedQualifier ? { qualifier: trimmedQualifier } : {}),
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
  abortExtract();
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
      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="name"
          label="角色名称"
          placeholder="例如：白露"
          :disabled="submitting || extracting"
          data-ink-input="quick-avatar-name"
        />
        <InkInput
          v-model="qualifier"
          label="特殊标注（可选）"
          placeholder="例如：原神 / 少女期"
          :disabled="submitting || extracting"
          data-ink-input="quick-avatar-qualifier"
        />
      </div>

      <div class="ink-quick-avatar-ai-row">
        <div class="ink-quick-avatar-ai-info">
          <span class="ink-char-ai-badge" aria-hidden="true">
            <SvgIcon name="wand" :size="13" />
          </span>
          <div class="ink-quick-avatar-ai-copy">
            <span class="ink-quick-avatar-ai-title">AI 上下文提取</span>
            <span class="ink-quick-avatar-ai-hint">
              从当前楼层与世界书自动抓取该角色外貌与身份
            </span>
          </div>
        </div>
        <InkButton
          :variant="extracting ? 'danger' : 'secondary'"
          size="sm"
          class="ink-quick-avatar-ai-btn"
          :disabled="submitting"
          data-ink-action="quick-avatar-ai-extract"
          @click="handleAiExtract"
        >
          <SvgIcon :name="extracting ? 'close' : 'sparkles'" :size="13" />
          <span>{{ extracting ? '取消提取' : 'AI 从本楼上下文提取' }}</span>
        </InkButton>
      </div>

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
        :disabled="submitting || extracting"
        placeholder="1girl, silver long hair, amber eyes"
        data-ink-input="quick-avatar-tags"
      />

      <InkTextarea
        v-model="staticNatural"
        label="自然语言外貌描述（留空回退标签）"
        :rows="2"
        :disabled="submitting || extracting"
        placeholder="A young woman with long silver hair and amber eyes"
        data-ink-input="quick-avatar-natural"
      />

      <InkInput
        v-model="briefNote"
        label="身份备注（可选）"
        placeholder="例如：书店店主，气质沉静"
        :disabled="submitting || extracting"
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
        :disabled="submitting || extracting"
        data-ink-action="quick-avatar-submit"
        @click="handleSubmit"
      >
        <SvgIcon name="sparkles" :size="13" />
        <span>{{ submitting ? '建卡并生成中…' : '新建并生成头像' }}</span>
      </InkButton>
    </template>
  </InkModal>
</template>
