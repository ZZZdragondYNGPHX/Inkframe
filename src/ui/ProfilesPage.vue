<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import {
  DEFAULT_SIZE_DIMENSIONS,
  NAI_MODEL_IDS,
  type BackendType,
  type ModelProfile,
  type NaiModelId,
  type NaiNoiseSchedule,
  type NaiSampler,
  type OpenAiImageApiMode,
  type OpenAiImageConnection,
  type OpenAiImageResponseFormat,
  type OpenAiImageSizeParam,
  type PromptMode,
  type SizePreset,
  type WorkflowMode,
} from '../core/types';
import { resolveDefaultUseCoords } from '../core/director';
import {
  findBoundLlmPreset,
  findBoundStylePreset,
  matchesLlmPresetForProfile,
  matchesStylePresetForProfile,
} from '../core/presets';
import { substituteWorkflow } from '../backends/comfyui';
import { fetchOpenAiImageModels, parseOpenAiExtraBody } from '../backends/openai';
import { isServerImagePath } from '../st/files';
import {
  imageHistoryEntries,
  imageHistoryLoaded,
  imageHistoryLoading,
  loadImageHistory,
} from '../state/imageHistory';
import { generateProfilePreviewImage } from '../state/pipeline';
import { openaiSecretKey } from '../state/pipelineContract';
import { containsSecretText } from '../state/secrets';
import { assertNoWorkflowImages, readVerifiedConnectionSecret, settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  InkSubPage,
  InkSwitch,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import type { InkSelectOption } from './components';
import {
  createUid,
  formatBackendLabel,
  formatStyleModeScopeLabel,
  formatWorkflowModeLabel,
  persistSettings,
  uploadLocalImageFile,
} from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

const NAI_MODEL_LABELS: Record<NaiModelId, { label: string; subtitle: string }> = {
  'nai-diffusion-5-full': {
    label: 'NAI V5 Full',
    subtitle: 'V5 完整版',
  },
  'nai-diffusion-5-full-medium': {
    label: 'NAI V5 Full · 性能版 (Medium)',
    subtitle: 'V5 性能版 · 锁定 14 步与重度 UC',
  },
  'nai-diffusion-5-curated': {
    label: 'NAI V5 Curated',
    subtitle: 'V5 精选版',
  },
  'nai-diffusion-4-5-full': {
    label: 'NAI V4.5 Full',
    subtitle: 'V4.5 完整版',
  },
  'nai-diffusion-4-5-curated': {
    label: 'NAI V4.5 Curated',
    subtitle: 'V4.5 精选版',
  },
};

const NAI_MODEL_OPTIONS: InkSelectOption<NaiModelId>[] = NAI_MODEL_IDS.map((id) => ({
  value: id,
  label: NAI_MODEL_LABELS[id].label,
  subtitle: NAI_MODEL_LABELS[id].subtitle,
}));

const NAI_SAMPLER_OPTIONS: InkSelectOption<NaiSampler>[] = [
  { value: 'k_euler_ancestral', label: 'Euler Ancestral (k_euler_ancestral)' },
  { value: 'k_euler', label: 'Euler (k_euler)' },
  { value: 'k_dpmpp_2s_ancestral', label: 'DPM++ 2S Ancestral' },
  { value: 'k_dpmpp_2m', label: 'DPM++ 2M' },
  { value: 'k_dpmpp_2m_sde', label: 'DPM++ 2M SDE' },
  { value: 'k_dpmpp_sde', label: 'DPM++ SDE' },
  { value: 'ddim', label: 'DDIM' },
];

const NAI_SCHEDULE_OPTIONS: InkSelectOption<NaiNoiseSchedule>[] = [
  { value: 'karras', label: 'Karras (推荐)' },
  { value: 'native', label: 'Native' },
  { value: 'exponential', label: 'Exponential' },
  { value: 'polyexponential', label: 'Polyexponential' },
];

const PROMPT_MODE_OPTIONS: InkSelectOption<PromptMode>[] = [
  { value: 'tags', label: '标签型', subtitle: 'NAI、Danbooru 标签体系' },
  { value: 'hybrid', label: '混合型', subtitle: '前置标签 + 独立自然语言（如 Anima）' },
  { value: 'natural', label: '自然语言型', subtitle: 'Moss、OpenAI 兼容等自然语言模型' },
];

const OPENAI_RESPONSE_FORMAT_OPTIONS: InkSelectOption<OpenAiImageResponseFormat>[] = [
  { value: 'auto', label: '自动 / 不传（兼容 GPT-Image）' },
  { value: 'b64_json', label: 'Base64 (b64_json)' },
  { value: 'url', label: '图片链接 (url)' },
];

const OPENAI_SIZE_PARAM_ITEMS: ReadonlyArray<{
  value: OpenAiImageSizeParam;
  label: string;
}> = [
  { value: 'size', label: '像素尺寸 (size)' },
  { value: 'aspect_ratio', label: '纵横比 (aspect_ratio)' },
  { value: 'none', label: '不发送 (none)' },
];

const WORKFLOW_MODE_ITEMS: ReadonlyArray<{
  value: WorkflowMode;
  label: string;
}> = [
  { value: 'illustration', label: '单图' },
  { value: 'comic', label: '分镜漫画' },
];

const SIZE_PRESET_ITEMS: ReadonlyArray<{
  value: SizePreset;
  label: string;
  dimText: string;
}> = [
  {
    value: 'portrait',
    label: '竖图',
    dimText: `${DEFAULT_SIZE_DIMENSIONS.portrait.width}×${DEFAULT_SIZE_DIMENSIONS.portrait.height}`,
  },
  {
    value: 'landscape',
    label: '横图',
    dimText: `${DEFAULT_SIZE_DIMENSIONS.landscape.width}×${DEFAULT_SIZE_DIMENSIONS.landscape.height}`,
  },
  {
    value: 'square',
    label: '方图',
    dimText: `${DEFAULT_SIZE_DIMENSIONS.square.width}×${DEFAULT_SIZE_DIMENSIONS.square.height}`,
  },
  { value: 'custom', label: '自定义', dimText: '手填宽高' },
];

const COMFY_PLACEHOLDERS = [
  { token: '%prompt%', desc: '主词' },
  { token: '%nl%', desc: '自然语言段' },
  { token: '%negative_prompt%', desc: '负面词' },
  { token: '%width%', desc: '宽度' },
  { token: '%height%', desc: '高度' },
  { token: '%seed%', desc: '随机种子' },
] as const;

interface ProfileDraft {
  id: string;
  isNew: boolean;
  name: string;
  coverImage?: string;
  backendType: BackendType;
  mode: WorkflowMode;
  connectionId: string;
  promptMode: PromptMode;
  llmPresetId: string;
  defaultStylePresetId: string;
  defaultSize: SizePreset;
  defaultCustomWidth: string;
  defaultCustomHeight: string;
  // NAI
  naiModel: NaiModelId;
  naiSteps: string;
  naiScale: string;
  naiCfgRescale: string;
  naiSampler: NaiSampler;
  naiNoiseSchedule: NaiNoiseSchedule;
  naiUseCharCaptions: boolean;
  naiUseCoords: boolean;
  naiUseCoordsTouched: boolean;
  naiDecrisper: boolean;
  naiVarietyBoost: boolean;
  naiLegacyUc: boolean;
  naiSeed: string;
  // ComfyUI
  workflowJson: string;
  // OpenAI Compatible
  openaiModel: string;
  openaiApiMode: OpenAiImageApiMode;
  openaiSizeParam: OpenAiImageSizeParam;
  openaiResponseFormat: OpenAiImageResponseFormat;
  openaiQuality: string;
  openaiStream: boolean;
  openaiExtraBodyJson: string;
}

const profileDraft = ref<ProfileDraft | null>(null);
const workflowFileInput = ref<HTMLInputElement | null>(null);
const fetchedOpenAiModels = ref<string[]>([]);
const fetchingOpenAiModels = ref(false);
const coverUploadInput = ref<HTMLInputElement | null>(null);
const coverUploading = ref(false);
const coverPickerOpen = ref(false);
const previewGenerating = ref(false);
const brokenCovers = reactive<Record<string, boolean>>({});
const backendAdvancedOpen = ref(false);
const coverAdvancedOpen = ref(false);

const NAI_SAMPLER_SHORT_LABELS: Record<NaiSampler, string> = {
  k_euler_ancestral: 'Euler A',
  k_euler: 'Euler',
  k_dpmpp_2s_ancestral: 'DPM++ 2S A',
  k_dpmpp_2m: 'DPM++ 2M',
  k_dpmpp_2m_sde: 'DPM++ 2M SDE',
  k_dpmpp_sde: 'DPM++ SDE',
  ddim: 'DDIM',
};

const NAI_SCHEDULE_SHORT_LABELS: Record<NaiNoiseSchedule, string> = {
  karras: 'Karras',
  native: 'Native',
  exponential: 'Exponential',
  polyexponential: 'Polyexponential',
};

const naiAdvancedSummary = computed(() => {
  const draft = profileDraft.value;
  if (!draft) return '';
  const steps = isV5MediumModel.value ? '14' : draft.naiSteps.trim() || '23';
  const scale = draft.naiScale.trim() || '5';
  const samplerKey = isV5MediumModel.value ? 'k_euler_ancestral' : draft.naiSampler;
  const sampler = NAI_SAMPLER_SHORT_LABELS[samplerKey] ?? samplerKey;
  const schedule = NAI_SCHEDULE_SHORT_LABELS[draft.naiNoiseSchedule] ?? draft.naiNoiseSchedule;
  const parts = [`${steps} 步`, `CFG ${scale}`, sampler, schedule];
  if (draft.naiSeed.trim()) parts.push('固定种子');
  if (draft.naiUseCharCaptions) parts.push(draft.naiUseCoords ? '多角色+坐标' : '多角色');
  return parts.join(' · ');
});

const openaiAdvancedSummary = computed(() => {
  const draft = profileDraft.value;
  if (!draft) return '';
  const sizeLabel =
    draft.openaiSizeParam === 'aspect_ratio'
      ? 'aspect_ratio'
      : draft.openaiSizeParam === 'none'
        ? '不传画幅'
        : 'size';
  const parts = [sizeLabel];
  if (draft.openaiApiMode === 'images') {
    const fmt =
      draft.openaiResponseFormat === 'b64_json'
        ? 'b64_json'
        : draft.openaiResponseFormat === 'url'
          ? 'url'
          : '自动响应';
    parts.push(fmt);
  } else {
    parts.push(draft.openaiStream ? '流式' : '非流式');
  }
  if (draft.openaiQuality.trim()) parts.push(`画质 ${draft.openaiQuality.trim()}`);
  if (draft.openaiExtraBodyJson.trim()) parts.push('含附加参数');
  return parts.join(' · ');
});

const isOpenAiAdvancedOpen = computed(
  () =>
    backendAdvancedOpen.value ||
    openaiExtraBodyHasSecrets.value ||
    openaiExtraBodyValidation.value.status === 'error',
);

const isCoverBoxOpen = computed(
  () =>
    coverAdvancedOpen.value ||
    previewGenerating.value ||
    coverUploading.value ||
    coverPickerOpen.value,
);

const coverBoxSummary = computed(() => {
  const draft = profileDraft.value;
  if (!draft) return '';
  if (previewGenerating.value) return '试画中…';
  if (coverUploading.value) return '上传中…';
  if (coverPickerOpen.value) return '从画廊选图中…';
  if (hasValidCover(draft.coverImage)) return '已设封面';
  return '未设封面';
});

function toggleCoverBox(): void {
  if (isCoverBoxOpen.value) {
    coverAdvancedOpen.value = false;
    coverPickerOpen.value = false;
  } else {
    coverAdvancedOpen.value = true;
  }
}

let fetchModelsToken = 0;
let fetchModelsAbortController: AbortController | null = null;
let workflowFileToken = 0;
let previewAbortController: AbortController | null = null;
let coverActionToken = 0;
let coverUploadSeq = 0;

function bumpCoverActionToken(): number {
  coverActionToken += 1;
  return coverActionToken;
}

function invalidateCoverUpload(): void {
  coverUploadSeq += 1;
  coverUploading.value = false;
}

function hasValidCover(path: string | undefined): boolean {
  return Boolean(path && isServerImagePath(path) && !brokenCovers[path]);
}

function markCoverBroken(path: string | undefined): void {
  if (path) brokenCovers[path] = true;
}

function setDraftCover(path: string | undefined): void {
  if (!profileDraft.value) return;
  if (path) delete brokenCovers[path];
  profileDraft.value.coverImage = path;
}

function removeDraftCover(): void {
  invalidateCoverUpload();
  bumpCoverActionToken();
  setDraftCover(undefined);
}

function cancelPreviewGeneration(userInitiated = false): void {
  if (previewAbortController) {
    bumpCoverActionToken();
    const controller = previewAbortController;
    previewAbortController = null;
    previewGenerating.value = false;
    controller.abort();
    if (userInitiated) {
      toast.info('已取消试画');
    }
    return;
  }
  previewGenerating.value = false;
}

function resetCoverTransientState(): void {
  invalidateCoverUpload();
  bumpCoverActionToken();
  cancelPreviewGeneration(false);
  coverPickerOpen.value = false;
}

function invalidateFetchOpenAiModels(): void {
  fetchModelsToken += 1;
  fetchModelsAbortController?.abort();
  fetchModelsAbortController = null;
  fetchingOpenAiModels.value = false;
}

onBeforeUnmount(() => {
  workflowFileToken += 1;
  invalidateFetchOpenAiModels();
  resetCoverTransientState();
});

const fetchedOpenAiModelOptions = computed<InkSelectOption<string>[]>(() =>
  fetchedOpenAiModels.value.map((model) => ({ value: model, label: model })),
);

const isV5Model = computed(
  () => Boolean(profileDraft.value?.naiModel.startsWith('nai-diffusion-5-')),
);

const isV5MediumModel = computed(
  () => profileDraft.value?.naiModel === 'nai-diffusion-5-full-medium',
);

const connectionOptions = computed<InkSelectOption<string>[]>(() => {
  const type = profileDraft.value?.backendType;
  if (!type) return [];
  return settings.imageConnections
    .filter((conn) => conn.type === type)
    .map((conn) => ({
      value: conn.id,
      label: conn.name,
      subtitle: conn.endpoint,
    }));
});

const llmPresetOptions = computed<InkSelectOption<string>[]>(() => {
  const draft = profileDraft.value;
  if (!draft) return [];
  return settings.llmPresets
    .filter((preset) => matchesLlmPresetForProfile(preset, draft.backendType, draft.mode))
    .map((preset) => ({
      value: preset.id,
      label: preset.name,
      subtitle: `${formatBackendLabel(preset.backendType)} · ${formatWorkflowModeLabel(preset.mode)}`,
    }));
});

const stylePresetOptions = computed<InkSelectOption<string>[]>(() => {
  const draft = profileDraft.value;
  if (!draft) return [];
  return settings.stylePresets
    .filter((style) => matchesStylePresetForProfile(style, draft.backendType, draft.mode))
    .map((preset) => ({
      value: preset.id,
      label: preset.name,
      subtitle: `${formatBackendLabel(preset.backendType)} · ${formatStyleModeScopeLabel(preset.modeScope)}`,
    }));
});

const workflowHasSecrets = computed(() => {
  const raw = profileDraft.value?.workflowJson ?? '';
  return raw.trim().length > 0 && containsSecretText(raw);
});

const openaiExtraBodyHasSecrets = computed(() => {
  const raw = profileDraft.value?.openaiExtraBodyJson ?? '';
  return raw.trim().length > 0 && containsSecretText(raw);
});

watch(openaiExtraBodyHasSecrets, (hasSecrets) => {
  if (hasSecrets) {
    backendAdvancedOpen.value = true;
  }
});

const openaiExtraBodyValidation = computed<{ status: 'empty' | 'ok' | 'error'; message: string }>(() => {
  const raw = profileDraft.value?.openaiExtraBodyJson ?? '';
  if (!raw.trim()) {
    return {
      status: 'empty',
      message: '可选 JSON 对象，将合并到生图请求体（例如 {"style": "vivid"}）',
    };
  }
  if (containsSecretText(raw)) {
    return {
      status: 'error',
      message: '附加请求参数包含疑似密钥字段，请移除后再保存',
    };
  }
  try {
    parseOpenAiExtraBody(raw);
    return {
      status: 'ok',
      message: '附加请求参数 JSON 格式有效',
    };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : '附加请求参数必须为合法 JSON 对象',
    };
  }
});

