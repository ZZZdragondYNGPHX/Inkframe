<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  AUDIO_FORMATS,
  DEFAULT_FISH_AUDIO_MODEL,
  DEFAULT_MIMO_TTS_MODEL,
  FISH_AUDIO_MODELS,
  MIMO_TTS_MODELS,
  MIMO_TTS_PRESET_VOICES,
  TTS_BACKEND_TYPES,
  type AudioFormat,
  type AudioStoragePolicy,
  type FishAudioModel,
  type MimoTtsModel,
  type TtsBackendType,
  type TtsProfile,
  type TtsReadingMode,
  type TtsScriptMode,
} from '../core/types';
import { setPlaybackRate } from '../audio/player';
import { parseOpenAiExtraBody } from '../backends/openai';
import { clearAudioCache, getAudioCacheStats, pruneAudioCache } from '../state/audioCache';
import { chatSettings, settings } from '../state/settings';
import { cancelVoiceTasks, previewVoiceSample } from '../state/voicePipeline';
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
  buildVoiceLlmConnectionOptions,
  commitChatOverrides,
  createUid,
  formatTtsBackendLabel,
  navigateSettings,
  persistSettings,
  uiState,
  type VoiceSubTab,
} from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

// ============================================================================
// Constants & Option Lists
// ============================================================================

const FISH_AUDIO_MODEL_META: Record<FishAudioModel, { label: string; subtitle: string }> = {
  's3-pro-free': {
    label: 'S3 Pro Free (s3-pro-free)',
    subtitle: '免费测试档，支持完整表现控制标签',
  },
  's3-pro': {
    label: 'S3 Pro (s3-pro)',
    subtitle: '旗舰稳定档，支持情绪与词级精细控制',
  },
  'drama-3': {
    label: 'Drama 3 (drama-3)',
    subtitle: '戏剧化演绎档，强情绪与副语言表现力',
  },
};

const FISH_AUDIO_MODEL_OPTIONS: InkSelectOption<FishAudioModel>[] = FISH_AUDIO_MODELS.map(
  (model) => ({
    value: model,
    ...FISH_AUDIO_MODEL_META[model],
  }),
);

const MIMO_TTS_MODEL_META: Record<MimoTtsModel, { label: string; subtitle: string }> = {
  'mimo-v2.5-tts': {
    label: 'MiMo-V2.5 TTS (mimo-v2.5-tts)',
    subtitle: '预置精品音色，支持情绪标签、自然语言风格与唱歌',
  },
  'mimo-v2.5-tts-voicedesign': {
    label: 'MiMo-V2.5 VoiceDesign (mimo-v2.5-tts-voicedesign)',
    subtitle: '通过自然语言描述定制全新音色与风格',
  },
};

const MIMO_TTS_MODEL_OPTIONS: InkSelectOption<MimoTtsModel>[] = MIMO_TTS_MODELS.map((model) => ({
  value: model,
  ...MIMO_TTS_MODEL_META[model],
}));

const AUDIO_FORMAT_OPTIONS: InkSelectOption<AudioFormat>[] = AUDIO_FORMATS.map((fmt) => ({
  value: fmt,
  label: fmt.toUpperCase(),
  subtitle:
    fmt === 'mp3'
      ? '通用压缩，体积小（推荐跨端同步）'
      : fmt === 'opus'
        ? '高压缩低延迟语音格式'
        : fmt === 'ogg'
          ? '开源压缩音频（GPT-SoVITS / 通用）'
          : '无损波形（体积较大，默认走本机缓存）',
}));

const READING_MODE_OPTIONS: ReadonlyArray<{
  value: TtsReadingMode;
  label: string;
  desc: string;
}> = [
  { value: 'audiobook', label: '有声剧', desc: '全文对话 + 旁白' },
  { value: 'gal', label: 'GAL 模式', desc: '仅读角色对白' },
];

const SCRIPT_MODE_OPTIONS: ReadonlyArray<{
  value: TtsScriptMode;
  label: string;
  desc: string;
}> = [
  { value: 'rule', label: '极速规则切分', desc: '零费秒播' },
  { value: 'director', label: 'LLM 语音导演', desc: '智能辨人 + 情绪表演' },
];

const STORAGE_POLICY_OPTIONS: ReadonlyArray<{
  value: AudioStoragePolicy;
  label: string;
}> = [
  { value: 'auto', label: '智能双层（推荐）' },
  { value: 'server', label: '始终落盘服务端' },
  { value: 'cache_only', label: '仅本机缓存' },
];

const VOICE_SUB_TABS: ReadonlyArray<{ id: VoiceSubTab; label: string }> = [
  { id: 'profiles', label: '语音方案' },
  { id: 'strategy', label: '朗读与导演' },
  { id: 'storage', label: '存储与缓存' },
];

const PLAYBACK_RATE_OPTIONS: readonly number[] = [0.75, 1, 1.25, 1.5, 2];

type TriState = 'inherit' | 'on' | 'off';
const TRI_STATE_OPTIONS: ReadonlyArray<{ value: TriState; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'on', label: '强制开启' },
  { value: 'off', label: '强制关闭' },
];

type ReadingModeOverride = 'inherit' | TtsReadingMode;
const CHAT_READING_OPTIONS: ReadonlyArray<{ value: ReadingModeOverride; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'audiobook', label: '有声剧' },
  { value: 'gal', label: 'GAL 模式' },
];

type ScriptModeOverride = 'inherit' | TtsScriptMode;
const CHAT_SCRIPT_OPTIONS: ReadonlyArray<{ value: ScriptModeOverride; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'rule', label: '极速规则' },
  { value: 'director', label: 'LLM 导演' },
];

// ============================================================================
// Reactive Data & Rollback Helpers
// ============================================================================

const ttsProfiles = computed<TtsProfile[]>(() => settings.ttsProfiles ?? []);
const ttsConnections = computed(() => settings.ttsConnections ?? []);
const voiceLlmConnectionOptions = computed<InkSelectOption<string>[]>(() =>
  buildVoiceLlmConnectionOptions(settings.llmConnections, settings.activeLlmConnectionId),
);

function updateGlobalSetting<K extends keyof typeof settings>(
  key: K,
  value: (typeof settings)[K],
): boolean {
  const hadKey = Object.hasOwn(settings, key);
  const previous = settings[key];
  settings[key] = value;
  if (!persistSettings(toast)) {
    if (hadKey) {
      settings[key] = previous;
    } else {
      delete settings[key];
    }
    return false;
  }
  return true;
}

function connectionNameById(id: string): string {
  if (!id) return '未绑定连接';
  return ttsConnections.value.find((conn) => conn.id === id)?.name ?? '连接已失效';
}

function profileModelSummary(profile: TtsProfile): string {
  if (profile.backendType === 'openai_tts') return profile.openaiTtsParams?.model || 'gpt-4o-mini-tts';
  if (profile.backendType === 'fish_audio') return profile.fishAudioParams?.model || DEFAULT_FISH_AUDIO_MODEL;
  if (profile.backendType === 'mimo_tts') return profile.mimoTtsParams?.model || DEFAULT_MIMO_TTS_MODEL;
  if (profile.backendType === 'minimax') return profile.minimaxParams?.model || 'speech-02-hd';
  return `${profile.gptsovitsParams?.textLang || 'zh'} / ${profile.gptsovitsParams?.promptLang || 'zh'}`;
}

