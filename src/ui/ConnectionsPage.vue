<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import {
  TTS_BACKEND_TYPES,
  type BackendType,
  type ComfyChannel,
  type ComfyConnection,
  type ImageConnection,
  type LlmConnection,
  type LlmConnectionMode,
  type NaiConnection,
  type OpenAiImageConnection,
  type TtsBackendType,
  type TtsConnection,
} from '../core/types';
import { resolveNaiEndpoint } from '../backends/nai';
import {
  fetchOpenAiImageModels,
  resolveOpenAiImageEndpoint,
} from '../backends/openai';
import { resolveFishAudioEndpoint } from '../backends/tts/fishAudio';
import { resolveGptSovitsEndpoint } from '../backends/tts/gptsovits';
import { resolveMimoTtsEndpoint } from '../backends/tts/mimoTts';
import { resolveMinimaxEndpoint } from '../backends/tts/minimax';
import { resolveOpenAiTtsEndpoint } from '../backends/tts/openaiTts';
import { fetchLlmModels, testLlmConnection } from '../st/llmProxy';
import {
  comfySecretKey,
  imageSecretKey,
  llmSecretKey,
  naiSecretKey,
  openaiSecretKey,
  ttsSecretKey,
} from '../state/pipelineContract';
import { getSecretStorageScope } from '../state/secrets';
import { readVerifiedConnectionSecret, removeConnectionSecret, saveConnectionSecret, settings, snapshotConnectionFingerprints } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  InkSubPage,
  InkSwitch,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import type { InkSelectOption } from './components';
import { createUid, formatTtsBackendLabel, persistSettings } from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

// Revision counter to reflect localStorage secret existence without storing secrets in reactive settings.
const secretRevision = ref(0);

const llmConnections = computed(() => settings.llmConnections);
const naiConnections = computed(() =>
  settings.imageConnections.filter((conn): conn is NaiConnection => conn.type === 'nai'),
);
const comfyConnections = computed(() =>
  settings.imageConnections.filter((conn): conn is ComfyConnection => conn.type === 'comfyui'),
);
const openaiConnections = computed(() =>
  settings.imageConnections.filter((conn): conn is OpenAiImageConnection => conn.type === 'openai'),
);
const ttsConnections = computed<TtsConnection[]>(() => settings.ttsConnections ?? []);

function hasLocalSecret(secretKey: string): boolean {
  void secretRevision.value;
  try {
    return readVerifiedConnectionSecret(secretKey).length > 0;
  } catch {
    return false;
  }
}

function readLocalSecretSafe(secretKey: string): string {
  try {
    return readVerifiedConnectionSecret(secretKey);
  } catch {
    return '';
  }
}

function defaultImageConnectionId(type: BackendType): string {
  const activeProfile = settings.profiles.find((p) => p.id === settings.activeProfileId);
  if (activeProfile && activeProfile.backendType === type && activeProfile.connectionId) {
    return activeProfile.connectionId;
  }
  const firstProfile = settings.profiles.find((p) => p.backendType === type && p.connectionId);
  if (firstProfile) return firstProfile.connectionId;
  return settings.imageConnections.find((c) => c.type === type)?.id ?? '';
}

function isActiveTtsConnection(conn: TtsConnection): boolean {
  const active = settings.ttsProfiles?.find((p) => p.id === settings.activeTtsProfileId);
  return Boolean(active && active.backendType === conn.type && active.connectionId === conn.id);
}

// ============================================================================
// 1. LLM Connection Editor
// ============================================================================

interface LlmDraft {
  id: string;
  isNew: boolean;
  name: string;
  mode: LlmConnectionMode;
  baseUrl: string;
  model: string;
  secret: string;
  stream: boolean;
  temperature: string;
  maxTokens: string;
  timeoutSec: string;
}

const llmDraft = ref<LlmDraft | null>(null);
const fetchedModels = ref<string[]>([]);
const fetchingModels = ref(false);
const testingLlm = ref(false);
const llmTestResult = ref<{ ok: boolean; message: string } | null>(null);

let llmFetchToken = 0;
let llmFetchAbortController: AbortController | null = null;
let llmTestToken = 0;
let llmTestAbortController: AbortController | null = null;

function invalidateLlmFetch(): void {
  llmFetchToken += 1;
  llmFetchAbortController?.abort();
  llmFetchAbortController = null;
  fetchingModels.value = false;
}

function invalidateLlmTest(): void {
  llmTestToken += 1;
  llmTestAbortController?.abort();
  llmTestAbortController = null;
  testingLlm.value = false;
}

function invalidateLlmAsync(): void {
  invalidateLlmFetch();
  invalidateLlmTest();
}

const fetchedModelOptions = computed<InkSelectOption<string>[]>(() =>
  fetchedModels.value.map((m) => ({ value: m, label: m })),
);

function startCreateLlm(): void {
  closeAllDrafts();
  llmDraft.value = {
    id: createUid('llm'),
    isNew: true,
    name: `提示词渠道 ${settings.llmConnections.length + 1}`,
    mode: 'custom',
    baseUrl: '',
    model: '',
    secret: '',
    stream: true,
    temperature: '0.7',
    maxTokens: '2048',
    timeoutSec: '120',
  };
}

function startEditLlm(conn: LlmConnection): void {
  closeAllDrafts();
  llmDraft.value = {
    id: conn.id,
    isNew: false,
    name: conn.name,
    mode: conn.mode,
    baseUrl: conn.baseUrl,
    model: conn.model,
    secret: readLocalSecretSafe(llmSecretKey(conn.id)),
    stream: conn.stream,
    temperature: String(conn.temperature),
    maxTokens: String(conn.maxTokens),
    timeoutSec: String(Math.max(1, Math.round(conn.timeoutMs / 1000))),
  };
}

function handleLlmModeChange(nextMode: LlmConnectionMode): void {
  const draft = llmDraft.value;
  if (!draft || draft.mode === nextMode) return;
  invalidateLlmAsync();
  draft.mode = nextMode;
  if (!draft.isNew) {
    draft.secret = '';
  }
  fetchedModels.value = [];
  llmTestResult.value = null;
}

function handleLlmBaseUrlInput(nextBaseUrl: string): void {
  const draft = llmDraft.value;
  if (!draft) return;
  const prev = draft.baseUrl.trim();
  draft.baseUrl = nextBaseUrl;
  if (!draft.isNew && nextBaseUrl.trim() !== prev) {
    draft.secret = '';
  }
}

function cancelLlmEdit(): void {
  invalidateLlmAsync();
  llmDraft.value = null;
  fetchedModels.value = [];
  llmTestResult.value = null;
}

function buildLlmFromDraft(draft: LlmDraft): LlmConnection {
  const temperature = Math.max(0, Math.min(2, Number(draft.temperature) || 0));
  const maxTokens = Math.max(1, Math.min(1_000_000, Math.round(Number(draft.maxTokens) || 2048)));
  const timeoutSec = Math.max(1, Math.min(3600, Math.round(Number(draft.timeoutSec) || 120)));
  return {
    id: draft.id,
    name: draft.name.trim() || '未命名 LLM 渠道',
    mode: draft.mode,
    baseUrl: draft.baseUrl.trim(),
    model: draft.model.trim(),
    stream: draft.stream,
    temperature,
    maxTokens,
    timeoutMs: timeoutSec * 1000,
  };
}