const isSaveDisabled = computed(() => {
  const draft = profileDraft.value;
  if (!draft) return true;
  if (draft.backendType === 'comfyui') {
    return workflowHasSecrets.value || workflowValidation.value.status === 'error';
  }
  if (draft.backendType === 'openai') {
    return (
      !draft.openaiModel.trim() ||
      openaiExtraBodyHasSecrets.value ||
      openaiExtraBodyValidation.value.status === 'error'
    );
  }
  return false;
});

const placeholderStates = computed(() => {
  const raw = profileDraft.value?.workflowJson ?? '';
  const hasAnyPrompt = raw.includes('%prompt%') || raw.includes('%nl%');
  return COMFY_PLACEHOLDERS.map((item) => ({
    ...item,
    found: raw.includes(item.token),
    requiredMissing:
      raw.trim().length > 0 && !hasAnyPrompt && (item.token === '%prompt%' || item.token === '%nl%'),
  }));
});

const workflowValidation = computed<{ status: 'empty' | 'ok' | 'error'; message: string }>(() => {
  const raw = profileDraft.value?.workflowJson ?? '';
  if (!raw.trim()) {
    return {
      status: 'empty',
      message: '请粘贴或导入从 ComfyUI 导出的 API 格式 JSON（需含 %prompt% 或 %nl%）',
    };
  }
  try {
    const parsed = substituteWorkflow(
      raw,
      { positive: 'preview', nl: 'preview', negative: '' },
      { width: 1024, height: 1024 },
      1,
    );
    assertNoWorkflowImages(raw);
    return {
      status: 'ok',
      message: `已识别 ${Object.keys(parsed).length} 个有效工作流节点`,
    };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : '工作流 JSON 校验失败',
    };
  }
});

