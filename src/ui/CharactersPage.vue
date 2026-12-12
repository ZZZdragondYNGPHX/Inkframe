<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, toRaw } from 'vue';
import type { CharacterCard } from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerImagePath } from '../st/files';
import {
  imageHistoryEntries,
  imageHistoryLoaded,
  imageHistoryLoading,
  loadImageHistory,
} from '../state/imageHistory';
import { chatSettings, settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSubPage,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import {
  createUid,
  persistChatSettings,
  persistSettings,
  uploadLocalImageFile,
} from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

type CharacterScope = 'global' | 'chat';
const activeScope = ref<CharacterScope>('global');

const currentList = computed<CharacterCard[]>(() =>
  activeScope.value === 'global' ? settings.globalCharacters : chatSettings.characters,
);

interface CharacterDraft {
  id: string;
  isNew: boolean;
  scope: CharacterScope;
  chatId?: string;
  metadataRef?: Record<string, unknown>;
  name: string;
  avatarImage?: string;
  referenceImage?: string;
  aliasesText: string;
  briefNote: string;
  staticTags: string;
  staticNatural: string;
  dynamicTags: string;
  dynamicNatural: string;
}

const charDraft = ref<CharacterDraft | null>(null);
const avatarUploadInput = ref<HTMLInputElement | null>(null);
const avatarUploading = ref(false);
const avatarPickerOpen = ref(false);
const refUploadInput = ref<HTMLInputElement | null>(null);
const refUploading = ref(false);
const refPickerOpen = ref(false);
const brokenAvatars = reactive<Record<string, boolean>>({});
let avatarActionToken = 0;
let activeAvatarUploadToken = 0;
let refActionToken = 0;
let activeRefUploadToken = 0;

function bumpAvatarActionToken(): number {
  avatarActionToken += 1;
  return avatarActionToken;
}

function bumpRefActionToken(): number {
  refActionToken += 1;
  return refActionToken;
}

function hasValidAvatar(path: string | undefined): boolean {
  return Boolean(path && !brokenAvatars[path]);
}

function markAvatarBroken(path: string | undefined): void {
  if (path) brokenAvatars[path] = true;
}

function setDraftAvatar(path: string | undefined): void {
  if (!charDraft.value) return;
  if (path) delete brokenAvatars[path];
  charDraft.value.avatarImage = path;
}

function removeDraftAvatar(): void {
  bumpAvatarActionToken();
  setDraftAvatar(undefined);
}

function setDraftReferenceImage(path: string | undefined): void {
  if (!charDraft.value) return;
  if (path) delete brokenAvatars[path];
  charDraft.value.referenceImage = path;
}

function removeDraftReferenceImage(): void {
  bumpRefActionToken();
  setDraftReferenceImage(undefined);
}

function switchScope(next: CharacterScope): void {
  activeScope.value = next;
  if (charDraft.value && charDraft.value.scope !== next) {
    closeEditor();
  }
}

function parseAliases(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,，]/)) {
    const trimmed = part.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

function hasDefaultDynamic(card: CharacterCard): boolean {
  return Boolean(card.defaultDynamic?.tags?.trim() || card.defaultDynamic?.natural?.trim());
}

function currentChatScopeId(): string {
  const ctx = tryGetStContext();
  return ctx ? getChatId(ctx) : '';
}

function closeEditor(): void {
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  refUploading.value = false;
  charDraft.value = null;
  avatarPickerOpen.value = false;
  refPickerOpen.value = false;
}

function startCreateCharacter(): void {
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  refUploading.value = false;
  avatarPickerOpen.value = false;
  refPickerOpen.value = false;
  charDraft.value = {
    id: createUid('char'),
    isNew: true,
    scope: activeScope.value,
    chatId: activeScope.value === 'chat' ? currentChatScopeId() : undefined,
    metadataRef: activeScope.value === 'chat' ? tryGetStContext()?.chatMetadata : undefined,
    name: '',
    aliasesText: '',
    briefNote: '',
    staticTags: '',
    staticNatural: '',
    dynamicTags: '',
    dynamicNatural: '',
  };
}

function startEditCharacter(card: CharacterCard): void {
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  refUploading.value = false;
  avatarPickerOpen.value = false;
  refPickerOpen.value = false;
  charDraft.value = {
    id: card.id,
    isNew: false,
    scope: activeScope.value,
    chatId: activeScope.value === 'chat' ? currentChatScopeId() : undefined,
    metadataRef: activeScope.value === 'chat' ? tryGetStContext()?.chatMetadata : undefined,
    name: card.name,
    avatarImage: card.avatarImage,
    referenceImage: card.referenceImage,
    aliasesText: card.aliases.join(', '),
    briefNote: card.briefNote ?? '',
    staticTags: card.staticTraits.tags,
    staticNatural: card.staticTraits.natural,
    dynamicTags: card.defaultDynamic?.tags ?? '',
    dynamicNatural: card.defaultDynamic?.natural ?? '',
  };
}

async function handleAvatarFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file || !charDraft.value) return;

  const expectedId = charDraft.value.id;
  const token = bumpAvatarActionToken();
  activeAvatarUploadToken = token;
  avatarUploading.value = true;
  try {
    const path = await uploadLocalImageFile(file);
    if (charDraft.value?.id === expectedId && token === avatarActionToken) {
      setDraftAvatar(path);
      toast.success('头像已上传');
    }
  } catch (error) {
    if (charDraft.value?.id === expectedId && token === avatarActionToken) {
      toast.error(`上传失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (activeAvatarUploadToken === token) {
      avatarUploading.value = false;
    }
  }
}

function toggleAvatarPicker(): void {
  avatarPickerOpen.value = !avatarPickerOpen.value;
  if (avatarPickerOpen.value && !imageHistoryLoaded.value && !imageHistoryLoading.value) {
    void loadImageHistory().catch(() => {});
  }
}

function pickAvatarFromHistory(path: string): void {
  if (!isServerImagePath(path)) {
    toast.error('图片路径无效');
    return;
  }
  bumpAvatarActionToken();
  setDraftAvatar(path);
  avatarPickerOpen.value = false;
}

async function handleRefFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file || !charDraft.value) return;

  const expectedId = charDraft.value.id;
  const token = bumpRefActionToken();
  activeRefUploadToken = token;
  refUploading.value = true;
  try {
    const path = await uploadLocalImageFile(file);
    if (charDraft.value?.id === expectedId && token === refActionToken) {
      setDraftReferenceImage(path);
      toast.success('人物视觉基准图已上传');
    }
  } catch (error) {
    if (charDraft.value?.id === expectedId && token === refActionToken) {
      toast.error(`上传失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (activeRefUploadToken === token) {
      refUploading.value = false;
    }
  }
}

function toggleRefPicker(): void {
  refPickerOpen.value = !refPickerOpen.value;
  if (refPickerOpen.value && !imageHistoryLoaded.value && !imageHistoryLoading.value) {
    void loadImageHistory().catch(() => {});
  }
}

function pickRefFromHistory(path: string): void {
  if (!isServerImagePath(path)) {
    toast.error('图片路径无效');
    return;
  }
  bumpRefActionToken();
  setDraftReferenceImage(path);
  refPickerOpen.value = false;
}

async function saveCharacterDraft(): Promise<void> {
  if (avatarUploading.value || refUploading.value) return;
  const expectedDraft = charDraft.value;
  if (!expectedDraft) return;
  const draft = expectedDraft;

  if (
    draft.scope === 'chat' &&
    ((draft.chatId !== undefined && currentChatScopeId() !== draft.chatId) ||
      (draft.metadataRef !== undefined && tryGetStContext()?.chatMetadata !== toRaw(draft.metadataRef)))
  ) {
    closeEditor();
    toast.warning('当前聊天已切换，原聊天的角色草稿已取消保存，请在新聊天中重新编辑');
    return;
  }

  const cleanName = draft.name.trim().replace(/^@+/, '');
  if (!cleanName) {
    toast.warning('请填写角色名称');
    return;
  }

  const dynTags = draft.dynamicTags.trim();
  const dynNatural = draft.dynamicNatural.trim();
  const hasDyn = Boolean(dynTags || dynNatural);
  const briefNote = draft.briefNote.trim();
  const avatarImage =
    draft.avatarImage && isServerImagePath(draft.avatarImage) ? draft.avatarImage : undefined;
  const referenceImage =
    draft.referenceImage && isServerImagePath(draft.referenceImage)
      ? draft.referenceImage
      : undefined;

  const next: CharacterCard = {
    id: draft.id,
    name: cleanName,
    ...(avatarImage ? { avatarImage } : {}),
    ...(referenceImage ? { referenceImage } : {}),
    aliases: parseAliases(draft.aliasesText),
    ...(briefNote ? { briefNote } : {}),
    staticTraits: {
      tags: draft.staticTags.trim(),
      natural: draft.staticNatural.trim(),
    },
    ...(hasDyn
      ? {
          defaultDynamic: {
            ...(dynTags ? { tags: dynTags } : {}),
            ...(dynNatural ? { natural: dynNatural } : {}),
          },
        }
      : {}),
  };

  const targetList =
    draft.scope === 'global' ? settings.globalCharacters : chatSettings.characters;
  const idx = targetList.findIndex((c) => c.id === next.id);
  const previous = idx >= 0 ? JSON.parse(JSON.stringify(targetList[idx])) : null;
  if (idx >= 0) {
    targetList.splice(idx, 1, next);
  } else {
    targetList.push(next);
  }

  if (draft.scope === 'global') {
    if (!persistSettings(toast)) {
      if (previous && idx >= 0) targetList.splice(idx, 1, previous);
      else if (idx === -1) {
        const addedIdx = targetList.findIndex((c) => c.id === next.id);
        if (addedIdx >= 0) targetList.splice(addedIdx, 1);
      }
      return;
    }
    toast.success(`已保存「@${next.name}」`);
  } else {
    const saved = await persistChatSettings(toast);
    if (saved) {
      toast.success(`已保存「@${next.name}」`);
    }
  }

  if (charDraft.value === expectedDraft) {
    closeEditor();
  }
}

async function deleteCharacter(card: CharacterCard): Promise<void> {
  const accepted = await confirm({
    title: '删除角色卡',
    message: `确定删除「@${card.name}」吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const targetList =
    activeScope.value === 'global' ? settings.globalCharacters : chatSettings.characters;
  const idx = targetList.findIndex((c) => c.id === card.id);
  if (idx >= 0) {
    targetList.splice(idx, 1);
  }
  if (charDraft.value?.id === card.id) {
    closeEditor();
  }

  if (activeScope.value === 'global') {
    if (persistSettings(toast)) {
      toast.success(`已删除「@${card.name}」`);
    }
  } else {
    const saved = await persistChatSettings(toast);
    if (saved) {
      toast.success(`已删除「@${card.name}」`);
    }
  }
}

onBeforeUnmount(() => {
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  refUploading.value = false;
});
</script>

<template>
  <div class="ink-page" data-ink-page="characters">
    <template v-if="!charDraft">
      <header class="ink-page-header">
        <div class="ink-page-heading">
          <h2 class="ink-page-title">角色卡</h2>
        </div>
        <div class="ink-page-actions">
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="add-character"
            @click="startCreateCharacter"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建角色</span>
          </InkButton>
        </div>
      </header>

      <!-- Scope Switcher -->
      <div class="ink-section-head">
        <div class="ink-segmented" role="tablist" aria-label="角色作用域">
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': activeScope === 'global' }"
            :aria-selected="activeScope === 'global' ? 'true' : 'false'"
            data-ink-char-scope="global"
            @click="switchScope('global')"
          >
            <span>全局</span>
            <span class="ink-filter-count">({{ settings.globalCharacters.length }})</span>
          </button>
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': activeScope === 'chat' }"
            :aria-selected="activeScope === 'chat' ? 'true' : 'false'"
            data-ink-char-scope="chat"
            @click="switchScope('chat')"
          >
            <span>当前聊天</span>
            <span class="ink-filter-count">({{ chatSettings.characters.length }})</span>
          </button>
        </div>
      </div>

      <InkEmptyState
        v-if="currentList.length === 0"
        icon="user"
        :title="activeScope === 'global' ? '暂无全局角色' : '当前聊天暂无角色覆盖'"
        :description="activeScope === 'global' ? '添加常驻角色的外貌特征，生图时用 @角色名 自动展开。' : '为当前聊天覆写角色造型或添加专属角色。'"
      >
        <InkButton variant="primary" size="sm" @click="startCreateCharacter">
          <SvgIcon name="plus" :size="14" />
          <span>新建角色</span>
        </InkButton>
      </InkEmptyState>

      <div v-else class="ink-list">
        <div
          v-for="card in currentList"
          :key="card.id"
          class="ink-list-row"
          :data-ink-char-id="card.id"
        >
          <div class="ink-char-avatar" data-ink-char-avatar>
            <img
              v-if="hasValidAvatar(card.avatarImage)"
              :src="card.avatarImage"
              :alt="card.name"
              loading="lazy"
              @error="markAvatarBroken(card.avatarImage)"
            />
            <SvgIcon v-else name="user" :size="18" />
          </div>

          <div class="ink-list-main">
            <div class="ink-list-title-line">
              <span class="ink-list-title">@{{ card.name }}</span>
              <span
                v-for="alias in card.aliases"
                :key="alias"
                class="ink-badge ink-badge--muted"
              >
                {{ alias }}
              </span>
              <span
                v-if="hasDefaultDynamic(card)"
                class="ink-badge ink-badge--accent"
              >
                含默认常服
              </span>
              <span
                v-if="card.referenceImage"
                class="ink-badge ink-badge--info"
                data-ink-char-ref-badge
              >
                含基准图
              </span>
            </div>
            <div class="ink-list-meta">
              <span v-if="card.briefNote">{{ card.briefNote }}</span>
              <span class="ink-list-mono">
                {{ card.staticTraits.tags || card.staticTraits.natural || '未填外貌词' }}
              </span>
            </div>
          </div>

          <div class="ink-list-actions">
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="edit-character"
              @click="startEditCharacter(card)"
            >
              <SvgIcon name="edit" :size="13" />
              <span>编辑</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="delete-character"
              @click="deleteCharacter(card)"
            >
              <SvgIcon name="trash" :size="13" />
              <span>删除</span>
            </InkButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Character Card Editor Sub-page -->
    <InkSubPage
      v-else
      :subtitle="charDraft.scope === 'global' ? '角色名录 · 全局' : '角色名录 · 当前聊天'"
      :title="`${charDraft.isNew ? '新建' : '编辑'}${charDraft.scope === 'global' ? '角色' : '当前聊天角色'}`"
      data-ink-editor="character"
      @back="closeEditor"
    >

      <!-- Avatar Picker -->
      <div class="ink-media-field" data-ink-char-avatar-editor>
        <span class="ink-field-label">头像</span>
        <div class="ink-media-editor-row">
          <div class="ink-media-thumb ink-media-thumb--avatar">
            <img
              v-if="hasValidAvatar(charDraft.avatarImage)"
              :src="charDraft.avatarImage"
              :alt="charDraft.name || '角色头像'"
              @error="markAvatarBroken(charDraft.avatarImage)"
            />
            <div v-else class="ink-media-thumb-empty">
              <SvgIcon name="user" :size="20" />
            </div>
          </div>

          <div class="ink-media-actions">
            <InkButton
              variant="secondary"
              size="sm"
              :loading="avatarUploading"
              data-ink-action="upload-char-avatar"
              @click="avatarUploadInput?.click()"
            >
              <SvgIcon name="upload" :size="13" />
              <span>上传头像</span>
            </InkButton>
            <input
              ref="avatarUploadInput"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="ink-sr-file-input"
              data-ink-input="char-avatar-file"
              @change="handleAvatarFileChange"
            />

            <InkButton
              variant="secondary"
              size="sm"
              data-ink-action="pick-char-avatar"
              @click="toggleAvatarPicker"
            >
              <SvgIcon name="image" :size="13" />
              <span>从画廊选择</span>
            </InkButton>

            <InkButton
              v-if="charDraft.avatarImage"
              variant="ghost"
              size="sm"
              data-ink-action="remove-char-avatar"
              @click="removeDraftAvatar"
            >
              <SvgIcon name="trash" :size="13" />
              <span>移除头像</span>
            </InkButton>
          </div>
        </div>

        <div
          v-if="avatarPickerOpen"
          class="ink-history-picker"
          data-ink-gallery-picker="char-avatar"
        >
          <div v-if="imageHistoryLoading" class="ink-history-picker-empty">加载画廊中…</div>
          <div v-else-if="imageHistoryEntries.length === 0" class="ink-history-picker-empty">
            画廊暂无可用图片
          </div>
          <div v-else class="ink-history-picker-grid">
            <button
              v-for="entry in imageHistoryEntries"
              :key="entry.id"
              type="button"
              class="ink-history-picker-item"
              :class="{
                'ink-history-picker-item--selected': charDraft.avatarImage === entry.path,
              }"
              :data-ink-picker-entry-id="entry.id"
              @click="pickAvatarFromHistory(entry.path)"
            >
              <img :src="entry.path" :alt="entry.stylePresetName || '历史图'" loading="lazy" />
            </button>
          </div>
        </div>
      </div>

      <!-- Visual Identity Reference Image Picker -->
      <div class="ink-media-field ink-char-ref-field" data-ink-char-ref-editor>
        <div class="ink-sb-block-head">
          <span class="ink-field-label">人物视觉基准图（参考图）</span>
          <span v-if="!charDraft.referenceImage" class="ink-field-hint">
            留空时按需回退使用头像
          </span>
        </div>

        <div class="ink-media-editor-row">
          <div class="ink-media-thumb ink-media-thumb--avatar">
            <img
              v-if="hasValidAvatar(charDraft.referenceImage)"
              :src="charDraft.referenceImage"
              :alt="`${charDraft.name || '角色'}视觉基准图`"
              @error="markAvatarBroken(charDraft.referenceImage)"
            />
            <div v-else class="ink-media-thumb-empty">
              <SvgIcon name="image" :size="18" />
            </div>
          </div>

          <div class="ink-media-actions">
            <InkButton
              variant="secondary"
              size="sm"
              :loading="refUploading"
              data-ink-action="upload-char-ref"
              @click="refUploadInput?.click()"
            >
              <SvgIcon name="upload" :size="13" />
              <span>上传参考图</span>
            </InkButton>
            <input
              ref="refUploadInput"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="ink-sr-file-input"
              data-ink-input="char-ref-file"
              @change="handleRefFileChange"
            />

            <InkButton
              variant="secondary"
              size="sm"
              data-ink-action="pick-char-ref"
              @click="toggleRefPicker"
            >
              <SvgIcon name="image" :size="13" />
              <span>从画廊选择</span>
            </InkButton>

            <InkButton
              v-if="charDraft.referenceImage"
              variant="ghost"
              size="sm"
              data-ink-action="remove-char-ref"
              @click="removeDraftReferenceImage"
            >
              <SvgIcon name="trash" :size="13" />
              <span>移除</span>
            </InkButton>
          </div>
        </div>

        <div
          v-if="refPickerOpen"
          class="ink-history-picker"
          data-ink-gallery-picker="char-ref"
        >
          <div v-if="imageHistoryLoading" class="ink-history-picker-empty">加载画廊中…</div>
          <div v-else-if="imageHistoryEntries.length === 0" class="ink-history-picker-empty">
            画廊暂无可用图片
          </div>
          <div v-else class="ink-history-picker-grid">
            <button
              v-for="entry in imageHistoryEntries"
              :key="entry.id"
              type="button"
              class="ink-history-picker-item"
              :class="{
                'ink-history-picker-item--selected': charDraft.referenceImage === entry.path,
              }"
              :data-ink-ref-picker-entry-id="entry.id"
              @click="pickRefFromHistory(entry.path)"
            >
              <img :src="entry.path" :alt="entry.stylePresetName || '历史图'" loading="lazy" />
            </button>
          </div>
        </div>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="charDraft.name"
          label="角色名"
          placeholder="例如：白露"
          data-ink-input="char-name"
        />
        <InkInput
          v-model="charDraft.aliasesText"
          label="别名（逗号分隔）"
          placeholder="例如：小白, 露露"
          data-ink-input="char-aliases"
        />
      </div>

      <InkInput
        v-model="charDraft.briefNote"
        label="身份备注（可选）"
        placeholder="例如：书店店主，仅给写词 LLM 参考"
        data-ink-input="char-brief"
      />

      <!-- Static Traits -->
      <div class="ink-editor-subblock">
        <h5 class="ink-editor-subtitle">固定外貌</h5>
        <span class="ink-field-hint">
          仅写发色、瞳色、体型等固定特征；勿写 solo、服装或固定表情（多人场景会冲突）
        </span>
        <div class="ink-editor-grid ink-editor-grid--2">
          <InkTextarea
            v-model="charDraft.staticTags"
            label="标签（NAI / Anima）"
            :rows="3"
            monospace
            placeholder="1girl, silver long hair, amber eyes"
            data-ink-input="char-static-tags"
          />
          <InkTextarea
            v-model="charDraft.staticNatural"
            label="自然语言（留空回退标签）"
            :rows="3"
            placeholder="A young woman with long silver hair and amber eyes"
            data-ink-input="char-static-natural"
          />
        </div>
      </div>

      <!-- Optional Default Dynamic -->
      <div class="ink-editor-subblock">
        <h5 class="ink-editor-subtitle">默认常服（可选，剧情有换装时自动覆盖）</h5>
        <div class="ink-editor-grid ink-editor-grid--2">
          <InkTextarea
            v-model="charDraft.dynamicTags"
            label="标签"
            :rows="2"
            monospace
            placeholder="white knit sweater, pleated skirt"
            data-ink-input="char-dynamic-tags"
          />
          <InkTextarea
            v-model="charDraft.dynamicNatural"
            label="自然语言"
            :rows="2"
            placeholder="wearing a white knit sweater and pleated skirt"
            data-ink-input="char-dynamic-natural"
          />
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="closeEditor">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          :disabled="avatarUploading || refUploading"
          data-ink-action="save-character"
          @click="saveCharacterDraft"
        >
          保存
        </InkButton>
      </template>
    </InkSubPage>
  </div>
</template>