// ============================================================================
// 1. TTS Profile Editor
// ============================================================================

interface TtsProfileDraft {
  id: string;
  isNew: boolean;
  name: string;
  backendType: TtsBackendType;
  connectionId: string;
  defaultVoiceId: string;
  narratorVoiceId: string;
  format: AudioFormat;
  speed: string;
  volume: string;
  pitch: string;
  // OpenAI TTS
  openaiModel: string;
  openaiInstructions: string;
  openaiExtraBodyJson: string;
  // Fish Audio
  fishModel: FishAudioModel;
  fishLatency: 'normal' | 'balanced';
  fishNormalize: boolean;
  fishEmotionTags: boolean;
  // MiMo TTS
  mimoModel: MimoTtsModel;
  mimoStyleInstruction: string;
  mimoEmotionTags: boolean;
  // MiniMax
  minimaxModel: string;
  minimaxSampleRate: string;
  minimaxBitrate: string;
  minimaxLanguageBoost: string;
  // GPT-SoVITS
  gptTextLang: string;
  gptPromptLang: string;
  gptRefAudioPath: string;
  gptPromptText: string;
  gptTopK: string;
  gptTopP: string;
  gptTemperature: string;
  gptTextSplitMethod: string;
}

const profileDraft = ref<TtsProfileDraft | null>(null);
const profileAdvancedOpen = ref(false);
const previewingProfileId = ref<string | null>(null);

const profileAdvancedSummary = computed(() => {
  const draft = profileDraft.value;
  if (!draft) return '高级音频参数';
  const speedNum = Number(draft.speed);
  const speedLabel = Number.isFinite(speedNum)
    ? `${Number.isInteger(speedNum) ? speedNum.toFixed(1) : speedNum}x`
    : '1.0x';
  return `高级音频参数 · ${draft.format.toUpperCase()} · ${speedLabel}`;
});

const matchingConnectionOptions = computed<InkSelectOption<string>[]>(() => {
  const draft = profileDraft.value;
  if (!draft) return [];
  const filtered = ttsConnections.value.filter((conn) => conn.type === draft.backendType);
  return [
    { value: '', label: '暂不绑定连接' },
    ...filtered.map((conn) => ({
      value: conn.id,
      label: conn.name,
      subtitle: conn.endpoint,
    })),
  ];
});

function startCreateProfile(): void {
  profileAdvancedOpen.value = false;
  const firstConn = ttsConnections.value[0];
  const backendType: TtsBackendType = firstConn?.type ?? 'openai_tts';
  const defaultConnId =
    ttsConnections.value.find((conn) => conn.type === backendType)?.id ?? '';

  profileDraft.value = {
    id: createUid('tts-profile'),
    isNew: true,
    name: `${formatTtsBackendLabel(backendType)} 方案 ${ttsProfiles.value.length + 1}`,
    backendType,
    connectionId: defaultConnId,
    defaultVoiceId:
      backendType === 'openai_tts'
        ? 'alloy'
        : backendType === 'mimo_tts'
          ? 'mimo_default'
          : '',
    narratorVoiceId: '',
    format: backendType === 'gptsovits' ? 'wav' : 'mp3',
    speed: '1',
    volume: '1',
    pitch: '0',
    openaiModel: 'gpt-4o-mini-tts',
    openaiInstructions: '',
    openaiExtraBodyJson: '',
    fishModel: DEFAULT_FISH_AUDIO_MODEL,
    fishLatency: 'normal',
    fishNormalize: true,
    fishEmotionTags: true,
    mimoModel: DEFAULT_MIMO_TTS_MODEL,
    mimoStyleInstruction: '',
    mimoEmotionTags: true,
    minimaxModel: 'speech-02-hd',
    minimaxSampleRate: '32000',
    minimaxBitrate: '128000',
    minimaxLanguageBoost: '',
    gptTextLang: 'zh',
    gptPromptLang: 'zh',
    gptRefAudioPath: '',
    gptPromptText: '',
    gptTopK: '5',
    gptTopP: '1',
    gptTemperature: '1',
    gptTextSplitMethod: 'cut5',
  };
}

function startEditProfile(profile: TtsProfile): void {
  profileAdvancedOpen.value = false;
  profileDraft.value = {
    id: profile.id,
    isNew: false,
    name: profile.name,
    backendType: profile.backendType,
    connectionId: profile.connectionId,
    defaultVoiceId: profile.defaultVoiceId,
    narratorVoiceId: profile.narratorVoiceId ?? '',
    format: profile.format,
    speed: String(profile.speed),
    volume: String(profile.volume ?? 1),
    pitch: String(profile.pitch ?? 0),
    openaiModel: profile.openaiTtsParams?.model ?? 'gpt-4o-mini-tts',
    openaiInstructions: profile.openaiTtsParams?.instructions ?? '',
    openaiExtraBodyJson: profile.openaiTtsParams?.extraBodyJson ?? '',
    fishModel: profile.fishAudioParams?.model ?? DEFAULT_FISH_AUDIO_MODEL,
    fishLatency: profile.fishAudioParams?.latency ?? 'normal',
    fishNormalize: profile.fishAudioParams?.normalize ?? true,
    fishEmotionTags: profile.fishAudioParams?.emotionTags ?? true,
    mimoModel: profile.mimoTtsParams?.model ?? DEFAULT_MIMO_TTS_MODEL,
    mimoStyleInstruction: profile.mimoTtsParams?.styleInstruction ?? '',
    mimoEmotionTags: profile.mimoTtsParams?.emotionTags ?? true,
    minimaxModel: profile.minimaxParams?.model ?? 'speech-02-hd',
    minimaxSampleRate: String(profile.minimaxParams?.sampleRate ?? 32000),
    minimaxBitrate: String(profile.minimaxParams?.bitrate ?? 128000),
    minimaxLanguageBoost: profile.minimaxParams?.languageBoost ?? '',
    gptTextLang: profile.gptsovitsParams?.textLang ?? 'zh',
    gptPromptLang: profile.gptsovitsParams?.promptLang ?? 'zh',
    gptRefAudioPath: profile.gptsovitsParams?.refAudioPath ?? '',
    gptPromptText: profile.gptsovitsParams?.promptText ?? '',
    gptTopK: String(profile.gptsovitsParams?.topK ?? 5),
    gptTopP: String(profile.gptsovitsParams?.topP ?? 1),
    gptTemperature: String(profile.gptsovitsParams?.temperature ?? 1),
    gptTextSplitMethod: profile.gptsovitsParams?.textSplitMethod ?? 'cut5',
  };
}

function isMimoPresetVoice(voiceId: string): boolean {
  return (MIMO_TTS_PRESET_VOICES as readonly string[]).includes(voiceId);
}

