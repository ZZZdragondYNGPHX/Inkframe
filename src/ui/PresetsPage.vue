<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  BackendType,
  LlmPromptPreset,
  StyleModeScope,
  StylePreset,
  WorkflowMode,
} from '../core/types';
import { getComicPlanProtocolPreview } from '../core/comicPlan';
import {
  DEFAULT_LLM_PRESETS,
  DEFAULT_STYLE_PRESETS,
  matchesLlmPresetForProfile,
  matchesStylePresetForProfile,
} from '../core/presets';
import { getPromptProtocolPreview } from '../core/promptContext';
import { containsSecretText } from '../state/secrets';
import { settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  InkSubPage,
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
  formatBackendLabel,
  formatStyleModeScopeLabel,
  formatWorkflowModeLabel,
  isBackendType,
  isStyleModeScope,
  isWorkflowMode,
  persistSettings,
} from './uiState';

const props = withDefaults(
  defineProps<{
    embedded?: boolean;
    controlledSubTab?: 'llm' | 'style';
  }>(),
  {
    embedded: false,
    controlledSubTab: undefined,
  },
);

const toast = useToast();
const { confirm } = useConfirm();

type PresetSubTab = 'llm' | 'style';
const internalSubTab = ref<PresetSubTab>('llm');
const activeSubTab = computed<PresetSubTab>(() => props.controlledSubTab ?? internalSubTab.value);

const subTabs = computed<InkTabItem[]>(() => [
  { id: 'llm', label: '提示词预设', icon: 'sparkles', badge: settings.llmPresets.length },
  { id: 'style', label: '画风预设', icon: 'palette', badge: settings.stylePresets.length },
]);

const BACKEND_OPTIONS: InkSelectOption<BackendType>[] = [
  { value: 'nai', label: 'NovelAI' },
  { value: 'comfyui', label: 'ComfyUI' },
  { value: 'openai', label: 'OpenAI 兼容' },
];

const WORKFLOW_MODE_OPTIONS: InkSelectOption<WorkflowMode>[] = [
  { value: 'illustration', label: '单图' },
  { value: 'comic', label: '分镜漫画' },
];

const STYLE_MODE_SCOPE_OPTIONS: InkSelectOption<StyleModeScope>[] = [
  { value: 'all', label: '通用' },
  { value: 'illustration', label: '仅单图' },
  { value: 'comic', label: '仅分镜漫画' },
];

// ============================================================================
// Sub-tab 1: LLM Prompt Presets
// ============================================================================

interface LlmPresetDraft {
  id: string;
  isNew: boolean;
  name: string;
  note: string;
  backendType: BackendType;
  mode: WorkflowMode;
  systemRules: string;
  extraRules: string;
  contextTemplate: string;
}

const llmPresetDraft = ref<LlmPresetDraft | null>(null);
const llmPresetAdvancedOpen = ref(false);
const selectedLlmTemplateId = ref('');

const llmPresetAdvancedSummary = computed(() => {
  const draft = llmPresetDraft.value;
  if (!draft) return '';
  const configured: string[] = [];
  if (draft.note.trim()) configured.push('备注');
  if (draft.extraRules.trim()) configured.push('补充规则');
  if (draft.contextTemplate.trim()) configured.push('上下文模板');
  if (configured.length === 0) return '备注、补充规则与上下文模板';
  return `已配置补充项（${configured.join(' / ')}）`;
});

function closeLlmPresetEditor(): void {
  llmPresetAdvancedOpen.value = false;
  selectedLlmTemplateId.value = '';
  llmPresetDraft.value = null;
}
const protocolPreviewOpen = ref(false);
const protocolPreviewMode = ref<'manual' | 'auto' | 'comic'>('manual');
const llmImportOpen = ref(false);
const llmImportText = ref('');
const llmImportFileInput = ref<HTMLInputElement | null>(null);
let llmImportFileToken = 0;

const LLM_BUILTIN_TEMPLATE_OPTIONS: InkSelectOption<string>[] = DEFAULT_LLM_PRESETS.map((tpl) => ({
  value: tpl.id,
  label: tpl.name,
  subtitle: `${formatBackendLabel(tpl.backendType)} · ${formatWorkflowModeLabel(tpl.mode)}`,
}));

const protocolPreviewText = computed(() =>
  protocolPreviewMode.value === 'comic'
    ? getComicPlanProtocolPreview()
    : getPromptProtocolPreview(protocolPreviewMode.value),
);

function closeLlmImport(): void {
  llmImportFileToken += 1;
  llmImportOpen.value = false;
}

function openLlmImport(): void {
  llmImportFileToken += 1;
  closeLlmPresetEditor();
  protocolPreviewOpen.value = false;
  llmImportOpen.value = true;
}

