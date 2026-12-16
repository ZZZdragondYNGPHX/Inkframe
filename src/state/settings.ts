import { parseComfyWorkflowJson } from '../backends/comfyui';
import { normalizeNaiSeed } from '../backends/nai';
import { parseOpenAiExtraBody } from '../backends/openai';
import { ttsEndpoint } from '../backends/tts/types';
import { computed, reactive, ref } from 'vue';
import { createCharacterSnapshot, normalizeCharacterQualifier, resolveEffectiveCharacters } from '../core/charExpand';
import { assertCharacterContentSafe, assertCharacterDraftFields } from '../core/characterImport';
import { createDefaultSettings, resolveLlmPresetForProfile, resolveStyleForProfile } from '../core/presets';
import { isValidCleanTagName } from '../core/textCleaner';
import { AUDIO_FORMATS, FISH_AUDIO_MODELS, MIMO_TTS_MODELS, SPEECH_EMOTIONS, TTS_BACKEND_TYPES, BACKEND_TYPES, NAI_MODEL_IDS, WORKFLOW_MODES,
  type CharacterCard, type InkframeChatMetadata, type InkframeSettings, type LlmConnection } from '../core/types';
import { getChatId, getStContext, tryGetStContext } from '../st/context';
import type { STContext } from '../st/types';
import { assertNoInlineAudio, isServerImagePath } from '../st/files';
import { assertNoSecrets, containsSecretText, deleteSecret, getSecret, getSecretStorageScope, readSecrets, scopedLocalStorageKey, setSecret } from './secrets';
import { imageSecretKey, llmSecretKey, TTS_SECRET_KEY_PREFIX, ttsSecretKey } from './pipelineContract';