function handleProfileBackendChange(nextBackend: TtsBackendType): void {
  const draft = profileDraft.value;
  if (!draft || draft.backendType === nextBackend) return;
  draft.backendType = nextBackend;
  draft.defaultVoiceId = '';
  draft.narratorVoiceId = '';
  const matched = ttsConnections.value.find((conn) => conn.type === nextBackend);
  draft.connectionId = matched?.id ?? '';
  if (nextBackend === 'gptsovits' && draft.format !== 'wav' && draft.format !== 'ogg') {
    draft.format = 'wav';
  }
  if (nextBackend === 'mimo_tts' && draft.format !== 'mp3' && draft.format !== 'wav') {
    draft.format = 'mp3';
  }
  if (nextBackend === 'openai_tts') {
    draft.defaultVoiceId = 'alloy';
  } else if (nextBackend === 'mimo_tts' && draft.mimoModel === 'mimo-v2.5-tts') {
    draft.defaultVoiceId = 'mimo_default';
  }
}

function handleMimoModelChange(nextModel: MimoTtsModel): void {
  const draft = profileDraft.value;
  if (!draft || draft.mimoModel === nextModel) return;
  draft.mimoModel = nextModel;
  const trimmedVoice = draft.defaultVoiceId.trim();
  const trimmedNarrator = draft.narratorVoiceId.trim();
  if (nextModel === 'mimo-v2.5-tts-voicedesign') {
    if (isMimoPresetVoice(trimmedVoice)) {
      draft.defaultVoiceId = '';
    }
    if (isMimoPresetVoice(trimmedNarrator)) {
      draft.narratorVoiceId = '';
    }
  } else if (nextModel === 'mimo-v2.5-tts') {
    if (!trimmedVoice || !isMimoPresetVoice(trimmedVoice)) {
      draft.defaultVoiceId = 'mimo_default';
    }
    if (trimmedNarrator && !isMimoPresetVoice(trimmedNarrator)) {
      draft.narratorVoiceId = '';
    }
  }
}

const availableAudioFormatOptions = computed<InkSelectOption<AudioFormat>[]>(() => {
  if (profileDraft.value?.backendType === 'mimo_tts') {
    return AUDIO_FORMAT_OPTIONS.filter((opt) => opt.value === 'mp3' || opt.value === 'wav');
  }
  return AUDIO_FORMAT_OPTIONS;
});

function cancelProfileEdit(): void {
  profileAdvancedOpen.value = false;
  profileDraft.value = null;
}

function parseClampedNumber(raw: string, fallback: number, min: number, max: number): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
}

function parsePositiveInt(raw: string, fallback: number): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.round(parsed);
}

function buildProfileFromDraft(draft: TtsProfileDraft): TtsProfile {
  const speed = parseClampedNumber(draft.speed, 1, 0.5, 2);
  const volume = parseClampedNumber(draft.volume, 1, 0.1, 2);
  const pitch = parseClampedNumber(draft.pitch, 0, -12, 12);
  const narratorVoiceId = draft.narratorVoiceId.trim();

  const format: AudioFormat =
    draft.backendType === 'mimo_tts' && draft.format !== 'mp3' && draft.format !== 'wav'
      ? 'mp3'
      : draft.format;

  const base: TtsProfile = {
    id: draft.id,
    name: draft.name.trim() || `未命名 ${formatTtsBackendLabel(draft.backendType)} 方案`,
    backendType: draft.backendType,
    connectionId: draft.connectionId,
    defaultVoiceId: draft.defaultVoiceId.trim(),
    ...(narratorVoiceId ? { narratorVoiceId } : {}),
    format,
    speed,
    volume,
    pitch,
  };

  if (draft.backendType === 'openai_tts') {
    const instructions = draft.openaiInstructions.trim();
    const extraBodyJson = draft.openaiExtraBodyJson.trim();
    base.openaiTtsParams = {
      model: draft.openaiModel.trim() || 'gpt-4o-mini-tts',
      ...(instructions ? { instructions } : {}),
      ...(extraBodyJson ? { extraBodyJson } : {}),
    };
  } else if (draft.backendType === 'fish_audio') {
    base.fishAudioParams = {
      model: draft.fishModel,
      latency: draft.fishLatency,
      normalize: draft.fishNormalize,
      emotionTags: draft.fishEmotionTags,
    };
  } else if (draft.backendType === 'mimo_tts') {
    const styleInstruction = draft.mimoStyleInstruction.trim();
    base.mimoTtsParams = {
      model: draft.mimoModel,
      ...(styleInstruction ? { styleInstruction } : {}),
      emotionTags: draft.mimoEmotionTags,
    };
  } else if (draft.backendType === 'minimax') {
    const languageBoost = draft.minimaxLanguageBoost.trim();
    base.minimaxParams = {
      model: draft.minimaxModel.trim() || 'speech-02-hd',
      sampleRate: parsePositiveInt(draft.minimaxSampleRate, 32000),
      bitrate: parsePositiveInt(draft.minimaxBitrate, 128000),
      ...(languageBoost ? { languageBoost } : {}),
    };
  } else {
    const splitMethod = draft.gptTextSplitMethod.trim();
    base.gptsovitsParams = {
      textLang: draft.gptTextLang.trim() || 'zh',
      promptLang: draft.gptPromptLang.trim() || 'zh',
      refAudioPath: draft.gptRefAudioPath.trim(),
      promptText: draft.gptPromptText.trim(),
      topK: parsePositiveInt(draft.gptTopK, 5),
      topP: parseClampedNumber(draft.gptTopP, 1, 0, 1),
      temperature: Math.max(0, Number(draft.gptTemperature) || 1),
      ...(splitMethod ? { textSplitMethod: splitMethod } : {}),
    };
  }

  return base;
}

function saveProfileDraft(): void {
  const draft = profileDraft.value;
  if (!draft) return;
  if (draft.backendType === 'openai_tts' && draft.openaiExtraBodyJson.trim()) {
    try {
      parseOpenAiExtraBody(draft.openaiExtraBodyJson.trim());
    } catch (error) {
      profileAdvancedOpen.value = true;
      toast.error(error instanceof Error ? error.message : 'extraBodyJson 必须为合法 JSON 对象');
      return;
    }
  }
  const next = buildProfileFromDraft(draft);

  if (!settings.ttsProfiles) {
    settings.ttsProfiles = [];
  }
  const idx = settings.ttsProfiles.findIndex((p) => p.id === next.id);
  const previous = idx >= 0 ? JSON.parse(JSON.stringify(settings.ttsProfiles[idx])) : null;
  const previousActiveId = settings.activeTtsProfileId;

  if (idx >= 0) {
    settings.ttsProfiles.splice(idx, 1, next);
  } else {
    settings.ttsProfiles.push(next);
  }
  if (!settings.activeTtsProfileId) {
    settings.activeTtsProfileId = next.id;
  }

  if (!persistSettings(toast)) {
    if (previous && idx >= 0) {
      settings.ttsProfiles.splice(idx, 1, previous);
    } else if (idx === -1) {
      const addedIdx = settings.ttsProfiles.findIndex((p) => p.id === next.id);
      if (addedIdx >= 0) settings.ttsProfiles.splice(addedIdx, 1);
    }
    settings.activeTtsProfileId = previousActiveId;
    profileAdvancedOpen.value = true;
    return;
  }

  toast.success(`已保存语音方案「${next.name}」`);
  profileDraft.value = null;
}

