import { parseComfyWorkflowJson } from '../backends/comfyui';
import { normalizeNaiSeed } from '../backends/nai';
import { parseOpenAiExtraBody } from '../backends/openai';
import { reactive, ref } from 'vue';
import { createDefaultSettings, resolveLlmPresetForProfile, resolveStyleForProfile } from '../core/presets';
import { isValidCleanTagName } from '../core/textCleaner';
import { BACKEND_TYPES, NAI_MODEL_IDS, WORKFLOW_MODES, type ChronicleConfig, type InkframeChatMetadata, type InkframeSettings } from '../core/types';
import { getChatId, getStContext, tryGetStContext } from '../st/context';
import type { STContext } from '../st/types';
import { isServerImagePath } from '../st/files';
import { assertNoSecrets, containsSecretText, deleteSecret, getSecret, readSecrets, setSecret } from './secrets';
import { imageSecretKey, llmSecretKey } from './pipelineContract';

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
function character(entry: unknown): RecordValue {
  const card = pick(entry, ['id', 'name', 'avatarImage', 'referenceImage', 'aliases', 'briefNote', 'staticTraits', 'defaultDynamic'], '角色卡');
  imagePath(card, 'avatarImage');
  imagePath(card, 'referenceImage');
  if (!Array.isArray(card.aliases) || card.aliases.some(alias => typeof alias !== 'string')) throw new Error('角色 aliases 必须为字符串数组');
  card.aliases = [...card.aliases];
  if (card.briefNote !== undefined) text(card.briefNote, 'briefNote');
  card.staticTraits = pick(card.staticTraits, ['tags', 'natural'], 'staticTraits');
  text((card.staticTraits as RecordValue).tags, 'staticTraits.tags');
  text((card.staticTraits as RecordValue).natural, 'staticTraits.natural');
  if (card.defaultDynamic !== undefined) {
    card.defaultDynamic = pick(card.defaultDynamic, ['tags', 'natural'], 'defaultDynamic');
    for (const [key, value] of Object.entries(card.defaultDynamic as RecordValue)) text(value, `defaultDynamic.${key}`);
  }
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

export function validateSettings(input: unknown, options: { normalizeLegacySeed?: boolean } = {}): InkframeSettings {
  const defaults = createDefaultSettings();
  const source = object(input, '配置');
  const value = { ...defaults, ...source } as RecordValue;
  oneOf(value.version, [1], 'version');
  oneOf(value.theme, ['auto', 'dark', 'light'], 'theme');
  for (const key of ['showFloatingBall', 'autoSelectOnAssistantMessage', 'autoGenerateAfterPrompt']) bool(value[key], key);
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
export const settingsResetOnLoad = ref(false);
export const activeChatIdRef = ref<string>('');
export const chatSettings = reactive<InkframeChatMetadata>({ version: 1, characters: [] });

function replaceSettings(validated: InkframeSettings): void {
  for (const key of optionalFlags) if (validated[key] === undefined) delete settings[key];
  Object.assign(settings, validated);
}
export function loadSettings(context: STContext | undefined = tryGetStContext()): InkframeSettings {
  const stored = context?.extensionSettings.inkframe;
  let validated: InkframeSettings | undefined;
  try {
    validated = stored === undefined ? createDefaultSettings() : validateSettings(stored, { normalizeLegacySeed: true });
  } catch {
    // An incompatible host configuration is not evidence that a device connection was removed.
    settingsResetOnLoad.value = true;
  }
  if (validated) {
    reconcileDeviceConnectionSecrets(settings, validated);
    settingsResetOnLoad.value = false;
  }
  replaceSettings(validated ?? createDefaultSettings());
  loadChatSettings(context);
  return settings;
}
export function saveSettings(context?: STContext): void {
  persistSettings(validateSettings(settings), context ?? getStContext(), 'save');
}
function persistSettings(validated: InkframeSettings, st: STContext, operation: 'save' | 'import'): void {
  const { extensionSettings } = st;
  const hadSettings = Object.hasOwn(extensionSettings, 'inkframe');
  const previous = extensionSettings.inkframe;
  const previousFingerprints = localStorage.getItem(ENDPOINT_BINDINGS_KEY);
  const secrets = readSecrets();
  extensionSettings.inkframe = validated;
  try {
    st.saveSettingsDebounced?.();
    if (operation === 'import') reconcileDeviceConnectionSecrets(settings, validated, secrets);
    else recordDeviceConnectionFingerprints(validated, Object.keys(secrets));
  } catch (error) {
    if (hadSettings) extensionSettings.inkframe = previous;
    else delete extensionSettings.inkframe;
    if (localStorage.getItem(ENDPOINT_BINDINGS_KEY) !== previousFingerprints) {
      if (previousFingerprints === null) localStorage.removeItem(ENDPOINT_BINDINGS_KEY);
      else localStorage.setItem(ENDPOINT_BINDINGS_KEY, previousFingerprints);
    }
    throw error;
  }
}
function chronicle(input: unknown): ChronicleConfig {
  const config = pick(input, ['bookTitle', 'authorNote', 'coverImage', 'chapters', 'lastReadMessageId', 'readingTheme', 'fontSize'], 'chronicle');
  for (const key of ['bookTitle', 'authorNote']) if (config[key] !== undefined) text(config[key], `chronicle.${key}`);
  imagePath(config, 'coverImage');
  config.chapters = rows(config.chapters, 'chronicle.chapters', entry => {
    const chapter = pick(entry, ['id', 'title', 'startMessageId'], '章节');
    number(chapter.startMessageId, 0, Number.MAX_SAFE_INTEGER, 'startMessageId', true);
    return chapter;
  }, 'title');
  if (config.lastReadMessageId !== undefined) number(config.lastReadMessageId, 0, Number.MAX_SAFE_INTEGER, 'lastReadMessageId', true);
  if (config.readingTheme !== undefined) oneOf(config.readingTheme, ['ink', 'paper', 'sepia'], 'readingTheme');
  if (config.fontSize !== undefined) number(config.fontSize, 14, 32, 'fontSize', true);
  assertNoSecrets(config);
  return config as unknown as ChronicleConfig;
}

const chatOverrides = ['autoSelectOverride', 'autoGenerateOverride', 'continuityOverride'] as const;
function validateChatSettings(input: unknown): InkframeChatMetadata {
  const source = object(input, '聊天配置');
  oneOf(source.version, [1], '聊天 version');
  const value: InkframeChatMetadata = { version: 1, characters: rows(source.characters, '聊天角色', character) as unknown as InkframeChatMetadata['characters'] };
  for (const key of chatOverrides) if (source[key] !== undefined) { bool(source[key], key); value[key] = source[key] as boolean; }
  if (source.chronicle !== undefined) value.chronicle = chronicle(source.chronicle);
  return value;
}
export function loadChatSettings(context: STContext | undefined = tryGetStContext()): InkframeChatMetadata {
  for (const key of [...chatOverrides, 'chronicle'] as const) delete chatSettings[key];
  chatSettings.characters = [];
  chatSettings.version = 1;
  try { activeChatIdRef.value = context ? getChatId(context) : ''; }
  catch { activeChatIdRef.value = ''; }
  const input = context?.chatMetadata?.inkframe;
  if (input !== undefined && input !== null) Object.assign(chatSettings, validateChatSettings(input));
  return chatSettings;
}
export async function saveChatSettings(context = getStContext()): Promise<void> {
  if (!context.chatMetadata) throw new Error('当前没有可保存的聊天元数据');
  context.chatMetadata.inkframe = validateChatSettings(chatSettings);
  await context.saveMetadata?.();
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

const ENDPOINT_BINDINGS_KEY = 'inkframe_endpoints_v1';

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
  return map;
}

function readStoredFingerprints(): Record<string, string> {
  try {
    const raw = localStorage.getItem(ENDPOINT_BINDINGS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, string>;
  } catch {
    return {};
  }
}

function recordDeviceConnectionFingerprints(
  config: InkframeSettings,
  keys = Object.keys(readSecrets()),
  rebindKey?: string,
): void {
  if (!keys.length) {
    if (localStorage.getItem(ENDPOINT_BINDINGS_KEY) !== null) localStorage.removeItem(ENDPOINT_BINDINGS_KEY);
    return;
  }
  const stored = readStoredFingerprints();
  const current = buildConnectionFingerprints(config);
  const next: Record<string, string> = {};
  for (const key of keys) {
    if (key === rebindKey) {
      if (current[key]) next[key] = current[key]!;
    } else if (stored[key]) {
      next[key] = stored[key]!;
    } else if (current[key]) {
      next[key] = current[key]!;
    }
  }
  if (Object.keys(next).length) localStorage.setItem(ENDPOINT_BINDINGS_KEY, JSON.stringify(next));
  else localStorage.removeItem(ENDPOINT_BINDINGS_KEY);
}

export function readVerifiedConnectionSecret(secretKey: string, config: InkframeSettings = settings): string {
  const secret = getSecret(secretKey);
  if (!secret) return '';
  const stored = readStoredFingerprints()[secretKey];
  if (!stored) return secret;
  const current = buildConnectionFingerprints(config)[secretKey];
  return current && current === stored ? secret : '';
}

function reconcileDeviceConnectionSecrets(previous: InkframeSettings, next: InkframeSettings, secrets = readSecrets()): void {
  const secretKeys = Object.keys(secrets);
  if (!secretKeys.length) {
    if (localStorage.getItem(ENDPOINT_BINDINGS_KEY) !== null) localStorage.removeItem(ENDPOINT_BINDINGS_KEY);
    return;
  }
  const stored = readStoredFingerprints();
  const prevMap = buildConnectionFingerprints(previous);
  const nextMap = buildConnectionFingerprints(next);
  const obsolete = secretKeys.filter(key => {
    const baseline = stored[key] ?? prevMap[key];
    return baseline && nextMap[key] !== baseline;
  });
  try {
    for (const key of obsolete) deleteSecret(key);
    recordDeviceConnectionFingerprints(next);
  } catch (error) {
    const remaining = readSecrets();
    for (const key of obsolete) {
      if (!Object.hasOwn(remaining, key)) setSecret(key, secrets[key]!);
    }
    throw error;
  }
}

export function saveConnectionSecret(secretKey: string, value: string): void {
  setSecret(secretKey, value);
  recordDeviceConnectionFingerprints(settings, Object.keys(readSecrets()), secretKey);
}

export function removeConnectionSecret(secretKey: string): void {
  deleteSecret(secretKey);
  recordDeviceConnectionFingerprints(settings);
}

export function importSettings(json: string, context = getStContext()): InkframeSettings {
  const parsed: unknown = JSON.parse(json);
  const root = object(parsed, '导入配置');
  for (const key of FULL_IMPORT_REQUIRED_KEYS) {
    if (!Object.hasOwn(root, key)) {
      throw new Error('不是完整的 Inkframe 全局配置文件；单条预设请前往「预设库」导入');
    }
  }
  assertNoSecrets(parsed);
  const validated = validateSettings(parsed);
  // Keep unsaved edits to the reactive settings isolated from the host snapshot.
  persistSettings(structuredClone(validated), context, 'import');
  replaceSettings(validated);
  return settings;
}
