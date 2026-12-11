/**
 * Inkframe authoritative domain models & cross-module contracts.
 * Pure TypeScript definitions with zero DOM / SillyTavern runtime dependencies.
 */

export type ThemeMode = 'auto' | 'dark' | 'light';
export type ResolvedTheme = 'dark' | 'light';

export type BackendType = 'nai' | 'comfyui' | 'openai';
export type PromptMode = 'tags' | 'hybrid' | 'natural';
export type SizePreset = 'portrait' | 'landscape' | 'square' | 'custom';

export interface ImageDimensions {
  width: number;
  height: number;
}

export const DEFAULT_SIZE_DIMENSIONS: Record<Exclude<SizePreset, 'custom'>, ImageDimensions> = {
  portrait: { width: 832, height: 1216 },
  landscape: { width: 1216, height: 832 },
  square: { width: 1024, height: 1024 },
};

// ============================================================================
// 1. Connections (Secrets are stored ONLY in localStorage via state/secrets.ts)
// ============================================================================

export type LlmConnectionMode = 'custom' | 'st_main';

export interface LlmConnection {
  id: string;
  name: string;
  mode: LlmConnectionMode;
  baseUrl: string;
  model: string;
  stream: boolean;
  temperature: number;
  maxTokens: number;
  timeoutMs: number;
}

export interface NaiConnection {
  id: string;
  type: 'nai';
  name: string;
  endpoint: string;
  autoAppendPath: boolean;
  timeoutMs: number;
}

export type ComfyChannel = 'st_proxy' | 'direct';

export interface ComfyConnection {
  id: string;
  type: 'comfyui';
  name: string;
  channel: ComfyChannel;
  endpoint: string;
  authHeaderName?: string;
  timeoutMs: number;
}

export interface OpenAiImageConnection {
  id: string;
  type: 'openai';
  name: string;
  endpoint: string;
  autoAppendPath: boolean;
  timeoutMs: number;
}

export type ImageConnection = NaiConnection | ComfyConnection | OpenAiImageConnection;

// ============================================================================
// 2. Model Profiles & Backend Params (NAI V4.5 / V5 ONLY + ComfyUI)
// ============================================================================

export type NaiModelId =
  | 'nai-diffusion-5-full'
  | 'nai-diffusion-5-full-medium'
  | 'nai-diffusion-5-curated'
  | 'nai-diffusion-4-5-full'
  | 'nai-diffusion-4-5-curated';

export const NAI_MODEL_IDS: readonly NaiModelId[] = [
  'nai-diffusion-5-full',
  'nai-diffusion-5-full-medium',
  'nai-diffusion-5-curated',
  'nai-diffusion-4-5-full',
  'nai-diffusion-4-5-curated',
] as const;

export type NaiSampler =
  | 'k_euler'
  | 'k_euler_ancestral'
  | 'k_dpmpp_2s_ancestral'
  | 'k_dpmpp_2m'
  | 'k_dpmpp_2m_sde'
  | 'k_dpmpp_sde'
  | 'ddim';

export type NaiNoiseSchedule = 'karras' | 'exponential' | 'polyexponential';

export interface NaiSamplingParams {
  model: NaiModelId;
  steps: number;
  scale: number;
  cfgRescale: number;
  sampler: NaiSampler;
  noiseSchedule: NaiNoiseSchedule;
  useCharCaptions: boolean;
  varietyBoost?: boolean;
  seed?: number;
}

export interface ComfyProfileParams {
  workflowJson: string;
}

export type OpenAiImageApiMode = 'images' | 'chat';
export type OpenAiImageSizeParam = 'size' | 'aspect_ratio' | 'none';
export type OpenAiImageResponseFormat = 'auto' | 'b64_json' | 'url';
export interface OpenAiImageParams {
  model: string;
  apiMode: OpenAiImageApiMode;
  sizeParam: OpenAiImageSizeParam;
  responseFormat?: OpenAiImageResponseFormat;
  quality?: string;
  stream?: boolean;
  extraBodyJson?: string;
}

export interface ModelProfile {
  id: string;
  name: string;
  backendType: BackendType;
  connectionId: string;
  promptMode: PromptMode;
  llmPresetId: string;
  defaultStylePresetId: string;
  defaultSize: SizePreset;
  defaultCustomWidth?: number;
  defaultCustomHeight?: number;
  naiParams?: NaiSamplingParams;
  comfyParams?: ComfyProfileParams;
  openaiParams?: OpenAiImageParams;
}