function setDefaultProfile(profile: TtsProfile): void {
  if (settings.activeTtsProfileId === profile.id) return;
  if (updateGlobalSetting('activeTtsProfileId', profile.id)) {
    toast.success(`已设「${profile.name}」为默认语音方案`);
  }
}

async function deleteProfile(profile: TtsProfile): Promise<void> {
  const accepted = await confirm({
    title: '删除语音方案',
    message: `确定删除语音方案「${profile.name}」吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  const list = settings.ttsProfiles ?? [];
  const idx = list.findIndex((p) => p.id === profile.id);
  if (idx < 0) return;

  const removed = list[idx]!;
  const previousActiveId = settings.activeTtsProfileId;
  list.splice(idx, 1);
  if (settings.activeTtsProfileId === profile.id) {
    settings.activeTtsProfileId = list[0]?.id ?? '';
  }

  if (!persistSettings(toast)) {
    list.splice(idx, 0, removed);
    settings.activeTtsProfileId = previousActiveId;
    return;
  }

  if (profileDraft.value?.id === profile.id) {
    profileDraft.value = null;
  }
  toast.success(`已删除语音方案「${profile.name}」`);
}

async function handlePreviewProfile(profileId: string): Promise<void> {
  if (previewingProfileId.value) return;
  previewingProfileId.value = profileId;
  try {
    const result = await previewVoiceSample({ profileId });
    toast.success(`试听开始（合成耗时 ${result.elapsedMs}ms）`);
  } catch (error) {
    if (!(error instanceof Error && error.name === 'AbortError')) {
      toast.error(`试听失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (previewingProfileId.value === profileId) {
      previewingProfileId.value = null;
    }
  }
}

function gotoConnectionsTab(): void {
  profileAdvancedOpen.value = false;
  profileDraft.value = null;
  navigateSettings('connections', 'tts');
}

// ============================================================================
// 2. Reading & Director Strategy
// ============================================================================

const directorExtraRulesText = ref(settings.ttsDirectorExtraRules ?? '');
const playbackTuningOpen = ref(false);
const chatOverridesOpen = ref(false);

const activeChatVoiceOverrideCount = computed(() => {
  let count = 0;
  if (chatSettings.ttsReadingModeOverride !== undefined) count += 1;
  if (chatSettings.ttsScriptModeOverride !== undefined) count += 1;
  if (chatSettings.autoTtsOverride !== undefined) count += 1;
  return count;
});

const playbackTuningSummary = computed(() => {
  const rate = settings.ttsPlaybackRate ?? 1;
  const prefetch = settings.ttsPrefetchCount ?? 1;
  const hasExtra = Boolean((settings.ttsDirectorExtraRules ?? '').trim());
  return `${rate}x · 预取 ${prefetch} 句${hasExtra ? ' · 含附加规则' : ''}`;
});

function overrideToTriState(value: boolean | undefined): TriState {
  if (value === true) return 'on';
  if (value === false) return 'off';
  return 'inherit';
}

function handleTtsEnabledChange(checked: boolean): void {
  if (!updateGlobalSetting('ttsEnabled', checked)) return;
  if (!checked) {
    cancelVoiceTasks();
  }
}

function handleReadingModeChange(mode: TtsReadingMode): void {
  updateGlobalSetting('ttsReadingMode', mode);
}

async function handleChatReadingModeOverride(next: ReadingModeOverride): Promise<void> {
  await commitChatOverrides(
    { ttsReadingModeOverride: next === 'inherit' ? undefined : next },
    toast,
  );
}

function handleScriptModeChange(mode: TtsScriptMode): void {
  updateGlobalSetting('ttsScriptMode', mode);
}

async function handleChatScriptModeOverride(next: ScriptModeOverride): Promise<void> {
  await commitChatOverrides(
    { ttsScriptModeOverride: next === 'inherit' ? undefined : next },
    toast,
  );
}

function handleVoiceLlmChange(value: string | number): void {
  updateGlobalSetting('voiceLlmConnectionId', String(value));
}

function saveDirectorExtraRules(): void {
  const next = directorExtraRulesText.value;
  if (next === (settings.ttsDirectorExtraRules ?? '')) return;
  if (updateGlobalSetting('ttsDirectorExtraRules', next)) {
    toast.success('已保存附加导演规则');
  } else {
    directorExtraRulesText.value = settings.ttsDirectorExtraRules ?? '';
  }
}

function handleAutoPlayGlobalChange(checked: boolean): void {
  updateGlobalSetting('ttsAutoPlayOnAssistantMessage', checked);
}

async function handleAutoPlayOverride(state: TriState): Promise<void> {
  await commitChatOverrides(
    { autoTtsOverride: state === 'inherit' ? undefined : state === 'on' },
    toast,
  );
}

function handleAutoContinueChange(checked: boolean): void {
  updateGlobalSetting('ttsAutoContinueNextFloor', checked);
}

function handlePlaybackRateChange(rate: number): void {
  if (updateGlobalSetting('ttsPlaybackRate', rate)) {
    setPlaybackRate(rate);
  }
}

function handlePrefetchCountChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const next = Math.max(0, Math.min(4, Math.round(Number(input.value) || 0)));
  if (!updateGlobalSetting('ttsPrefetchCount', next)) {
    input.value = String(settings.ttsPrefetchCount ?? 1);
  }
}

// ============================================================================
// 3. Audio Storage & Cache Management
// ============================================================================

const cacheStats = ref<{ count: number; totalBytes: number }>({ count: 0, totalBytes: 0 });
const cacheStatsLoading = ref(false);
const cacheClearing = ref(false);

const formattedCacheSize = computed(() => {
  const bytes = cacheStats.value.totalBytes;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
});