function saveLlmDraft(): void {
  const draft = llmDraft.value;
  if (!draft) return;
  const next = buildLlmFromDraft(draft);

  const idx = settings.llmConnections.findIndex((c) => c.id === next.id);
  const previous = idx >= 0 ? { ...settings.llmConnections[idx]! } : null;
  const previousActiveId = settings.activeLlmConnectionId;
  if (idx >= 0) {
    settings.llmConnections.splice(idx, 1, next);
  } else {
    settings.llmConnections.push(next);
  }
  if (!settings.activeLlmConnectionId) {
    settings.activeLlmConnectionId = next.id;
  }

  const restoreFingerprints = snapshotConnectionFingerprints();
  const rollbackLlmSave = () => {
    if (previous && idx >= 0) {
      settings.llmConnections.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.llmConnections.findIndex((c) => c.id === next.id);
      if (addedIdx >= 0) settings.llmConnections.splice(addedIdx, 1);
    }
    settings.activeLlmConnectionId = previousActiveId;
    restoreFingerprints();
  };

  if (!persistSettings(toast)) {
    rollbackLlmSave();
    return;
  }

  // Strictly persist API key ONLY in localStorage via secrets store (never on settings).
  try {
    saveConnectionSecret(llmSecretKey(next.id), next.mode === 'custom' ? draft.secret : '');
  } catch (error) {
    rollbackLlmSave();
    persistSettings(toast);
    toast.error(`保存本机密钥失败：${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  secretRevision.value += 1;
  toast.success(`已保存提示词渠道「${next.name}」`);
  cancelLlmEdit();
}

function setImageDefaultLlm(conn: LlmConnection): void {
  if (settings.activeLlmConnectionId === conn.id) return;
  const previous = settings.activeLlmConnectionId;
  settings.activeLlmConnectionId = conn.id;
  if (!persistSettings(toast)) {
    settings.activeLlmConnectionId = previous;
    return;
  }
  toast.success(`已设「${conn.name}」为生图默认 LLM`);
}

function setVoiceDirectorLlm(conn: LlmConnection): void {
  if (settings.voiceLlmConnectionId === conn.id) return;
  const hadKey = Object.hasOwn(settings, 'voiceLlmConnectionId');
  const previous = settings.voiceLlmConnectionId;
  settings.voiceLlmConnectionId = conn.id;
  if (!persistSettings(toast)) {
    if (hadKey) settings.voiceLlmConnectionId = previous;
    else delete settings.voiceLlmConnectionId;
    return;
  }
  toast.success(`已设「${conn.name}」为语音导演 LLM`);
}

function clearVoiceDirectorLlm(): void {
  if (!settings.voiceLlmConnectionId) return;
  const hadKey = Object.hasOwn(settings, 'voiceLlmConnectionId');
  const previous = settings.voiceLlmConnectionId;
  settings.voiceLlmConnectionId = '';
  if (!persistSettings(toast)) {
    if (hadKey) settings.voiceLlmConnectionId = previous;
    else delete settings.voiceLlmConnectionId;
    return;
  }
  toast.success('语音导演已恢复跟随生图 LLM');
}

async function deleteLlmConnection(conn: LlmConnection): Promise<void> {
  const accepted = await confirm({
    title: '删除提示词 LLM 渠道',
    message: `确定删除「${conn.name}」吗？同时会清理本机保存的对应 API 密钥。`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const idx = settings.llmConnections.findIndex((c) => c.id === conn.id);
  if (idx < 0) return;

  const removed = settings.llmConnections[idx]!;
  const previousActiveId = settings.activeLlmConnectionId;
  const hadVoiceKey = Object.hasOwn(settings, 'voiceLlmConnectionId');
  const previousVoiceId = settings.voiceLlmConnectionId;

  settings.llmConnections.splice(idx, 1);
  if (settings.activeLlmConnectionId === conn.id) {
    settings.activeLlmConnectionId = settings.llmConnections[0]?.id ?? '';
  }
  if (settings.voiceLlmConnectionId === conn.id) {
    settings.voiceLlmConnectionId = '';
  }

  const restoreFingerprints = snapshotConnectionFingerprints();
  const rollbackLlmDelete = () => {
    settings.llmConnections.splice(idx, 0, removed);
    settings.activeLlmConnectionId = previousActiveId;
    if (hadVoiceKey) settings.voiceLlmConnectionId = previousVoiceId;
    else delete settings.voiceLlmConnectionId;
    restoreFingerprints();
  };

  if (!persistSettings(toast)) {
    rollbackLlmDelete();
    return;
  }

  try {
    removeConnectionSecret(llmSecretKey(conn.id));
  } catch (error) {
    rollbackLlmDelete();
    persistSettings(toast);
    toast.error(`清理本机密钥失败：${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  secretRevision.value += 1;
  if (llmDraft.value?.id === conn.id) {
    cancelLlmEdit();
  }
  toast.success(`已删除提示词渠道「${conn.name}」并清理本机密钥`);
}

async function handleFetchLlmModels(): Promise<void> {
  const draft = llmDraft.value;
  if (!draft) return;
  invalidateLlmAsync();
  const token = llmFetchToken;
  const expectedDraftId = draft.id;
  const controller = new AbortController();
  llmFetchAbortController = controller;
  fetchingModels.value = true;
  llmTestResult.value = null;
  try {
    const models = await fetchLlmModels({
      connection: buildLlmFromDraft(draft),
      secret: draft.secret.trim(),
      signal: controller.signal,
    });
    if (token !== llmFetchToken || llmDraft.value?.id !== expectedDraftId) return;
    fetchedModels.value = models;
    if (models.length > 0 && !llmDraft.value.model.trim()) {
      llmDraft.value.model = models[0]!;
    }
    toast.success(`已拉取 ${models.length} 个可用模型`);
  } catch (error) {
    if (token !== llmFetchToken || llmDraft.value?.id !== expectedDraftId) return;
    const msg = error instanceof Error ? error.message : String(error);
    toast.error(`拉取模型失败：${msg}`);
  } finally {
    if (token === llmFetchToken) {
      llmFetchAbortController = null;
      fetchingModels.value = false;
    }
  }
}

async function handleTestLlmConnection(): Promise<void> {
  const draft = llmDraft.value;
  if (!draft) return;
  invalidateLlmAsync();
  const token = llmTestToken;
  const expectedDraftId = draft.id;
  const controller = new AbortController();
  llmTestAbortController = controller;
  testingLlm.value = true;
  llmTestResult.value = null;
  try {
    const result = await testLlmConnection({
      connection: buildLlmFromDraft(draft),
      secret: draft.secret.trim(),
      signal: controller.signal,
    });
    if (token !== llmTestToken || llmDraft.value?.id !== expectedDraftId) return;
    fetchedModels.value = result.models;
    const msg = `连通正常（发现 ${result.models.length} 个模型）`;
    llmTestResult.value = { ok: true, message: msg };
    toast.success(msg);
  } catch (error) {
    if (token !== llmTestToken || llmDraft.value?.id !== expectedDraftId) return;
    const msg = error instanceof Error ? error.message : String(error);
    llmTestResult.value = { ok: false, message: msg };
    toast.error(`连通性测试失败：${msg}`);
  } finally {
    if (token === llmTestToken) {
      llmTestAbortController = null;
      testingLlm.value = false;
    }
  }
}

// ============================================================================
// 2. NovelAI Connection Editor (V4.5 / V5 ONLY)
// ============================================================================

interface NaiDraft {
  id: string;
  isNew: boolean;
  name: string;
  endpoint: string;
  autoAppendPath: boolean;
  secret: string;
  timeoutSec: string;
}

const naiDraft = ref<NaiDraft | null>(null);

const naiResolvedPreview = computed<{ ok: boolean; text: string }>(() => {
  const draft = naiDraft.value;
  if (!draft) return { ok: true, text: '' };
  if (!draft.endpoint.trim()) {
    return { ok: false, text: '请输入 HTTP(S) 站点地址' };
  }
  try {
    const url = resolveNaiEndpoint({
      id: draft.id,
      type: 'nai',
      name: draft.name,
      endpoint: draft.endpoint.trim(),
      autoAppendPath: draft.autoAppendPath,
      timeoutMs: 120_000,
    });
    return { ok: true, text: url };
  } catch (error) {
    return { ok: false, text: error instanceof Error ? error.message : '地址格式无效' };
  }
});

function cancelNaiEdit(): void {
  naiDraft.value = null;
}

function startCreateNai(): void {
  closeAllDrafts();
  naiDraft.value = {
    id: createUid('nai'),
    isNew: true,
    name: `NovelAI 站点 ${naiConnections.value.length + 1}`,
    endpoint: 'https://image.novelai.net',
    autoAppendPath: true,
    secret: '',
    timeoutSec: '120',
  };
}

function startEditNai(conn: NaiConnection): void {
  closeAllDrafts();
  naiDraft.value = {
    id: conn.id,
    isNew: false,
    name: conn.name,
    endpoint: conn.endpoint,
    autoAppendPath: conn.autoAppendPath,
    secret: readLocalSecretSafe(naiSecretKey(conn.id)),
    timeoutSec: String(Math.max(1, Math.round(conn.timeoutMs / 1000))),
  };
}

function saveNaiDraft(): void {
  const draft = naiDraft.value;
  if (!draft) return;
  const timeoutSec = Math.max(1, Math.min(3600, Math.round(Number(draft.timeoutSec) || 120)));
  const next: NaiConnection = {
    id: draft.id,
    type: 'nai',
    name: draft.name.trim() || '未命名 NovelAI 站点',
    endpoint: draft.endpoint.trim(),
    autoAppendPath: draft.autoAppendPath,
    timeoutMs: timeoutSec * 1000,
  };

  const idx = settings.imageConnections.findIndex((c) => c.id === next.id);
  const previous = idx >= 0 ? { ...settings.imageConnections[idx]! } : null;
  if (idx >= 0) {
    settings.imageConnections.splice(idx, 1, next);
  } else {
    settings.imageConnections.push(next);
  }

  if (!persistSettings(toast)) {
    if (previous && idx >= 0) {
      settings.imageConnections.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.imageConnections.findIndex((c) => c.id === next.id);
      if (addedIdx >= 0) settings.imageConnections.splice(addedIdx, 1);
    }
    return;
  }

  saveConnectionSecret(naiSecretKey(next.id), draft.secret);
  secretRevision.value += 1;
  toast.success(`已保存 NovelAI 站点「${next.name}」`);
  naiDraft.value = null;
}

// ============================================================================
// 3. ComfyUI Connection Editor
// ============================================================================

interface ComfyDraft {
  id: string;
  isNew: boolean;
  name: string;
  channel: ComfyChannel;
  endpoint: string;
  authHeaderName: string;
  secret: string;
  timeoutSec: string;
}

const comfyDraft = ref<ComfyDraft | null>(null);

function cancelComfyEdit(): void {
  comfyDraft.value = null;
}

function startCreateComfy(): void {
  closeAllDrafts();
  comfyDraft.value = {
    id: createUid('comfy'),
    isNew: true,
    name: `ComfyUI 服务器 ${comfyConnections.value.length + 1}`,
    channel: 'st_proxy',
    endpoint: 'http://127.0.0.1:8188',
    authHeaderName: '',
    secret: '',
    timeoutSec: '120',
  };
}

function startEditComfy(conn: ComfyConnection): void {
  closeAllDrafts();
  comfyDraft.value = {
    id: conn.id,
    isNew: false,
    name: conn.name,
    channel: conn.channel,
    endpoint: conn.endpoint,
    authHeaderName: conn.authHeaderName ?? '',
    secret: readLocalSecretSafe(comfySecretKey(conn.id)),
    timeoutSec: String(Math.max(1, Math.round(conn.timeoutMs / 1000))),
  };
}

function saveComfyDraft(): void {
  const draft = comfyDraft.value;
  if (!draft) return;
  const timeoutSec = Math.max(1, Math.min(3600, Math.round(Number(draft.timeoutSec) || 120)));
  const headerName = draft.channel === 'direct' ? draft.authHeaderName.trim() : '';
  const next: ComfyConnection = {
    id: draft.id,
    type: 'comfyui',
    name: draft.name.trim() || '未命名 ComfyUI 服务器',
    channel: draft.channel,
    endpoint: draft.endpoint.trim(),
    ...(headerName ? { authHeaderName: headerName } : {}),
    timeoutMs: timeoutSec * 1000,
  };

  const idx = settings.imageConnections.findIndex((c) => c.id === next.id);
  const previous = idx >= 0 ? { ...settings.imageConnections[idx]! } : null;
  if (idx >= 0) {
    settings.imageConnections.splice(idx, 1, next);
  } else {
    settings.imageConnections.push(next);
  }

  if (!persistSettings(toast)) {
    if (previous && idx >= 0) {
      settings.imageConnections.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.imageConnections.findIndex((c) => c.id === next.id);
      if (addedIdx >= 0) settings.imageConnections.splice(addedIdx, 1);
    }
    return;
  }

  saveConnectionSecret(comfySecretKey(next.id), draft.channel === 'direct' ? draft.secret : '');
  secretRevision.value += 1;
  toast.success(`已保存 ComfyUI 连接「${next.name}」`);
  comfyDraft.value = null;
}

// ============================================================================
// 4. OpenAI-Compatible Image Connection Editor
// ============================================================================

interface OpenAiDraft {
  id: string;
  isNew: boolean;
  name: string;
  endpoint: string;
  autoAppendPath: boolean;
  secret: string;
  timeoutSec: string;
}

const openaiDraft = ref<OpenAiDraft | null>(null);
const testingOpenAi = ref(false);
const openaiTestResult = ref<{ ok: boolean; message: string; models?: string[] } | null>(null);

let openaiTestToken = 0;
let openaiTestAbortController: AbortController | null = null;

function invalidateOpenAiTest(): void {
  openaiTestToken += 1;
  openaiTestAbortController?.abort();
  openaiTestAbortController = null;
  testingOpenAi.value = false;
}

onBeforeUnmount(() => {
  invalidateLlmAsync();
  invalidateOpenAiTest();
});

function buildOpenAiFromDraft(draft: OpenAiDraft): OpenAiImageConnection {
  const timeoutSec = Math.max(1, Math.min(3600, Math.round(Number(draft.timeoutSec) || 120)));
  return {
    id: draft.id,
    type: 'openai',
    name: draft.name.trim() || '未命名 OpenAI 兼容生图',
    endpoint: draft.endpoint.trim(),
    autoAppendPath: draft.autoAppendPath,
    timeoutMs: timeoutSec * 1000,
  };
}

const openaiResolvedPreview = computed<{
  ok: boolean;
  imagesUrl?: string;
  chatUrl?: string;
  error?: string;
}>(() => {
  const draft = openaiDraft.value;
  if (!draft) return { ok: true, imagesUrl: '', chatUrl: '' };
  if (!draft.endpoint.trim()) {
    return { ok: false, error: '请输入 HTTP(S) Base URL' };
  }
  const previewConn = buildOpenAiFromDraft(draft);
  try {
    return {
      ok: true,
      imagesUrl: resolveOpenAiImageEndpoint(previewConn, 'images'),
      chatUrl: resolveOpenAiImageEndpoint(previewConn, 'chat'),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : '地址格式无效',
    };
  }
});

function startCreateOpenAi(): void {
  closeAllDrafts();
  openaiDraft.value = {
    id: createUid('openai'),
    isNew: true,
    name: `OpenAI 兼容生图 ${openaiConnections.value.length + 1}`,
    endpoint: 'https://api.openai.com/v1',
    autoAppendPath: true,
    secret: '',
    timeoutSec: '120',
  };
}

function startEditOpenAi(conn: OpenAiImageConnection): void {
  closeAllDrafts();
  openaiDraft.value = {
    id: conn.id,
    isNew: false,
    name: conn.name,
    endpoint: conn.endpoint,
    autoAppendPath: conn.autoAppendPath,
    secret: readLocalSecretSafe(openaiSecretKey(conn.id)),
    timeoutSec: String(Math.max(1, Math.round(conn.timeoutMs / 1000))),
  };
}

function cancelOpenAiEdit(): void {
  invalidateOpenAiTest();
  openaiDraft.value = null;
  openaiTestResult.value = null;
}

function saveOpenAiDraft(): void {
  const draft = openaiDraft.value;
  if (!draft) return;
  const next = buildOpenAiFromDraft(draft);

  const idx = settings.imageConnections.findIndex((c) => c.id === next.id);
  const previous = idx >= 0 ? { ...settings.imageConnections[idx]! } : null;
  if (idx >= 0) {
    settings.imageConnections.splice(idx, 1, next);
  } else {
    settings.imageConnections.push(next);
  }

  if (!persistSettings(toast)) {
    if (previous && idx >= 0) {
      settings.imageConnections.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.imageConnections.findIndex((c) => c.id === next.id);
      if (addedIdx >= 0) settings.imageConnections.splice(addedIdx, 1);
    }
    return;
  }

  // Strictly persist API key ONLY in localStorage via secrets store (never on settings).
  saveConnectionSecret(openaiSecretKey(next.id), draft.secret);
  secretRevision.value += 1;
  toast.success(`已保存 OpenAI 兼容连接「${next.name}」`);
  cancelOpenAiEdit();
}

async function handleTestOpenAiModels(): Promise<void> {
  const draft = openaiDraft.value;
  if (!draft) return;
  invalidateOpenAiTest();
  const token = openaiTestToken;
  const expectedDraftId = draft.id;
  const controller = new AbortController();
  openaiTestAbortController = controller;
  testingOpenAi.value = true;
  openaiTestResult.value = null;
  try {
    const models = await fetchOpenAiImageModels(
      buildOpenAiFromDraft(draft),
      draft.secret.trim(),
      controller.signal,
    );
    if (token !== openaiTestToken || openaiDraft.value?.id !== expectedDraftId) return;
    const msg = `连通正常（发现 ${models.length} 个模型）`;
    openaiTestResult.value = { ok: true, message: msg, models };
    toast.success(msg);
  } catch (error) {
    if (token !== openaiTestToken || openaiDraft.value?.id !== expectedDraftId) return;
    const msg = error instanceof Error ? error.message : String(error);
    openaiTestResult.value = { ok: false, message: msg };
    toast.error(`测试拉取模型失败：${msg}`);
  } finally {
    if (token === openaiTestToken) {
      openaiTestAbortController = null;
      testingOpenAi.value = false;
    }
  }
}

// ============================================================================
// Shared Image Connection Actions (Delete)
// ============================================================================

async function deleteImageConnection(conn: ImageConnection): Promise<void> {
  const label =
    conn.type === 'nai'
      ? 'NovelAI 站点'
      : conn.type === 'openai'
        ? 'OpenAI 兼容生图连接'
        : 'ComfyUI 服务器';
  const accepted = await confirm({
    title: `删除${label}`,
    message: `确定删除「${conn.name}」吗？同时会清理本机保存的对应密钥。`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const idx = settings.imageConnections.findIndex((c) => c.id === conn.id);
  if (idx >= 0) {
    settings.imageConnections.splice(idx, 1);
  }
  removeConnectionSecret(imageSecretKey(conn.type, conn.id));
  secretRevision.value += 1;

  const fallbackId =
    settings.imageConnections.find((c) => c.type === conn.type)?.id ?? '';
  for (const profile of settings.profiles) {
    if (profile.backendType === conn.type && profile.connectionId === conn.id) {
      profile.connectionId = fallbackId;
    }
  }

  if (conn.type === 'nai' && naiDraft.value?.id === conn.id) naiDraft.value = null;
  if (conn.type === 'comfyui' && comfyDraft.value?.id === conn.id) comfyDraft.value = null;
  if (conn.type === 'openai' && openaiDraft.value?.id === conn.id) cancelOpenAiEdit();

  if (persistSettings(toast)) {
    toast.success(`已删除「${conn.name}」并清理本机密钥`);
  }
}
// ============================================================================
// 5. TTS Connection Editor (OpenAI TTS / Fish Audio / MiMo TTS / MiniMax / GPT-SoVITS)
// ============================================================================

const TTS_DEFAULT_ENDPOINTS: Record<TtsBackendType, string> = {
  openai_tts: 'https://api.openai.com',
  fish_audio: 'https://api.fish.audio',
  mimo_tts: 'https://api.xiaomimimo.com',
  minimax: 'https://api.minimax.chat',
  gptsovits: 'http://127.0.0.1:9880',
};

const TTS_AUTO_APPEND_LABELS: Record<TtsBackendType, string> = {
  openai_tts: '自动补全 /v1/audio/speech',
  fish_audio: '自动补全 /v1/tts',
  mimo_tts: '自动补全 /v1/chat/completions',
  minimax: '自动补全 /v1/t2a_v2',
  gptsovits: '自动补全 /tts',
};

interface TtsBindingSnapshot {
  type: TtsBackendType;
  endpoint: string;
  autoAppendPath: boolean;
  groupId: string;
}

interface TtsDraft {
  id: string;
  isNew: boolean;
  accountScope: string | undefined;
  type: TtsBackendType;
  name: string;
  endpoint: string;
  autoAppendPath: boolean;
  groupId: string;
  secret: string;
  timeoutSec: string;
  originalBinding?: TtsBindingSnapshot;
  hasExistingSecret: boolean;
  clearSecret: boolean;
  secretDirty: boolean;
}

const ttsDraft = ref<TtsDraft | null>(null);

function getTtsDraftBinding(draft: TtsDraft): TtsBindingSnapshot {
  return {
    type: draft.type,
    endpoint: draft.endpoint.trim(),
    autoAppendPath: draft.autoAppendPath,
    groupId: draft.type === 'minimax' ? draft.groupId.trim() : '',
  };
}

function isSameTtsBinding(a: TtsBindingSnapshot, b: TtsBindingSnapshot): boolean {
  return (
    a.type === b.type &&
    a.endpoint === b.endpoint &&
    a.autoAppendPath === b.autoAppendPath &&
    a.groupId === b.groupId
  );
}

const ttsBindingChanged = computed<boolean>(() => {
  const draft = ttsDraft.value;
  if (!draft || draft.isNew || !draft.originalBinding) return false;
  return !isSameTtsBinding(draft.originalBinding, getTtsDraftBinding(draft));
});

const ttsSecretPlaceholder = computed<string>(() => {
  const draft = ttsDraft.value;
  if (!draft) return '';
  if (!draft.isNew && draft.hasExistingSecret && !ttsBindingChanged.value && !draft.clearSecret) {
    return '已保存本机密钥，留空保持不变';
  }
  if (ttsBindingChanged.value) {
    return '请为新端点重新输入密钥（留空将清除旧密钥）';
  }
  if (draft.clearSecret) {
    return '保存后将清除已保存密钥，或输入新密钥';
  }
  return draft.type === 'gptsovits' ? '本地部署通常可留空' : 'Bearer 密钥（本地兼容服务可留空）';
});

function buildTtsFromDraft(draft: TtsDraft): TtsConnection {
  const timeoutSec = Math.max(1, Math.min(3600, Math.round(Number(draft.timeoutSec) || 60)));
  const base = {
    id: draft.id,
    name: draft.name.trim() || `未命名 ${formatTtsBackendLabel(draft.type)}`,
    endpoint: draft.endpoint.trim(),
    autoAppendPath: draft.autoAppendPath,
    timeoutMs: timeoutSec * 1000,
  };
  if (draft.type === 'minimax') {
    const groupId = draft.groupId.trim();
    return {
      ...base,
      type: 'minimax',
      ...(groupId ? { groupId } : {}),
    };
  }
  return { ...base, type: draft.type };
}

const ttsResolvedPreview = computed<{ ok: boolean; text: string }>(() => {
  const draft = ttsDraft.value;
  if (!draft) return { ok: true, text: '' };
  if (!draft.endpoint.trim()) {
    return { ok: false, text: '请输入 HTTP(S) 服务地址' };
  }
  const previewConn = buildTtsFromDraft(draft);
  try {
    let url = '';
    if (previewConn.type === 'openai_tts') url = resolveOpenAiTtsEndpoint(previewConn);
    else if (previewConn.type === 'fish_audio') url = resolveFishAudioEndpoint(previewConn);
    else if (previewConn.type === 'mimo_tts') url = resolveMimoTtsEndpoint(previewConn);
    else if (previewConn.type === 'minimax') url = resolveMinimaxEndpoint(previewConn);
    else url = resolveGptSovitsEndpoint(previewConn);
    return { ok: true, text: url };
  } catch (error) {
    return { ok: false, text: error instanceof Error ? error.message : '地址格式无效' };
  }
});

function startCreateTts(type: TtsBackendType = 'openai_tts'): void {
  closeAllDrafts();
  ttsDraft.value = {
    id: createUid('tts'),
    isNew: true,
    accountScope: getSecretStorageScope(),
    type,
    name: `${formatTtsBackendLabel(type)} ${ttsConnections.value.length + 1}`,
    endpoint: TTS_DEFAULT_ENDPOINTS[type],
    autoAppendPath: true,
    groupId: '',
    secret: '',
    timeoutSec: '60',
    hasExistingSecret: false,
    clearSecret: false,
    secretDirty: false,
  };
}

function startEditTts(conn: TtsConnection): void {
  closeAllDrafts();
  const groupId = conn.type === 'minimax' ? (conn.groupId ?? '') : '';
  const originalBinding: TtsBindingSnapshot = {
    type: conn.type,
    endpoint: conn.endpoint.trim(),
    autoAppendPath: conn.autoAppendPath,
    groupId: groupId.trim(),
  };
  ttsDraft.value = {
    id: conn.id,
    isNew: false,
    accountScope: getSecretStorageScope(),
    type: conn.type,
    name: conn.name,
    endpoint: conn.endpoint,
    autoAppendPath: conn.autoAppendPath,
    groupId,
    secret: '',
    timeoutSec: String(Math.max(1, Math.round(conn.timeoutMs / 1000))),
    originalBinding,
    hasExistingSecret: hasLocalSecret(ttsSecretKey(conn.type, conn.id)),
    clearSecret: false,
    secretDirty: false,
  };
}

function handleTtsTypeChange(nextType: TtsBackendType): void {
  const draft = ttsDraft.value;
  if (!draft || draft.type === nextType) return;
  draft.secret = '';
  draft.secretDirty = false;
  draft.clearSecret = false;
  if (!draft.isNew) return;
  const oldDefaultEndpoint = TTS_DEFAULT_ENDPOINTS[draft.type];
  const oldDefaultPrefix = `${formatTtsBackendLabel(draft.type)} `;
  draft.type = nextType;
  if (!draft.endpoint.trim() || draft.endpoint.trim() === oldDefaultEndpoint) {
    draft.endpoint = TTS_DEFAULT_ENDPOINTS[nextType];
  }
  if (draft.name.startsWith(oldDefaultPrefix)) {
    draft.name = `${formatTtsBackendLabel(nextType)} ${ttsConnections.value.length + 1}`;
  }
  if (nextType !== 'minimax') {
    draft.groupId = '';
  }
}

function handleTtsEndpointInput(nextEndpoint: string): void {
  const draft = ttsDraft.value;
  if (!draft) return;
  const prev = draft.endpoint.trim();
  draft.endpoint = nextEndpoint;
  if (!draft.isNew && nextEndpoint.trim() !== prev) {
    draft.secret = '';
    draft.secretDirty = false;
  }
}

function handleTtsAutoAppendChange(nextAutoAppend: boolean): void {
  const draft = ttsDraft.value;
  if (!draft) return;
  const prev = draft.autoAppendPath;
  draft.autoAppendPath = nextAutoAppend;
  if (!draft.isNew && nextAutoAppend !== prev) {
    draft.secret = '';
    draft.secretDirty = false;
  }
}

function handleTtsGroupIdInput(nextGroupId: string): void {
  const draft = ttsDraft.value;
  if (!draft) return;
  const prev = draft.groupId.trim();
  draft.groupId = nextGroupId;
  if (!draft.isNew && nextGroupId.trim() !== prev) {
    draft.secret = '';
    draft.secretDirty = false;
  }
}

function handleTtsSecretInput(nextSecret: string): void {
  const draft = ttsDraft.value;
  if (!draft) return;
  draft.secret = nextSecret;
  const hasValue = nextSecret.trim().length > 0;
  draft.secretDirty = hasValue;
  if (hasValue) {
    draft.clearSecret = false;
  }
}

function handleClearTtsSecret(): void {
  const draft = ttsDraft.value;
  if (!draft) return;
  draft.secret = '';
  draft.secretDirty = false;
  draft.clearSecret = true;
}

function cancelTtsEdit(): void {
  ttsDraft.value = null;
}

function saveTtsDraft(): void {
  const draft = ttsDraft.value;
  if (!draft) return;
  if (getSecretStorageScope() !== draft.accountScope) {
    toast.error('当前账号已切换，请重新打开连接编辑');
    return;
  }
  const next = buildTtsFromDraft(draft);
  if (!settings.ttsConnections) {
    settings.ttsConnections = [];
  }

  const idx = settings.ttsConnections.findIndex((c) => c.id === next.id);
  const previous = idx >= 0 ? { ...settings.ttsConnections[idx]! } : null;
  const rollbackConnections = () => {
    if (!settings.ttsConnections) return;
    if (previous && idx >= 0) {
      settings.ttsConnections.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.ttsConnections.findIndex((c) => c.id === next.id);
      if (addedIdx >= 0) settings.ttsConnections.splice(addedIdx, 1);
    }
  };
  if (idx >= 0) {
    settings.ttsConnections.splice(idx, 1, next);
  } else {
    settings.ttsConnections.push(next);
  }

  if (!persistSettings(toast)) {
    rollbackConnections();
    return;
  }

  const newKey = ttsSecretKey(next.type, next.id);
  const oldKey = draft.originalBinding
    ? ttsSecretKey(draft.originalBinding.type, draft.id)
    : newKey;
  const nextBinding = getTtsDraftBinding(draft);
  const bindingChanged =
    !draft.isNew &&
    Boolean(draft.originalBinding) &&
    !isSameTtsBinding(draft.originalBinding!, nextBinding);
  const trimmedSecret = draft.secret.trim();

  try {
    if (trimmedSecret.length > 0) {
      const oldValue = oldKey !== newKey ? readLocalSecretSafe(oldKey) : '';
      saveConnectionSecret(newKey, trimmedSecret);
      if (oldKey !== newKey && oldValue) {
        try {
          removeConnectionSecret(oldKey);
        } catch (cleanupErr) {
          removeConnectionSecret(newKey);
          throw cleanupErr;
        }
      }
    } else if (bindingChanged || draft.clearSecret) {
      removeConnectionSecret(oldKey);
      if (oldKey !== newKey) {
        removeConnectionSecret(newKey);
      }
    } else if (draft.isNew) {
      removeConnectionSecret(newKey);
    }
  } catch (error) {
    rollbackConnections();
    persistSettings();
    toast.error(`保存本机密钥失败，已回滚连接配置：${error instanceof Error ? error.message : String(error)}`);
    return;
  }

  secretRevision.value += 1;
  toast.success(`已保存语音渠道「${next.name}」`);
  ttsDraft.value = null;
}

async function deleteTtsConnection(conn: TtsConnection): Promise<void> {
  const frozenAccountScope = getSecretStorageScope();
  const profiles = settings.ttsProfiles ?? [];
  const referencedProfiles = profiles.filter(
    (profile) => profile.connectionId === conn.id,
  );
  const refNotice =
    referencedProfiles.length > 0
      ? `该连接正被语音方案「${referencedProfiles.map((p) => p.name).join('、')}」引用，删除后将解除绑定并清理本机密钥。`
      : '同时会清理本机保存的对应密钥。';
  const accepted = await confirm({
    title: `删除 ${formatTtsBackendLabel(conn.type)} 连接`,
    message: `确定删除「${conn.name}」吗？${refNotice}`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;
  if (getSecretStorageScope() !== frozenAccountScope) {
    toast.error('当前账号已切换，已取消删除连接');
    return;
  }

  const list = settings.ttsConnections ?? [];
  const idx = list.findIndex((c) => c.id === conn.id);
  if (idx < 0) return;
  const removed = list[idx]!;
  const currentReferencedProfiles = (settings.ttsProfiles ?? []).filter(
    (profile) => profile.connectionId === conn.id,
  );
  const previousBindings = currentReferencedProfiles.map((profile) => ({
    profile,
    connectionId: profile.connectionId,
  }));

  list.splice(idx, 1);
  for (const profile of currentReferencedProfiles) {
    profile.connectionId = '';
  }

  if (!persistSettings(toast)) {
    list.splice(idx, 0, removed);
    for (const item of previousBindings) {
      item.profile.connectionId = item.connectionId;
    }
    return;
  }

  removeConnectionSecret(ttsSecretKey(conn.type, conn.id));
  secretRevision.value += 1;
  if (ttsDraft.value?.id === conn.id) {
    ttsDraft.value = null;
  }
  toast.success(`已删除语音渠道「${conn.name}」并清理本机密钥`);
}

function closeAllDrafts(): void {
  cancelLlmEdit();
  cancelNaiEdit();
  cancelComfyEdit();
  cancelOpenAiEdit();
  cancelTtsEdit();
}

const isInSubPage = computed(() =>
  Boolean(
    llmDraft.value || naiDraft.value || comfyDraft.value || openaiDraft.value || ttsDraft.value,
  ),
);
</script>

<template>
  <div class="ink-page" data-ink-page="connections">
    <template v-if="!isInSubPage">
      <header class="ink-page-header">
        <div class="ink-page-heading">
          <h2 class="ink-page-title">API 连接</h2>
        </div>
      </header>

      <!-- ================================================================== -->
      <!-- Group 1: Independent Prompt LLM Connections                        -->
      <!-- ================================================================== -->
      <section class="ink-section ink-section--flush" data-ink-section="llm">
        <div class="ink-section-head">
          <h3 class="ink-section-title">
            <SvgIcon name="sparkles" :size="15" />
            <span>提示词 LLM</span>
          </h3>
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="add-llm"
            @click="startCreateLlm"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建渠道</span>
          </InkButton>
        </div>

        <InkEmptyState
          v-if="llmConnections.length === 0"
          compact
          icon="sparkles"
          title="暂无提示词 LLM 渠道"
        >
          <InkButton variant="primary" size="sm" @click="startCreateLlm">
            <SvgIcon name="plus" :size="14" />
            <span>新建渠道</span>
          </InkButton>
        </InkEmptyState>

        <div v-else class="ink-list">
          <div
            v-for="conn in llmConnections"
            :key="conn.id"
            class="ink-list-row"
            :data-ink-llm-id="conn.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ conn.name }}</span>
                <span
                  v-if="!settings.voiceLlmConnectionId && settings.activeLlmConnectionId === conn.id"
                  class="ink-badge ink-badge--accent"
                >
                  生图 / 语音默认
                </span>
                <template v-else>
                  <span
                    v-if="settings.activeLlmConnectionId === conn.id"
                    class="ink-badge ink-badge--accent"
                  >
                    生图默认
                  </span>
                  <span
                    v-if="settings.voiceLlmConnectionId === conn.id"
                    class="ink-badge ink-badge--accent"
                  >
                    语音导演
                  </span>
                </template>
                <span class="ink-badge ink-badge--muted">
                  {{ conn.mode === 'st_main' ? '跟随酒馆主 API' : '自定义反代' }}
                </span>
                <span
                  v-if="conn.mode === 'custom'"
                  class="ink-badge"
                  :class="
                    hasLocalSecret(llmSecretKey(conn.id))
                      ? 'ink-badge--success'
                      : 'ink-badge--warning'
                  "
                >
                  {{ hasLocalSecret(llmSecretKey(conn.id)) ? '已存本机密钥' : '未填密钥' }}
                </span>
              </div>
              <div class="ink-list-meta">
                <span v-if="conn.mode === 'custom'" class="ink-list-mono">
                  {{ conn.baseUrl || '未填 Base URL' }}
                </span>
                <span v-if="conn.model">模型：{{ conn.model }}</span>
                <span>{{ conn.stream ? '流式收齐' : '非流式' }}</span>
                <span>超时 {{ Math.round(conn.timeoutMs / 1000) }}s</span>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                v-if="settings.activeLlmConnectionId !== conn.id"
                variant="ghost"
                size="sm"
                data-ink-action="set-image-llm"
                @click="setImageDefaultLlm(conn)"
              >
                <span>设为生图</span>
              </InkButton>
              <InkButton
                v-if="settings.voiceLlmConnectionId !== conn.id"
                variant="ghost"
                size="sm"
                data-ink-action="set-voice-llm"
                @click="setVoiceDirectorLlm(conn)"
              >
                <span>设为语音</span>
              </InkButton>
              <InkButton
                v-else
                variant="ghost"
                size="sm"
                data-ink-action="clear-voice-llm"
                @click="clearVoiceDirectorLlm"
              >
                <span>跟随生图</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="edit-llm"
                @click="startEditLlm(conn)"
              >
                <SvgIcon name="edit" :size="13" />
                <span>编辑</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="delete-llm"
                @click="deleteLlmConnection(conn)"
              >
                <SvgIcon name="trash" :size="13" />
                <span>删除</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- Group 2: NovelAI Sites (V4.5 / V5 ONLY)                            -->
      <!-- ================================================================== -->
      <section class="ink-section" data-ink-section="nai">
        <div class="ink-section-head">
          <h3 class="ink-section-title">
            <SvgIcon name="image" :size="15" />
            <span>NovelAI</span>
          </h3>
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="add-nai"
            @click="startCreateNai"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建站点</span>
          </InkButton>
        </div>

        <InkEmptyState
          v-if="naiConnections.length === 0"
          compact
          icon="image"
          title="暂无 NovelAI 站点"
        >
          <InkButton variant="primary" size="sm" @click="startCreateNai">
            <SvgIcon name="plus" :size="14" />
            <span>新建站点</span>
          </InkButton>
        </InkEmptyState>

        <div v-else class="ink-list">
          <div
            v-for="conn in naiConnections"
            :key="conn.id"
            class="ink-list-row"
            :data-ink-nai-id="conn.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ conn.name }}</span>
                <span
                  v-if="defaultImageConnectionId('nai') === conn.id"
                  class="ink-badge ink-badge--accent"
                >
                  默认
                </span>
                <span
                  class="ink-badge"
                  :class="
                    hasLocalSecret(naiSecretKey(conn.id))
                      ? 'ink-badge--success'
                      : 'ink-badge--warning'
                  "
                >
                  {{ hasLocalSecret(naiSecretKey(conn.id)) ? '已存本机密钥' : '未填密钥' }}
                </span>
              </div>
              <div class="ink-list-meta">
                <span class="ink-list-mono">{{ conn.endpoint }}</span>
                <span>{{ conn.autoAppendPath ? '自动补全路径' : '使用完整路径' }}</span>
                <span>超时 {{ Math.round(conn.timeoutMs / 1000) }}s</span>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="edit-nai"
                @click="startEditNai(conn)"
              >
                <SvgIcon name="edit" :size="13" />
                <span>编辑</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="delete-nai"
                @click="deleteImageConnection(conn)"
              >
                <SvgIcon name="trash" :size="13" />
                <span>删除</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- Group 3: ComfyUI Servers                                           -->
      <!-- ================================================================== -->
      <section class="ink-section" data-ink-section="comfyui">
        <div class="ink-section-head">
          <h3 class="ink-section-title">
            <SvgIcon name="sliders" :size="15" />
            <span>ComfyUI</span>
          </h3>
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="add-comfy"
            @click="startCreateComfy"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建连接</span>
          </InkButton>
        </div>

        <InkEmptyState
          v-if="comfyConnections.length === 0"
          compact
          icon="sliders"
          title="暂无 ComfyUI 连接"
        >
          <InkButton variant="primary" size="sm" @click="startCreateComfy">
            <SvgIcon name="plus" :size="14" />
            <span>新建连接</span>
          </InkButton>
        </InkEmptyState>

        <div v-else class="ink-list">
          <div
            v-for="conn in comfyConnections"
            :key="conn.id"
            class="ink-list-row"
            :data-ink-comfy-id="conn.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ conn.name }}</span>
                <span
                  v-if="defaultImageConnectionId('comfyui') === conn.id"
                  class="ink-badge ink-badge--accent"
                >
                  默认
                </span>
                <span class="ink-badge ink-badge--info">
                  {{ conn.channel === 'st_proxy' ? '酒馆代理（免 CORS）' : '浏览器直连' }}
                </span>
                <span
                  v-if="conn.channel === 'direct' && conn.authHeaderName"
                  class="ink-badge"
                  :class="
                    hasLocalSecret(comfySecretKey(conn.id))
                      ? 'ink-badge--success'
                      : 'ink-badge--muted'
                  "
                >
                  {{
                    hasLocalSecret(comfySecretKey(conn.id))
                      ? `鉴权头 ${conn.authHeaderName}`
                      : '未填鉴权值'
                  }}
                </span>
              </div>
              <div class="ink-list-meta">
                <span class="ink-list-mono">{{ conn.endpoint }}</span>
                <span>超时 {{ Math.round(conn.timeoutMs / 1000) }}s</span>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="edit-comfy"
                @click="startEditComfy(conn)"
              >
                <SvgIcon name="edit" :size="13" />
                <span>编辑</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="delete-comfy"
                @click="deleteImageConnection(conn)"
              >
                <SvgIcon name="trash" :size="13" />
                <span>删除</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- Group 4: OpenAI-Compatible Image Connections                       -->
      <!-- ================================================================== -->
      <section class="ink-section" data-ink-section="openai">
        <div class="ink-section-head">
          <h3 class="ink-section-title">
            <SvgIcon name="link" :size="15" />
            <span>OpenAI 兼容生图</span>
          </h3>
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="add-openai"
            @click="startCreateOpenAi"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建连接</span>
          </InkButton>
        </div>

        <InkEmptyState
          v-if="openaiConnections.length === 0"
          compact
          icon="link"
          title="暂无 OpenAI 兼容生图连接"
        >
          <InkButton variant="primary" size="sm" @click="startCreateOpenAi">
            <SvgIcon name="plus" :size="14" />
            <span>新建连接</span>
          </InkButton>
        </InkEmptyState>

        <div v-else class="ink-list">
          <div
            v-for="conn in openaiConnections"
            :key="conn.id"
            class="ink-list-row"
            :data-ink-openai-id="conn.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ conn.name }}</span>
                <span
                  v-if="defaultImageConnectionId('openai') === conn.id"
                  class="ink-badge ink-badge--accent"
                >
                  默认
                </span>
                <span
                  class="ink-badge"
                  :class="
                    hasLocalSecret(openaiSecretKey(conn.id))
                      ? 'ink-badge--success'
                      : 'ink-badge--warning'
                  "
                >
                  {{ hasLocalSecret(openaiSecretKey(conn.id)) ? '已存本机密钥' : '未填密钥' }}
                </span>
              </div>
              <div class="ink-list-meta">
                <span class="ink-list-mono">{{ conn.endpoint }}</span>
                <span>{{ conn.autoAppendPath ? '自动补全路径' : '使用完整路径' }}</span>
                <span>超时 {{ Math.round(conn.timeoutMs / 1000) }}s</span>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="edit-openai"
                @click="startEditOpenAi(conn)"
              >
                <SvgIcon name="edit" :size="13" />
                <span>编辑</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="delete-openai"
                @click="deleteImageConnection(conn)"
              >
                <SvgIcon name="trash" :size="13" />
                <span>删除</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- Group 5: Voice TTS Connections                                     -->
      <!-- ================================================================== -->
      <section class="ink-section" data-ink-section="tts">
        <div class="ink-section-head">
          <h3 class="ink-section-title">
            <SvgIcon name="headphones" :size="15" />
            <span>语音 TTS 渠道</span>
          </h3>
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="add-tts"
            @click="startCreateTts('openai_tts')"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建语音渠道</span>
          </InkButton>
        </div>

        <InkEmptyState
          v-if="ttsConnections.length === 0"
          compact
          icon="headphones"
          title="暂无语音 TTS 渠道"
          description="支持 OpenAI 兼容 TTS、Fish Audio、MiMo TTS、MiniMax Speech 与本地 GPT-SoVITS。"
        >
          <InkButton variant="primary" size="sm" @click="startCreateTts('openai_tts')">
            <SvgIcon name="plus" :size="14" />
            <span>新建语音渠道</span>
          </InkButton>
        </InkEmptyState>

        <div v-else class="ink-list">
          <div
            v-for="conn in ttsConnections"
            :key="conn.id"
            class="ink-list-row"
            :data-ink-tts-id="conn.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ conn.name }}</span>
                <span
                  v-if="isActiveTtsConnection(conn)"
                  class="ink-badge ink-badge--accent"
                >
                  默认使用中
                </span>
                <span class="ink-badge ink-badge--info">
                  {{ formatTtsBackendLabel(conn.type) }}
                </span>
                <span
                  class="ink-badge"
                  :class="
                    hasLocalSecret(ttsSecretKey(conn.type, conn.id))
                      ? 'ink-badge--success'
                      : conn.type === 'gptsovits'
                        ? 'ink-badge--muted'
                        : 'ink-badge--warning'
                  "
                >
                  {{
                    hasLocalSecret(ttsSecretKey(conn.type, conn.id))
                      ? '已存本机密钥'
                      : conn.type === 'gptsovits'
                        ? '免密钥（本地）'
                        : '未填密钥'
                  }}
                </span>
              </div>
              <div class="ink-list-meta">
                <span class="ink-list-mono">{{ conn.endpoint || '未填地址' }}</span>
                <span>{{ conn.autoAppendPath ? '自动补全路径' : '使用完整路径' }}</span>
                <span v-if="conn.type === 'minimax' && conn.groupId">
                  GroupId：{{ conn.groupId }}
                </span>
                <span>超时 {{ Math.round(conn.timeoutMs / 1000) }}s</span>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="edit-tts"
                @click="startEditTts(conn)"
              >
                <SvgIcon name="edit" :size="13" />
                <span>编辑</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="delete-tts"
                @click="deleteTtsConnection(conn)"
              >
                <SvgIcon name="trash" :size="13" />
                <span>删除</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- ================================================================== -->
    <!-- Sub-page 1: LLM Editor                                             -->
    <!-- ================================================================== -->
    <InkSubPage
      v-else-if="llmDraft"
      subtitle="API 连接 · 提示词 LLM"
      :title="llmDraft.isNew ? '新建提示词 LLM 渠道' : '编辑提示词 LLM 渠道'"
      data-ink-editor="llm"
      @back="cancelLlmEdit"
    >
      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="llmDraft.name"
          label="渠道名称"
          placeholder="例如：DeepSeek / Claude 反代"
        />

        <div class="ink-field">
          <span class="ink-field-label">接入模式</span>
          <div class="ink-segmented" role="radiogroup" aria-label="LLM 接入模式">
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': llmDraft.mode === 'custom' }"
              data-ink-llm-mode="custom"
              @click="handleLlmModeChange('custom')"
            >
              自定义 OpenAI 兼容反代
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': llmDraft.mode === 'st_main' }"
              data-ink-llm-mode="st_main"
              @click="handleLlmModeChange('st_main')"
            >
              跟随酒馆主 API
            </button>
          </div>
        </div>
      </div>

      <div v-if="llmDraft.mode === 'st_main'" class="ink-callout ink-callout--info">
        <SvgIcon name="info" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>仅复用酒馆主 API 连接与鉴权，不携带主聊天记录。</span>
        </div>
      </div>

      <template v-else>
        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            :model-value="llmDraft.baseUrl"
            type="url"
            label="Base URL（OpenAI 兼容地址）"
            placeholder="https://api.example.com/v1"
            data-ink-input="llm-base-url"
            @update:model-value="(val) => handleLlmBaseUrlInput(String(val))"
          />
          <InkInput
            v-model="llmDraft.secret"
            type="password"
            label="API Key（本机保存）"
            placeholder="sk-..."
            autocomplete="off"
            hint="仅存本机，不随设置导出"
            data-ink-input="llm-secret"
          />
        </div>
      </template>

      <div class="ink-inline-row">
        <div class="ink-inline-grow">
          <InkInput
            v-model="llmDraft.model"
            label="模型名称"
            placeholder="例如：gpt-4o-mini / claude-sonnet-4-5"
            data-ink-input="llm-model"
          />
        </div>
        <InkButton
          variant="secondary"
          size="md"
          :loading="fetchingModels"
          data-ink-action="fetch-llm-models"
          @click="handleFetchLlmModels"
        >
          <SvgIcon name="refresh" :size="14" />
          <span>拉取模型</span>
        </InkButton>
        <InkButton
          variant="secondary"
          size="md"
          :loading="testingLlm"
          data-ink-action="test-llm"
          @click="handleTestLlmConnection"
        >
          <SvgIcon name="check" :size="14" />
          <span>连通性测试</span>
        </InkButton>
      </div>

      <InkSelect
        v-if="fetchedModelOptions.length > 0"
        :model-value="llmDraft.model"
        :options="fetchedModelOptions"
        label="从已拉取列表快速选择模型"
        placeholder="选择一个模型..."
        @update:model-value="(val) => { if (llmDraft) llmDraft.model = String(val); }"
      />

      <div
        v-if="llmTestResult"
        class="ink-callout"
        :class="llmTestResult.ok ? 'ink-callout--accent' : 'ink-callout--danger'"
        data-ink-llm-test-result
      >
        <SvgIcon :name="llmTestResult.ok ? 'check' : 'alert'" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>{{ llmTestResult.message }}</span>
        </div>
      </div>

      <InkSwitch
        v-model="llmDraft.stream"
        label="流式接收响应"
        description="推荐开启，防网关超时"
      />

      <div class="ink-editor-grid ink-editor-grid--3">
        <InkInput
          v-model="llmDraft.temperature"
          type="number"
          label="温度 (Temperature)"
          :min="0"
          :max="2"
          step="0.1"
        />
        <InkInput
          v-model="llmDraft.maxTokens"
          type="number"
          label="最大输出 Token"
          :min="1"
          :max="1000000"
          step="128"
        />
        <InkInput
          v-model="llmDraft.timeoutSec"
          type="number"
          label="超时时间（秒）"
          :min="1"
          :max="3600"
          step="10"
        />
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="cancelLlmEdit">取消</InkButton>
        <InkButton variant="primary" size="sm" data-ink-action="save-llm" @click="saveLlmDraft">
          保存渠道
        </InkButton>
      </template>
    </InkSubPage>

    <!-- ================================================================== -->
    <!-- Sub-page 2: NovelAI Editor                                         -->
    <!-- ================================================================== -->
    <InkSubPage
      v-else-if="naiDraft"
      subtitle="API 连接 · NovelAI"
      :title="naiDraft.isNew ? '新建 NovelAI 站点' : '编辑 NovelAI 站点'"
      data-ink-editor="nai"
      @back="cancelNaiEdit"
    >
      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="naiDraft.name"
          label="站点名称"
          placeholder="例如：NovelAI 官方 / 第三方反代站"
        />
        <InkInput
          v-model="naiDraft.endpoint"
          type="url"
          label="站点地址"
          placeholder="https://image.novelai.net"
          data-ink-input="nai-endpoint"
        />
      </div>

      <InkSwitch
        v-model="naiDraft.autoAppendPath"
        label="自动补全 /ai/generate-image"
      />

      <div class="ink-endpoint-preview" data-ink-nai-resolved>
        <span class="ink-endpoint-preview-label">实际请求地址预览</span>
        <span
          :class="
            naiResolvedPreview.ok ? 'ink-endpoint-preview-url' : 'ink-endpoint-preview-err'
          "
        >
          {{ naiResolvedPreview.text }}
        </span>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="naiDraft.secret"
          type="password"
          label="NovelAI API Key / Persistent Token"
          placeholder="pst-..."
          autocomplete="off"
          hint="仅存本机，不随设置导出"
          data-ink-input="nai-secret"
        />
        <InkInput
          v-model="naiDraft.timeoutSec"
          type="number"
          label="超时时间（秒）"
          :min="1"
          :max="3600"
          step="10"
        />
      </div>

      <div class="ink-callout ink-callout--warning">
        <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>第三方兼容站由浏览器直连，需目标站点开启 CORS 跨域或同源反代。</span>
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="cancelNaiEdit">取消</InkButton>
        <InkButton variant="primary" size="sm" data-ink-action="save-nai" @click="saveNaiDraft">
          保存站点
        </InkButton>
      </template>
    </InkSubPage>

    <!-- ================================================================== -->
    <!-- Sub-page 3: ComfyUI Editor                                         -->
    <!-- ================================================================== -->
    <InkSubPage
      v-else-if="comfyDraft"
      subtitle="API 连接 · ComfyUI"
      :title="comfyDraft.isNew ? '新建 ComfyUI 服务器' : '编辑 ComfyUI 服务器'"
      data-ink-editor="comfyui"
      @back="cancelComfyEdit"
    >
      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="comfyDraft.name"
          label="连接名称"
          placeholder="例如：本机 ComfyUI / 远端租卡机"
        />

        <div class="ink-field">
          <span class="ink-field-label">连接通道</span>
          <div class="ink-segmented" role="radiogroup" aria-label="ComfyUI 连接通道">
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': comfyDraft.channel === 'st_proxy' }"
              data-ink-comfy-channel="st_proxy"
              @click="comfyDraft.channel = 'st_proxy'"
            >
              酒馆代理（默认推荐）
            </button>
            <button
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': comfyDraft.channel === 'direct' }"
              data-ink-comfy-channel="direct"
              @click="comfyDraft.channel = 'direct'"
            >
              浏览器直连
            </button>
          </div>
        </div>
      </div>

      <div
        class="ink-callout"
        :class="comfyDraft.channel === 'st_proxy' ? 'ink-callout--info' : 'ink-callout--warning'"
      >
        <SvgIcon
          :name="comfyDraft.channel === 'st_proxy' ? 'info' : 'alert'"
          :size="15"
          class="ink-callout-icon"
        />
        <div class="ink-callout-body">
          <span v-if="comfyDraft.channel === 'st_proxy'">
            经酒馆服务端代理转发，无需在 ComfyUI 开启跨域。
          </span>
          <span v-else>
            需 ComfyUI 开启 --enable-cors-header；取消时按 prompt_id 精准撤回，不误删他人任务。
          </span>
        </div>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="comfyDraft.endpoint"
          type="url"
          label="ComfyUI 服务器地址"
          placeholder="http://127.0.0.1:8188"
          data-ink-input="comfy-endpoint"
        />
        <InkInput
          v-model="comfyDraft.timeoutSec"
          type="number"
          label="超时时间（秒）"
          :min="1"
          :max="3600"
          step="10"
        />
      </div>

      <div v-if="comfyDraft.channel === 'direct'" class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="comfyDraft.authHeaderName"
          label="自定义鉴权请求头名称（可选）"
          placeholder="例如：Authorization 或 X-API-Key"
          data-ink-input="comfy-auth-header"
        />
        <InkInput
          v-model="comfyDraft.secret"
          type="password"
          label="本机鉴权值（可选）"
          placeholder="Bearer xxx 或密钥值"
          autocomplete="off"
          hint="仅存本机，不随设置导出"
          data-ink-input="comfy-secret"
        />
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="cancelComfyEdit">取消</InkButton>
        <InkButton variant="primary" size="sm" data-ink-action="save-comfy" @click="saveComfyDraft">
          保存连接
        </InkButton>
      </template>
    </InkSubPage>

    <!-- ================================================================== -->
    <!-- Sub-page 4: OpenAI-Compatible Image Editor                         -->
    <!-- ================================================================== -->
    <InkSubPage
      v-else-if="openaiDraft"
      subtitle="API 连接 · OpenAI 兼容"
      :title="openaiDraft.isNew ? '新建 OpenAI 兼容生图连接' : '编辑 OpenAI 兼容生图连接'"
      data-ink-editor="openai"
      @back="cancelOpenAiEdit"
    >
      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="openaiDraft.name"
          label="连接名称"
          placeholder="例如：Nano Banana 中转 / Grok / OpenAI 官方"
          data-ink-input="openai-name"
        />
        <InkInput
          v-model="openaiDraft.endpoint"
          type="url"
          label="Base URL"
          placeholder="https://api.openai.com/v1 或 https://api.x.ai/v1 或中转站地址"
          data-ink-input="openai-endpoint"
        />
      </div>

      <InkSwitch
        v-model="openaiDraft.autoAppendPath"
        label="自动补全 /images/generations 或 /chat/completions"
        data-ink-switch="openai-auto-append"
      />

      <div class="ink-endpoint-preview ink-endpoint-preview--stack" data-ink-openai-resolved>
        <template v-if="openaiResolvedPreview.ok">
          <div class="ink-endpoint-preview-row">
            <span class="ink-endpoint-preview-label">Images API 预览</span>
            <span class="ink-endpoint-preview-url" data-ink-openai-preview-images>
              {{ openaiResolvedPreview.imagesUrl }}
            </span>
          </div>
          <div class="ink-endpoint-preview-row">
            <span class="ink-endpoint-preview-label">Chat 生图预览</span>
            <span class="ink-endpoint-preview-url" data-ink-openai-preview-chat>
              {{ openaiResolvedPreview.chatUrl }}
            </span>
          </div>
        </template>
        <span v-else class="ink-endpoint-preview-err">{{ openaiResolvedPreview.error }}</span>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="openaiDraft.secret"
          type="password"
          label="API Key（本机保存）"
          placeholder="sk-..."
          autocomplete="off"
          hint="仅存本机，不随设置导出"
          data-ink-input="openai-secret"
        />
        <InkInput
          v-model="openaiDraft.timeoutSec"
          type="number"
          label="超时时间（秒）"
          :min="1"
          :max="3600"
          step="10"
        />
      </div>

      <div class="ink-page-actions">
        <InkButton
          variant="secondary"
          size="sm"
          :loading="testingOpenAi"
          data-ink-action="test-openai-models"
          @click="handleTestOpenAiModels"
        >
          <SvgIcon name="refresh" :size="13" />
          <span>测试并拉取模型</span>
        </InkButton>
      </div>

      <div
        v-if="openaiTestResult"
        class="ink-callout"
        :class="openaiTestResult.ok ? 'ink-callout--accent' : 'ink-callout--danger'"
        data-ink-openai-test-result
      >
        <SvgIcon
          :name="openaiTestResult.ok ? 'check' : 'alert'"
          :size="15"
          class="ink-callout-icon"
        />
        <div class="ink-callout-body">
          <span class="ink-callout-title">{{ openaiTestResult.message }}</span>
          <span
            v-if="openaiTestResult.models && openaiTestResult.models.length > 0"
            class="ink-list-mono"
          >
            {{ openaiTestResult.models.slice(0, 12).join(', ')
            }}{{ openaiTestResult.models.length > 12 ? ` …（共 ${openaiTestResult.models.length} 个）` : '' }}
          </span>
        </div>
      </div>

      <div class="ink-callout ink-callout--warning">
        <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>由浏览器直连目标接口，需目标站点开启 CORS 跨域或通过同源反代访问。</span>
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="cancelOpenAiEdit">取消</InkButton>
        <InkButton variant="primary" size="sm" data-ink-action="save-openai" @click="saveOpenAiDraft">
          保存连接
        </InkButton>
      </template>
    </InkSubPage>

    <!-- ================================================================== -->
    <!-- Sub-page 5: Voice TTS Connection Editor                            -->
    <!-- ================================================================== -->
    <InkSubPage
      v-else-if="ttsDraft"
      subtitle="API 连接 · 语音 TTS"
      :title="ttsDraft.isNew ? '新建语音 TTS 渠道' : '编辑语音 TTS 渠道'"
      data-ink-editor="tts"
      @back="cancelTtsEdit"
    >
      <div class="ink-field">
        <span class="ink-field-label">TTS 后端类型</span>
        <div class="ink-segmented" role="radiogroup" aria-label="TTS 后端类型">
          <button
            v-for="backend in TTS_BACKEND_TYPES"
            :key="backend"
            type="button"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': ttsDraft.type === backend }"
            :disabled="!ttsDraft.isNew && ttsDraft.type !== backend"
            :data-ink-tts-type="backend"
            @click="handleTtsTypeChange(backend)"
          >
            {{ formatTtsBackendLabel(backend) }}
          </button>
        </div>
        <span v-if="!ttsDraft.isNew" class="ink-field-hint">
          已有连接的后端类型已锁定，如需切换后端请新建语音渠道。
        </span>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="ttsDraft.name"
          label="渠道名称"
          placeholder="例如：OpenAI TTS / Fish Audio / 本机 GPT-SoVITS"
          data-ink-input="tts-name"
        />
        <InkInput
          :model-value="ttsDraft.endpoint"
          type="url"
          label="服务地址 (Endpoint)"
          :placeholder="TTS_DEFAULT_ENDPOINTS[ttsDraft.type]"
          data-ink-input="tts-endpoint"
          @update:model-value="handleTtsEndpointInput"
        />
      </div>

      <InkSwitch
        :model-value="ttsDraft.autoAppendPath"
        :label="TTS_AUTO_APPEND_LABELS[ttsDraft.type]"
        data-ink-switch="tts-auto-append"
        @update:model-value="handleTtsAutoAppendChange"
      />

      <div class="ink-endpoint-preview" data-ink-tts-resolved>
        <span class="ink-endpoint-preview-label">实际请求地址预览</span>
        <span
          :class="
            ttsResolvedPreview.ok ? 'ink-endpoint-preview-url' : 'ink-endpoint-preview-err'
          "
        >
          {{ ttsResolvedPreview.text }}
        </span>
      </div>

      <div
        v-if="ttsBindingChanged"
        class="ink-callout ink-callout--warning"
        data-ink-tts-binding-changed
      >
        <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>连接端点/协议/GroupId 已变更，旧密钥将失效，请重新输入密钥</span>
        </div>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <div class="ink-field">
          <InkInput
            :model-value="ttsDraft.secret"
            type="password"
            label="API Key / 鉴权令牌（本机保存）"
            :placeholder="ttsSecretPlaceholder"
            autocomplete="off"
            :hint="
              ttsDraft.clearSecret && !ttsDraft.secretDirty
                ? '保存后将移除本机已保存的密钥'
                : '仅存本机 localStorage，不随配置导出；GPT-SoVITS 与部分本地 OpenAI 兼容服务可留空'
            "
            data-ink-input="tts-secret"
            @update:model-value="handleTtsSecretInput"
          />
          <div
            v-if="!ttsDraft.isNew && ttsDraft.hasExistingSecret && !ttsBindingChanged && !ttsDraft.clearSecret"
            class="ink-page-actions"
          >
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="clear-tts-secret"
              @click="handleClearTtsSecret"
            >
              <SvgIcon name="trash" :size="12" />
              <span>清除已保存密钥</span>
            </InkButton>
          </div>
        </div>
        <InkInput
          v-model="ttsDraft.timeoutSec"
          type="number"
          label="超时时间（秒）"
          :min="1"
          :max="3600"
          step="10"
          data-ink-input="tts-timeout"
        />
      </div>

      <InkInput
        v-if="ttsDraft.type === 'minimax'"
        :model-value="ttsDraft.groupId"
        label="MiniMax GroupId（可选）"
        placeholder="若接口需要 GroupId 查询参数请在此填写"
        hint="将自动作为 ?GroupId=... 附加到请求 URL"
        data-ink-input="tts-group-id"
        @update:model-value="handleTtsGroupIdInput"
      />

      <div class="ink-callout ink-callout--warning">
        <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>
            语音请求由浏览器直连目标接口。若本地 GPT-SoVITS 或第三方站点遇到 CORS 跨域拦截，请在本地服务端开启 CORS 跨域头，或填写同源反代地址。
          </span>
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="cancelTtsEdit">取消</InkButton>
        <InkButton variant="primary" size="sm" data-ink-action="save-tts" @click="saveTtsDraft">
          保存语音渠道
        </InkButton>
      </template>
    </InkSubPage>
  </div>
</template>