type RecordValue = Record<string, unknown>;
function object(value: unknown, label: string): RecordValue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${label} 必须为对象`);
  return value as RecordValue;
}
function pick(value: unknown, keys: string[], label: string): RecordValue {
  const source = object(value, label);
  return Object.fromEntries(keys.filter(key => source[key] !== undefined).map(key => [key, source[key]]));
}
function text(value: unknown, label: string): void { if (typeof value !== 'string') throw new Error(`${label} 必须为字符串`); }
function bool(value: unknown, label: string): void { if (typeof value !== 'boolean') throw new Error(`${label} 必须为布尔值`); }
function oneOf(value: unknown, allowed: readonly unknown[], label: string): void { if (!allowed.includes(value)) throw new Error(`${label} 取值无效`); }
function number(value: unknown, min: number, max: number, label: string, integer = false): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) throw new Error(`${label} 超出范围`);
}
function rows(value: unknown, label: string, parse: (entry: unknown) => RecordValue, nameKey = 'name'): RecordValue[] {
  if (!Array.isArray(value)) throw new Error(`${label} 必须为数组`);
  const ids = new Set<string>();
  return value.map(entry => {
    const row = parse(entry);
    text(row.id, `${label}.id`);
    text(row[nameKey], `${label}.${nameKey}`);
    if (!row.id || ids.has(row.id as string)) throw new Error(`${label} 存在空或重复 id`);
    ids.add(row.id as string);
    return row;
  });
}
function imagePath(row: RecordValue, key: string): void {
  const value = row[key];
  if (value === undefined || (typeof value === 'string' && !value.trim())) { delete row[key]; return; }
  if (typeof value !== 'string' || !isServerImagePath(value)) throw new Error(`${key} 必须为有效的服务端图片路径`);
  assertNoSecrets(value);
}
function optionalText(row: RecordValue, ...keys: string[]): void {
  for (const key of keys) if (row[key] !== undefined) text(row[key], key);
}

function characterVoice(input: unknown): RecordValue {
  const fields = ['voiceId', 'refAudioPath', 'promptText', 'promptLang', 'styleHint'];
  const voice = pick(input, [...fields, 'enabled', 'profileId', 'speed', 'pitch', 'emotionRefs'], 'voice');
  optionalText(voice, ...fields, 'profileId');
  if (voice.enabled !== undefined) bool(voice.enabled, 'voice.enabled');
  if (voice.speed !== undefined) number(voice.speed, 0.5, 2, 'voice.speed');
  if (voice.pitch !== undefined) number(voice.pitch, -12, 12, 'voice.pitch');
  if (voice.emotionRefs !== undefined) {
    const refs = object(voice.emotionRefs, 'emotionRefs');
    voice.emotionRefs = Object.fromEntries(Object.entries(refs).map(([emotion, entry]) => {
      oneOf(emotion, SPEECH_EMOTIONS, 'emotion');
      const ref = pick(entry, fields, '情绪声线');
      optionalText(ref, ...fields);
      return [emotion, ref];
    }));
  }
  return voice;
}

function checkedQualifier(value: unknown): string {
  if (typeof value !== 'string') throw new Error('qualifier 必须为字符串');
  assertCharacterContentSafe(value);
  const qualifier = normalizeCharacterQualifier(value);
  assertCharacterContentSafe(qualifier);
  return qualifier;
}

export function validateCharacterCardInput(entry: unknown): CharacterCard {
  return rows([entry], '角色卡', character)[0] as unknown as CharacterCard;
}

function character(entry: unknown): RecordValue {
  const card = pick(entry, ['id', 'name', 'qualifier', 'avatarImage', 'referenceImage', 'aliases', 'briefNote', 'staticTraits', 'defaultDynamic', 'voice'], '角色卡');
  imagePath(card, 'avatarImage');
  imagePath(card, 'referenceImage');
  assertCharacterContentSafe(entry);
  if (card.qualifier !== undefined) {
    const qualifier = checkedQualifier(card.qualifier);
    if (qualifier) card.qualifier = qualifier;
    else delete card.qualifier;
  }
  if (card.voice !== undefined) card.voice = characterVoice(card.voice);
  assertCharacterDraftFields(card);
  card.aliases = [...card.aliases as string[]];
  card.staticTraits = pick(card.staticTraits, ['tags', 'natural'], 'staticTraits');
  if (card.defaultDynamic !== undefined) card.defaultDynamic = pick(card.defaultDynamic, ['tags', 'natural'], 'defaultDynamic');
  return card;
}

function cleaningRules(value: unknown): RecordValue[] {
  return rows(value, '正文清洗规则', entry => {
    const rule = pick(entry, ['id', 'name', 'enabled', 'builtin', 'mode', 'tagName', 'pattern', 'flags', 'action', 'replaceWith', 'order'], '清洗规则');
    bool(rule.enabled, 'enabled');
    if (rule.builtin !== undefined) bool(rule.builtin, 'builtin');
    oneOf(rule.mode, ['tag_name', 'custom_regex'], 'mode');
    oneOf(rule.action, ['drop_block', 'unwrap_keep'], 'action');
    number(rule.order, -1_000_000, 1_000_000, 'order');
    for (const key of ['tagName', 'pattern', 'flags', 'replaceWith']) if (rule[key] !== undefined) text(rule[key], key);
    if (rule.mode === 'tag_name' && (typeof rule.tagName !== 'string' || !isValidCleanTagName(rule.tagName))) throw new Error('tagName 必须为有效标签名');
    if (rule.mode === 'custom_regex') {
      if (typeof rule.pattern !== 'string' || !rule.pattern) throw new Error('pattern 不得为空');
      try { new RegExp(rule.pattern, rule.flags as string | undefined); } catch { throw new Error('清洗正则或 flags 无效'); }
    }
    return rule;
  });
}

const optionalFlags = ['continuityEnabled', 'directorUseCoordsByDefault', 'autoAttachCharacterRefs'] as const;

function hasWorkflowImages(value: unknown, key = ''): boolean {
  if (typeof value === 'string') {
    const compact = value.replace(/\s+/g, '');
    const imageField = /(?:^|[_-])(?:images?(?:[_-]url)?|mask|base64|b64_json|data)(?:[_-]\d+)?$/i.test(key);
    return /data:image\/|iVBORw0KGgo|\/9j\/|UklGR|R0lGOD/i.test(compact) ||
      (compact.length >= (imageField ? 256 : 4096) && /^[a-z0-9+/]+={0,2}$/i.test(compact));
  }
  if (Array.isArray(value)) return value.some(item => hasWorkflowImages(item, key));
  return !!value && typeof value === 'object' && Object.entries(value).some(([name, item]) => hasWorkflowImages(item, name));
}

export function assertNoWorkflowImages(json: string): void {
  if (hasWorkflowImages(parseComfyWorkflowJson(json))) {
    throw new Error('ComfyUI 工作流禁止内嵌 Base64 图片或图片 DataURL，请使用图片占位符');
  }
}

function ttsProfile(entry: unknown): RecordValue {
  const row = pick(entry, ['id', 'name', 'backendType', 'connectionId', 'defaultVoiceId', 'narratorVoiceId', 'format',
    'speed', 'volume', 'pitch', 'openaiTtsParams', 'fishAudioParams', 'mimoTtsParams', 'minimaxParams', 'gptsovitsParams'], '语音方案');
  oneOf(row.backendType, TTS_BACKEND_TYPES, 'backendType');
  oneOf(row.format, AUDIO_FORMATS, 'format');
  text(row.connectionId, 'connectionId');
  text(row.defaultVoiceId, 'defaultVoiceId');
  optionalText(row, 'narratorVoiceId');
  number(row.speed, 0.5, 2, 'speed');
  if (row.volume !== undefined) number(row.volume, 0.1, 2, 'volume');
  if (row.pitch !== undefined) number(row.pitch, -12, 12, 'pitch');
  if (row.openaiTtsParams !== undefined) {
    const params = pick(row.openaiTtsParams, ['model', 'instructions', 'extraBodyJson'], 'OpenAI TTS 参数');
    text(params.model, 'model');
    optionalText(params, 'instructions', 'extraBodyJson');
    assertNoInlineAudio(parseOpenAiExtraBody(params.extraBodyJson as string | undefined));
    row.openaiTtsParams = params;
  }
  if (row.fishAudioParams !== undefined) {
    const params = pick(row.fishAudioParams, ['model', 'latency', 'normalize', 'emotionTags'], 'Fish Audio 参数');
    oneOf(params.model, FISH_AUDIO_MODELS, 'Fish Audio 模型');
    if (params.latency !== undefined) oneOf(params.latency, ['normal', 'balanced'], 'latency');
    for (const key of ['normalize', 'emotionTags']) if (params[key] !== undefined) bool(params[key], key);
    row.fishAudioParams = params;
  }
  if (row.mimoTtsParams !== undefined) {
    const params = pick(row.mimoTtsParams, ['model', 'styleInstruction', 'emotionTags'], 'MiMo TTS 参数');
    oneOf(params.model, MIMO_TTS_MODELS, 'MiMo TTS 模型');
    optionalText(params, 'styleInstruction');
    if (params.emotionTags !== undefined) bool(params.emotionTags, 'emotionTags');
    row.mimoTtsParams = params;
  }
  if (row.minimaxParams !== undefined) {
    const params = pick(row.minimaxParams, ['model', 'sampleRate', 'bitrate', 'languageBoost'], 'MiniMax 参数');
    text(params.model, 'model');
    optionalText(params, 'languageBoost');
    for (const key of ['sampleRate', 'bitrate']) if (params[key] !== undefined) number(params[key], 1, Number.MAX_SAFE_INTEGER, key, true);
    row.minimaxParams = params;
  }
  if (row.gptsovitsParams !== undefined) {
    const params = pick(row.gptsovitsParams, ['textLang', 'promptLang', 'refAudioPath', 'promptText', 'topK', 'topP',
      'temperature', 'textSplitMethod', 'streamingMode'], 'GPT-SoVITS 参数');
    for (const key of ['textLang', 'promptLang', 'refAudioPath', 'promptText']) text(params[key], key);
    optionalText(params, 'textSplitMethod');
    if (params.topK !== undefined) number(params.topK, 1, Number.MAX_SAFE_INTEGER, 'topK', true);
    if (params.topP !== undefined) number(params.topP, 0, 1, 'topP');
    if (params.temperature !== undefined) number(params.temperature, 0, Number.MAX_VALUE, 'temperature');
    if (params.streamingMode !== undefined) bool(params.streamingMode, 'streamingMode');
    row.gptsovitsParams = params;
  }
  return row;
}

function validateTtsSettings(value: RecordValue): void {
  for (const key of ['ttsEnabled', 'ttsAutoPlayOnAssistantMessage', 'ttsAutoContinueNextFloor']) bool(value[key], key);
  for (const key of ['voiceLlmConnectionId', 'activeTtsProfileId', 'ttsDirectorExtraRules']) text(value[key], key);
  oneOf(value.ttsReadingMode, ['gal', 'audiobook'], 'ttsReadingMode');
  oneOf(value.ttsScriptMode, ['rule', 'director'], 'ttsScriptMode');
  oneOf(value.ttsStoragePolicy, ['auto', 'server', 'cache_only'], 'ttsStoragePolicy');
  number(value.ttsPlaybackRate, 0.5, 2, 'ttsPlaybackRate');
  number(value.ttsCacheLimitMb, 20, 1024, 'ttsCacheLimitMb');
  number(value.ttsPrefetchCount, 0, 4, 'ttsPrefetchCount', true);
  const fields = [value.ttsConnections, value.ttsProfiles, value.voiceLlmConnectionId, value.activeTtsProfileId, value.ttsDirectorExtraRules];
  assertNoSecrets(fields);
  assertNoInlineAudio(fields);
  if (value.voiceLlmConnectionId && !(value.llmConnections as RecordValue[]).some(conn => conn.id === value.voiceLlmConnectionId)) {
    throw new Error('voiceLlmConnectionId 必须指向已有提示词 LLM 连接');
  }
  const connections = rows(value.ttsConnections, '语音连接', entry => {
    const row = pick(entry, ['id', 'name', 'type', 'endpoint', 'autoAppendPath', 'timeoutMs', 'groupId'], '语音连接');
    oneOf(row.type, TTS_BACKEND_TYPES, 'TTS backend');
    text(row.endpoint, 'endpoint');
    bool(row.autoAppendPath, 'autoAppendPath');
    if (row.endpoint) ttsEndpoint({ endpoint: row.endpoint as string, autoAppendPath: false }, '');
    number(row.timeoutMs, 1, 3_600_000, 'timeoutMs', true);
    if (row.type === 'minimax') optionalText(row, 'groupId');
    else delete row.groupId;
    return row;
  });
  const profiles = rows(value.ttsProfiles, '语音方案', ttsProfile);
  if (value.activeTtsProfileId && !profiles.some(profile => profile.id === value.activeTtsProfileId)) {
    throw new Error('activeTtsProfileId 必须指向已有语音方案');
  }
  for (const profile of profiles) {
    if (profile.connectionId && !connections.some(conn => conn.id === profile.connectionId && conn.type === profile.backendType)) {
      throw new Error('语音方案绑定的连接不存在或后端不匹配');
    }
  }
  value.ttsConnections = connections;
  value.ttsProfiles = profiles;
}

export function validateSettings(input: unknown, options: { normalizeLegacySeed?: boolean } = {}): InkframeSettings {
  const defaults = createDefaultSettings();
  const source = object(input, '配置');
  const value = { ...defaults, ...source } as RecordValue;
  oneOf(value.version, [1], 'version');
  oneOf(value.theme, ['auto', 'dark', 'light'], 'theme');
  if (value.floorStageEnabled === undefined) value.floorStageEnabled = defaults.floorStageEnabled;
  if (value.floorStageTheaterByDefault === undefined) value.floorStageTheaterByDefault = defaults.floorStageTheaterByDefault;
  if (value.floorStageStyle === undefined) value.floorStageStyle = defaults.floorStageStyle;
  oneOf(value.floorStageStyle, ['auto', 'paper', 'dark'], 'floorStageStyle');
  for (const key of ['floorStageEnabled', 'floorStageTheaterByDefault', 'showFloatingBall', 'autoSelectOnAssistantMessage', 'autoGenerateAfterPrompt']) bool(value[key], key);
  for (const key of optionalFlags) if (value[key] !== undefined) bool(value[key], key);
  for (const key of ['activeLlmConnectionId', 'activeProfileId', 'comicProfileId']) text(value[key], key);
  number(value.contextPreviousMessages, 0, 5, '前文楼数', true);
  number(value.autoSelectMaxSentences, 1, 5, '自动选句数量', true);
  number(value.imageHistoryLimit, 50, 5000, 'imageHistoryLimit', true);
  const cleaning = pick(value.textCleaning, ['enabled', 'stripInvisibleChars', 'rules', 'presets'], 'textCleaning');
  if (cleaning.enabled === undefined) cleaning.enabled = true;
  if (cleaning.stripInvisibleChars === undefined) cleaning.stripInvisibleChars = true;
  bool(cleaning.enabled, 'textCleaning.enabled'); bool(cleaning.stripInvisibleChars, 'stripInvisibleChars');
  cleaning.rules = cleaningRules(cleaning.rules);
  cleaning.presets = rows(cleaning.presets === undefined ? [] : cleaning.presets, '正文清洗预设', entry => {
    const preset = pick(entry, ['id', 'name', 'description', 'builtin', 'stripInvisibleChars', 'rules'], '清洗预设');
    text(preset.name, '预设名称');
    if (!(preset.name as string).trim()) throw new Error('预设名称不得为空');
    if (preset.description !== undefined) text(preset.description, 'description');
    if (preset.builtin !== undefined) bool(preset.builtin, 'builtin');
    bool(preset.stripInvisibleChars, 'stripInvisibleChars');
    preset.rules = cleaningRules(preset.rules);
    return preset;
  });
  value.textCleaning = cleaning;
  value.llmConnections = rows(value.llmConnections, 'LLM 连接', entry => {
    const row = pick(entry, ['id', 'name', 'mode', 'baseUrl', 'model', 'stream', 'temperature', 'maxTokens', 'timeoutMs'], 'LLM 连接');
    oneOf(row.mode, ['custom', 'st_main'], 'LLM mode');
    text(row.baseUrl, 'baseUrl'); text(row.model, 'model'); bool(row.stream, 'stream');
    if (containsSecretText(row.baseUrl as string)) throw new Error('LLM 连接地址不得包含密钥或凭据，请在本机密钥栏单独填写');
    number(row.temperature, 0, 2, 'temperature'); number(row.maxTokens, 1, 1_000_000, 'maxTokens', true); number(row.timeoutMs, 1, 3_600_000, 'timeoutMs', true);
    return row;
  });
  value.imageConnections = rows(value.imageConnections, '生图连接', entry => {
    const row = pick(entry, ['id', 'name', 'type', 'endpoint', 'autoAppendPath', 'channel', 'authHeaderName', 'timeoutMs'], '生图连接');
    oneOf(row.type, BACKEND_TYPES, 'backend'); text(row.endpoint, 'endpoint'); number(row.timeoutMs, 1, 3_600_000, 'timeoutMs', true);
    if (containsSecretText(row.endpoint as string)) throw new Error('生图连接地址不得包含密钥或凭据，请在本机密钥栏单独填写');
    if (row.type !== 'comfyui') { bool(row.autoAppendPath, 'autoAppendPath'); delete row.channel; delete row.authHeaderName; }
    else { oneOf(row.channel, ['st_proxy', 'direct'], 'ComfyUI channel'); if (row.authHeaderName !== undefined) text(row.authHeaderName, 'authHeaderName'); delete row.autoAppendPath; }
    return row;
  });
  value.profiles = rows(value.profiles, '模型方案', entry => {
    const row = pick(entry, ['id', 'name', 'coverImage', 'backendType', 'mode', 'connectionId', 'promptMode', 'llmPresetId', 'defaultStylePresetId', 'defaultSize', 'defaultCustomWidth', 'defaultCustomHeight', 'naiParams', 'comfyParams', 'openaiParams'], '方案');
    imagePath(row, 'coverImage');
    oneOf(row.mode, WORKFLOW_MODES, 'mode');
    oneOf(row.backendType, BACKEND_TYPES, 'backendType'); oneOf(row.promptMode, ['tags', 'hybrid', 'natural'], 'promptMode'); oneOf(row.defaultSize, ['portrait', 'landscape', 'square', 'custom'], 'defaultSize');
    for (const key of ['connectionId', 'llmPresetId', 'defaultStylePresetId']) text(row[key], key);
    for (const key of ['defaultCustomWidth', 'defaultCustomHeight']) if (row[key] !== undefined) number(row[key], 64, 2048, key, true);
    if (row.backendType === 'nai') {
      const params = pick(row.naiParams, ['model', 'steps', 'scale', 'cfgRescale', 'sampler', 'noiseSchedule', 'useCharCaptions', 'useCoords', 'legacyUc', 'varietyBoost', 'decrisper', 'seed'], 'NAI 参数');
      oneOf(params.model, NAI_MODEL_IDS, 'NAI 模型'); oneOf(params.sampler, ['k_euler', 'k_euler_ancestral', 'k_dpmpp_2s_ancestral', 'k_dpmpp_2m', 'k_dpmpp_2m_sde', 'k_dpmpp_sde', 'ddim'], 'sampler'); oneOf(params.noiseSchedule, ['native', 'karras', 'exponential', 'polyexponential'], 'noiseSchedule');
      number(params.steps, 1, 50, 'steps', true); number(params.scale, 0, 100, 'scale'); number(params.cfgRescale, 0, 1, 'cfgRescale'); bool(params.useCharCaptions, 'useCharCaptions');
      if (params.seed !== undefined) {
        const maxSeed = 4294967295;
        number(params.seed, 0, options.normalizeLegacySeed === true ? Number.MAX_SAFE_INTEGER - 1 : maxSeed, 'seed', true);
        const seed = params.seed as number;
        if (seed > maxSeed) params.seed = normalizeNaiSeed(seed);
      }
      if (params.useCoords !== undefined) bool(params.useCoords, 'useCoords');
      if (params.legacyUc !== undefined) bool(params.legacyUc, 'legacyUc');
      if (params.varietyBoost !== undefined) bool(params.varietyBoost, 'varietyBoost');
      if (params.decrisper !== undefined) bool(params.decrisper, 'decrisper');
      row.naiParams = params; delete row.comfyParams; delete row.openaiParams;
    } else if (row.backendType === 'openai') {
      const params = pick(row.openaiParams, ['model', 'apiMode', 'sizeParam', 'responseFormat', 'quality', 'stream', 'extraBodyJson'], 'OpenAI 生图参数');
      text(params.model, 'OpenAI model');
      if (!(params.model as string).trim()) throw new Error('OpenAI model 不得为空');
      oneOf(params.apiMode, ['images', 'chat'], 'apiMode');
      oneOf(params.sizeParam, ['size', 'aspect_ratio', 'none'], 'sizeParam');
      if (params.responseFormat !== undefined) oneOf(params.responseFormat, ['auto', 'b64_json', 'url'], 'responseFormat');
      if (params.quality !== undefined) text(params.quality, 'quality');
      if (params.stream !== undefined) bool(params.stream, 'stream');
      if (params.extraBodyJson !== undefined) {
        text(params.extraBodyJson, 'extraBodyJson');
        parseOpenAiExtraBody(params.extraBodyJson as string);
      }
      row.openaiParams = params; delete row.naiParams; delete row.comfyParams;
    } else {
      row.comfyParams = pick(row.comfyParams, ['workflowJson'], 'ComfyUI 参数');
      const workflowJson = (row.comfyParams as RecordValue).workflowJson;
      text(workflowJson, 'workflowJson');
      assertNoSecrets(workflowJson);
      if ((workflowJson as string).trim()) assertNoWorkflowImages(workflowJson as string);
      delete row.naiParams; delete row.openaiParams;
    }
    return row;
  });
  value.llmPresets = rows(value.llmPresets, 'LLM 预设', entry => {
    const row = pick(entry, ['id', 'name', 'note', 'builtin', 'backendType', 'mode', 'systemRules', 'extraRules', 'contextTemplate'], 'LLM 预设');
    if (row.note !== undefined) { text(row.note, 'note'); assertNoSecrets(row.note); }
    oneOf(row.backendType, BACKEND_TYPES, 'backendType');
    oneOf(row.mode, WORKFLOW_MODES, 'mode');
    for (const key of ['systemRules', 'extraRules', 'contextTemplate']) text(row[key], key);
    if (row.builtin !== undefined) bool(row.builtin, 'builtin');
    return row;
  });
  value.stylePresets = rows(value.stylePresets, '画风预设', entry => {
    const row = pick(entry, ['id', 'name', 'coverImage', 'builtin', 'backendType', 'modeScope', 'positivePrefix', 'positiveSuffix', 'negativePrompt'], '画风预设');
    delete row.coverImage;
    oneOf(row.backendType, BACKEND_TYPES, 'backendType');
    oneOf(row.modeScope, ['all', ...WORKFLOW_MODES], 'modeScope');
    for (const key of ['positivePrefix', 'positiveSuffix', 'negativePrompt']) text(row[key], key);
    if (row.builtin !== undefined) bool(row.builtin, 'builtin');
    return row;
  });
  validateTtsSettings(value);
  value.globalCharacters = rows(value.globalCharacters, '角色卡', character);
  const config = pick(value, [...Object.keys(defaults), ...optionalFlags], '配置') as unknown as InkframeSettings;
  if (config.activeProfileId && !config.profiles.some(p => p.id === config.activeProfileId && p.mode === 'illustration')) {
    throw new Error('activeProfileId 必须指向单图模式模型方案');
  }
  if (config.comicProfileId && !config.profiles.some(p => p.id === config.comicProfileId && p.mode === 'comic')) {
    throw new Error('comicProfileId 必须指向分镜漫画模式模型方案');
  }
  for (const profile of config.profiles) {
    if (profile.connectionId && !config.imageConnections.some(conn =>
      conn.id === profile.connectionId && conn.type === profile.backendType)) {
      throw new Error('模型方案绑定的生图连接不存在或后端不匹配');
    }
    if (profile.llmPresetId) resolveLlmPresetForProfile(config, profile);
    if (profile.defaultStylePresetId) resolveStyleForProfile(config, profile);
  }
  return config;
}

export const settings = reactive<InkframeSettings>(createDefaultSettings());
export const settingsState = settings;

export function resolveVoiceLlmConnection(config: InkframeSettings = settings): LlmConnection | undefined {
  const id = config.voiceLlmConnectionId || config.activeLlmConnectionId;
  return config.llmConnections.find(connection => connection.id === id);
}

export const settingsResetOnLoad = ref(false);
export const activeChatIdRef = ref<string>('');
export const chatSettings = reactive<InkframeChatMetadata>({ version: 1, characters: [] });

// Share one array (and its character index) across the prompt, ledger and voice pipelines.
export const effectiveCharacters = computed(() =>
  createCharacterSnapshot(resolveEffectiveCharacters(settings.globalCharacters, chatSettings.characters, chatSettings.enabledGlobalQualifiers)));

let settingsScope: string | undefined;
function replaceSettings(validated: InkframeSettings, scope: string | undefined): void {
  settingsScope = scope;
  for (const key of optionalFlags) if (validated[key] === undefined) delete settings[key];
  Object.assign(settings, validated);
}
const settingsAppliedListeners = new Set<(next: InkframeSettings) => void>();
export function onSettingsApplied(listener: (next: InkframeSettings) => void): () => void {
  settingsAppliedListeners.add(listener);
  return () => { settingsAppliedListeners.delete(listener); };
}
function notifySettingsApplied(next: InkframeSettings): void {
  for (const listener of [...settingsAppliedListeners]) listener(next);
}

export function loadSettings(...args: [context?: STContext | undefined]): InkframeSettings {
  const hasExplicit = args.length > 0;
  const context = hasExplicit ? args[0] : tryGetStContext();
  const stored = context?.extensionSettings.sceneweave ?? context?.extensionSettings.inkframe;
  let validated: InkframeSettings | undefined;
  try {
    validated = stored === undefined ? createDefaultSettings() : validateSettings(stored, { normalizeLegacySeed: true });
  } catch {
    // An incompatible host configuration is not evidence that a device connection was removed.
    settingsResetOnLoad.value = true;
  }
  const scope = hasExplicit ? getSecretStorageScope(context?.accountStorage) : getSecretStorageScope();
  if (validated) {
    reconcileDeviceConnectionSecrets(validated, scope);
    settingsResetOnLoad.value = false;
  }
  replaceSettings(validated ?? createDefaultSettings(), scope);
  loadChatSettings(context);
  notifySettingsApplied(settings);
  return settings;
}
export function saveSettings(context?: STContext): void {
  persistSettings(validateSettings(settings), context ?? getStContext(), 'save');
}
// Preserve absent vs explicitly undefined keys, even when both namespaces existed.
function stageHostSettings(target: RecordValue, value: InkframeSettings | InkframeChatMetadata): () => void {
  const hadCurrent = Object.hasOwn(target, 'sceneweave'), previous = target.sceneweave;
  const hadLegacy = Object.hasOwn(target, 'inkframe'), legacy = target.inkframe;
  target.sceneweave = value;
  const written = target.sceneweave;
  const rollback = () => {
    // A later save may already have replaced this snapshot while saveMetadata was pending.
    if (target.sceneweave !== written) return;
    if (hadCurrent) target.sceneweave = previous;
    else delete target.sceneweave;
    if (hadLegacy && !Object.hasOwn(target, 'inkframe')) target.inkframe = legacy;
  };
  try {
    if (hadLegacy) delete target.inkframe;
  } catch (error) {
    rollback();
    throw error;
  }
  return rollback;
}

function persistSettings(validated: InkframeSettings, st: STContext, operation: 'save' | 'import'): string | undefined {
  const { extensionSettings } = st;
  const scope = getSecretStorageScope(st.accountStorage);
  const bindingsKey = scopedLocalStorageKey(ENDPOINT_BINDINGS_KEY, scope);
  const previousFingerprints = localStorage.getItem(bindingsKey);
  const secrets = readSecrets(scope);
  const rollback = stageHostSettings(extensionSettings, validated);
  try {
    st.saveSettingsDebounced?.();
    if (operation === 'import') reconcileDeviceConnectionSecrets(validated, scope, secrets);
    else recordDeviceConnectionFingerprints(validated, scope, Object.keys(secrets));
    return scope;
  } catch (error) {
    rollback();
    if (localStorage.getItem(bindingsKey) !== previousFingerprints) {
      if (previousFingerprints === null) localStorage.removeItem(bindingsKey);
      else localStorage.setItem(bindingsKey, previousFingerprints);
    }
    throw error;
  }
}
const chatOverrides = ['autoSelectOverride', 'autoGenerateOverride', 'continuityOverride', 'autoTtsOverride'] as const;
export function validateChatSettings(input: unknown): InkframeChatMetadata {
  const source = object(input, '聊天配置');
  oneOf(source.version, [1], '聊天 version');
  const value: InkframeChatMetadata = { version: 1, characters: rows(source.characters, '聊天角色', character) as unknown as InkframeChatMetadata['characters'] };
  if (source.enabledGlobalQualifiers !== undefined) {
    if (!Array.isArray(source.enabledGlobalQualifiers)) throw new Error('enabledGlobalQualifiers 必须为字符串数组');
    value.enabledGlobalQualifiers = [...new Set(source.enabledGlobalQualifiers.map(checkedQualifier))];
  }
  for (const key of chatOverrides) if (source[key] !== undefined) { bool(source[key], key); value[key] = source[key] as boolean; }
  if (source.ttsReadingModeOverride !== undefined) {
    oneOf(source.ttsReadingModeOverride, ['gal', 'audiobook'], 'ttsReadingModeOverride');
    value.ttsReadingModeOverride = source.ttsReadingModeOverride as InkframeChatMetadata['ttsReadingModeOverride'];
  }
  if (source.ttsScriptModeOverride !== undefined) {
    oneOf(source.ttsScriptModeOverride, ['rule', 'director'], 'ttsScriptModeOverride');
    value.ttsScriptModeOverride = source.ttsScriptModeOverride as InkframeChatMetadata['ttsScriptModeOverride'];
  }
  return value;
}
export function loadChatSettings(context: STContext | undefined = tryGetStContext()): InkframeChatMetadata {
  for (const key of [...chatOverrides, 'enabledGlobalQualifiers', 'ttsReadingModeOverride', 'ttsScriptModeOverride'] as const) delete chatSettings[key];
  chatSettings.characters = [];
  chatSettings.version = 1;
  try { activeChatIdRef.value = context ? getChatId(context) : ''; }
  catch { activeChatIdRef.value = ''; }
  const input = context?.chatMetadata?.sceneweave ?? context?.chatMetadata?.inkframe;
  if (input !== undefined && input !== null) Object.assign(chatSettings, validateChatSettings(input));
  return chatSettings;
}

const chatMetadataQueues = new Map<string, Promise<void>>();

/** Serialize the whole read, mutation, host save and rollback, including failed saves. */
export function enqueueChatMetadataTransaction<T>(work: () => Promise<T>): Promise<T> {
  const context = tryGetStContext();
  const chatId = context ? getChatId(context) : activeChatIdRef.value;
  const result = (chatMetadataQueues.get(chatId) ?? Promise.resolve()).then(work);
  const release = () => {
    if (chatMetadataQueues.get(chatId) === tail) chatMetadataQueues.delete(chatId);
  };
  const tail = result.then(release, release);
  chatMetadataQueues.set(chatId, tail);
  return result;
}

/** Call inside enqueueChatMetadataTransaction so the caller can roll back before the next write. */
export async function saveChatSettings(context = getStContext()): Promise<void> {
  if (!context.chatMetadata) throw new Error('当前没有可保存的聊天元数据');
  const rollback = stageHostSettings(context.chatMetadata, validateChatSettings(chatSettings));
  try {
    await context.saveMetadata?.();
  } catch (error) {
    rollback();
    throw error;
  }
}
export function exportSettings(value: InkframeSettings = settings): string {
  return JSON.stringify(validateSettings(value), null, 2);
}
const FULL_IMPORT_REQUIRED_KEYS = [
  'version',
  'llmConnections',
  'imageConnections',
  'profiles',
  'llmPresets',
  'stylePresets',
  'globalCharacters',
] as const;

function normalizeEndpointForSecretCheck(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin.toLowerCase()}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return trimmed.toLowerCase();
  }
}

const ENDPOINT_BINDINGS_KEY = 'sceneweave_endpoints_v1';
const LEGACY_ENDPOINT_BINDINGS_KEY = 'inkframe_endpoints_v1';

function buildConnectionFingerprints(config: InkframeSettings): Record<string, string> {
  const map: Record<string, string> = {};
  for (const conn of config.llmConnections) {
    map[llmSecretKey(conn.id)] = `llm|${conn.mode}|${normalizeEndpointForSecretCheck(conn.baseUrl)}`;
  }
  for (const conn of config.imageConnections) {
    const key = imageSecretKey(conn.type, conn.id);
    const extra = conn.type === 'comfyui' ? `|${conn.channel}|${conn.authHeaderName ?? ''}` : '';
    map[key] = `${conn.type}${extra}|${normalizeEndpointForSecretCheck(conn.endpoint)}`;
  }
  for (const conn of config.ttsConnections ?? []) {
    map[ttsSecretKey(conn.type, conn.id)] = JSON.stringify([
      conn.type, conn.endpoint.trim(), conn.autoAppendPath, conn.type === 'minimax' ? conn.groupId ?? '' : '',
    ]);
  }
  return map;
}

function readStoredFingerprints(scope: string | undefined): Record<string, string> {
  try {
    const raw = localStorage.getItem(scopedLocalStorageKey(ENDPOINT_BINDINGS_KEY, scope))
      ?? localStorage.getItem(scopedLocalStorageKey(LEGACY_ENDPOINT_BINDINGS_KEY, scope));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, string>;
  } catch {
    return {};
  }
}

function clearDeviceFingerprints(scope: string | undefined): void {
  const key = scopedLocalStorageKey(ENDPOINT_BINDINGS_KEY, scope);
  // An empty snapshot prevents fallback to stale bindings after the last secret is removed.
  if (localStorage.getItem(scopedLocalStorageKey(LEGACY_ENDPOINT_BINDINGS_KEY, scope)) !== null) {
    if (localStorage.getItem(key) !== '{}') localStorage.setItem(key, '{}');
  } else if (localStorage.getItem(key) !== null) localStorage.removeItem(key);
}

function recordDeviceConnectionFingerprints(
  config: InkframeSettings,
  scope: string | undefined,
  keys = Object.keys(readSecrets(scope)),
  rebindKey?: string,
): void {
  const bindingsKey = scopedLocalStorageKey(ENDPOINT_BINDINGS_KEY, scope);
  if (!keys.length) {
    clearDeviceFingerprints(scope);
    return;
  }
  const stored = readStoredFingerprints(scope);
  const current = buildConnectionFingerprints(config);
  const next: Record<string, string> = {};
  for (const key of keys) {
    if (key === rebindKey) {
      if (current[key]) next[key] = current[key]!;
    } else if (stored[key]) {
      next[key] = stored[key]!;
    } else if (current[key] && !key.startsWith(TTS_SECRET_KEY_PREFIX)) {
      next[key] = current[key]!;
    }
  }
  if (Object.keys(next).length) localStorage.setItem(bindingsKey, JSON.stringify(next));
  else clearDeviceFingerprints(scope);
}

export function readVerifiedConnectionSecret(secretKey: string, config: InkframeSettings = settings): string {
  const secret = getSecret(secretKey);
  if (!secret) return '';
  const stored = readStoredFingerprints(getSecretStorageScope())[secretKey];
  if (!stored) return secretKey.startsWith(TTS_SECRET_KEY_PREFIX) ? '' : secret;
  const current = buildConnectionFingerprints(config)[secretKey];
  return current && current === stored ? secret : '';
}

function reconcileDeviceConnectionSecrets(next: InkframeSettings, scope: string | undefined, secrets = readSecrets(scope)): void {
  const secretKeys = Object.keys(secrets);
  if (!secretKeys.length) {
    clearDeviceFingerprints(scope);
    return;
  }
  const stored = readStoredFingerprints(scope);
  const prevMap = settingsScope === scope ? buildConnectionFingerprints(settings) : {};
  const nextMap = buildConnectionFingerprints(next);
  const obsolete = secretKeys.filter(key => {
    const baseline = stored[key] ?? prevMap[key];
    return baseline && nextMap[key] !== baseline;
  });
  try {
    for (const key of obsolete) deleteSecret(key, scope);
    recordDeviceConnectionFingerprints(next, scope);
  } catch (error) {
    const remaining = readSecrets(scope);
    for (const key of obsolete) {
      if (!Object.hasOwn(remaining, key)) setSecret(key, secrets[key]!, scope);
    }
    throw error;
  }
}

export function snapshotConnectionFingerprints(): () => void {
  const bindingsKey = scopedLocalStorageKey(ENDPOINT_BINDINGS_KEY, getSecretStorageScope());
  const previous = localStorage.getItem(bindingsKey);
  return () => {
    try {
      if (previous === null) localStorage.removeItem(bindingsKey);
      else localStorage.setItem(bindingsKey, previous);
    } catch { /* Best-effort rollback under storage pressure. */ }
  };
}

export function saveConnectionSecret(secretKey: string, value: string): void {
  const scope = getSecretStorageScope();
  const previousSecrets = readSecrets(scope);
  const hadPrevious = Object.hasOwn(previousSecrets, secretKey);
  const previousValue = previousSecrets[secretKey] ?? '';
  const bindingsKey = scopedLocalStorageKey(ENDPOINT_BINDINGS_KEY, scope);
  const previousFingerprints = localStorage.getItem(bindingsKey);
  try {
    setSecret(secretKey, value, scope);
    recordDeviceConnectionFingerprints(settings, scope, Object.keys(readSecrets(scope)), secretKey);
  } catch (error) {
    try {
      if (hadPrevious) setSecret(secretKey, previousValue, scope);
      else deleteSecret(secretKey, scope);
    } catch { /* Best-effort rollback under storage pressure. */ }
    try {
      if (previousFingerprints === null) localStorage.removeItem(bindingsKey);
      else localStorage.setItem(bindingsKey, previousFingerprints);
    } catch { /* Best-effort rollback under storage pressure. */ }
    throw error;
  }
}

export function removeConnectionSecret(secretKey: string): void {
  const scope = getSecretStorageScope();
  const previousSecrets = readSecrets(scope);
  const hadPrevious = Object.hasOwn(previousSecrets, secretKey);
  const previousValue = previousSecrets[secretKey] ?? '';
  const bindingsKey = scopedLocalStorageKey(ENDPOINT_BINDINGS_KEY, scope);
  const previousFingerprints = localStorage.getItem(bindingsKey);
  try {
    deleteSecret(secretKey, scope);
    recordDeviceConnectionFingerprints(settings, scope);
  } catch (error) {
    try {
      if (hadPrevious) setSecret(secretKey, previousValue, scope);
    } catch { /* Best-effort rollback under storage pressure. */ }
    try {
      if (previousFingerprints === null) localStorage.removeItem(bindingsKey);
      else localStorage.setItem(bindingsKey, previousFingerprints);
    } catch { /* Best-effort rollback under storage pressure. */ }
    throw error;
  }
}

export function importSettings(json: string, context = getStContext()): InkframeSettings {
  const parsed: unknown = JSON.parse(json);
  const root = object(parsed, '导入配置');
  for (const key of FULL_IMPORT_REQUIRED_KEYS) {
    if (!Object.hasOwn(root, key)) {
      throw new Error('不是完整的 SceneWeave 全局配置文件；单条预设请前往「预设库」导入');
    }
  }
  assertNoSecrets(parsed);
  const validated = validateSettings(parsed);
  // Keep unsaved edits to the reactive settings isolated from the host snapshot.
  const scope = persistSettings(structuredClone(validated), context, 'import');
  replaceSettings(validated, scope);
  notifySettingsApplied(settings);
  return settings;
}