function openProtocolPreview(): void {
  closeLlmPresetEditor();
  closeLlmImport();
  protocolPreviewOpen.value = true;
}

function startCreateLlmPreset(): void {
  closeLlmImport();
  protocolPreviewOpen.value = false;
  llmPresetAdvancedOpen.value = false;
  selectedLlmTemplateId.value = '';
  llmPresetDraft.value = {
    id: createUid('llm-preset'),
    isNew: true,
    name: `提示词预设 ${settings.llmPresets.length + 1}`,
    note: '',
    backendType: 'nai',
    mode: 'illustration',
    systemRules: '',
    extraRules: '',
    contextTemplate:
      '阅读本楼正文与有限前文，只为选定原句生成画面；名录角色使用 @角色名 引用且不复述静态外貌，未入名录的同框互动角色同样单独建槽写清外观与动作。',
  };
}

function applyLlmBuiltinTemplate(val: string | number): void {
  const templateId = String(val);
  selectedLlmTemplateId.value = templateId;
  const draft = llmPresetDraft.value;
  if (!draft || !draft.isNew) return;
  const tpl = DEFAULT_LLM_PRESETS.find((item) => item.id === templateId);
  if (!tpl) return;
  draft.name = tpl.name;
  draft.backendType = tpl.backendType;
  draft.mode = tpl.mode;
  draft.note = tpl.note ?? '';
  draft.systemRules = tpl.systemRules;
  draft.extraRules = tpl.extraRules;
  draft.contextTemplate = tpl.contextTemplate;
}

function startEditLlmPreset(preset: LlmPromptPreset): void {
  closeLlmImport();
  protocolPreviewOpen.value = false;
  llmPresetAdvancedOpen.value = false;
  selectedLlmTemplateId.value = '';
  llmPresetDraft.value = {
    id: preset.id,
    isNew: false,
    name: preset.name,
    note: preset.note ?? '',
    backendType: preset.backendType,
    mode: preset.mode,
    systemRules: preset.systemRules,
    extraRules: preset.extraRules,
    contextTemplate: preset.contextTemplate,
  };
}

function duplicateLlmPreset(preset: LlmPromptPreset): void {
  const copy: LlmPromptPreset = {
    id: createUid('llm-preset'),
    name: `${preset.name}（副本）`,
    ...(preset.note?.trim() ? { note: preset.note.trim() } : {}),
    backendType: preset.backendType,
    mode: preset.mode,
    systemRules: preset.systemRules,
    extraRules: preset.extraRules,
    contextTemplate: preset.contextTemplate,
  };
  settings.llmPresets.push(copy);
  if (!persistSettings(toast)) {
    const addedIdx = settings.llmPresets.findIndex((p) => p.id === copy.id);
    if (addedIdx >= 0) settings.llmPresets.splice(addedIdx, 1);
    return;
  }
  toast.success(`已复制「${copy.name}」`);
}

function saveLlmPresetDraft(): void {
  const draft = llmPresetDraft.value;
  if (!draft) return;
  const trimmedNote = draft.note.trim();
  const next: LlmPromptPreset = {
    id: draft.id,
    name: draft.name.trim() || '未命名预设',
    ...(trimmedNote ? { note: trimmedNote } : {}),
    backendType: draft.backendType,
    mode: draft.mode,
    systemRules: draft.systemRules,
    extraRules: draft.extraRules,
    contextTemplate: draft.contextTemplate,
  };

  const idx = settings.llmPresets.findIndex((p) => p.id === next.id);
  const previous = idx >= 0 ? { ...settings.llmPresets[idx]! } : null;
  const prevProfileLlmBindings = settings.profiles.map((profile) => ({
    profile,
    llmPresetId: profile.llmPresetId,
  }));
  if (idx >= 0) {
    settings.llmPresets.splice(idx, 1, next);
    for (const profile of settings.profiles) {
      if (
        profile.llmPresetId === next.id &&
        !matchesLlmPresetForProfile(next, profile.backendType, profile.mode)
      ) {
        profile.llmPresetId =
          settings.llmPresets.find((p) =>
            matchesLlmPresetForProfile(p, profile.backendType, profile.mode),
          )?.id ?? '';
      }
    }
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
    for (const entry of prevProfileLlmBindings) {
      entry.profile.llmPresetId = entry.llmPresetId;
    }
    return;
  }

  toast.success(`已保存「${next.name}」`);
  closeLlmPresetEditor();
}