// ============================================================================
// 3. LLM Prompt Presets & Style Presets
// ============================================================================

export type LlmPresetTargetHint = 'nai' | 'anima' | 'moss' | 'openai' | 'custom';

export interface LlmPromptPreset {
  id: string;
  name: string;
  note?: string;
  builtin?: boolean;
  targetHint: LlmPresetTargetHint;
  systemRules: string;
  extraRules: string;
  contextTemplate: string;
}

export interface StylePreset {
  id: string;
  name: string;
  coverImage?: string;
  builtin?: boolean;
  positivePrefix: string;
  positiveSuffix: string;
  negativePrompt: string;
}

// ============================================================================
// 4. Character Light Card (Static Anchor + Dynamic Override Invariant)
// ============================================================================

export interface CharacterCard {
  id: string;
  name: string;
  avatarImage?: string;
  aliases: string[];
  briefNote?: string;
  staticTraits: {
    tags: string;
    natural: string;
  };
  defaultDynamic?: {
    tags?: string;
    natural?: string;
  };
}

// ============================================================================
// 5. Settings & Chat Metadata
// ============================================================================

export type TextCleanAction = 'drop_block' | 'unwrap_keep';
export interface TextCleanRule {
  id: string;
  name: string;
  enabled: boolean;
  builtin?: boolean;
  mode: 'tag_name' | 'custom_regex';
  tagName?: string;
  pattern?: string;
  flags?: string;
  action: TextCleanAction;
  replaceWith?: string;
  order: number;
}
export interface TextCleanPreset {
  id: string;
  name: string;
  description?: string;
  builtin?: boolean;
  stripInvisibleChars: boolean;
  rules: TextCleanRule[];
}
export interface TextCleaningConfig {
  enabled: boolean;
  stripInvisibleChars: boolean;
  rules: TextCleanRule[];
  presets: TextCleanPreset[];
}
export interface RemovedTextSegment {
  ruleId: string;
  ruleName: string;
  action: TextCleanAction;
  raw: string;
  content: string;
}
export interface TextCleanResult {
  raw: string;
  /** Original UTF-16 offsets; -1 denotes text synthesized by a replacement. */
  sourceOffsets: number[];
  cleanedText: string;
  removedSegments: RemovedTextSegment[];
  appliedRuleIds: string[];
  warnings: string[];
}

export interface InkframeSettings {
  version: 1;
  theme: ThemeMode;
  showFloatingBall: boolean;
  activeLlmConnectionId: string;
  activeProfileId: string;
  textCleaning: TextCleaningConfig;
  contextPreviousMessages: number; // 0..5, default 1
  autoSelectOnAssistantMessage: boolean;
  autoSelectMaxSentences: number; // 1..5, default 2
  autoGenerateAfterPrompt: boolean;
  imageHistoryLimit: number;
  llmConnections: LlmConnection[];
  imageConnections: ImageConnection[];
  profiles: ModelProfile[];
  llmPresets: LlmPromptPreset[];
  stylePresets: StylePreset[];
  globalCharacters: CharacterCard[];
}

export interface InkframeChatMetadata {
  version: 1;
  autoSelectOverride?: boolean;
  autoGenerateOverride?: boolean;
  characters: CharacterCard[];
}

// ============================================================================
// 6. Message-Level Annotation & Candidate Schema (message.extra.inkframe)
// ============================================================================

export type SemanticUnitRole = 'subject' | 'action' | 'object' | 'state' | 'setting';

export interface SemanticUnit {
  role: SemanticUnitRole;
  text: string;
  weight: number;
  aliases?: string[];
  negated?: boolean;
}

export interface TextAnchor {
  exact: string;
  prefix: string;
  suffix: string;
  occurrenceIndex: number;
  paragraphIndex: number;
  semanticUnits?: SemanticUnit[];
  semanticDismissedQuote?: string;
}

export interface DraftCharacterSlot {
  cardId?: string;
  name: string;
  dynamicOverride?: string;
  negative?: string;
}

export interface PromptDraft {
  profileId: string;
  stylePresetId?: string;
  sizePreset: SizePreset;
  customWidth?: number;
  customHeight?: number;
  basePrompt: string;
  nlPrompt?: string;
  negativeOverride?: string;
  characters: DraftCharacterSlot[];
}

export interface FinalPromptSnapshot {
  positive: string;
  nl?: string;
  negative: string;
  charCaptions?: Array<{ positive: string; negative: string }>;
}

