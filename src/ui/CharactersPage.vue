<script setup lang="ts">
import { computed, ref, toRaw } from 'vue';
import type { CharacterCard } from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { chatSettings, settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import { createUid, persistChatSettings, persistSettings } from './uiState';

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
  aliasesText: string;
  briefNote: string;
  staticTags: string;
  staticNatural: string;
  dynamicTags: string;
  dynamicNatural: string;
}

const charDraft = ref<CharacterDraft | null>(null);

function switchScope(next: CharacterScope): void {
  activeScope.value = next;
  if (charDraft.value && charDraft.value.scope !== next) {
    charDraft.value = null;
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

function startCreateCharacter(): void {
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
  charDraft.value = {
    id: card.id,
    isNew: false,
    scope: activeScope.value,
    chatId: activeScope.value === 'chat' ? currentChatScopeId() : undefined,
    metadataRef: activeScope.value === 'chat' ? tryGetStContext()?.chatMetadata : undefined,
    name: card.name,
    aliasesText: card.aliases.join(', '),
    briefNote: card.briefNote ?? '',
    staticTags: card.staticTraits.tags,
    staticNatural: card.staticTraits.natural,
    dynamicTags: card.defaultDynamic?.tags ?? '',
    dynamicNatural: card.defaultDynamic?.natural ?? '',
  };
}

async function saveCharacterDraft(): Promise<void> {
  const draft = charDraft.value;
  if (!draft) return;

  if (
    draft.scope === 'chat' &&
    ((draft.chatId !== undefined && currentChatScopeId() !== draft.chatId) ||
      (draft.metadataRef !== undefined && tryGetStContext()?.chatMetadata !== toRaw(draft.metadataRef)))
  ) {
    charDraft.value = null;
    toast.warning('当前聊天已切换，原聊天的角色草稿已取消保存，请在新聊天中重新编辑');
    return;
  }

  const cleanName = draft.name.trim().replace(/^@+/, '');
  if (!cleanName) {
    toast.warning('请先填写角色正式名称');
    return;
  }

  const dynTags = draft.dynamicTags.trim();
  const dynNatural = draft.dynamicNatural.trim();
  const hasDyn = Boolean(dynTags || dynNatural);
  const briefNote = draft.briefNote.trim();

  const next: CharacterCard = {
    id: draft.id,
    name: cleanName,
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
    toast.success(`已保存全局角色卡「@${next.name}」`);
  } else {
    const saved = await persistChatSettings(toast);
    if (saved) {
      toast.success(`已保存本聊天角色覆盖「@${next.name}」`);
    }
  }

  charDraft.value = null;
}

async function deleteCharacter(card: CharacterCard): Promise<void> {
  const scopeLabel = activeScope.value === 'global' ? '全局角色库' : '本聊天角色覆盖';
  const accepted = await confirm({
    title: '删除角色卡',
    message: `确定从${scopeLabel}中删除「@${card.name}」吗？`,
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
    charDraft.value = null;
  }

  if (activeScope.value === 'global') {
    if (persistSettings(toast)) {
      toast.success(`已删除全局角色卡「@${card.name}」`);
    }
  } else {
    const saved = await persistChatSettings(toast);
    if (saved) {
      toast.success(`已删除本聊天角色覆盖「@${card.name}」`);
    }
  }
}
</script>

<template>
  <div class="ink-page" data-ink-page="characters">
    <header class="ink-page-header">
      <div class="ink-page-heading">
        <h2 class="ink-page-title">轻量角色卡</h2>
        <p class="ink-page-desc">
          核心静态外貌由前端确定性保底展开，永不被 LLM 删改；可选默认常服仅作回退，剧情出现换装/动态时由 LLM 覆盖、绝不叠穿。
        </p>
      </div>
      <div class="ink-page-actions">
        <InkButton
          variant="primary"
          size="sm"
          data-ink-action="add-character"
          @click="startCreateCharacter"
        >
          <SvgIcon name="plus" :size="14" />
          <span>新建角色卡</span>
        </InkButton>
      </div>
    </header>

    <!-- Scope Switcher -->
    <div class="ink-section-head">
      <div class="ink-segmented" role="tablist" aria-label="角色库作用域">
        <button
          type="button"
          role="tab"
          class="ink-segmented-btn"
          :class="{ 'ink-segmented-btn--active': activeScope === 'global' }"
          :aria-selected="activeScope === 'global' ? 'true' : 'false'"
          data-ink-char-scope="global"
          @click="switchScope('global')"
        >
          <span>全局角色库</span>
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
          <span>本聊天角色覆盖</span>
          <span class="ink-filter-count">({{ chatSettings.characters.length }})</span>
        </button>
      </div>
    </div>

    <div class="ink-callout ink-callout--info">
      <SvgIcon name="info" :size="15" class="ink-callout-icon" />
      <div class="ink-callout-body">
        <span v-if="activeScope === 'global'">
          <strong>全局角色库（跨聊天复用）</strong>：存入扩展全局配置，所有聊天自动可用；若本聊天存在同名或同 ID 的角色覆盖卡，将自动优先采用本聊天版本。
        </span>
        <span v-else>
          <strong>本聊天角色覆盖（绑定当前聊天）</strong>：存入当前聊天元数据，同名或同 ID 时优先覆盖全局角色卡，适合为单条剧情设定限定服装或外貌变化。
        </span>
      </div>
    </div>

    <InkEmptyState
      v-if="currentList.length === 0 && !charDraft"
      icon="user"
      :title="activeScope === 'global' ? '全局角色库还是空的' : '本聊天尚未添加角色覆盖'"
      :description="
        activeScope === 'global'
          ? '为常驻主角登记发色、瞳色等静态外貌，提示词 LLM 只需引用 @角色名，生图前自动确定性保底展开。'
          : '若当前聊天需要覆盖某个全局角色的造型，或补充本剧情专属人物，可在此新增。'
      "
    >
      <InkButton variant="primary" size="sm" @click="startCreateCharacter">
        <SvgIcon name="plus" :size="14" />
        <span>创建角色卡</span>
      </InkButton>
    </InkEmptyState>

    <div v-else-if="currentList.length > 0" class="ink-list">
      <div
        v-for="card in currentList"
        :key="card.id"
        class="ink-list-row"
        :class="{ 'ink-list-row--editing': charDraft?.id === card.id }"
        :data-ink-char-id="card.id"
      >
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
              class="ink-badge"
              :class="hasDefaultDynamic(card) ? 'ink-badge--accent' : 'ink-badge--info'"
            >
              {{ hasDefaultDynamic(card) ? '含默认常服/动态' : '纯静态保底' }}
            </span>
          </div>
          <div class="ink-list-meta">
            <span v-if="card.briefNote">{{ card.briefNote }}</span>
            <span class="ink-list-mono">
              {{ card.staticTraits.tags || card.staticTraits.natural || '（未填静态外貌）' }}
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

    <!-- Character Card Editor -->
    <div v-if="charDraft" class="ink-editor" data-ink-editor="character">
      <div class="ink-editor-head">
        <h4 class="ink-editor-title">
          {{ charDraft.isNew ? '新建' : '编辑'
          }}{{ charDraft.scope === 'global' ? '全局角色卡' : '本聊天角色覆盖' }}
        </h4>
        <InkButton
          variant="ghost"
          size="sm"
          icon-only
          aria-label="取消编辑"
          @click="charDraft = null"
        >
          <SvgIcon name="close" :size="15" />
        </InkButton>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="charDraft.name"
          label="角色正式名（用于 @角色名 引用）"
          placeholder="例如：白露"
          hint="自动去除多余 @ 前缀，生图草稿中以 @角色名 标识"
          data-ink-input="char-name"
        />
        <InkInput
          v-model="charDraft.aliasesText"
          label="别名 / 昵称（逗号分隔）"
          placeholder="例如：小白, 露露, Bailu"
          hint="帮助提示词 LLM 识别正文里的不同称呼"
          data-ink-input="char-aliases"
        />
      </div>

      <InkInput
        v-model="charDraft.briefNote"
        label="一句话身份说明（仅给提示词 LLM 看）"
        placeholder="例如：主角的青梅竹马，书店店主"
        hint="仅用于提示词 LLM 理解人物关系，绝不会直接发给生图模型"
        data-ink-input="char-brief"
      />

      <!-- Static Traits -->
      <div class="ink-editor-subblock">
        <div class="ink-editor-subhead">
          <h5 class="ink-editor-subtitle">
            <span>核心静态外貌 · 绝对保底</span>
            <span class="ink-badge ink-badge--accent">永不被 LLM 删改</span>
          </h5>
          <p class="ink-editor-subdesc">
            填写发色、发型、瞳色、体型、标志饰品等固有特征；生图前按当前模型方案格式确定性展开注入。
          </p>
        </div>

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkTextarea
            v-model="charDraft.staticTags"
            label="Tag 标签格式（NAI / Anima）"
            :rows="3"
            monospace
            placeholder="1girl, silver long hair, amber eyes, mole under eye"
            data-ink-input="char-static-tags"
          />
          <InkTextarea
            v-model="charDraft.staticNatural"
            label="自然语言格式（Moss；留空自动回退 Tag）"
            :rows="3"
            placeholder="A young woman with long silver hair and warm amber eyes..."
            data-ink-input="char-static-natural"
          />
        </div>
      </div>

      <!-- Optional Default Dynamic -->
      <div class="ink-editor-subblock">
        <div class="ink-editor-subhead">
          <h5 class="ink-editor-subtitle">
            <span>可选默认动态 / 常服</span>
            <span class="ink-badge ink-badge--info">LLM 给出动态时完全覆盖、绝不叠穿</span>
          </h5>
          <p class="ink-editor-subdesc">
            可完全留空。仅当 LLM 未提供本次剧情动态（dynamicOverride）时回退拼接；一旦 LLM 给出新服装或状态，生图拼装器将完全丢弃此处默认常服。
          </p>
        </div>

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkTextarea
            v-model="charDraft.dynamicTags"
            label="默认动态 · Tag（可选）"
            :rows="2"
            monospace
            placeholder="white knit sweater, pleated skirt"
            data-ink-input="char-dynamic-tags"
          />
          <InkTextarea
            v-model="charDraft.dynamicNatural"
            label="默认动态 · 自然语言（可选）"
            :rows="2"
            placeholder="wearing a cozy white knit sweater and dark pleated skirt"
            data-ink-input="char-dynamic-natural"
          />
        </div>
      </div>

      <div class="ink-editor-foot">
        <InkButton variant="ghost" size="sm" @click="charDraft = null">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          data-ink-action="save-character"
          @click="saveCharacterDraft"
        >
          保存角色卡
        </InkButton>
      </div>
    </div>
  </div>
</template>