function connectionNameById(id: string): string {
  return settings.imageConnections.find((c) => c.id === id)?.name ?? '未绑定连接';
}

function llmPresetNameByProfile(profile: ModelProfile): string {
  return findBoundLlmPreset(settings, profile)?.name ?? '未绑定提示词预设';
}

function stylePresetNameByProfile(profile: ModelProfile): string {
  return findBoundStylePreset(settings, profile)?.name ?? '未绑定画风';
}

function sizeSummary(profile: ModelProfile): string {
  if (profile.defaultSize === 'custom') {
    return `自定义 ${profile.defaultCustomWidth ?? 1024}×${profile.defaultCustomHeight ?? 1024}`;
  }
  const dim = DEFAULT_SIZE_DIMENSIONS[profile.defaultSize];
  const label =
    profile.defaultSize === 'portrait'
      ? '竖图'
      : profile.defaultSize === 'landscape'
        ? '横图'
        : '方图';
  return `${label} ${dim.width}×${dim.height}`;
}

function applyNaiModelLocks(draft: ProfileDraft, model: NaiModelId): void {
  draft.naiModel = model;
  if (model.startsWith('nai-diffusion-5-')) {
    draft.naiVarietyBoost = false;
    draft.naiLegacyUc = false;
  }
  if (model === 'nai-diffusion-5-full-medium') {
    draft.naiSteps = '14';
    draft.naiSampler = 'k_euler_ancestral';
    draft.naiCfgRescale = '0';
  }
}

function reconcileDraftBindings(draft: ProfileDraft): void {
  const matchingConns = settings.imageConnections.filter((c) => c.type === draft.backendType);
  if (!matchingConns.some((c) => c.id === draft.connectionId)) {
    draft.connectionId = matchingConns[0]?.id ?? '';
  }

  const matchingLlm = settings.llmPresets.filter((preset) =>
    matchesLlmPresetForProfile(preset, draft.backendType, draft.mode),
  );
  if (!matchingLlm.some((preset) => preset.id === draft.llmPresetId)) {
    draft.llmPresetId = matchingLlm[0]?.id ?? '';
  }

  const matchingStyles = settings.stylePresets.filter((style) =>
    matchesStylePresetForProfile(style, draft.backendType, draft.mode),
  );
  if (!matchingStyles.some((style) => style.id === draft.defaultStylePresetId)) {
    draft.defaultStylePresetId = matchingStyles[0]?.id ?? '';
  }
}

function handleBackendChange(nextBackend: BackendType): void {
  const draft = profileDraft.value;
  if (!draft || draft.backendType === nextBackend) return;
  invalidateFetchOpenAiModels();
  invalidateCoverUpload();
  bumpCoverActionToken();
  cancelPreviewGeneration(false);
  backendAdvancedOpen.value = false;
  draft.backendType = nextBackend;
  fetchedOpenAiModels.value = [];
  if (nextBackend === 'nai') {
    draft.promptMode = 'tags';
    applyNaiModelLocks(draft, draft.naiModel);
  } else if (nextBackend === 'openai') {
    draft.promptMode = 'natural';
  }
  reconcileDraftBindings(draft);
}

function handleModeChange(nextMode: WorkflowMode): void {
  const draft = profileDraft.value;
  if (!draft || draft.mode === nextMode) return;
  cancelPreviewGeneration(false);
  draft.mode = nextMode;
  reconcileDraftBindings(draft);
}

function handleConnectionChange(val: string | number): void {
  const draft = profileDraft.value;
  if (!draft) return;
  const nextId = String(val);
  if (draft.connectionId === nextId) return;
  invalidateFetchOpenAiModels();
  cancelPreviewGeneration(false);
  draft.connectionId = nextId;
  fetchedOpenAiModels.value = [];
}

function handleStylePresetChange(val: string | number): void {
  const draft = profileDraft.value;
  if (!draft) return;
  const nextId = String(val);
  if (draft.defaultStylePresetId === nextId) return;
  cancelPreviewGeneration(false);
  draft.defaultStylePresetId = nextId;
}

function handleNaiModelChange(val: string | number): void {
  const draft = profileDraft.value;
  if (!draft) return;
  const nextModel = val as NaiModelId;
  if (draft.naiModel === nextModel) return;
  cancelPreviewGeneration(false);
  applyNaiModelLocks(draft, nextModel);
}

function handleNaiUseCharCaptionsChange(val: boolean): void {
  const draft = profileDraft.value;
  if (!draft) return;
  draft.naiUseCharCaptions = val;
  if (!val) {
    draft.naiUseCoords = false;
    draft.naiUseCoordsTouched = true;
  }
}

function handleNaiUseCoordsChange(val: boolean): void {
  const draft = profileDraft.value;
  if (!draft) return;
  draft.naiUseCoords = val;
  draft.naiUseCoordsTouched = true;
}

function cancelProfileEdit(): void {
  workflowFileToken += 1;
  invalidateFetchOpenAiModels();
  resetCoverTransientState();
  backendAdvancedOpen.value = false;
  coverAdvancedOpen.value = false;
  fetchedOpenAiModels.value = [];
  profileDraft.value = null;
}

function applyOpenAiQuickTemplate(kind: 'nano-banana' | 'grok-imagine' | 'gpt-image'): void {
  const draft = profileDraft.value;
  if (!draft) return;
  invalidateCoverUpload();
  bumpCoverActionToken();
  cancelPreviewGeneration(false);
  if (kind === 'nano-banana') {
    draft.openaiApiMode = 'chat';
    draft.openaiSizeParam = 'aspect_ratio';
    draft.openaiModel = 'gemini-2.5-flash-image';
    draft.openaiStream = false;
  } else if (kind === 'grok-imagine') {
    draft.openaiApiMode = 'images';
    draft.openaiSizeParam = 'aspect_ratio';
    draft.openaiResponseFormat = 'b64_json';
    draft.openaiModel = 'grok-imagine-image';
  } else {
    draft.openaiApiMode = 'images';
    draft.openaiSizeParam = 'size';
    draft.openaiResponseFormat = 'auto';
    draft.openaiModel = 'gpt-image-1.5';
  }
}