async function refreshCacheStats(): Promise<void> {
  cacheStatsLoading.value = true;
  try {
    cacheStats.value = await getAudioCacheStats();
  } catch (error) {
    toast.error(`读取缓存统计失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    cacheStatsLoading.value = false;
  }
}

function handleStoragePolicyChange(policy: AudioStoragePolicy): void {
  updateGlobalSetting('ttsStoragePolicy', policy);
}

async function handleCacheLimitChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const next = Math.max(20, Math.min(1024, Math.round(Number(input.value) || 200)));
  if (!updateGlobalSetting('ttsCacheLimitMb', next)) {
    input.value = String(settings.ttsCacheLimitMb ?? 200);
    return;
  }
  try {
    await pruneAudioCache(next);
    await refreshCacheStats();
  } catch (error) {
    toast.error(`裁剪音频缓存失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleClearAudioCache(keepStarred: boolean): Promise<void> {
  const accepted = await confirm({
    title: keepStarred ? '清空非星标音频缓存' : '清空全部音频缓存',
    message: keepStarred
      ? '将清除本机 IndexedDB 中未星标的临时语音缓存，已落盘至酒馆服务端的音频不受影响。'
      : '将清除本机 IndexedDB 中全部语音缓存，下次播放缓存音频时会自动重新合成。',
    confirmText: '确认清空',
    danger: !keepStarred,
  });
  if (!accepted) return;

  cacheClearing.value = true;
  try {
    const removed = await clearAudioCache({ keepStarred });
    await refreshCacheStats();
    toast.success(`已清理 ${removed} 条本机音频缓存`);
  } catch (error) {
    toast.error(`清理音频缓存失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    cacheClearing.value = false;
  }
}

onMounted(() => {
  directorExtraRulesText.value = settings.ttsDirectorExtraRules ?? '';
  void refreshCacheStats();
});
</script>

<template>
  <div class="ink-page" data-ink-page="voice">
    <!-- ================================================================== -->
    <!-- Sub-page: TTS Profile Editor                                       -->
    <!-- ================================================================== -->
    <InkSubPage
      v-if="profileDraft"
      subtitle="语音配音 · 语音方案"
      :title="profileDraft.isNew ? '新建语音方案' : '编辑语音方案'"
      data-ink-editor="tts-profile"
      @back="cancelProfileEdit"
    >
      <template v-if="!profileDraft.isNew" #actions>
        <InkButton
          variant="secondary"
          size="sm"
          :loading="previewingProfileId === profileDraft.id"
          data-ink-action="preview-editing-tts-profile"
          @click="handlePreviewProfile(profileDraft.id)"
        >
          <SvgIcon name="play" :size="13" />
          <span>试听此方案</span>
        </InkButton>
      </template>

      <div class="ink-field">
        <span class="ink-field-label">TTS 后端类型</span>
        <div class="ink-segmented" role="radiogroup" aria-label="语音方案后端类型">
          <button
            v-for="backend in TTS_BACKEND_TYPES"
            :key="backend"
            type="button"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': profileDraft.backendType === backend }"
            :data-ink-tts-profile-backend="backend"
            @click="handleProfileBackendChange(backend)"
          >
            {{ formatTtsBackendLabel(backend) }}
          </button>
        </div>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="profileDraft.name"
          label="方案名称"
          placeholder="例如：日常中文配音 / Fish 角色声线"
          data-ink-input="tts-profile-name"
        />

        <div class="ink-field">
          <InkSelect
            :model-value="profileDraft.connectionId"
            :options="matchingConnectionOptions"
            label="绑定语音连接（仅显示同类型渠道）"
            placeholder="选择语音连接..."
            data-ink-select="tts-profile-connection"
            @update:model-value="(val) => { if (profileDraft) profileDraft.connectionId = String(val); }"
          />
          <div v-if="matchingConnectionOptions.length <= 1" class="ink-voice-conn-hint">
            <span class="ink-field-hint">
              尚未添加 {{ formatTtsBackendLabel(profileDraft.backendType) }} 连接。
            </span>
            <InkButton variant="ghost" size="sm" @click="gotoConnectionsTab">
              前往配置连接
            </InkButton>
          </div>
        </div>
      </div>

      <div class="ink-field">
        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="profileDraft.defaultVoiceId"
            label="默认角色音色 ID"
            :placeholder="
              profileDraft.backendType === 'openai_tts'
                ? 'alloy / coral / nova'
                : profileDraft.backendType === 'fish_audio'
                  ? 'Fish reference_id'
                  : profileDraft.backendType === 'mimo_tts'
                    ? profileDraft.mimoModel === 'mimo-v2.5-tts-voicedesign'
                      ? '自然语言音色描述（如：低沉沉稳的青年男声）'
                      : 'mimo_default / 冰糖 / 茉莉 / 苏打 / 白桦 / Mia / Chloe / Milo / Dean'
                    : profileDraft.backendType === 'minimax'
                      ? 'MiniMax voice_id'
                      : '可选标签（GPT-SoVITS 以参考音频为准）'
            "
            data-ink-input="tts-profile-default-voice"
          />
          <InkInput
            v-model="profileDraft.narratorVoiceId"
            label="旁白音色 ID（可选）"
            placeholder="留空则回退默认音色"
            data-ink-input="tts-profile-narrator-voice"
          />
        </div>
        <span class="ink-field-hint" data-ink-tts-voice-id-hint>
          {{
            profileDraft.backendType === 'gptsovits'
              ? 'GPT-SoVITS 实际以参考音频路径为准，以上音色 ID 仅作标识；如需区分不同角色声线，请在「角色」页为角色单独配置参考音频。'
              : '音色生效顺序：旁白使用「旁白音色 ID」（留空时回退默认音色）；角色对话与内心独白优先使用「角色」页绑定的专属音色，未单独配置的角色回退使用「默认角色音色 ID」。'
          }}
        </span>
      </div>

      <!-- Backend Core Parameters -->
      <div class="ink-editor-subblock" :data-ink-tts-params="profileDraft.backendType">
        <h5 class="ink-editor-subtitle">
          {{ formatTtsBackendLabel(profileDraft.backendType) }} 核心参数
        </h5>

        <!-- OpenAI TTS Core -->
        <template v-if="profileDraft.backendType === 'openai_tts'">
          <InkInput
            v-model="profileDraft.openaiModel"
            label="模型名称"
            placeholder="gpt-4o-mini-tts / tts-1 / tts-1-hd"
            data-ink-input="tts-openai-model"
          />
          <InkTextarea
            v-model="profileDraft.openaiInstructions"
            label="默认表演指令 instructions（可选）"
            :rows="2"
            placeholder="例如：自然克制的中文播音腔，情感贴合剧情氛围"
            data-ink-input="tts-openai-instructions"
          />
        </template>

        <!-- Fish Audio Core -->
        <template v-else-if="profileDraft.backendType === 'fish_audio'">
          <InkSelect
            :model-value="profileDraft.fishModel"
            :options="FISH_AUDIO_MODEL_OPTIONS"
            label="模型标识"
            data-ink-select="tts-fish-model"
            @update:model-value="(val) => { if (profileDraft) profileDraft.fishModel = val as FishAudioModel; }"
          />
        </template>

        <!-- MiMo TTS Core -->
        <template v-else-if="profileDraft.backendType === 'mimo_tts'">
          <InkSelect
            :model-value="profileDraft.mimoModel"
            :options="MIMO_TTS_MODEL_OPTIONS"
            label="模型标识"
            data-ink-select="tts-mimo-model"
            @update:model-value="(val) => handleMimoModelChange(val as MimoTtsModel)"
          />
          <InkTextarea
            v-model="profileDraft.mimoStyleInstruction"
            :label="
              profileDraft.mimoModel === 'mimo-v2.5-tts-voicedesign'
                ? '默认音色与风格描述（必填或由音色栏填写）'
                : '默认风格与语气指令（可选）'
            "
            :rows="2"
            :placeholder="
              profileDraft.mimoModel === 'mimo-v2.5-tts-voicedesign'
                ? '例如：温柔克制的青年女声，语速偏慢，带淡淡气声'
                : '例如：克制温柔的叙事语气，语速自然平稳'
            "
            data-ink-input="tts-mimo-style"
          />
        </template>

        <!-- MiniMax Core -->
        <template v-else-if="profileDraft.backendType === 'minimax'">
          <InkInput
            v-model="profileDraft.minimaxModel"
            label="模型名称"
            placeholder="speech-02-hd / speech-02-turbo / speech-2.8-hd"
            data-ink-input="tts-minimax-model"
          />
        </template>

        <!-- GPT-SoVITS Core -->
        <template v-else>
          <div class="ink-editor-grid ink-editor-grid--2">
            <InkInput
              v-model="profileDraft.gptTextLang"
              label="合成文本语种 (textLang)"
              placeholder="zh / ja / en / auto"
              data-ink-input="tts-gptsovits-text-lang"
            />
            <InkInput
              v-model="profileDraft.gptPromptLang"
              label="参考音频语种 (promptLang)"
              placeholder="zh / ja / en"
              data-ink-input="tts-gptsovits-prompt-lang"
            />
          </div>
          <InkInput
            v-model="profileDraft.gptRefAudioPath"
            label="默认参考音频路径 (refAudioPath)"
            placeholder="例如：/path/to/ref_neutral.wav（GPT-SoVITS 服务端路径）"
            data-ink-input="tts-gptsovits-ref-audio"
          />
          <InkTextarea
            v-model="profileDraft.gptPromptText"
            label="默认参考文本 (promptText)"
            :rows="2"
            placeholder="参考音频对应的逐字台词文本"
            data-ink-input="tts-gptsovits-prompt-text"
          />
        </template>
      </div>

      <!-- Collapsible Advanced Audio & Backend Parameters -->
      <div class="ink-advanced-box" data-ink-tts-profile-advanced>
        <button
          type="button"
          class="ink-advanced-trigger"
          :aria-expanded="profileAdvancedOpen ? 'true' : 'false'"
          data-ink-action="toggle-tts-profile-advanced"
          @click="profileAdvancedOpen = !profileAdvancedOpen"
        >
          <span class="ink-advanced-trigger-main">
            <span>{{ profileAdvancedSummary }}</span>
          </span>
          <SvgIcon
            name="chevron-down"
            :size="15"
            class="ink-collapse-chevron"
            :class="{ 'ink-collapse-chevron--open': profileAdvancedOpen }"
          />
        </button>

        <div v-if="profileAdvancedOpen" class="ink-advanced-body">
          <div class="ink-editor-grid ink-editor-grid--2">
            <InkSelect
              :model-value="profileDraft.format"
              :options="availableAudioFormatOptions"
              label="音频格式"
              data-ink-select="tts-profile-format"
              @update:model-value="(val) => { if (profileDraft) profileDraft.format = val as AudioFormat; }"
            />
            <InkInput
              v-model="profileDraft.speed"
              type="number"
              label="语速 (0.5 – 2.0)"
              :min="0.5"
              :max="2"
              step="0.05"
              data-ink-input="tts-profile-speed"
            />
          </div>

          <div class="ink-editor-grid ink-editor-grid--2">
            <InkInput
              v-model="profileDraft.volume"
              type="number"
              label="音量 (0.1 – 2.0)"
              :min="0.1"
              :max="2"
              step="0.1"
              data-ink-input="tts-profile-volume"
            />
            <InkInput
              v-model="profileDraft.pitch"
              type="number"
              label="音调 (-12 – 12)"
              :min="-12"
              :max="12"
              step="1"
              data-ink-input="tts-profile-pitch"
            />
          </div>

          <!-- OpenAI TTS Advanced -->
          <template v-if="profileDraft.backendType === 'openai_tts'">
            <InkTextarea
              v-model="profileDraft.openaiExtraBodyJson"
              label="额外 JSON 参数 extraBodyJson（可选）"
              :rows="3"
              monospace
              placeholder='{"custom_param": true}'
              hint="必须是合法 JSON 对象；核心字段由方案自动填充"
              data-ink-input="tts-openai-extra"
            />
          </template>

          <!-- Fish Audio Advanced -->
          <template v-else-if="profileDraft.backendType === 'fish_audio'">
            <div class="ink-field">
              <span class="ink-field-label">延迟策略 (latency)</span>
              <div class="ink-segmented" role="radiogroup" aria-label="Fish Audio 延迟策略">
                <button
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': profileDraft.fishLatency === 'normal' }"
                  data-ink-fish-latency="normal"
                  @click="profileDraft.fishLatency = 'normal'"
                >
                  normal（高质量）
                </button>
                <button
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': profileDraft.fishLatency === 'balanced' }"
                  data-ink-fish-latency="balanced"
                  @click="profileDraft.fishLatency = 'balanced'"
                >
                  balanced（低延迟）
                </button>
              </div>
            </div>
            <div class="ink-editor-grid ink-editor-grid--2">
              <InkSwitch
                v-model="profileDraft.fishNormalize"
                label="启用文本标准化 (normalize)"
                data-ink-switch="tts-fish-normalize"
              />
              <InkSwitch
                v-model="profileDraft.fishEmotionTags"
                label="自动注入表现控制标签 (emotionTags)"
                data-ink-switch="tts-fish-emotion-tags"
              />
            </div>
          </template>

          <!-- MiMo TTS Advanced -->
          <template v-else-if="profileDraft.backendType === 'mimo_tts'">
            <InkSwitch
              v-model="profileDraft.mimoEmotionTags"
              label="自动注入表现控制标签 (emotionTags)"
              data-ink-switch="tts-mimo-emotion-tags"
            />
          </template>

          <!-- MiniMax Advanced -->
          <template v-else-if="profileDraft.backendType === 'minimax'">
            <InkInput
              v-model="profileDraft.minimaxLanguageBoost"
              label="语言增强 languageBoost（可选）"
              placeholder="例如：Chinese / Japanese / auto"
              data-ink-input="tts-minimax-lang"
            />
            <div class="ink-editor-grid ink-editor-grid--2">
              <InkInput
                v-model="profileDraft.minimaxSampleRate"
                type="number"
                label="采样率 (Hz)"
                :min="8000"
                :max="48000"
                step="1000"
                data-ink-input="tts-minimax-sample-rate"
              />
              <InkInput
                v-model="profileDraft.minimaxBitrate"
                type="number"
                label="比特率 (bps)"
                :min="32000"
                :max="320000"
                step="32000"
                data-ink-input="tts-minimax-bitrate"
              />
            </div>
          </template>

          <!-- GPT-SoVITS Advanced -->
          <template v-else>
            <div class="ink-editor-grid ink-editor-grid--2">
              <InkInput
                v-model="profileDraft.gptTopK"
                type="number"
                label="topK"
                :min="1"
                :max="100"
                step="1"
                data-ink-input="tts-gptsovits-top-k"
              />
              <InkInput
                v-model="profileDraft.gptTopP"
                type="number"
                label="topP (0 – 1)"
                :min="0"
                :max="1"
                step="0.05"
                data-ink-input="tts-gptsovits-top-p"
              />
            </div>
            <div class="ink-editor-grid ink-editor-grid--2">
              <InkInput
                v-model="profileDraft.gptTemperature"
                type="number"
                label="temperature"
                :min="0"
                :max="2"
                step="0.05"
                data-ink-input="tts-gptsovits-temp"
              />
              <InkInput
                v-model="profileDraft.gptTextSplitMethod"
                label="切句方式 (textSplitMethod)"
                placeholder="cut5"
                data-ink-input="tts-gptsovits-split"
              />
            </div>
          </template>
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="cancelProfileEdit">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          data-ink-action="save-tts-profile"
          @click="saveProfileDraft"
        >
          保存方案
        </InkButton>
      </template>
    </InkSubPage>

    <!-- ================================================================== -->
    <!-- Main View                                                          -->
    <!-- ================================================================== -->
    <template v-else>
      <header class="ink-page-header">
        <div class="ink-page-heading">
          <h2 class="ink-page-title">语音配音</h2>
        </div>
        <div class="ink-page-actions">
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="add-tts-profile"
            @click="startCreateProfile"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新建方案</span>
          </InkButton>
        </div>
      </header>

      <!-- 3-Segment Sub-Navigation Synced with uiState.voiceSubTab -->
      <div
        class="ink-hub-subnav"
        role="tablist"
        aria-label="语音配音分段"
        data-ink-hub-subnav="voice"
      >
        <button
          v-for="tab in VOICE_SUB_TABS"
          :key="tab.id"
          type="button"
          role="tab"
          class="ink-hub-subnav-btn"
          :class="{ 'ink-hub-subnav-btn--active': uiState.voiceSubTab === tab.id }"
          :aria-selected="uiState.voiceSubTab === tab.id ? 'true' : 'false'"
          :data-ink-voice-subtab="tab.id"
          @click="uiState.voiceSubTab = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span
            v-if="tab.id === 'profiles' && ttsProfiles.length > 0"
            class="ink-hub-subnav-badge"
          >
            {{ ttsProfiles.length }}
          </span>
          <span
            v-else-if="tab.id === 'strategy' && activeChatVoiceOverrideCount > 0"
            class="ink-hub-subnav-badge"
          >
            {{ activeChatVoiceOverrideCount }}
          </span>
        </button>
      </div>

      <!-- 1. TTS Profiles -->
      <section
        v-if="uiState.voiceSubTab === 'profiles'"
        class="ink-section ink-section--flush"
        data-ink-section="tts-profiles"
      >
        <InkEmptyState
          v-if="ttsProfiles.length === 0"
          compact
          icon="headphones"
          title="暂无语音方案"
          description="先在「连接管理」添加语音 TTS 渠道，再在此新建语音方案并设为默认。"
        >
          <InkButton variant="primary" size="sm" @click="startCreateProfile">
            <SvgIcon name="plus" :size="14" />
            <span>新建方案</span>
          </InkButton>
        </InkEmptyState>

        <div v-else class="ink-list">
          <div
            v-for="profile in ttsProfiles"
            :key="profile.id"
            class="ink-list-row"
            :data-ink-tts-profile-id="profile.id"
          >
            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">{{ profile.name }}</span>
                <span
                  v-if="settings.activeTtsProfileId === profile.id"
                  class="ink-badge ink-badge--accent"
                  data-ink-default-tts-badge
                >
                  默认方案
                </span>
                <span class="ink-meta-tag">
                  {{ formatTtsBackendLabel(profile.backendType) }}
                </span>
                <span class="ink-meta-tag ink-meta-tag--mono">
                  {{ profile.format.toUpperCase() }}
                </span>
              </div>
              <div class="ink-list-meta">
                <span>连接：{{ connectionNameById(profile.connectionId) }}</span>
                <span class="ink-list-mono">{{ profileModelSummary(profile) }}</span>
                <span v-if="profile.defaultVoiceId">音色：{{ profile.defaultVoiceId }}</span>
                <span>语速 {{ profile.speed }}x</span>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                v-if="settings.activeTtsProfileId !== profile.id"
                variant="ghost"
                size="sm"
                data-ink-action="set-default-tts-profile"
                @click="setDefaultProfile(profile)"
              >
                <SvgIcon name="check" :size="13" />
                <span>设为默认</span>
              </InkButton>
              <InkButton
                variant="secondary"
                size="sm"
                :loading="previewingProfileId === profile.id"
                data-ink-action="preview-tts-profile"
                @click="handlePreviewProfile(profile.id)"
              >
                <SvgIcon name="play" :size="13" />
                <span>试听</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="edit-tts-profile"
                @click="startEditProfile(profile)"
              >
                <SvgIcon name="edit" :size="13" />
                <span>编辑</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="delete-tts-profile"
                @click="deleteProfile(profile)"
              >
                <SvgIcon name="trash" :size="13" />
                <span>删除</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Reading & Director Strategy -->
      <section
        v-else-if="uiState.voiceSubTab === 'strategy'"
        class="ink-settings-view-stack"
        data-ink-section="tts-strategy"
      >
        <!-- Card Group 1: Global Reading & Director -->
        <div class="ink-card-group-block">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">全局朗读与导演</h3>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <InkSwitch
                :model-value="settings.ttsEnabled ?? true"
                label="全局启用语音配音"
                description="关闭后隐藏楼层配音按钮并暂停自动朗读"
                data-ink-switch="tts-enabled"
                @update:model-value="handleTtsEnabledChange"
              />
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">朗读模式</span>
                <span class="ink-setting-desc">有声剧读全文；GAL 模式仅朗读角色对白</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="朗读模式">
                <button
                  v-for="item in READING_MODE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      (settings.ttsReadingMode ?? 'audiobook') === item.value,
                  }"
                  :data-ink-tts-reading-mode="item.value"
                  @click="handleReadingModeChange(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">剧本切分模式</span>
                <span class="ink-setting-desc">极速规则零费秒播；LLM 导演智能辨人与情绪标注</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="剧本切分模式">
                <button
                  v-for="item in SCRIPT_MODE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active': (settings.ttsScriptMode ?? 'rule') === item.value,
                  }"
                  :data-ink-tts-script-mode="item.value"
                  @click="handleScriptModeChange(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row ink-setting-row--stack">
              <InkSelect
                :model-value="settings.voiceLlmConnectionId ?? ''"
                :options="voiceLlmConnectionOptions"
                label="语音导演 LLM"
                hint="默认跟随生图提示词 LLM；可单独指定更轻快低价的模型用于语音分句与情绪导演"
                data-ink-select="voice-llm"
                @update:model-value="handleVoiceLlmChange"
              />
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="Boolean(settings.ttsAutoPlayOnAssistantMessage)"
                label="AI 回复后自动朗读"
                description="仅对已生成配音剧本的楼层生效，未生成剧本的楼层不会自动拆句"
                data-ink-switch="tts-auto-play"
                @update:model-value="handleAutoPlayGlobalChange"
              />
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="Boolean(settings.ttsAutoContinueNextFloor)"
                label="自动连播下一楼"
                description="当前楼层播完后顺延朗读后续已准备剧本的楼层，遇到未生成剧本的楼层时自动停止"
                data-ink-switch="tts-auto-continue"
                @update:model-value="handleAutoContinueChange"
              />
            </div>
          </div>
        </div>

        <!-- Card Group 2: Playback Tuning & Director Extra Rules (Collapsible) -->
        <div class="ink-advanced-box" data-ink-voice-tuning>
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="playbackTuningOpen ? 'true' : 'false'"
            data-ink-action="toggle-voice-tuning"
            @click="playbackTuningOpen = !playbackTuningOpen"
          >
            <span class="ink-advanced-trigger-main">
              <span>播放微调与附加规则</span>
              <span class="ink-advanced-summary">{{ playbackTuningSummary }}</span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': playbackTuningOpen }"
            />
          </button>

          <div v-if="playbackTuningOpen" class="ink-advanced-body">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">默认播放倍速</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="默认播放倍速">
                <button
                  v-for="rate in PLAYBACK_RATE_OPTIONS"
                  :key="rate"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active': (settings.ttsPlaybackRate ?? 1) === rate,
                  }"
                  :data-ink-tts-rate="rate"
                  @click="handlePlaybackRateChange(rate)"
                >
                  {{ rate }}x
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">预取句数</span>
                <span class="ink-setting-desc">播放当前句时提前合成后续句子，减少停顿</span>
              </div>
              <div class="ink-range-wrap">
                <input
                  type="range"
                  class="ink-range"
                  min="0"
                  max="4"
                  step="1"
                  :value="settings.ttsPrefetchCount ?? 1"
                  aria-label="预取句数"
                  data-ink-range="tts-prefetch"
                  @input="handlePrefetchCountChange"
                />
                <span class="ink-range-value">{{ settings.ttsPrefetchCount ?? 1 }} 句</span>
              </div>
            </div>

            <div class="ink-voice-director-rules">
              <InkTextarea
                v-model="directorExtraRulesText"
                label="附加语音导演规则（可选）"
                :rows="2"
                placeholder="例如：旁白保持冷静克制；双引号外括号内心声统一标为 thought"
                data-ink-input="tts-director-extra-rules"
                @blur="saveDirectorExtraRules"
              />
              <div class="ink-voice-rules-actions">
                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="save-director-extra-rules"
                  @click="saveDirectorExtraRules"
                >
                  保存附加规则
                </InkButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Group 3: Per-Chat Voice Overrides (Collapsible) -->
        <div class="ink-advanced-box" data-ink-voice-chat-overrides>
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="chatOverridesOpen ? 'true' : 'false'"
            data-ink-action="toggle-voice-chat-overrides"
            @click="chatOverridesOpen = !chatOverridesOpen"
          >
            <span class="ink-advanced-trigger-main">
              <span>当前聊天覆盖</span>
              <span
                v-if="activeChatVoiceOverrideCount > 0"
                class="ink-meta-tag ink-meta-tag--accent"
              >
                已自定义 {{ activeChatVoiceOverrideCount }} 项
              </span>
              <span v-else class="ink-advanced-summary">全部跟随全局</span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': chatOverridesOpen }"
            />
          </button>

          <div v-if="chatOverridesOpen" class="ink-advanced-body">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 朗读模式</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊朗读模式覆盖">
                <button
                  v-for="item in CHAT_READING_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      (chatSettings.ttsReadingModeOverride ?? 'inherit') === item.value,
                  }"
                  :data-ink-chat-reading-mode="item.value"
                  @click="handleChatReadingModeOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 剧本切分</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊剧本切分覆盖">
                <button
                  v-for="item in CHAT_SCRIPT_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      (chatSettings.ttsScriptModeOverride ?? 'inherit') === item.value,
                  }"
                  :data-ink-chat-script-mode="item.value"
                  @click="handleChatScriptModeOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 自动朗读</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊自动朗读">
                <button
                  v-for="item in TRI_STATE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      overrideToTriState(chatSettings.autoTtsOverride) === item.value,
                  }"
                  :data-ink-auto-tts-override="item.value"
                  @click="handleAutoPlayOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Audio Storage & Cache Management -->
      <section
        v-else
        class="ink-settings-view-stack"
        data-ink-section="tts-storage"
      >
        <div class="ink-card-group-block">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">存储策略与缓存容量上限</h3>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">存储策略</span>
                <span class="ink-setting-desc">
                  智能双层：压缩音频自动落盘酒馆服务端跨端同步，大体积 WAV 走本机缓存
                </span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="音频存储策略">
                <button
                  v-for="item in STORAGE_POLICY_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      (settings.ttsStoragePolicy ?? 'auto') === item.value,
                  }"
                  :data-ink-tts-storage-policy="item.value"
                  @click="handleStoragePolicyChange(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本机缓存容量上限</span>
                <span class="ink-setting-desc">
                  范围 20 – 1024 MB，超出时按 LRU 自动淘汰非星标条目
                </span>
              </div>
              <div class="ink-range-wrap">
                <input
                  type="range"
                  class="ink-range"
                  min="20"
                  max="1024"
                  step="20"
                  :value="settings.ttsCacheLimitMb ?? 200"
                  aria-label="本机缓存容量上限"
                  data-ink-range="tts-cache-limit"
                  @change="handleCacheLimitChange"
                />
                <span class="ink-range-value">{{ settings.ttsCacheLimitMb ?? 200 }} MB</span>
              </div>
            </div>
          </div>
        </div>

        <div class="ink-voice-cache-card" data-ink-audio-cache-stats>
          <div class="ink-voice-cache-meta">
            <span class="ink-voice-cache-title">本机 IndexedDB 音频缓存</span>
            <span class="ink-voice-cache-summary">
              {{ cacheStatsLoading ? '统计中…' : `已缓存 ${cacheStats.count} 条 · ${formattedCacheSize}` }}
            </span>
          </div>
          <div class="ink-page-actions">
            <InkButton
              variant="ghost"
              size="sm"
              :loading="cacheStatsLoading"
              data-ink-action="refresh-audio-cache-stats"
              @click="refreshCacheStats"
            >
              <SvgIcon name="refresh" :size="13" />
              <span>刷新</span>
            </InkButton>
            <InkButton
              variant="secondary"
              size="sm"
              :loading="cacheClearing"
              data-ink-action="clear-unstarred-audio-cache"
              @click="handleClearAudioCache(true)"
            >
              <SvgIcon name="trash" :size="13" />
              <span>清空非星标缓存</span>
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              :loading="cacheClearing"
              data-ink-action="clear-all-audio-cache"
              @click="handleClearAudioCache(false)"
            >
              <SvgIcon name="trash" :size="13" />
              <span>清空全部缓存</span>
            </InkButton>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>