export interface ImageCandidate {
  id: string;
  path: string;
  createdAt: number;
  profileId: string;
  backendType: BackendType;
  modelOrWorkflow: string;
  seed?: number;
  width?: number;
  height?: number;
  finalPromptSnapshot: FinalPromptSnapshot;
  paramsSnapshot?: GenerationParamsSnapshot;
}

export interface GenerationParamsSnapshot {
  profileId: string;
  profileName: string;
  stylePresetId?: string;
  stylePresetName?: string;
  backendType: BackendType;
  modelOrWorkflow: string;
  promptMode?: PromptMode;
  sizePreset?: SizePreset;
  width?: number;
  height?: number;
  seed?: number;
  durationMs?: number;
  openaiParams?: { model: string; apiMode: OpenAiImageApiMode; sizeParam: OpenAiImageSizeParam; quality?: string };
  naiParams?: {
    model: NaiModelId;
    steps: number;
    scale: number;
    cfgRescale: number;
    sampler: NaiSampler;
    noiseSchedule: NaiNoiseSchedule;
    useCharCaptions: boolean;
    varietyBoost?: boolean;
  };
}

export type ImageHistorySource = 'floor' | 'style-preview';

export interface ImageHistoryEntry {
  id: string;
  path: string;
  createdAt: number;
  source: ImageHistorySource;
  starred: boolean;
  chatId?: string;
  messageId?: number;
  swipeId?: string;
  annotationId?: string;
  quote?: string;
  profileId: string;
  profileName: string;
  stylePresetId?: string;
  stylePresetName?: string;
  backendType: BackendType;
  modelOrWorkflow: string;
  seed?: number;
  width?: number;
  height?: number;
  durationMs?: number;
  finalPromptSnapshot: FinalPromptSnapshot;
  paramsSnapshot?: GenerationParamsSnapshot;
}

export interface SentenceAnnotation {
  id: string;
  source: 'manual' | 'auto';
  createdAt: number;
  anchor: TextAnchor;
  draft: PromptDraft;
  candidates: ImageCandidate[];
  selectedCandidateId: string | null;
  /** True when user explicitly clicked Hide; prevents background completion from auto-selecting. */
  manuallyHidden?: boolean;
}

export interface SwipeInkframeBucket {
  autoPlannedHash?: string;
  annotations: SentenceAnnotation[];
}

export interface MessageInkframeData {
  version: 1;
  bySwipe: Record<string, SwipeInkframeBucket>;
}

// ============================================================================
// 7. Message Target Key & Runtime Status
// ============================================================================

export interface AnnotationTargetKey {
  chatId: string;
  messageId: number;
  swipeId: string;
  annotationId: string;
}

export type AnnotationPhase =
  | 'idle'
  | 'prompting'
  | 'draft'
  | 'queued'
  | 'generating'
  | 'ready'
  | 'error';

export interface AnnotationRuntimeEntry {
  key: string;
  target: AnnotationTargetKey;
  phase: 'prompting' | 'queued' | 'generating' | 'error';
  failedPhase?: 'prompting' | 'generating' | 'saving';
  runToken: string;
  queuePosition?: number;
  errorMessage?: string;
  startedAt: number;
  cancel?: () => void;
}

// ============================================================================
// 8. Debug Log Schema (In-memory ring buffer, max 80 entries, secret-sanitized)
// ============================================================================

export type DebugLogKind = 'llm' | 'image';
export type DebugLogStatus = 'running' | 'success' | 'cancelled' | 'error';

export interface DebugLogLlmDetail {
  url: string;
  model: string;
  stream: boolean;
  messages: Array<{ role: string; content: string }>;
  rawResponse?: string;
  thinkContent?: string;
  parsedDraft?: unknown;
  errorRaw?: string;
}

export interface DebugLogImageDetail {
  backendType: BackendType;
  endpoint: string;
  channel?: ComfyChannel;
  modelOrWorkflow: string;
  payload: unknown;
  responseFormat?: string;
  savedPath?: string;
  errorRaw?: string;
}

export interface DebugLogEntry {
  id: string;
  timestamp: number;
  kind: DebugLogKind;
  status: DebugLogStatus;
  chatId?: string;
  messageId?: number;
  swipeId?: string;
  annotationIds?: string[];
  durationMs?: number;
  httpStatus?: number;
  errorSummary?: string;
  llmDetail?: DebugLogLlmDetail;
  imageDetail?: DebugLogImageDetail;
}