async function handleFetchOpenAiProfileModels(): Promise<void> {
  const draft = profileDraft.value;
  if (!draft) return;
  const conn = settings.imageConnections.find(
    (c): c is OpenAiImageConnection => c.type === 'openai' && c.id === draft.connectionId,
  );
  if (!conn) {
    toast.warning('请先绑定一个 OpenAI 兼容生图连接');
    return;
  }
  let secret = '';
  try {
    secret = readVerifiedConnectionSecret(openaiSecretKey(conn.id));
  } catch {
    secret = '';
  }
  invalidateFetchOpenAiModels();
  const token = fetchModelsToken;
  const expectedDraftId = draft.id;
  const expectedConnectionId = draft.connectionId;
  const controller = new AbortController();
  fetchModelsAbortController = controller;
  fetchingOpenAiModels.value = true;
  try {
    const models = await fetchOpenAiImageModels(conn, secret, controller.signal);
    if (
      token !== fetchModelsToken ||
      profileDraft.value?.id !== expectedDraftId ||
      profileDraft.value.connectionId !== expectedConnectionId
    ) {
      return;
    }
    fetchedOpenAiModels.value = models;
    if (models.length > 0 && !profileDraft.value.openaiModel.trim()) {
      profileDraft.value.openaiModel = models[0]!;
    }
    toast.success(`已拉取 ${models.length} 个可用模型`);
  } catch (error) {
    if (
      token !== fetchModelsToken ||
      profileDraft.value?.id !== expectedDraftId ||
      profileDraft.value.connectionId !== expectedConnectionId
    ) {
      return;
    }
    toast.error(`拉取模型失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (token === fetchModelsToken) {
      fetchModelsAbortController = null;
      fetchingOpenAiModels.value = false;
    }
  }
}

function startCreateProfile(): void {
  workflowFileToken += 1;
  invalidateFetchOpenAiModels();
  resetCoverTransientState();
  backendAdvancedOpen.value = false;
  coverAdvancedOpen.value = false;
  fetchedOpenAiModels.value = [];
  const defaultNaiConn = settings.imageConnections.find((c) => c.type === 'nai');
  const defaultLlmPreset = settings.llmPresets.find((p) =>
    matchesLlmPresetForProfile(p, 'nai', 'illustration'),
  );
  const defaultStylePreset = settings.stylePresets.find((s) =>
    matchesStylePresetForProfile(s, 'nai', 'illustration'),
  );
  profileDraft.value = {
    id: createUid('profile'),
    isNew: true,
    name: `模型方案 ${settings.profiles.length + 1}`,
    coverImage: undefined,
    backendType: 'nai',
    mode: 'illustration',
    connectionId: defaultNaiConn?.id ?? '',
    promptMode: 'tags',
    llmPresetId: defaultLlmPreset?.id ?? '',
    defaultStylePresetId: defaultStylePreset?.id ?? '',
    defaultSize: 'portrait',
    defaultCustomWidth: '832',
    defaultCustomHeight: '1216',
    naiModel: 'nai-diffusion-5-full',
    naiSteps: '23',
    naiScale: '5',
    naiCfgRescale: '0',
    naiSampler: 'k_euler_ancestral',
    naiNoiseSchedule: 'karras',
    naiUseCharCaptions: true,
    naiUseCoords: resolveDefaultUseCoords(undefined, settings.directorUseCoordsByDefault),
    naiUseCoordsTouched: false,
    naiDecrisper: false,
    naiVarietyBoost: false,
    naiLegacyUc: false,
    naiSeed: '',
    workflowJson: '',
    openaiModel: 'gpt-image-1.5',
    openaiApiMode: 'images',
    openaiSizeParam: 'size',
    openaiResponseFormat: 'auto',
    openaiQuality: '',
    openaiStream: false,
    openaiExtraBodyJson: '',
  };
}

function startEditProfile(profile: ModelProfile): void {
  workflowFileToken += 1;
  invalidateFetchOpenAiModels();
  resetCoverTransientState();
  backendAdvancedOpen.value = false;
  coverAdvancedOpen.value = false;
  fetchedOpenAiModels.value = [];
  const nai = profile.naiParams;
  const openai = profile.openaiParams;
  const coverImage =
    profile.coverImage && isServerImagePath(profile.coverImage) ? profile.coverImage : undefined;
  const draft: ProfileDraft = {
    id: profile.id,
    isNew: false,
    name: profile.name,
    coverImage,
    backendType: profile.backendType,
    mode: profile.mode,
    connectionId: profile.connectionId,
    promptMode: profile.promptMode,
    llmPresetId: profile.llmPresetId,
    defaultStylePresetId: profile.defaultStylePresetId,
    defaultSize: profile.defaultSize,
    defaultCustomWidth: String(profile.defaultCustomWidth ?? 1024),
    defaultCustomHeight: String(profile.defaultCustomHeight ?? 1024),
    naiModel: nai?.model ?? 'nai-diffusion-5-full',
    naiSteps: String(nai?.steps ?? 23),
    naiScale: String(nai?.scale ?? 5),
    naiCfgRescale: String(nai?.cfgRescale ?? 0),
    naiSampler: nai?.sampler ?? 'k_euler_ancestral',
    naiNoiseSchedule: nai?.noiseSchedule ?? 'karras',
    naiUseCharCaptions: nai?.useCharCaptions ?? true,
    naiUseCoords: resolveDefaultUseCoords(profile, settings.directorUseCoordsByDefault),
    naiUseCoordsTouched: nai?.useCoords !== undefined,
    naiDecrisper: Boolean(nai?.decrisper),
    naiVarietyBoost: Boolean(nai?.varietyBoost),
    naiLegacyUc: Boolean(nai?.legacyUc),
    naiSeed: nai?.seed !== undefined ? String(nai.seed) : '',
    workflowJson: profile.comfyParams?.workflowJson ?? '',
    openaiModel: openai?.model ?? 'gpt-image-1.5',
    openaiApiMode: openai?.apiMode ?? 'images',
    openaiSizeParam: openai?.sizeParam ?? 'size',
    openaiResponseFormat: openai?.responseFormat ?? 'auto',
    openaiQuality: openai?.quality ?? '',
    openaiStream: openai?.stream ?? false,
    openaiExtraBodyJson: openai?.extraBodyJson ?? '',
  };
  applyNaiModelLocks(draft, draft.naiModel);
  profileDraft.value = draft;
}

function buildDraftProfileSnapshot(options?: { forPreview?: boolean }): ModelProfile | null {
  const draft = profileDraft.value;
  if (!draft) return null;

  if (options?.forPreview) {
    const hasMatchingConnection = settings.imageConnections.some(
      (conn) => conn.id === draft.connectionId && conn.type === draft.backendType,
    );
    if (!hasMatchingConnection) {
      toast.error('请先绑定匹配的生图连接');
      return null;
    }
  }

  if (draft.backendType === 'comfyui') {
    if (workflowHasSecrets.value) {
      toast.error('工作流包含疑似密钥或敏感请求头，请移除后再保存');
      return null;
    }
    if (workflowValidation.value.status === 'error') {
      toast.error(workflowValidation.value.message || '工作流格式有误，请修正后再保存');
      return null;
    }
    if (options?.forPreview && workflowValidation.value.status === 'empty') {
      toast.error(workflowValidation.value.message || '请先填写 ComfyUI 工作流 JSON');
      return null;
    }
    if (draft.workflowJson.trim()) {
      try {
        assertNoWorkflowImages(draft.workflowJson);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'ComfyUI 工作流禁止内嵌 Base64 图片或图片 DataURL，请使用图片占位符',
        );
        return null;
      }
    }
  }
  if (draft.backendType === 'openai') {
    if (!draft.openaiModel.trim()) {
      toast.error('请填写 OpenAI 兼容生图模型名称');
      return null;
    }
    if (openaiExtraBodyHasSecrets.value) {
      backendAdvancedOpen.value = true;
      toast.error('附加请求参数包含疑似密钥字段，请移除后再保存');
      return null;
    }
    if (openaiExtraBodyValidation.value.status === 'error') {
      backendAdvancedOpen.value = true;
      toast.error(openaiExtraBodyValidation.value.message || '附加请求参数格式有误');
      return null;
    }
  }

  const clampDim = (raw: string): number =>
    Math.max(64, Math.min(2048, Math.round(Number(raw) || 1024)));
  const parseBoundedNumber = (
    raw: string,
    fallback: number,
    min: number,
    max: number,
    integer = false,
  ): number => {
    const trimmed = raw.trim();
    if (!trimmed) return fallback;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) return fallback;
    const clamped = Math.max(min, Math.min(max, parsed));
    return integer ? Math.round(clamped) : clamped;
  };

  let parsedSeed: number | undefined;
  if (draft.backendType === 'nai') {
    const trimmedSeed = draft.naiSeed.trim();
    if (trimmedSeed) {
      const candidateSeed = Number(trimmedSeed);
      if (
        !/^\d+$/.test(trimmedSeed) ||
        !Number.isInteger(candidateSeed) ||
        candidateSeed < 0 ||
        candidateSeed > 4294967295
      ) {
        backendAdvancedOpen.value = true;
        toast.error('固定种子需为 0 ~ 4294967295 的整数，留空表示随机');
        return null;
      }
      parsedSeed = candidateSeed;
    }
  }

  const isV5 = draft.naiModel.startsWith('nai-diffusion-5-');
  const isMedium = draft.naiModel === 'nai-diffusion-5-full-medium';
  const trimmedQuality = draft.openaiQuality.trim();
  const trimmedExtraBody = draft.openaiExtraBodyJson.trim();
  const coverImage =
    draft.coverImage && isServerImagePath(draft.coverImage) ? draft.coverImage : undefined;

  return {
    id: draft.id,
    name: draft.name.trim() || '未命名方案',
    ...(coverImage ? { coverImage } : {}),
    backendType: draft.backendType,
    mode: draft.mode,
    connectionId: draft.connectionId,
    promptMode: draft.promptMode,
    llmPresetId: draft.llmPresetId,
    defaultStylePresetId: draft.defaultStylePresetId,
    defaultSize: draft.defaultSize,
    ...(draft.defaultSize === 'custom'
      ? {
          defaultCustomWidth: clampDim(draft.defaultCustomWidth),
          defaultCustomHeight: clampDim(draft.defaultCustomHeight),
        }
      : {}),
    ...(draft.backendType === 'nai'
      ? {
          naiParams: {
            model: draft.naiModel,
            steps: isMedium ? 14 : parseBoundedNumber(draft.naiSteps, 23, 1, 50, true),
            scale: parseBoundedNumber(draft.naiScale, 5, 0, 100),
            cfgRescale: isMedium ? 0 : parseBoundedNumber(draft.naiCfgRescale, 0, 0, 1),
            sampler: isMedium ? 'k_euler_ancestral' : draft.naiSampler,
            noiseSchedule: draft.naiNoiseSchedule,
            useCharCaptions: draft.naiUseCharCaptions,
            ...(draft.naiUseCoordsTouched ? { useCoords: draft.naiUseCoords } : {}),
            ...(draft.naiDecrisper ? { decrisper: true } : {}),
            ...(!isV5 && draft.naiVarietyBoost ? { varietyBoost: true } : {}),
            ...(!isV5 && draft.naiLegacyUc ? { legacyUc: true } : {}),
            ...(parsedSeed !== undefined ? { seed: parsedSeed } : {}),
          },
        }
      : draft.backendType === 'openai'
        ? {
            openaiParams: {
              model: draft.openaiModel.trim(),
              apiMode: draft.openaiApiMode,
              sizeParam: draft.openaiSizeParam,
              ...(draft.openaiApiMode === 'images'
                ? { responseFormat: draft.openaiResponseFormat }
                : {}),
              ...(trimmedQuality ? { quality: trimmedQuality } : {}),
              ...(draft.openaiApiMode === 'chat' ? { stream: draft.openaiStream } : {}),
              ...(trimmedExtraBody ? { extraBodyJson: trimmedExtraBody } : {}),
            },
          }
        : {
            comfyParams: {
              workflowJson: draft.workflowJson,
            },
          }),
  };
}

async function handleCoverFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file || !profileDraft.value) return;

  const expectedId = profileDraft.value.id;
  const uploadId = ++coverUploadSeq;
  const token = bumpCoverActionToken();
  coverUploading.value = true;
  try {
    const path = await uploadLocalImageFile(file);
    if (
      coverUploadSeq === uploadId &&
      profileDraft.value?.id === expectedId &&
      token === coverActionToken
    ) {
      setDraftCover(path);
      toast.success('预览图已上传');
    }
  } catch (error) {
    if (
      coverUploadSeq === uploadId &&
      profileDraft.value?.id === expectedId &&
      token === coverActionToken
    ) {
      toast.error(`上传失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (coverUploadSeq === uploadId) {
      coverUploading.value = false;
    }
  }
}

function toggleCoverPicker(): void {
  coverPickerOpen.value = !coverPickerOpen.value;
  if (coverPickerOpen.value && !imageHistoryLoaded.value && !imageHistoryLoading.value) {
    void loadImageHistory().catch(() => {});
  }
}

function pickCoverFromHistory(path: string): void {
  if (!isServerImagePath(path)) {
    toast.error('图片路径无效');
    return;
  }
  invalidateCoverUpload();
  bumpCoverActionToken();
  setDraftCover(path);
  coverPickerOpen.value = false;
}

async function handleGenerateProfilePreview(): Promise<void> {
  const draft = profileDraft.value;
  if (!draft || previewGenerating.value) return;

  const snapshot = buildDraftProfileSnapshot({ forPreview: true });
  if (!snapshot) return;

  invalidateCoverUpload();
  const expectedId = draft.id;
  const token = bumpCoverActionToken();
  const controller = new AbortController();
  previewAbortController = controller;
  previewGenerating.value = true;
  try {
    const result = await generateProfilePreviewImage(snapshot, {
      signal: controller.signal,
    });
    if (
      profileDraft.value?.id === expectedId &&
      token === coverActionToken &&
      !controller.signal.aborted
    ) {
      setDraftCover(result.path);
      toast.success('试画完成，已设为预览图');
    }
  } catch (error) {
    if (controller.signal.aborted) {
      if (profileDraft.value?.id === expectedId && token === coverActionToken) {
        toast.info('已取消试画');
      }
    } else if (profileDraft.value?.id === expectedId && token === coverActionToken) {
      toast.error(`试画失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (previewAbortController === controller) {
      previewAbortController = null;
      previewGenerating.value = false;
    }
  }
}

function saveProfileDraft(): void {
  if (coverUploading.value) return;
  const next = buildDraftProfileSnapshot();
  if (!next) return;

  const idx = settings.profiles.findIndex((p) => p.id === next.id);
  const previous = idx >= 0 ? JSON.parse(JSON.stringify(settings.profiles[idx])) : null;
  const prevActiveProfileId = settings.activeProfileId;
  const prevComicProfileId = settings.comicProfileId;
  if (idx >= 0) {
    settings.profiles.splice(idx, 1, next);
  } else {
    settings.profiles.push(next);
  }
  if (
    settings.activeProfileId &&
    !settings.profiles.some(
      (p) => p.id === settings.activeProfileId && p.mode === 'illustration',
    )
  ) {
    settings.activeProfileId =
      settings.profiles.find((p) => p.mode === 'illustration')?.id ?? '';
  }
  if (
    settings.comicProfileId &&
    !settings.profiles.some(
      (p) => p.id === settings.comicProfileId && p.mode === 'comic',
    )
  ) {
    settings.comicProfileId =
      settings.profiles.find((p) => p.mode === 'comic')?.id ?? '';
  }
  if (next.mode === 'illustration' && !settings.activeProfileId) {
    settings.activeProfileId = next.id;
  }
  if (next.mode === 'comic' && !settings.comicProfileId) {
    settings.comicProfileId = next.id;
  }

  if (!persistSettings(toast)) {
    if (previous && idx >= 0) {
      settings.profiles.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.profiles.findIndex((p) => p.id === next.id);
      if (addedIdx >= 0) settings.profiles.splice(addedIdx, 1);
    }
    settings.activeProfileId = prevActiveProfileId;
    settings.comicProfileId = prevComicProfileId;
    return;
  }

  toast.success(`已保存模型方案「${next.name}」`);
  cancelProfileEdit();
}

function setDefaultProfile(profile: ModelProfile): void {
  if (profile.mode === 'comic') {
    if (settings.comicProfileId === profile.id) return;
    const previous = settings.comicProfileId;
    settings.comicProfileId = profile.id;
    if (!persistSettings(toast)) {
      settings.comicProfileId = previous;
      return;
    }
    toast.success(`已设「${profile.name}」为默认漫画方案`);
    return;
  }
  if (settings.activeProfileId === profile.id) return;
  const previous = settings.activeProfileId;
  settings.activeProfileId = profile.id;
  if (!persistSettings(toast)) {
    settings.activeProfileId = previous;
    return;
  }
  toast.success(`已设「${profile.name}」为默认单图方案`);
}

async function deleteProfile(profile: ModelProfile): Promise<void> {
  const accepted = await confirm({
    title: '删除模型方案',
    message: `确定删除方案「${profile.name}」吗？已有插图记录不会受影响。`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const idx = settings.profiles.findIndex((p) => p.id === profile.id);
  const removed = idx >= 0 ? settings.profiles[idx]! : null;
  const prevActiveProfileId = settings.activeProfileId;
  const prevComicProfileId = settings.comicProfileId;
  if (idx >= 0) {
    settings.profiles.splice(idx, 1);
  }
  if (settings.activeProfileId === profile.id) {
    settings.activeProfileId =
      settings.profiles.find((p) => p.mode === 'illustration')?.id ?? '';
  }
  if (settings.comicProfileId === profile.id) {
    settings.comicProfileId =
      settings.profiles.find((p) => p.mode === 'comic')?.id ?? '';
  }
  if (!persistSettings(toast)) {
    if (removed && idx >= 0) {
      settings.profiles.splice(idx, 0, removed);
    }
    settings.activeProfileId = prevActiveProfileId;
    settings.comicProfileId = prevComicProfileId;
    return;
  }
  if (profileDraft.value?.id === profile.id) {
    cancelProfileEdit();
  }
  toast.success(`已删除模型方案「${profile.name}」`);
}

function triggerWorkflowImport(): void {
  workflowFileInput.value?.click();
}

async function handleWorkflowFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  const expectedDraft = profileDraft.value;
  if (!file || !expectedDraft) return;
  const token = ++workflowFileToken;
  try {
    const content = await file.text();
    if (token !== workflowFileToken || !expectedDraft || profileDraft.value !== expectedDraft) {
      return;
    }
    expectedDraft.workflowJson = content;
    if (containsSecretText(content)) {
      toast.warning('已导入工作流，但检测到疑似密钥字段，请清理后再保存');
    } else {
      toast.success(`已导入工作流文件「${file.name}」`);
    }
  } catch {
    if (token !== workflowFileToken || !expectedDraft || profileDraft.value !== expectedDraft) {
      return;
    }
    toast.error('读取工作流文件失败');
  }
}
</script>

<template>
  <div class="ink-page" data-ink-page="profiles">
    <template v-if="!profileDraft">
      <header class="ink-page-header">
        <div class="ink-page-heading">
          <h2 class="ink-page-title">模型方案</h2>
        </div>
        <div class="ink-page-actions">
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="add-profile"
            @click="startCreateProfile"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建方案</span>
          </InkButton>
        </div>
      </header>

      <InkEmptyState
        v-if="settings.profiles.length === 0"
        icon="layers"
        title="暂无模型方案"
      >
        <InkButton variant="primary" size="sm" @click="startCreateProfile">
          <SvgIcon name="plus" :size="14" />
          <span>新建第一个方案</span>
        </InkButton>
      </InkEmptyState>

      <div v-else class="ink-list">
        <div
          v-for="profile in settings.profiles"
          :key="profile.id"
          class="ink-list-row"
          :data-ink-profile-id="profile.id"
        >
          <div class="ink-profile-card-media" data-ink-profile-thumb>
            <img
              v-if="hasValidCover(profile.coverImage)"
              class="ink-profile-card-thumb"
              :src="profile.coverImage"
              :alt="profile.name"
              loading="lazy"
              @error="markCoverBroken(profile.coverImage)"
            />
            <div v-else class="ink-profile-card-thumb-empty" data-ink-profile-thumb-placeholder>
              <SvgIcon name="layers" :size="18" />
            </div>
          </div>

          <div class="ink-list-main">
            <div class="ink-list-title-line">
              <span class="ink-list-title">{{ profile.name }}</span>
              <span
                v-if="profile.mode === 'illustration' && settings.activeProfileId === profile.id"
                class="ink-badge ink-badge--accent"
                data-ink-badge="image-default"
              >
                默认单图
              </span>
              <span
                v-if="profile.mode === 'comic' && settings.comicProfileId === profile.id"
                class="ink-badge ink-badge--accent"
                data-ink-badge="comic-default"
              >
                默认漫画
              </span>
              <span class="ink-meta-tag" data-ink-badge="profile-mode">
                {{ formatWorkflowModeLabel(profile.mode) }}
              </span>
              <span class="ink-meta-tag" data-ink-badge="profile-backend">
                {{ formatBackendLabel(profile.backendType) }}
              </span>
              <span
                v-if="profile.backendType === 'nai' && profile.naiParams?.model === 'nai-diffusion-5-full-medium'"
                class="ink-badge ink-badge--warning"
              >
                性能版锁定参数
              </span>
            </div>
            <div class="ink-list-meta">
              <span>连接：{{ connectionNameById(profile.connectionId) }}</span>
              <span v-if="profile.backendType === 'nai' && profile.naiParams" class="ink-list-mono">
                {{ profile.naiParams.model }}
              </span>
              <template v-else-if="profile.backendType === 'openai' && profile.openaiParams">
                <span class="ink-list-mono">{{ profile.openaiParams.model }}</span>
                <span>{{ profile.openaiParams.apiMode === 'chat' ? 'Chat 生图' : 'Images API' }}</span>
              </template>
              <span>提示词：{{ llmPresetNameByProfile(profile) }}</span>
              <span>画风：{{ stylePresetNameByProfile(profile) }}</span>
              <span>画幅：{{ sizeSummary(profile) }}</span>
            </div>
          </div>

          <div class="ink-list-actions">
            <InkButton
              v-if="
                (profile.mode === 'illustration' && settings.activeProfileId !== profile.id) ||
                (profile.mode === 'comic' && settings.comicProfileId !== profile.id)
              "
              variant="ghost"
              size="sm"
              data-ink-action="set-default-profile"
              @click="setDefaultProfile(profile)"
            >
              <span>设为默认</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="edit-profile"
              @click="startEditProfile(profile)"
            >
              <SvgIcon name="edit" :size="13" />
              <span>编辑</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="delete-profile"
              @click="deleteProfile(profile)"
            >
              <SvgIcon name="trash" :size="13" />
              <span>删除</span>
            </InkButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Profile Editor Sub-page -->
    <InkSubPage
      v-else
      subtitle="模型方案"
      :title="profileDraft.isNew ? '新建模型方案' : '编辑模型方案'"
      data-ink-editor="profile"
      @back="cancelProfileEdit"
    >

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="profileDraft.name"
          label="方案名称"
          placeholder="例如：NAI V5 / ComfyUI Anima"
          data-ink-input="profile-name"
        />

        <div class="ink-field">
          <span class="ink-field-label">生图后端</span>
          <div class="ink-segmented" role="radiogroup" aria-label="生图后端">
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': profileDraft.backendType === 'nai' }"
              data-ink-backend-btn="nai"
              @click="handleBackendChange('nai')"
            >
              NovelAI (V4.5/V5)
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': profileDraft.backendType === 'comfyui' }"
              data-ink-backend-btn="comfyui"
              @click="handleBackendChange('comfyui')"
            >
              ComfyUI 工作流
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': profileDraft.backendType === 'openai' }"
              data-ink-backend-btn="openai"
              @click="handleBackendChange('openai')"
            >
              OpenAI 兼容
            </button>
          </div>
        </div>
      </div>

      <div class="ink-field">
        <span class="ink-field-label">创作模式</span>
        <div class="ink-segmented" role="radiogroup" aria-label="创作模式">
          <button
            v-for="item in WORKFLOW_MODE_ITEMS"
            :key="item.value"
            type="button"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': profileDraft.mode === item.value }"
            :data-ink-mode-btn="item.value"
            @click="handleModeChange(item.value)"
          >
            {{ item.label }}
          </button>
        </div>
        <span class="ink-field-hint">
          单图：1 个选句出 1 张图（含一图多格）；分镜漫画：1 段剧情拆 2~4 格独立生图并叠加矢量气泡
        </span>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkSelect
          :model-value="profileDraft.connectionId"
          :options="connectionOptions"
          label="绑定生图连接"
          placeholder="选择连接..."
          empty-text="请先在 API 连接库中添加对应后端连接"
          data-ink-select="profile-connection"
          @update:model-value="handleConnectionChange"
        />
        <InkSelect
          :model-value="profileDraft.promptMode"
          :options="PROMPT_MODE_OPTIONS"
          label="提示词与角色展开格式"
          @update:model-value="(val) => { if (profileDraft) profileDraft.promptMode = val as PromptMode; }"
        />
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkSelect
          :model-value="profileDraft.llmPresetId"
          :options="llmPresetOptions"
          label="配套提示词 LLM 预设"
          :placeholder="
            llmPresetOptions.length > 0
              ? '选择 LLM 预设...'
              : '请先在预设库新建或导入对应后端与模式的提示词预设'
          "
          empty-text="请先在预设库新建或导入对应后端与模式的提示词预设"
          data-ink-select="profile-llm-preset"
          @update:model-value="(val) => { if (profileDraft) profileDraft.llmPresetId = String(val); }"
        />
        <InkSelect
          :model-value="profileDraft.defaultStylePresetId"
          :options="stylePresetOptions"
          label="默认画风 / 正负面预设"
          :placeholder="
            stylePresetOptions.length > 0
              ? '选择画风预设...'
              : '请先在预设库新建或导入对应后端的画风预设'
          "
          empty-text="请先在预设库新建或导入对应后端的画风预设"
          data-ink-select="profile-style-preset"
          @update:model-value="handleStylePresetChange"
        />
      </div>

      <!-- Fixed Size / Aspect Preset -->
      <div class="ink-editor-subblock">
        <h5 class="ink-editor-subtitle">默认画幅</h5>

        <div class="ink-segmented" role="radiogroup" aria-label="默认画幅">
          <button
            v-for="item in SIZE_PRESET_ITEMS"
            :key="item.value"
            type="button"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': profileDraft.defaultSize === item.value }"
            :data-ink-size-btn="item.value"
            @click="profileDraft.defaultSize = item.value"
          >
            <span>{{ item.label }}</span>
            <span class="ink-list-mono">{{ item.dimText }}</span>
          </button>
        </div>

        <div
          v-if="profileDraft.defaultSize === 'custom'"
          class="ink-editor-grid ink-editor-grid--2"
        >
          <InkInput
            v-model="profileDraft.defaultCustomWidth"
            type="number"
            label="自定义宽度 (px)"
            :min="64"
            :max="2048"
            step="64"
            hint="64 ~ 2048，建议 64 的倍数"
          />
          <InkInput
            v-model="profileDraft.defaultCustomHeight"
            type="number"
            label="自定义高度 (px)"
            :min="64"
            :max="2048"
            step="64"
            hint="64 ~ 2048，建议 64 的倍数"
          />
        </div>
      </div>

      <!-- NovelAI V4.5 / V5 Specific Settings -->
      <div v-if="profileDraft.backendType === 'nai'" class="ink-editor-subblock" data-ink-nai-panel>
        <h5 class="ink-editor-subtitle">
          <span>NovelAI 参数</span>
          <span v-if="isV5MediumModel" class="ink-badge ink-badge--warning" data-ink-medium-badge>
            性能版锁定参数
          </span>
        </h5>

        <InkSelect
          :model-value="profileDraft.naiModel"
          :options="NAI_MODEL_OPTIONS"
          label="模型"
          data-ink-select="nai-model"
          @update:model-value="handleNaiModelChange"
        />

        <div
          v-if="isV5MediumModel"
          class="ink-callout ink-callout--warning"
          data-ink-medium-lock-notice
        >
          <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
          <div class="ink-callout-body">
            <span>性能版已锁定 14 步、Euler Ancestral 与官方 Heavy UC。</span>
          </div>
        </div>

        <div class="ink-advanced-box" data-ink-advanced="nai">
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="backendAdvancedOpen ? 'true' : 'false'"
            data-ink-advanced-trigger="nai"
            @click="backendAdvancedOpen = !backendAdvancedOpen"
          >
            <span>后端高级参数 · {{ naiAdvancedSummary }}</span>
            <SvgIcon
              name="chevron-down"
              :size="14"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': backendAdvancedOpen }"
            />
          </button>

          <div v-if="backendAdvancedOpen" class="ink-advanced-body">
            <div class="ink-editor-grid ink-editor-grid--3">
              <InkInput
                v-model="profileDraft.naiSteps"
                type="number"
                label="步数 (Steps)"
                :min="1"
                :max="50"
                :disabled="isV5MediumModel"
                :hint="isV5MediumModel ? '性能版锁定 14' : '推荐 23 ~ 28'"
                data-ink-input="nai-steps"
              />
              <InkInput
                v-model="profileDraft.naiScale"
                type="number"
                label="引导 (CFG)"
                :min="0"
                :max="100"
                step="0.5"
                hint="推荐 5 ~ 6"
                data-ink-input="nai-scale"
              />
              <InkInput
                v-model="profileDraft.naiCfgRescale"
                type="number"
                label="CFG Rescale"
                :min="0"
                :max="1"
                step="0.05"
                :disabled="isV5MediumModel"
                :hint="isV5MediumModel ? '性能版锁定 0' : '0 ~ 1'"
                data-ink-input="nai-cfg-rescale"
              />
            </div>

            <div class="ink-editor-grid ink-editor-grid--2">
              <InkSelect
                :model-value="profileDraft.naiSampler"
                :options="NAI_SAMPLER_OPTIONS"
                label="采样器"
                :disabled="isV5MediumModel"
                :hint="isV5MediumModel ? '性能版锁定 k_euler_ancestral' : undefined"
                data-ink-select="nai-sampler"
                @update:model-value="(val) => { if (profileDraft) profileDraft.naiSampler = val as NaiSampler; }"
              />
              <InkSelect
                :model-value="profileDraft.naiNoiseSchedule"
                :options="NAI_SCHEDULE_OPTIONS"
                label="噪声调度"
                hint="默认推荐 Karras"
                data-ink-select="nai-schedule"
                @update:model-value="(val) => { if (profileDraft) profileDraft.naiNoiseSchedule = val as NaiNoiseSchedule; }"
              />
            </div>

            <InkInput
              v-model="profileDraft.naiSeed"
              type="number"
              label="固定种子"
              placeholder="留空随机"
              :min="0"
              :max="4294967295"
              hint="0 ~ 4294967295 整数"
              data-ink-input="nai-seed"
            />

            <InkSwitch
              :model-value="profileDraft.naiUseCharCaptions"
              label="多角色分栏"
              description="V4.5 最多 6 人，V5 最多 22 人"
              data-ink-switch="nai-char-captions"
              @update:model-value="handleNaiUseCharCaptionsChange"
            />

            <InkSwitch
              :model-value="profileDraft.naiUseCoords"
              label="角色位置"
              :disabled="!profileDraft.naiUseCharCaptions"
              :description="
                (isV5Model ? 'V5 自由坐标定位' : 'V4.5 5×5 网格定位') +
                (!profileDraft.naiUseCharCaptions ? '（需开启多角色分栏）' : '')
              "
              data-ink-switch="nai-use-coords"
              @update:model-value="handleNaiUseCoordsChange"
            />

            <InkSwitch
              v-model="profileDraft.naiDecrisper"
              label="Decrisper"
              description="动态阈值，防高 CFG 过曝与炸图"
              data-ink-switch="nai-decrisper"
            />

            <InkSwitch
              v-model="profileDraft.naiVarietyBoost"
              label="多样性增强 (Variety+)"
              :disabled="isV5Model"
              :description="isV5Model ? '仅 V4.5 支持' : '高噪步跳过 CFG，增加构图变化'"
              data-ink-switch="nai-variety-boost"
            />

            <InkSwitch
              v-model="profileDraft.naiLegacyUc"
              label="旧版负面词 (Legacy UC)"
              :disabled="isV5Model"
              :description="isV5Model ? '仅 V4.5 支持' : '兼容 V4 旧版负面词解析'"
              data-ink-switch="nai-legacy-uc"
            />
          </div>
        </div>
      </div>

      <!-- OpenAI-Compatible Image Specific Settings -->
      <div
        v-else-if="profileDraft.backendType === 'openai'"
        class="ink-editor-subblock"
        data-ink-openai-panel
      >
        <div class="ink-section-head">
          <h5 class="ink-editor-subtitle">OpenAI 兼容生图参数</h5>
          <div class="ink-page-actions">
            <InkButton
              variant="secondary"
              size="sm"
              data-ink-openai-preset="nano-banana"
              @click="applyOpenAiQuickTemplate('nano-banana')"
            >
              Nano Banana (Chat)
            </InkButton>
            <InkButton
              variant="secondary"
              size="sm"
              data-ink-openai-preset="grok-imagine"
              @click="applyOpenAiQuickTemplate('grok-imagine')"
            >
              Grok Imagine (Images)
            </InkButton>
            <InkButton
              variant="secondary"
              size="sm"
              data-ink-openai-preset="gpt-image"
              @click="applyOpenAiQuickTemplate('gpt-image')"
            >
              GPT-Image (Images)
            </InkButton>
          </div>
        </div>

        <div class="ink-field">
          <span class="ink-field-label">接口协议</span>
          <div class="ink-segmented" role="radiogroup" aria-label="OpenAI 生图接口协议">
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': profileDraft.openaiApiMode === 'images' }"
              data-ink-openai-api-mode="images"
              @click="profileDraft.openaiApiMode = 'images'"
            >
              Images API (/images/generations)
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': profileDraft.openaiApiMode === 'chat' }"
              data-ink-openai-api-mode="chat"
              @click="profileDraft.openaiApiMode = 'chat'"
            >
              Chat 生图 (/chat/completions)
            </button>
          </div>
        </div>

        <div class="ink-inline-row">
          <div class="ink-inline-grow">
            <InkInput
              v-model="profileDraft.openaiModel"
              label="模型名称"
              placeholder="例如：gemini-2.5-flash-image / grok-imagine-image / gpt-image-1.5"
              data-ink-input="openai-profile-model"
            />
          </div>
          <InkButton
            variant="secondary"
            size="md"
            :loading="fetchingOpenAiModels"
            data-ink-action="fetch-openai-profile-models"
            @click="handleFetchOpenAiProfileModels"
          >
            <SvgIcon name="refresh" :size="14" />
            <span>拉取模型</span>
          </InkButton>
        </div>

        <InkSelect
          v-if="fetchedOpenAiModelOptions.length > 0"
          :model-value="profileDraft.openaiModel"
          :options="fetchedOpenAiModelOptions"
          label="从已拉取列表快速选择模型"
          placeholder="选择一个模型..."
          data-ink-select="openai-fetched-models"
          @update:model-value="(val) => { if (profileDraft) profileDraft.openaiModel = String(val); }"
        />

        <div class="ink-advanced-box" data-ink-advanced="openai">
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="isOpenAiAdvancedOpen ? 'true' : 'false'"
            data-ink-advanced-trigger="openai"
            @click="backendAdvancedOpen = !isOpenAiAdvancedOpen"
          >
            <span>后端高级参数 · {{ openaiAdvancedSummary }}</span>
            <SvgIcon
              name="chevron-down"
              :size="14"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': isOpenAiAdvancedOpen }"
            />
          </button>

          <div v-if="isOpenAiAdvancedOpen" class="ink-advanced-body">
            <div class="ink-field">
              <span class="ink-field-label">画幅传参方式</span>
              <div class="ink-segmented" role="radiogroup" aria-label="画幅传参方式">
                <button
                  v-for="item in OPENAI_SIZE_PARAM_ITEMS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': profileDraft.openaiSizeParam === item.value }"
                  :data-ink-openai-size-param="item.value"
                  @click="profileDraft.openaiSizeParam = item.value"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-editor-grid ink-editor-grid--2">
              <InkSelect
                v-if="profileDraft.openaiApiMode === 'images'"
                :model-value="profileDraft.openaiResponseFormat"
                :options="OPENAI_RESPONSE_FORMAT_OPTIONS"
                label="响应格式"
                data-ink-select="openai-response-format"
                @update:model-value="(val) => { if (profileDraft) profileDraft.openaiResponseFormat = val as OpenAiImageResponseFormat; }"
              />
              <InkInput
                v-model="profileDraft.openaiQuality"
                label="画质 / 分辨率（可选）"
                placeholder="例如：high / hd / 2K，留空不传"
                data-ink-input="openai-quality"
              />
            </div>

            <InkSwitch
              v-if="profileDraft.openaiApiMode === 'chat'"
              v-model="profileDraft.openaiStream"
              label="流式接收 (stream)"
              description="部分 Chat 中转站需开启流式防超时"
              data-ink-switch="openai-stream"
            />

            <div
              v-if="openaiExtraBodyHasSecrets"
              class="ink-callout ink-callout--danger"
              role="alert"
              data-ink-openai-secret-warning
            >
              <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
              <div class="ink-callout-body">
                <span>检测到疑似密钥字段，请移除后再保存（密钥应在「API 连接」单独填写）。</span>
              </div>
            </div>

            <InkTextarea
              v-model="profileDraft.openaiExtraBodyJson"
              label="附加请求参数 JSON（可选）"
              placeholder='{"style": "vivid"}'
              monospace
              :rows="4"
              :error="openaiExtraBodyValidation.status === 'error' ? openaiExtraBodyValidation.message : undefined"
              :hint="openaiExtraBodyValidation.status !== 'error' ? openaiExtraBodyValidation.message : undefined"
              data-ink-input="openai-extra-body"
            />
          </div>
        </div>
      </div>

      <!-- ComfyUI Workflow Editor -->
      <div v-else class="ink-editor-subblock" data-ink-comfy-panel>
        <div class="ink-section-head">
          <h5 class="ink-editor-subtitle">ComfyUI API 工作流</h5>
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="import-workflow-json"
            @click="triggerWorkflowImport"
          >
            <SvgIcon name="upload" :size="14" />
            <span>导入 JSON</span>
          </InkButton>
          <input
            ref="workflowFileInput"
            type="file"
            accept=".json,application/json"
            class="ink-sr-file-input"
            @change="handleWorkflowFileChange"
          />
        </div>

        <!-- Live Placeholder Validation Badges -->
        <div class="ink-placeholder-strip" data-ink-placeholder-strip>
          <span
            v-for="item in placeholderStates"
            :key="item.token"
            class="ink-placeholder-chip"
            :class="{
              'ink-placeholder-chip--found': item.found,
              'ink-placeholder-chip--required-missing': item.requiredMissing,
            }"
            :data-ink-placeholder="item.token"
            :data-found="item.found ? 'true' : 'false'"
          >
            <SvgIcon :name="item.found ? 'check' : 'info'" :size="11" />
            <span>{{ item.token }}</span>
            <span>· {{ item.desc }}</span>
          </span>
        </div>

        <!-- Sensitive Credential Detection Banner -->
        <div
          v-if="workflowHasSecrets"
          class="ink-callout ink-callout--danger"
          role="alert"
          data-ink-secret-warning
        >
          <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
          <div class="ink-callout-body">
            <span>检测到疑似密钥字段，请移除后再保存（密钥应在「API 连接」单独填写）。</span>
          </div>
        </div>

        <InkTextarea
          v-model="profileDraft.workflowJson"
          label="API 格式工作流内容"
          placeholder='{"3": {"class_type": "KSampler", "inputs": {"seed": "%seed%"}}}'
          monospace
          :rows="7"
          :error="workflowValidation.status === 'error' ? workflowValidation.message : undefined"
          :hint="workflowValidation.status !== 'error' ? workflowValidation.message : undefined"
          data-ink-input="comfy-workflow"
        />
      </div>

      <!-- Collapsible Profile Cover Preview Section -->
      <div class="ink-advanced-box" data-ink-profile-cover-editor data-ink-advanced="profile-cover">
        <button
          type="button"
          class="ink-advanced-trigger"
          :aria-expanded="isCoverBoxOpen ? 'true' : 'false'"
          data-ink-advanced-trigger="profile-cover"
          @click="toggleCoverBox"
        >
          <span>方案预览（封面图） · {{ coverBoxSummary }}</span>
          <SvgIcon
            name="chevron-down"
            :size="14"
            class="ink-collapse-chevron"
            :class="{ 'ink-collapse-chevron--open': isCoverBoxOpen }"
          />
        </button>

        <div v-if="isCoverBoxOpen" class="ink-advanced-body">
          <div class="ink-media-editor-row">
            <div class="ink-media-thumb ink-media-thumb--cover">
              <img
                v-if="hasValidCover(profileDraft.coverImage)"
                :src="profileDraft.coverImage"
                :alt="profileDraft.name"
                @error="markCoverBroken(profileDraft.coverImage)"
              />
              <div v-else class="ink-media-thumb-empty">
                <SvgIcon name="layers" :size="20" />
                <span>暂无预览</span>
              </div>
            </div>

            <div class="ink-media-actions">
              <InkButton
                variant="secondary"
                size="sm"
                :loading="coverUploading"
                data-ink-action="upload-profile-cover"
                @click="coverUploadInput?.click()"
              >
                <SvgIcon name="upload" :size="13" />
                <span>上传</span>
              </InkButton>
              <input
                ref="coverUploadInput"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                class="ink-sr-file-input"
                data-ink-input="profile-cover-file"
                @change="handleCoverFileChange"
              />

              <InkButton
                variant="secondary"
                size="sm"
                data-ink-action="pick-profile-cover"
                @click="toggleCoverPicker"
              >
                <SvgIcon name="image" :size="13" />
                <span>从画廊选</span>
              </InkButton>

              <InkButton
                v-if="!previewGenerating"
                variant="secondary"
                size="sm"
                data-ink-action="preview-profile-cover"
                @click="handleGenerateProfilePreview"
              >
                <SvgIcon name="sparkles" :size="13" />
                <span>试画</span>
              </InkButton>
              <InkButton
                v-else
                variant="danger"
                size="sm"
                data-ink-action="cancel-profile-preview"
                @click="cancelPreviewGeneration(true)"
              >
                <span class="ink-spinner" aria-hidden="true" />
                <span>取消试画</span>
              </InkButton>

              <InkButton
                v-if="profileDraft.coverImage"
                variant="ghost"
                size="sm"
                data-ink-action="remove-profile-cover"
                @click="removeDraftCover"
              >
                <SvgIcon name="trash" :size="13" />
                <span>移除</span>
              </InkButton>
            </div>
          </div>

          <!-- Inline History Picker -->
          <div
            v-if="coverPickerOpen"
            class="ink-history-picker"
            data-ink-gallery-picker="profile-cover"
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
                  'ink-history-picker-item--selected': profileDraft.coverImage === entry.path,
                }"
                :data-ink-picker-entry-id="entry.id"
                @click="pickCoverFromHistory(entry.path)"
              >
                <img :src="entry.path" :alt="entry.profileName || '历史图'" loading="lazy" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="cancelProfileEdit">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          :disabled="isSaveDisabled || coverUploading"
          data-ink-action="save-profile"
          @click="saveProfileDraft"
        >
          保存方案
        </InkButton>
      </template>
    </InkSubPage>
  </div>
</template>