async function deleteLlmPreset(preset: LlmPromptPreset): Promise<void> {
  const accepted = await confirm({
    title: '删除提示词预设',
    message: `确定删除「${preset.name}」吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const idx = settings.llmPresets.findIndex((p) => p.id === preset.id);
  const removed = idx >= 0 ? settings.llmPresets[idx]! : null;
  const prevProfileLlmBindings = settings.profiles.map((profile) => ({
    profile,
    llmPresetId: profile.llmPresetId,
  }));
  if (idx >= 0) settings.llmPresets.splice(idx, 1);

  for (const profile of settings.profiles) {
    if (profile.llmPresetId === preset.id) {
      profile.llmPresetId =
        settings.llmPresets.find((p) =>
          matchesLlmPresetForProfile(p, profile.backendType, profile.mode),
        )?.id ?? '';
    }
  }
  if (!persistSettings(toast)) {
    if (removed && idx >= 0) {
      settings.llmPresets.splice(idx, 0, removed);
    }
    for (const entry of prevProfileLlmBindings) {
      entry.profile.llmPresetId = entry.llmPresetId;
    }
    return;
  }
  if (llmPresetDraft.value?.id === preset.id) {
    closeLlmPresetEditor();
  }
  toast.success(`已删除「${preset.name}」`);
}

async function exportLlmPresets(single?: LlmPromptPreset): Promise<void> {
  const payload = single ? single : settings.llmPresets;
  const json = JSON.stringify(payload, null, 2);
  const filename = single
    ? `sceneweave-llm-preset-${single.id}.json`
    : 'sceneweave-llm-presets.json';
  const downloaded = downloadJsonFile(filename, json);
  if (downloaded) {
    toast.success(single ? `已导出「${single.name}」` : '已导出全部提示词预设');
  } else {
    const copied = await copyTextToClipboard(json);
    if (copied) toast.success('已复制到剪贴板');
    else toast.error('导出失败');
  }
}

function parseImportedLlmPresets(raw: string): LlmPromptPreset[] {
  if (containsSecretText(raw)) {
    throw new Error('导入内容包含疑似密钥字段，已拦截');
  }
  const parsed: unknown = JSON.parse(raw);
  const list = Array.isArray(parsed) ? parsed : [parsed];
  if (list.length === 0) throw new Error('导入内容为空');

  const existingIds = new Set(settings.llmPresets.map((p) => p.id));
  return list.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('预设格式无效');
    }
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.name !== 'string' ||
      typeof obj.systemRules !== 'string' ||
      typeof obj.contextTemplate !== 'string'
    ) {
      throw new Error('缺少必要字段');
    }
    if (!isBackendType(obj.backendType)) {
      throw new Error('缺少或非法的 backendType 字段（仅支持 nai / comfyui / openai）');
    }
    if (!isWorkflowMode(obj.mode)) {
      throw new Error('缺少或非法的 mode 字段（仅支持 illustration / comic）');
    }
    let id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : createUid('llm-preset');
    if (existingIds.has(id)) {
      id = createUid('llm-preset');
    }
    existingIds.add(id);
    const note = typeof obj.note === 'string' ? obj.note.trim() : '';
    return {
      id,
      name: obj.name.trim() || '导入预设',
      ...(note ? { note } : {}),
      backendType: obj.backendType,
      mode: obj.mode,
      systemRules: obj.systemRules,
      extraRules: typeof obj.extraRules === 'string' ? obj.extraRules : '',
      contextTemplate: obj.contextTemplate,
    };
  });
}

function submitLlmImport(rawText?: string): void {
  const source = (rawText ?? llmImportText.value).trim();
  if (!source) {
    toast.warning('请先粘贴或选择 JSON');
    return;
  }
  try {
    const imported = parseImportedLlmPresets(source);
    const prevLength = settings.llmPresets.length;
    settings.llmPresets.push(...imported);
    if (!persistSettings(toast)) {
      settings.llmPresets.splice(prevLength, imported.length);
      return;
    }
    toast.success(`已导入 ${imported.length} 套提示词预设`);
    llmImportText.value = '';
    closeLlmImport();
  } catch (error) {
    toast.error(`导入失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleLlmImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  const token = ++llmImportFileToken;
  try {
    const content = await file.text();
    if (token !== llmImportFileToken || !llmImportOpen.value) return;
    submitLlmImport(content);
  } catch {
    if (token !== llmImportFileToken || !llmImportOpen.value) return;
    toast.error('读取文件失败');
  }
}

// ============================================================================
// Sub-tab 2: Style Presets
// ============================================================================

interface StylePresetDraft {
  id: string;
  isNew: boolean;
  name: string;
  backendType: BackendType;
  modeScope: StyleModeScope;
  positivePrefix: string;
  positiveSuffix: string;
  negativePrompt: string;
}

const stylePresetDraft = ref<StylePresetDraft | null>(null);
const selectedStyleTemplateId = ref('');
const styleImportOpen = ref(false);
const styleImportText = ref('');
const styleImportFileInput = ref<HTMLInputElement | null>(null);
let styleImportFileToken = 0;

const STYLE_BUILTIN_TEMPLATE_OPTIONS: InkSelectOption<string>[] = DEFAULT_STYLE_PRESETS.map(
  (tpl) => ({
    value: tpl.id,
    label: tpl.name,
    subtitle: `${formatBackendLabel(tpl.backendType)} · ${formatStyleModeScopeLabel(tpl.modeScope)}`,
  }),
);

function closeStyleEditor(): void {
  selectedStyleTemplateId.value = '';
  stylePresetDraft.value = null;
}

function closeStyleImport(): void {
  styleImportFileToken += 1;
  styleImportOpen.value = false;
}

function openStyleImport(): void {
  styleImportFileToken += 1;
  closeStyleEditor();
  styleImportOpen.value = true;
}

function startCreateStylePreset(): void {
  closeStyleImport();
  selectedStyleTemplateId.value = '';
  stylePresetDraft.value = {
    id: createUid('style'),
    isNew: true,
    name: `画风 ${settings.stylePresets.length + 1}`,
    backendType: 'nai',
    modeScope: 'all',
    positivePrefix: '',
    positiveSuffix: '',
    negativePrompt: '',
  };
}

function applyStyleBuiltinTemplate(val: string | number): void {
  const templateId = String(val);
  selectedStyleTemplateId.value = templateId;
  const draft = stylePresetDraft.value;
  if (!draft || !draft.isNew) return;
  const tpl = DEFAULT_STYLE_PRESETS.find((item) => item.id === templateId);
  if (!tpl) return;
  draft.name = tpl.name;
  draft.backendType = tpl.backendType;
  draft.modeScope = tpl.modeScope;
  draft.positivePrefix = tpl.positivePrefix;
  draft.positiveSuffix = tpl.positiveSuffix;
  draft.negativePrompt = tpl.negativePrompt;
}

function handleStyleBackendChange(val: string | number): void {
  const draft = stylePresetDraft.value;
  if (!draft) return;
  draft.backendType = val as BackendType;
}

function startEditStylePreset(preset: StylePreset): void {
  closeStyleImport();
  selectedStyleTemplateId.value = '';
  stylePresetDraft.value = {
    id: preset.id,
    isNew: false,
    name: preset.name,
    backendType: preset.backendType,
    modeScope: preset.modeScope,
    positivePrefix: preset.positivePrefix,
    positiveSuffix: preset.positiveSuffix,
    negativePrompt: preset.negativePrompt,
  };
}

function duplicateStylePreset(preset: StylePreset): void {
  const copy: StylePreset = {
    id: createUid('style'),
    name: `${preset.name}（副本）`,
    backendType: preset.backendType,
    modeScope: preset.modeScope,
    positivePrefix: preset.positivePrefix,
    positiveSuffix: preset.positiveSuffix,
    negativePrompt: preset.negativePrompt,
  };
  settings.stylePresets.push(copy);
  if (!persistSettings(toast)) {
    const addedIdx = settings.stylePresets.findIndex((p) => p.id === copy.id);
    if (addedIdx >= 0) settings.stylePresets.splice(addedIdx, 1);
    return;
  }
  toast.success(`已复制「${copy.name}」`);
}

function saveStylePresetDraft(): void {
  const draft = stylePresetDraft.value;
  if (!draft) return;

  const next: StylePreset = {
    id: draft.id,
    name: draft.name.trim() || '未命名画风',
    backendType: draft.backendType,
    modeScope: draft.modeScope,
    positivePrefix: draft.positivePrefix,
    positiveSuffix: draft.positiveSuffix,
    negativePrompt: draft.negativePrompt,
  };

  const idx = settings.stylePresets.findIndex((p) => p.id === next.id);
  const previous = idx >= 0 ? { ...settings.stylePresets[idx]! } : null;
  const prevProfileStyleBindings = settings.profiles.map((profile) => ({
    profile,
    defaultStylePresetId: profile.defaultStylePresetId,
  }));
  if (idx >= 0) {
    settings.stylePresets.splice(idx, 1, next);
    for (const profile of settings.profiles) {
      if (
        profile.defaultStylePresetId === next.id &&
        !matchesStylePresetForProfile(next, profile.backendType, profile.mode)
      ) {
        profile.defaultStylePresetId =
          settings.stylePresets.find((s) =>
            matchesStylePresetForProfile(s, profile.backendType, profile.mode),
          )?.id ?? '';
      }
    }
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
    for (const entry of prevProfileStyleBindings) {
      entry.profile.defaultStylePresetId = entry.defaultStylePresetId;
    }
    return;
  }

  toast.success(`已保存「${next.name}」`);
  closeStyleEditor();
}

async function deleteStylePreset(preset: StylePreset): Promise<void> {
  const accepted = await confirm({
    title: '删除画风预设',
    message: `确定删除「${preset.name}」吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const idx = settings.stylePresets.findIndex((p) => p.id === preset.id);
  const removed = idx >= 0 ? settings.stylePresets[idx]! : null;
  const prevProfileStyleBindings = settings.profiles.map((profile) => ({
    profile,
    defaultStylePresetId: profile.defaultStylePresetId,
  }));
  if (idx >= 0) settings.stylePresets.splice(idx, 1);

  for (const profile of settings.profiles) {
    if (profile.defaultStylePresetId === preset.id) {
      profile.defaultStylePresetId =
        settings.stylePresets.find((s) =>
          matchesStylePresetForProfile(s, profile.backendType, profile.mode),
        )?.id ?? '';
    }
  }
  if (!persistSettings(toast)) {
    if (removed && idx >= 0) {
      settings.stylePresets.splice(idx, 0, removed);
    }
    for (const entry of prevProfileStyleBindings) {
      entry.profile.defaultStylePresetId = entry.defaultStylePresetId;
    }
    return;
  }
  if (stylePresetDraft.value?.id === preset.id) {
    closeStyleEditor();
  }
  toast.success(`已删除「${preset.name}」`);
}

function serializeStylePresetForExport(preset: StylePreset): StylePreset {
  return {
    id: preset.id,
    name: preset.name,
    backendType: preset.backendType,
    modeScope: preset.modeScope,
    positivePrefix: preset.positivePrefix,
    positiveSuffix: preset.positiveSuffix,
    negativePrompt: preset.negativePrompt,
  };
}

async function exportStylePresets(single?: StylePreset): Promise<void> {
  const payload = single
    ? serializeStylePresetForExport(single)
    : settings.stylePresets.map(serializeStylePresetForExport);
  const json = JSON.stringify(payload, null, 2);
  const filename = single
    ? `sceneweave-style-preset-${single.id}.json`
    : 'sceneweave-style-presets.json';
  const downloaded = downloadJsonFile(filename, json);
  if (downloaded) {
    toast.success(single ? `已导出「${single.name}」` : '已导出全部画风预设');
  } else {
    const copied = await copyTextToClipboard(json);
    if (copied) toast.success('已复制到剪贴板');
    else toast.error('导出失败');
  }
}

function parseImportedStylePresets(raw: string): StylePreset[] {
  if (containsSecretText(raw)) {
    throw new Error('导入内容包含疑似密钥字段，已拦截');
  }
  const parsed: unknown = JSON.parse(raw);
  const list = Array.isArray(parsed) ? parsed : [parsed];
  if (list.length === 0) throw new Error('导入内容为空');

  const existingIds = new Set(settings.stylePresets.map((p) => p.id));
  return list.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('画风格式无效');
    }
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.name !== 'string' ||
      typeof obj.positivePrefix !== 'string' ||
      typeof obj.negativePrompt !== 'string'
    ) {
      throw new Error('缺少必要字段');
    }
    if (!isBackendType(obj.backendType)) {
      throw new Error('缺少或非法的 backendType 字段（仅支持 nai / comfyui / openai）');
    }
    if (!isStyleModeScope(obj.modeScope)) {
      throw new Error('缺少或非法的 modeScope 字段（仅支持 all / illustration / comic）');
    }
    let id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : createUid('style');
    if (existingIds.has(id)) {
      id = createUid('style');
    }
    existingIds.add(id);
    return {
      id,
      name: obj.name.trim() || '导入画风',
      backendType: obj.backendType,
      modeScope: obj.modeScope,
      positivePrefix: obj.positivePrefix,
      positiveSuffix: typeof obj.positiveSuffix === 'string' ? obj.positiveSuffix : '',
      negativePrompt: obj.negativePrompt,
    };
  });
}

function submitStyleImport(rawText?: string): void {
  const source = (rawText ?? styleImportText.value).trim();
  if (!source) {
    toast.warning('请先粘贴或选择 JSON');
    return;
  }
  try {
    const imported = parseImportedStylePresets(source);
    const prevLength = settings.stylePresets.length;
    settings.stylePresets.push(...imported);
    if (!persistSettings(toast)) {
      settings.stylePresets.splice(prevLength, imported.length);
      return;
    }
    toast.success(`已导入 ${imported.length} 套画风预设`);
    styleImportText.value = '';
    closeStyleImport();
  } catch (error) {
    toast.error(`导入失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleStyleImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  const token = ++styleImportFileToken;
  try {
    const content = await file.text();
    if (token !== styleImportFileToken || !styleImportOpen.value) return;
    submitStyleImport(content);
  } catch {
    if (token !== styleImportFileToken || !styleImportOpen.value) return;
    toast.error('读取文件失败');
  }
}

function switchSubTab(id: string | number): void {
  const next = id as PresetSubTab;
  if (internalSubTab.value === next) return;
  llmImportFileToken += 1;
  styleImportFileToken += 1;
  internalSubTab.value = next;
}

watch(
  () => props.controlledSubTab,
  () => {
    llmImportFileToken += 1;
    styleImportFileToken += 1;
  },
);

const isInSubPage = computed(() =>
  activeSubTab.value === 'llm'
    ? Boolean(llmPresetDraft.value || llmImportOpen.value || protocolPreviewOpen.value)
    : Boolean(stylePresetDraft.value || styleImportOpen.value),
);

onBeforeUnmount(() => {
  llmImportFileToken += 1;
  styleImportFileToken += 1;
});
</script>

<template>
  <div class="ink-page" data-ink-page="presets">
    <header v-if="!props.embedded && !isInSubPage" class="ink-page-header">
      <div class="ink-page-heading">
        <h2 class="ink-page-title">预设库</h2>
      </div>
    </header>

    <InkTabs
      v-if="!props.embedded && !isInSubPage"
      :model-value="activeSubTab"
      :tabs="subTabs"
      orientation="horizontal"
      @update:model-value="switchSubTab"
    />

    <!-- ================================================================== -->
    <!-- Sub-tab 1: LLM Prompt Presets                                      -->
    <!-- ================================================================== -->
    <section
      v-if="activeSubTab === 'llm'"
      class="ink-section ink-section--flush"
      data-ink-subtab="llm"
    >
      <!-- LLM Preset Editor Sub-page -->
      <InkSubPage
        v-if="llmPresetDraft"
        subtitle="提示词预设"
        :title="llmPresetDraft.isNew ? '新建提示词预设' : '编辑提示词预设'"
        data-ink-editor="llm-preset"
        @back="closeLlmPresetEditor"
      >
        <InkSelect
          v-if="llmPresetDraft.isNew"
          :model-value="selectedLlmTemplateId"
          :options="LLM_BUILTIN_TEMPLATE_OPTIONS"
          label="导入内置模板"
          placeholder="选择模板填入…"
          data-ink-select="llm-builtin-template"
          @update:model-value="applyLlmBuiltinTemplate"
        />

        <InkInput
          v-model="llmPresetDraft.name"
          label="预设名称"
          placeholder="例如：NAI V5 精修"
          data-ink-input="llm-preset-name"
        />

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkSelect
            :model-value="llmPresetDraft.backendType"
            :options="BACKEND_OPTIONS"
            label="目标生图后端"
            data-ink-select="llm-preset-backend"
            @update:model-value="(val) => { if (llmPresetDraft) llmPresetDraft.backendType = val as BackendType; }"
          />
          <InkSelect
            :model-value="llmPresetDraft.mode"
            :options="WORKFLOW_MODE_OPTIONS"
            label="创作模式"
            data-ink-select="llm-preset-mode"
            @update:model-value="(val) => { if (llmPresetDraft) llmPresetDraft.mode = val as WorkflowMode; }"
          />
        </div>

        <InkTextarea
          v-model="llmPresetDraft.systemRules"
          label="系统规则"
          :rows="10"
          placeholder="描述画面语法、构图与光线要求..."
        />

        <div class="ink-advanced-box" data-ink-advanced="llm-preset">
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="llmPresetAdvancedOpen ? 'true' : 'false'"
            data-ink-advanced-trigger="llm-preset"
            @click="llmPresetAdvancedOpen = !llmPresetAdvancedOpen"
          >
            <span>补充配置 · {{ llmPresetAdvancedSummary }}</span>
            <SvgIcon
              name="chevron-down"
              :size="14"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': llmPresetAdvancedOpen }"
            />
          </button>

          <div v-if="llmPresetAdvancedOpen" class="ink-advanced-body">
            <InkInput
              v-model="llmPresetDraft.note"
              label="备注（可选）"
              placeholder="一句话说明适用场景"
              data-ink-input="llm-preset-note"
            />

            <InkTextarea
              v-model="llmPresetDraft.extraRules"
              label="补充规则（可选）"
              :rows="3"
              placeholder="额外约束或风格偏好，留空忽略..."
            />

            <InkTextarea
              v-model="llmPresetDraft.contextTemplate"
              label="上下文模板"
              :rows="3"
              placeholder="说明如何结合正文、前文与 @角色名 引用..."
            />
          </div>
        </div>

        <template #footer>
          <InkButton variant="ghost" size="sm" @click="closeLlmPresetEditor">取消</InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="save-llm-preset"
            @click="saveLlmPresetDraft"
          >
            保存
          </InkButton>
        </template>
      </InkSubPage>

      <!-- LLM Import Sub-page -->
      <InkSubPage
        v-else-if="llmImportOpen"
        subtitle="提示词预设"
        title="导入提示词预设"
        data-ink-import-panel="llm"
        @back="closeLlmImport"
      >
        <template #actions>
          <InkButton variant="secondary" size="sm" @click="llmImportFileInput?.click()">
            <SvgIcon name="upload" :size="13" />
            <span>选择 JSON</span>
          </InkButton>
          <input
            ref="llmImportFileInput"
            type="file"
            accept=".json,application/json"
            class="ink-sr-file-input"
            @change="handleLlmImportFile"
          />
        </template>

        <InkTextarea
          v-model="llmImportText"
          label="粘贴 JSON"
          monospace
          :rows="8"
          placeholder='{"name": "我的预设", "backendType": "nai", "mode": "illustration", "systemRules": "...", "contextTemplate": "..."}'
        />

        <template #footer>
          <InkButton variant="ghost" size="sm" @click="closeLlmImport">取消</InkButton>
          <InkButton variant="primary" size="sm" @click="submitLlmImport()">确认导入</InkButton>
        </template>
      </InkSubPage>

      <!-- Read-Only JSON Protocol Preview Sub-page -->
      <InkSubPage
        v-else-if="protocolPreviewOpen"
        subtitle="提示词预设"
        title="插件 JSON 输出协议（只读）"
        data-ink-protocol-section
        @back="protocolPreviewOpen = false"
      >
        <template #actions>
          <div class="ink-segmented" role="radiogroup" aria-label="协议模式">
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': protocolPreviewMode === 'manual' }"
              data-ink-protocol-mode="manual"
              @click="protocolPreviewMode = 'manual'"
            >
              单图手动
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': protocolPreviewMode === 'auto' }"
              data-ink-protocol-mode="auto"
              @click="protocolPreviewMode = 'auto'"
            >
              单图自动
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': protocolPreviewMode === 'comic' }"
              data-ink-protocol-mode="comic"
              @click="protocolPreviewMode = 'comic'"
            >
              分镜漫画
            </button>
          </div>
        </template>

        <pre class="ink-code-block ink-code-block--subpage" data-ink-protocol-preview>{{ protocolPreviewText }}</pre>
      </InkSubPage>

      <!-- LLM Presets Main List View -->
      <template v-else>
        <div class="ink-section-head">
          <h3 class="ink-section-title">提示词预设</h3>
          <div class="ink-page-actions">
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="toggle-llm-import"
              @click="openLlmImport"
            >
              <SvgIcon name="upload" :size="13" />
              <span>导入</span>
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

        <InkEmptyState
          v-if="settings.llmPresets.length === 0"
          compact
          icon="sparkles"
          title="暂无提示词预设"
        >
          <InkButton variant="primary" size="sm" @click="startCreateLlmPreset">
            <SvgIcon name="plus" :size="14" />
            <span>新建预设</span>
          </InkButton>
        </InkEmptyState>

        <div v-else class="ink-list">
          <div
            v-for="preset in settings.llmPresets"
            :key="preset.id"
            class="ink-list-row"
            :data-ink-llm-preset-id="preset.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ preset.name }}</span>
                <span class="ink-meta-tag" data-ink-badge="llm-backend">
                  {{ formatBackendLabel(preset.backendType) }}
                </span>
                <span class="ink-meta-tag" data-ink-badge="llm-mode">
                  {{ formatWorkflowModeLabel(preset.mode) }}
                </span>
              </div>
              <div v-if="preset.note" class="ink-list-meta">
                <span>{{ preset.note }}</span>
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
              <InkButton variant="ghost" size="sm" @click="exportLlmPresets(preset)">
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

        <!-- Protocol Preview Drill-down Entry -->
        <div class="ink-collapse" data-ink-protocol-section>
          <button
            type="button"
            class="ink-collapse-trigger"
            aria-expanded="false"
            data-ink-action="toggle-protocol-preview"
            @click="openProtocolPreview"
          >
            <span>输出协议预览（自动附加，只读）</span>
            <SvgIcon name="chevron-right" :size="15" class="ink-collapse-chevron" />
          </button>
        </div>
      </template>
    </section>

    <!-- ================================================================== -->
    <!-- Sub-tab 2: Style Presets Visual Gallery                            -->
    <!-- ================================================================== -->
    <section
      v-else
      class="ink-section ink-section--flush"
      data-ink-subtab="style"
    >
      <!-- Style Preset Editor Sub-page -->
      <InkSubPage
        v-if="stylePresetDraft"
        subtitle="画风预设"
        :title="stylePresetDraft.isNew ? '新建画风预设' : '编辑画风预设'"
        data-ink-editor="style-preset"
        @back="closeStyleEditor"
      >
        <InkSelect
          v-if="stylePresetDraft.isNew"
          :model-value="selectedStyleTemplateId"
          :options="STYLE_BUILTIN_TEMPLATE_OPTIONS"
          label="导入内置模板"
          placeholder="选择模板填入…"
          data-ink-select="style-builtin-template"
          @update:model-value="applyStyleBuiltinTemplate"
        />

        <InkInput
          v-model="stylePresetDraft.name"
          label="画风名称"
          placeholder="例如：轻小说厚涂 / 暖调水彩"
          data-ink-input="style-preset-name"
        />

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkSelect
            :model-value="stylePresetDraft.backendType"
            :options="BACKEND_OPTIONS"
            label="目标生图后端"
            data-ink-select="style-preset-backend"
            @update:model-value="handleStyleBackendChange"
          />
          <InkSelect
            :model-value="stylePresetDraft.modeScope"
            :options="STYLE_MODE_SCOPE_OPTIONS"
            label="适用模式"
            data-ink-select="style-preset-mode-scope"
            @update:model-value="(val) => { if (stylePresetDraft) stylePresetDraft.modeScope = val as StyleModeScope; }"
          />
        </div>

        <InkTextarea
          v-model="stylePresetDraft.positivePrefix"
          label="正面前置词"
          :rows="3"
          monospace
          placeholder="画师串、画质词…"
        />

        <InkTextarea
          v-model="stylePresetDraft.positiveSuffix"
          label="正面后置词"
          :rows="2"
          monospace
          placeholder="可选，补充光影或质感词…"
        />

        <InkTextarea
          v-model="stylePresetDraft.negativePrompt"
          label="负面词"
          :rows="4"
          monospace
          placeholder="需排除的元素…"
        />

        <template #footer>
          <InkButton variant="ghost" size="sm" @click="closeStyleEditor">取消</InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="save-style-preset"
            @click="saveStylePresetDraft"
          >
            保存
          </InkButton>
        </template>
      </InkSubPage>

      <!-- Style Import Sub-page -->
      <InkSubPage
        v-else-if="styleImportOpen"
        subtitle="画风预设"
        title="导入画风预设"
        data-ink-import-panel="style"
        @back="closeStyleImport"
      >
        <template #actions>
          <InkButton variant="secondary" size="sm" @click="styleImportFileInput?.click()">
            <SvgIcon name="upload" :size="13" />
            <span>选择 JSON</span>
          </InkButton>
          <input
            ref="styleImportFileInput"
            type="file"
            accept=".json,application/json"
            class="ink-sr-file-input"
            @change="handleStyleImportFile"
          />
        </template>

        <InkTextarea
          v-model="styleImportText"
          label="粘贴 JSON"
          monospace
          :rows="8"
          placeholder='{"name": "水彩插画", "backendType": "nai", "modeScope": "all", "positivePrefix": "...", "positiveSuffix": "", "negativePrompt": "..."}'
        />

        <template #footer>
          <InkButton variant="ghost" size="sm" @click="closeStyleImport">取消</InkButton>
          <InkButton variant="primary" size="sm" @click="submitStyleImport()">确认导入</InkButton>
        </template>
      </InkSubPage>

      <!-- Style Presets Main Gallery View -->
      <template v-else>
        <div class="ink-section-head">
          <h3 class="ink-section-title">画风预设</h3>
          <div class="ink-page-actions">
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="toggle-style-import"
              @click="openStyleImport"
            >
              <SvgIcon name="upload" :size="13" />
              <span>导入</span>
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

        <InkEmptyState
          v-if="settings.stylePresets.length === 0"
          compact
          icon="palette"
          title="暂无画风预设"
        >
          <InkButton variant="primary" size="sm" @click="startCreateStylePreset">
            <SvgIcon name="plus" :size="14" />
            <span>新建画风</span>
          </InkButton>
        </InkEmptyState>

        <!-- Style Preset List (Matches LLM Presets Layout) -->
        <div v-else class="ink-list" data-ink-style-list>
          <div
            v-for="preset in settings.stylePresets"
            :key="preset.id"
            class="ink-list-row"
            :data-ink-style-preset-id="preset.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ preset.name }}</span>
                <span class="ink-meta-tag" data-ink-badge="style-scope">
                  {{ formatBackendLabel(preset.backendType) }} · {{ formatStyleModeScopeLabel(preset.modeScope) }}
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
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="export-style-preset"
                @click="exportStylePresets(preset)"
              >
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
      </template>
    </section>
  </div>
</template>
