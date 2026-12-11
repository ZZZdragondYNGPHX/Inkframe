<script setup lang="ts">
import { computed, ref } from 'vue';
import type {
  LlmPresetTargetHint,
  LlmPromptPreset,
  StylePreset,
} from '../core/types';
import { getPromptProtocolPreview } from '../core/promptContext';
import { containsSecretText } from '../state/secrets';
import { settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  InkTabs,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import type { InkSelectOption, InkTabItem } from './components';
import {
  copyTextToClipboard,
  createUid,
  downloadJsonFile,
  persistSettings,
} from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

type PresetSubTab = 'llm' | 'style';
const activeSubTab = ref<PresetSubTab>('llm');

const subTabs = computed<InkTabItem[]>(() => [
  { id: 'llm', label: '提示词 LLM 预设', icon: 'sparkles', badge: settings.llmPresets.length },
  { id: 'style', label: '画风与正负面预设', icon: 'palette', badge: settings.stylePresets.length },
]);

const TARGET_HINT_OPTIONS: InkSelectOption<LlmPresetTargetHint>[] = [
  { value: 'nai', label: 'NovelAI (V4.5/V5 分栏)', subtitle: 'Danbooru 标签 + char_captions' },
  { value: 'anima', label: 'ComfyUI Anima (混合)', subtitle: '前置标签 + 独立自然语言段' },
  { value: 'moss', label: 'ComfyUI Moss (自然语言)', subtitle: '完整英文自然语言描述' },
  { value: 'custom', label: '自定义工作流 / 通用', subtitle: '按自定义规则编写' },
];

// ============================================================================
// Sub-tab 1: LLM Prompt Presets
// ============================================================================

interface LlmPresetDraft {
  id: string;
  isNew: boolean;
  builtin?: boolean;
  name: string;
  targetHint: LlmPresetTargetHint;
  systemRules: string;
  extraRules: string;
  contextTemplate: string;
}

const llmPresetDraft = ref<LlmPresetDraft | null>(null);
const protocolPreviewOpen = ref(false);
const protocolPreviewMode = ref<'manual' | 'auto'>('manual');
const llmImportOpen = ref(false);
const llmImportText = ref('');
const llmImportFileInput = ref<HTMLInputElement | null>(null);

const protocolPreviewText = computed(() =>
  getPromptProtocolPreview(protocolPreviewMode.value),
);

function startCreateLlmPreset(): void {
  llmPresetDraft.value = {
    id: createUid('llm-preset'),
    isNew: true,
    name: `提示词预设 ${settings.llmPresets.length + 1}`,
    targetHint: 'custom',
    systemRules: '',
    extraRules: '',
    contextTemplate:
      '阅读本楼正文与有限前文；只为选定原句生成画面。角色使用 @角色名 引用，动态变化放入 dynamicOverride；不要复述静态外貌。',
  };
}

function startEditLlmPreset(preset: LlmPromptPreset): void {
  llmPresetDraft.value = {
    id: preset.id,
    isNew: false,
    builtin: preset.builtin,
    name: preset.name,
    targetHint: preset.targetHint,
    systemRules: preset.systemRules,
    extraRules: preset.extraRules,
    contextTemplate: preset.contextTemplate,
  };
}

function duplicateLlmPreset(preset: LlmPromptPreset): void {
  const copy: LlmPromptPreset = {
    id: createUid('llm-preset'),
    name: `${preset.name}（副本）`,
    targetHint: preset.targetHint,
    systemRules: preset.systemRules,
    extraRules: preset.extraRules,
    contextTemplate: preset.contextTemplate,
  };
  settings.llmPresets.push(copy);
  if (persistSettings(toast)) {
    toast.success(`已复制预设「${copy.name}」`);
  }
}

function saveLlmPresetDraft(): void {
  const draft = llmPresetDraft.value;
  if (!draft) return;
  const next: LlmPromptPreset = {
    id: draft.id,
    name: draft.name.trim() || '未命名提示词预设',
    ...(draft.builtin ? { builtin: true } : {}),
    targetHint: draft.targetHint,
    systemRules: draft.systemRules,
    extraRules: draft.extraRules,
    contextTemplate: draft.contextTemplate,
  };

  const idx = settings.llmPresets.findIndex((p) => p.id === next.id);
  const previous = idx >= 0 ? { ...settings.llmPresets[idx]! } : null;
  if (idx >= 0) {
    settings.llmPresets.splice(idx, 1, next);
  } else {
    settings.llmPresets.push(next);
  }

  if (!persistSettings(toast)) {
    if (previous && idx >= 0) {
      settings.llmPresets.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.llmPresets.findIndex((p) => p.id === next.id);
      if (addedIdx >= 0) settings.llmPresets.splice(addedIdx, 1);
    }
    return;
  }

  toast.success(`已保存提示词预设「${next.name}」`);
  llmPresetDraft.value = null;
}

async function deleteLlmPreset(preset: LlmPromptPreset): Promise<void> {
  const accepted = await confirm({
    title: '删除提示词 LLM 预设',
    message: `确定删除预设「${preset.name}」吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const idx = settings.llmPresets.findIndex((p) => p.id === preset.id);
  if (idx >= 0) settings.llmPresets.splice(idx, 1);

  const fallbackId = settings.llmPresets[0]?.id ?? '';
  for (const profile of settings.profiles) {
    if (profile.llmPresetId === preset.id) {
      profile.llmPresetId = fallbackId;
    }
  }
  if (llmPresetDraft.value?.id === preset.id) {
    llmPresetDraft.value = null;
  }
  if (persistSettings(toast)) {
    toast.success(`已删除提示词预设「${preset.name}」`);
  }
}

async function exportLlmPresets(single?: LlmPromptPreset): Promise<void> {
  const payload = single ? single : settings.llmPresets;
  const json = JSON.stringify(payload, null, 2);
  const filename = single
    ? `inkframe-llm-preset-${single.id}.json`
    : 'inkframe-llm-presets.json';
  const downloaded = downloadJsonFile(filename, json);
  if (downloaded) {
    toast.success(single ? `已导出预设「${single.name}」` : '已导出全部提示词预设 JSON');
  } else {
    const copied = await copyTextToClipboard(json);
    if (copied) toast.success('已复制提示词预设 JSON 到剪贴板');
    else toast.error('导出失败');
  }
}

function parseImportedLlmPresets(raw: string): LlmPromptPreset[] {
  if (containsSecretText(raw)) {
    throw new Error('导入内容疑似包含密钥字段，已拒绝导入');
  }
  const parsed: unknown = JSON.parse(raw);
  const list = Array.isArray(parsed) ? parsed : [parsed];
  if (list.length === 0) throw new Error('导入 JSON 为空');

  const existingIds = new Set(settings.llmPresets.map((p) => p.id));
  return list.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('预设条目必须为 JSON 对象');
    }
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.name !== 'string' ||
      typeof obj.systemRules !== 'string' ||
      typeof obj.contextTemplate !== 'string'
    ) {
      throw new Error('缺少必要字段（name / systemRules / contextTemplate）');
    }
    const rawHint = obj.targetHint;
    const targetHint: LlmPresetTargetHint =
      rawHint === 'nai' || rawHint === 'anima' || rawHint === 'moss' || rawHint === 'custom'
        ? rawHint
        : 'custom';
    let id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : createUid('llm-preset');
    if (existingIds.has(id)) {
      id = createUid('llm-preset');
    }
    existingIds.add(id);
    return {
      id,
      name: obj.name.trim() || '导入提示词预设',
      targetHint,
      systemRules: obj.systemRules,
      extraRules: typeof obj.extraRules === 'string' ? obj.extraRules : '',
      contextTemplate: obj.contextTemplate,
    };
  });
}

function submitLlmImport(rawText?: string): void {
  const source = (rawText ?? llmImportText.value).trim();
  if (!source) {
    toast.warning('请先粘贴或选择提示词预设 JSON');
    return;
  }
  try {
    const imported = parseImportedLlmPresets(source);
    settings.llmPresets.push(...imported);
    if (persistSettings(toast)) {
      toast.success(`已导入 ${imported.length} 套提示词 LLM 预设`);
      llmImportText.value = '';
      llmImportOpen.value = false;
    }
  } catch (error) {
    toast.error(`导入失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleLlmImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    submitLlmImport(await file.text());
  } catch {
    toast.error('读取文件失败');
  }
}

// ============================================================================
// Sub-tab 2: Style & Positive/Negative Presets
// ============================================================================

interface StylePresetDraft {
  id: string;
  isNew: boolean;
  builtin?: boolean;
  name: string;
  positivePrefix: string;
  positiveSuffix: string;
  negativePrompt: string;
}

const stylePresetDraft = ref<StylePresetDraft | null>(null);
const styleImportOpen = ref(false);
const styleImportText = ref('');
const styleImportFileInput = ref<HTMLInputElement | null>(null);

function startCreateStylePreset(): void {
  stylePresetDraft.value = {
    id: createUid('style'),
    isNew: true,
    name: `画风预设 ${settings.stylePresets.length + 1}`,
    positivePrefix: '',
    positiveSuffix: '',
    negativePrompt: '',
  };
}

function startEditStylePreset(preset: StylePreset): void {
  stylePresetDraft.value = {
    id: preset.id,
    isNew: false,
    builtin: preset.builtin,
    name: preset.name,
    positivePrefix: preset.positivePrefix,
    positiveSuffix: preset.positiveSuffix,
    negativePrompt: preset.negativePrompt,
  };
}

function duplicateStylePreset(preset: StylePreset): void {
  const copy: StylePreset = {
    id: createUid('style'),
    name: `${preset.name}（副本）`,
    positivePrefix: preset.positivePrefix,
    positiveSuffix: preset.positiveSuffix,
    negativePrompt: preset.negativePrompt,
  };
  settings.stylePresets.push(copy);
  if (persistSettings(toast)) {
    toast.success(`已复制画风预设「${copy.name}」`);
  }
}

function saveStylePresetDraft(): void {
  const draft = stylePresetDraft.value;
  if (!draft) return;
  const next: StylePreset = {
    id: draft.id,
    name: draft.name.trim() || '未命名画风预设',
    ...(draft.builtin ? { builtin: true } : {}),
    positivePrefix: draft.positivePrefix,
    positiveSuffix: draft.positiveSuffix,
    negativePrompt: draft.negativePrompt,
  };

  const idx = settings.stylePresets.findIndex((p) => p.id === next.id);
  const previous = idx >= 0 ? { ...settings.stylePresets[idx]! } : null;
  if (idx >= 0) {
    settings.stylePresets.splice(idx, 1, next);
  } else {
    settings.stylePresets.push(next);
  }

  if (!persistSettings(toast)) {
    if (previous && idx >= 0) {
      settings.stylePresets.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.stylePresets.findIndex((p) => p.id === next.id);
      if (addedIdx >= 0) settings.stylePresets.splice(addedIdx, 1);
    }
    return;
  }

  toast.success(`已保存画风预设「${next.name}」`);
  stylePresetDraft.value = null;
}

async function deleteStylePreset(preset: StylePreset): Promise<void> {
  const accepted = await confirm({
    title: '删除画风预设',
    message: `确定删除画风预设「${preset.name}」吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const idx = settings.stylePresets.findIndex((p) => p.id === preset.id);
  if (idx >= 0) settings.stylePresets.splice(idx, 1);

  const fallbackId = settings.stylePresets[0]?.id ?? '';
  for (const profile of settings.profiles) {
    if (profile.defaultStylePresetId === preset.id) {
      profile.defaultStylePresetId = fallbackId;
    }
  }
  if (stylePresetDraft.value?.id === preset.id) {
    stylePresetDraft.value = null;
  }
  if (persistSettings(toast)) {
    toast.success(`已删除画风预设「${preset.name}」`);
  }
}

async function exportStylePresets(single?: StylePreset): Promise<void> {
  const payload = single ? single : settings.stylePresets;
  const json = JSON.stringify(payload, null, 2);
  const filename = single
    ? `inkframe-style-preset-${single.id}.json`
    : 'inkframe-style-presets.json';
  const downloaded = downloadJsonFile(filename, json);
  if (downloaded) {
    toast.success(single ? `已导出画风「${single.name}」` : '已导出全部画风预设 JSON');
  } else {
    const copied = await copyTextToClipboard(json);
    if (copied) toast.success('已复制画风预设 JSON 到剪贴板');
    else toast.error('导出失败');
  }
}

function parseImportedStylePresets(raw: string): StylePreset[] {
  if (containsSecretText(raw)) {
    throw new Error('导入内容疑似包含密钥字段，已拒绝导入');
  }
  const parsed: unknown = JSON.parse(raw);
  const list = Array.isArray(parsed) ? parsed : [parsed];
  if (list.length === 0) throw new Error('导入 JSON 为空');

  const existingIds = new Set(settings.stylePresets.map((p) => p.id));
  return list.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('画风条目必须为 JSON 对象');
    }
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.name !== 'string' ||
      typeof obj.positivePrefix !== 'string' ||
      typeof obj.negativePrompt !== 'string'
    ) {
      throw new Error('缺少必要字段（name / positivePrefix / negativePrompt）');
    }
    let id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : createUid('style');
    if (existingIds.has(id)) {
      id = createUid('style');
    }
    existingIds.add(id);
    return {
      id,
      name: obj.name.trim() || '导入画风预设',
      positivePrefix: obj.positivePrefix,
      positiveSuffix: typeof obj.positiveSuffix === 'string' ? obj.positiveSuffix : '',
      negativePrompt: obj.negativePrompt,
    };
  });
}

function submitStyleImport(rawText?: string): void {
  const source = (rawText ?? styleImportText.value).trim();
  if (!source) {
    toast.warning('请先粘贴或选择画风预设 JSON');
    return;
  }
  try {
    const imported = parseImportedStylePresets(source);
    settings.stylePresets.push(...imported);
    if (persistSettings(toast)) {
      toast.success(`已导入 ${imported.length} 套画风预设`);
      styleImportText.value = '';
      styleImportOpen.value = false;
    }
  } catch (error) {
    toast.error(`导入失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleStyleImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    submitStyleImport(await file.text());
  } catch {
    toast.error('读取文件失败');
  }
}
</script>

<template>
  <div class="ink-page" data-ink-page="presets">
    <header class="ink-page-header">
      <div class="ink-page-heading">
        <h2 class="ink-page-title">预设库</h2>
        <p class="ink-page-desc">
          将「提示词 LLM 规则」与「画风/正负面词」解耦管理，草稿卡片内可随时单独切换画风重画。
        </p>
      </div>
    </header>

    <InkTabs
      :model-value="activeSubTab"
      :tabs="subTabs"
      orientation="horizontal"
      @update:model-value="(id) => { activeSubTab = id as PresetSubTab; }"
    />

    <!-- ================================================================== -->
    <!-- Sub-tab 1: LLM Prompt Presets                                      -->
    <!-- ================================================================== -->
    <section
      v-if="activeSubTab === 'llm'"
      class="ink-section ink-section--flush"
      data-ink-subtab="llm"
    >
      <div class="ink-section-head">
        <div class="ink-section-heading">
          <h3 class="ink-section-title">提示词 LLM 预设</h3>
          <p class="ink-section-desc">
            简洁三段式规则编辑；严格的 JSON 输出协议由插件在末尾自动附加，改写规则不会破坏解析。
          </p>
        </div>
        <div class="ink-page-actions">
          <InkButton
            variant="ghost"
            size="sm"
            data-ink-action="toggle-llm-import"
            @click="llmImportOpen = !llmImportOpen"
          >
            <SvgIcon name="upload" :size="13" />
            <span>导入 JSON</span>
          </InkButton>
          <InkButton
            variant="ghost"
            size="sm"
            data-ink-action="export-all-llm-presets"
            @click="exportLlmPresets()"
          >
            <SvgIcon name="download" :size="13" />
            <span>导出全部</span>
          </InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="add-llm-preset"
            @click="startCreateLlmPreset"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建预设</span>
          </InkButton>
        </div>
      </div>

      <!-- Import Panel -->
      <div v-if="llmImportOpen" class="ink-editor" data-ink-import-panel="llm">
        <div class="ink-editor-head">
          <h4 class="ink-editor-title">导入提示词 LLM 预设 JSON</h4>
          <InkButton variant="secondary" size="sm" @click="llmImportFileInput?.click()">
            <SvgIcon name="upload" :size="13" />
            <span>选择 .json 文件</span>
          </InkButton>
          <input
            ref="llmImportFileInput"
            type="file"
            accept=".json,application/json"
            class="ink-sr-file-input"
            @change="handleLlmImportFile"
          />
        </div>
        <InkTextarea
          v-model="llmImportText"
          label="或直接粘贴单个预设对象 / 预设数组 JSON"
          monospace
          :rows="5"
          placeholder='{"name": "我的预设", "targetHint": "nai", "systemRules": "...", "extraRules": "", "contextTemplate": "..."}'
        />
        <div class="ink-editor-foot">
          <InkButton variant="ghost" size="sm" @click="llmImportOpen = false">取消</InkButton>
          <InkButton variant="primary" size="sm" @click="submitLlmImport()">确认导入</InkButton>
        </div>
      </div>

      <InkEmptyState
        v-if="settings.llmPresets.length === 0 && !llmPresetDraft"
        compact
        icon="sparkles"
        title="暂无提示词 LLM 预设"
        description="新建或导入一套提示词预设，指导独立 LLM 按目标后端语法撰写画面词。"
      >
        <InkButton variant="primary" size="sm" @click="startCreateLlmPreset">
          <SvgIcon name="plus" :size="14" />
          <span>新建预设</span>
        </InkButton>
      </InkEmptyState>

      <div v-else-if="settings.llmPresets.length > 0" class="ink-list">
        <div
          v-for="preset in settings.llmPresets"
          :key="preset.id"
          class="ink-list-row"
          :class="{ 'ink-list-row--editing': llmPresetDraft?.id === preset.id }"
          :data-ink-llm-preset-id="preset.id"
        >
          <div class="ink-list-main">
            <div class="ink-list-title-line">
              <span class="ink-list-title">{{ preset.name }}</span>
              <span class="ink-badge ink-badge--info">{{ preset.targetHint }}</span>
              <span v-if="preset.builtin" class="ink-badge ink-badge--muted">内置</span>
            </div>
            <div class="ink-list-meta">
              <span>{{ preset.systemRules.slice(0, 72) || '未填写系统规则' }}</span>
            </div>
          </div>

          <div class="ink-list-actions">
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="copy-llm-preset"
              @click="duplicateLlmPreset(preset)"
            >
              <SvgIcon name="copy" :size="13" />
              <span>复制</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              @click="exportLlmPresets(preset)"
            >
              <SvgIcon name="download" :size="13" />
              <span>导出</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="edit-llm-preset"
              @click="startEditLlmPreset(preset)"
            >
              <SvgIcon name="edit" :size="13" />
              <span>编辑</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="delete-llm-preset"
              @click="deleteLlmPreset(preset)"
            >
              <SvgIcon name="trash" :size="13" />
              <span>删除</span>
            </InkButton>
          </div>
        </div>
      </div>

      <!-- Three-Section LLM Preset Editor -->
      <div v-if="llmPresetDraft" class="ink-editor" data-ink-editor="llm-preset">
        <div class="ink-editor-head">
          <h4 class="ink-editor-title">
            {{ llmPresetDraft.isNew ? '新建提示词 LLM 预设' : '编辑提示词 LLM 预设' }}
          </h4>
          <InkButton
            variant="ghost"
            size="sm"
            icon-only
            aria-label="取消编辑"
            @click="llmPresetDraft = null"
          >
            <SvgIcon name="close" :size="15" />
          </InkButton>
        </div>

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="llmPresetDraft.name"
            label="预设名称"
            placeholder="例如：NAI V5 分栏精修"
          />
          <InkSelect
            :model-value="llmPresetDraft.targetHint"
            :options="TARGET_HINT_OPTIONS"
            label="目标模型提示"
            @update:model-value="(val) => { if (llmPresetDraft) llmPresetDraft.targetHint = val as LlmPresetTargetHint; }"
          />
        </div>

        <InkTextarea
          v-model="llmPresetDraft.systemRules"
          label="一、系统角色与画风规则"
          :rows="4"
          placeholder="定义目标生图模型的标签/自然语言语法、镜头与构图规范..."
        />

        <InkTextarea
          v-model="llmPresetDraft.extraRules"
          label="二、补充 / 破限规则（可选）"
          :rows="3"
          placeholder="按需填写额外约束或补充指导；留空则自动忽略..."
        />

        <InkTextarea
          v-model="llmPresetDraft.contextTemplate"
          label="三、上下文提示模板"
          :rows="3"
          placeholder="说明如何结合本楼正文、前文与角色名录引用 @角色名..."
        />

        <div class="ink-editor-foot">
          <InkButton variant="ghost" size="sm" @click="llmPresetDraft = null">取消</InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="save-llm-preset"
            @click="saveLlmPresetDraft"
          >
            保存预设
          </InkButton>
        </div>
      </div>

      <!-- Collapsible Read-Only Plugin Fallback JSON Protocol Preview -->
      <div class="ink-collapse" data-ink-protocol-section>
        <button
          type="button"
          class="ink-collapse-trigger"
          :aria-expanded="protocolPreviewOpen ? 'true' : 'false'"
          data-ink-action="toggle-protocol-preview"
          @click="protocolPreviewOpen = !protocolPreviewOpen"
        >
          <span>插件兜底 JSON 协议预览（只读 · 请求末尾自动附加）</span>
          <SvgIcon
            name="chevron-down"
            :size="15"
            class="ink-collapse-chevron"
            :class="{ 'ink-collapse-chevron--open': protocolPreviewOpen }"
          />
        </button>

        <div v-if="protocolPreviewOpen" class="ink-collapse-body">
          <div class="ink-section-head">
            <div class="ink-segmented" role="radiogroup" aria-label="协议预览模式">
              <button
                type="button"
                class="ink-segmented-btn"
                :class="{ 'ink-segmented-btn--active': protocolPreviewMode === 'manual' }"
                data-ink-protocol-mode="manual"
                @click="protocolPreviewMode = 'manual'"
              >
                手动标注模式 (manual)
              </button>
              <button
                type="button"
                class="ink-segmented-btn"
                :class="{ 'ink-segmented-btn--active': protocolPreviewMode === 'auto' }"
                data-ink-protocol-mode="auto"
                @click="protocolPreviewMode = 'auto'"
              >
                自动选句模式 (auto)
              </button>
            </div>
            <span class="ink-field-hint">此段由插件自动附加，无需手写进预设</span>
          </div>

          <pre class="ink-code-block" data-ink-protocol-preview>{{ protocolPreviewText }}</pre>
        </div>
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- Sub-tab 2: Style & Positive/Negative Presets                       -->
    <!-- ================================================================== -->
    <section
      v-else
      class="ink-section ink-section--flush"
      data-ink-subtab="style"
    >
      <div class="ink-section-head">
        <div class="ink-section-heading">
          <h3 class="ink-section-title">画风与正负面预设</h3>
          <p class="ink-section-desc">
            独立管理画师串、质量词与负面词（UC），换画风无需复制整套模型方案。
          </p>
        </div>
        <div class="ink-page-actions">
          <InkButton
            variant="ghost"
            size="sm"
            data-ink-action="toggle-style-import"
            @click="styleImportOpen = !styleImportOpen"
          >
            <SvgIcon name="upload" :size="13" />
            <span>导入 JSON</span>
          </InkButton>
          <InkButton
            variant="ghost"
            size="sm"
            data-ink-action="export-all-style-presets"
            @click="exportStylePresets()"
          >
            <SvgIcon name="download" :size="13" />
            <span>导出全部</span>
          </InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="add-style-preset"
            @click="startCreateStylePreset"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建画风</span>
          </InkButton>
        </div>
      </div>

      <div class="ink-callout ink-callout--accent">
        <SvgIcon name="info" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span class="ink-callout-title">确定性拼装顺序与 NAI 分栏规则</span>
          <span>
            最终正面词按 <code>[positivePrefix] + [LLM 主画面词] + [positiveSuffix]</code> 确定性拼装；在 NAI 多角色分栏（<code>char_captions</code>）模式下，前置与后置画风词仅拼入公共 <code>base_caption</code>，绝不重复污染每个单角色槽。
          </span>
        </div>
      </div>

      <!-- Style Import Panel -->
      <div v-if="styleImportOpen" class="ink-editor" data-ink-import-panel="style">
        <div class="ink-editor-head">
          <h4 class="ink-editor-title">导入画风预设 JSON</h4>
          <InkButton variant="secondary" size="sm" @click="styleImportFileInput?.click()">
            <SvgIcon name="upload" :size="13" />
            <span>选择 .json 文件</span>
          </InkButton>
          <input
            ref="styleImportFileInput"
            type="file"
            accept=".json,application/json"
            class="ink-sr-file-input"
            @change="handleStyleImportFile"
          />
        </div>
        <InkTextarea
          v-model="styleImportText"
          label="或直接粘贴单个画风对象 / 数组 JSON"
          monospace
          :rows="5"
          placeholder='{"name": "水彩插画", "positivePrefix": "watercolor, masterpiece", "positiveSuffix": "", "negativePrompt": "lowres, worst quality"}'
        />
        <div class="ink-editor-foot">
          <InkButton variant="ghost" size="sm" @click="styleImportOpen = false">取消</InkButton>
          <InkButton variant="primary" size="sm" @click="submitStyleImport()">确认导入</InkButton>
        </div>
      </div>

      <InkEmptyState
        v-if="settings.stylePresets.length === 0 && !stylePresetDraft"
        compact
        icon="palette"
        title="暂无画风预设"
        description="添加一套画师串与负面词预设，可在任意插图草稿卡片上一键换画风重画。"
      >
        <InkButton variant="primary" size="sm" @click="startCreateStylePreset">
          <SvgIcon name="plus" :size="14" />
          <span>新建画风</span>
        </InkButton>
      </InkEmptyState>

      <div v-else-if="settings.stylePresets.length > 0" class="ink-list">
        <div
          v-for="preset in settings.stylePresets"
          :key="preset.id"
          class="ink-list-row"
          :class="{ 'ink-list-row--editing': stylePresetDraft?.id === preset.id }"
          :data-ink-style-preset-id="preset.id"
        >
          <div class="ink-list-main">
            <div class="ink-list-title-line">
              <span class="ink-list-title">{{ preset.name }}</span>
              <span v-if="preset.builtin" class="ink-badge ink-badge--muted">内置</span>
            </div>
            <div class="ink-list-meta">
              <span class="ink-list-mono">
                + {{ preset.positivePrefix || '（无前置词）' }}
              </span>
            </div>
          </div>

          <div class="ink-list-actions">
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="copy-style-preset"
              @click="duplicateStylePreset(preset)"
            >
              <SvgIcon name="copy" :size="13" />
              <span>复制</span>
            </InkButton>
            <InkButton variant="ghost" size="sm" @click="exportStylePresets(preset)">
              <SvgIcon name="download" :size="13" />
              <span>导出</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="edit-style-preset"
              @click="startEditStylePreset(preset)"
            >
              <SvgIcon name="edit" :size="13" />
              <span>编辑</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="delete-style-preset"
              @click="deleteStylePreset(preset)"
            >
              <SvgIcon name="trash" :size="13" />
              <span>删除</span>
            </InkButton>
          </div>
        </div>
      </div>

      <!-- Style Preset Editor -->
      <div v-if="stylePresetDraft" class="ink-editor" data-ink-editor="style-preset">
        <div class="ink-editor-head">
          <h4 class="ink-editor-title">
            {{ stylePresetDraft.isNew ? '新建画风预设' : '编辑画风预设' }}
          </h4>
          <InkButton
            variant="ghost"
            size="sm"
            icon-only
            aria-label="取消编辑"
            @click="stylePresetDraft = null"
          >
            <SvgIcon name="close" :size="15" />
          </InkButton>
        </div>

        <InkInput
          v-model="stylePresetDraft.name"
          label="画风名称"
          placeholder="例如：轻小说厚涂 / 暖调水彩"
        />

        <InkTextarea
          v-model="stylePresetDraft.positivePrefix"
          label="前置画师串 / 质量词 (positivePrefix)"
          :rows="3"
          monospace
          placeholder="very aesthetic, masterpiece, @artist..."
          hint="拼在 LLM 主画面词最前面；NAI 分栏仅拼入公共 base_caption"
        />

        <InkTextarea
          v-model="stylePresetDraft.positiveSuffix"
          label="后置补强词 (positiveSuffix，可选)"
          :rows="2"
          monospace
          placeholder="no text, detailed lighting..."
          hint="拼在 LLM 主画面词末尾；NAI 分栏仅拼入公共 base_caption"
        />

        <InkTextarea
          v-model="stylePresetDraft.negativePrompt"
          label="负面提示词 / UC (negativePrompt)"
          :rows="4"
          monospace
          placeholder="lowres, worst quality, bad quality..."
          hint="注意：NAI V5 Full Medium 性能版会强制覆盖为官方重度 UC"
        />

        <div class="ink-editor-foot">
          <InkButton variant="ghost" size="sm" @click="stylePresetDraft = null">取消</InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="save-style-preset"
            @click="saveStylePresetDraft"
          >
            保存画风
          </InkButton>
        </div>
      </div>
    </section>
  </div>
</template>
