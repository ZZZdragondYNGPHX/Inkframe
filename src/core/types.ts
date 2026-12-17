/**
 * SceneWeave authoritative domain models & cross-module contracts.
 * Pure TypeScript definitions with zero DOM / SillyTavern runtime dependencies.
 */

export type FloorStageViewMode = 'raw' | 'story' | 'theater';
export type FloorStageStyle = 'auto' | 'paper' | 'dark';
export type ThemeMode = 'auto' | 'dark' | 'light';
export type ResolvedTheme = 'dark' | 'light';

export const BACKEND_TYPES = ['nai', 'comfyui', 'openai'] as const;
export const WORKFLOW_MODES = ['illustration', 'comic'] as const;
export type BackendType = typeof BACKEND_TYPES[number];
export type WorkflowMode = typeof WORKFLOW_MODES[number];
export type StyleModeScope = 'all' | WorkflowMode;
export type PromptMode = 'tags' | 'hybrid' | 'natural';
export type SizePreset = 'portrait' | 'landscape' | 'square' | 'custom';

export const TTS_BACKEND_TYPES = ['openai_tts', 'fish_audio', 'mimo_tts', 'minimax', 'gptsovits'] as const;
export type TtsBackendType = typeof TTS_BACKEND_TYPES[number];
export const FISH_AUDIO_MODELS = ['s3-pro-free', 's3-pro', 'drama-3'] as const;
export type FishAudioModel = typeof FISH_AUDIO_MODELS[number];
export const DEFAULT_FISH_AUDIO_MODEL: FishAudioModel = 's3-pro-free';
export const MIMO_TTS_MODELS = ['mimo-v2.5-tts', 'mimo-v2.5-tts-voicedesign'] as const;
export type MimoTtsModel = typeof MIMO_TTS_MODELS[number];
export const DEFAULT_MIMO_TTS_MODEL: MimoTtsModel = 'mimo-v2.5-tts';
export const MIMO_TTS_PRESET_VOICES = [
  'mimo_default', '冰糖', '茉莉', '苏打', '白桦', 'Mia', 'Chloe', 'Milo', 'Dean',
] as const;
export type ExpressiveTextDialect = 'fish_audio' | 'mimo_tts' | 'manual';
export const SPEECH_EMOTIONS = ['neutral', 'happy', 'sad', 'angry', 'fear', 'whisper', 'excited', 'tender', 'sarcastic'] as const;
export type SpeechEmotion = typeof SPEECH_EMOTIONS[number];
export type SpeechSegmentKind = 'dialogue' | 'narration' | 'thought';
export type TtsScriptMode = 'rule' | 'director';
export type AudioStoragePolicy = 'auto' | 'server' | 'cache_only';
export const AUDIO_FORMATS = ['mp3', 'opus', 'ogg', 'wav'] as const;
export type AudioFormat = typeof AUDIO_FORMATS[number];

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

interface TtsConnectionBase {
  id: string;
  name: string;
  endpoint: string;
  autoAppendPath: boolean;
  timeoutMs: number;
}
export interface OpenAiTtsConnection extends TtsConnectionBase { type: 'openai_tts' }
export interface FishAudioConnection extends TtsConnectionBase { type: 'fish_audio' }
export interface MimoTtsConnection extends TtsConnectionBase { type: 'mimo_tts' }
export interface MinimaxTtsConnection extends TtsConnectionBase { type: 'minimax'; groupId?: string }
export interface GptSovitsConnection extends TtsConnectionBase { type: 'gptsovits' }
export type TtsConnection = OpenAiTtsConnection | FishAudioConnection | MimoTtsConnection | MinimaxTtsConnection | GptSovitsConnection;

export interface TtsProfile {
  id: string;
  name: string;
  backendType: TtsBackendType;
  connectionId: string;
  defaultVoiceId: string;
  narratorVoiceId?: string;
  format: AudioFormat;
  speed: number;
  volume?: number;
  pitch?: number;
  openaiTtsParams?: { model: string; instructions?: string; extraBodyJson?: string };
  fishAudioParams?: { model: FishAudioModel; latency?: 'normal' | 'balanced'; normalize?: boolean; emotionTags?: boolean };
  mimoTtsParams?: { model: MimoTtsModel; styleInstruction?: string; emotionTags?: boolean };
  minimaxParams?: { model: string; sampleRate?: number; bitrate?: number; languageBoost?: string };
  gptsovitsParams?: {
    textLang: string;
    promptLang: string;
    refAudioPath: string;
    promptText: string;
    topK?: number;
    topP?: number;
    temperature?: number;
    textSplitMethod?: string;
    streamingMode?: boolean;
  };
}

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

export type NaiNoiseSchedule = 'native' | 'karras' | 'exponential' | 'polyexponential';

export interface NaiSamplingParams {
  model: NaiModelId;
  steps: number;
  scale: number;
  cfgRescale: number;
  sampler: NaiSampler;
  noiseSchedule: NaiNoiseSchedule;
  useCharCaptions: boolean;
  useCoords?: boolean;
  legacyUc?: boolean;
  varietyBoost?: boolean;
  decrisper?: boolean;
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
  coverImage?: string;
  backendType: BackendType;
  mode: WorkflowMode;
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

export interface LlmPromptPreset {
  id: string;
  name: string;
  note?: string;
  builtin?: boolean;
  backendType: BackendType;
  mode: WorkflowMode;
  systemRules: string;
  extraRules: string;
  contextTemplate: string;
}

export interface StylePreset {
  id: string;
  name: string;
  builtin?: boolean;
  backendType: BackendType;
  modeScope: StyleModeScope;
  positivePrefix: string;
  positiveSuffix: string;
  negativePrompt: string;
}

// ============================================================================
// 4. Character Light Card (Static Anchor + Dynamic Override Invariant)
// ============================================================================

export interface CharacterEmotionVoiceOverride {
  voiceId?: string;
  refAudioPath?: string;
  promptText?: string;
  promptLang?: string;
  styleHint?: string;
}
export interface CharacterVoiceConfig extends CharacterEmotionVoiceOverride {
  enabled?: boolean;
  profileId?: string;
  speed?: number;
  pitch?: number;
  emotionRefs?: Partial<Record<SpeechEmotion, CharacterEmotionVoiceOverride>>;
}

export type CharacterImportConflictMode = 'skip' | 'fill_empty' | 'overwrite';
export type CharacterExtractSourceKind = 'st_current' | 'text' | 'fandom' | 'pack';

export interface CharacterDraftCandidate {
  name: string;
  qualifier?: string;
  aliases: string[];
  briefNote?: string;
  staticTraits: { tags: string; natural: string };
  defaultDynamic?: { tags?: string; natural?: string };
  sourceLabel?: string;
}

export interface CharacterPackV1 {
  format: 'sceneweave-characters';
  version: 1;
  exportedAt: number;
  qualifierFilter?: string;
  characters: CharacterCard[];
}

export type StSourceCategory = 'bound' | 'global';
export type StSourceBookKind = 'character_card' | 'embedded_lorebook' | 'world_info';

export interface StSourceBook {
  id: string;
  category: StSourceCategory;
  kind: StSourceBookKind;
  name: string;
  relationLabel: string;
  worldName?: string;
  loaded: boolean;
  entries: StSourceEntry[];
  dedupedCount?: number;
  error?: string;
}

export interface StSourceCatalog {
  books: StSourceBook[];
  entries: StSourceEntry[];
  suggestedQualifier: string;
  warnings: string[];
}

export interface StSourceEntry {
  id: string;
  sourceType: 'character_card' | 'group_member' | 'embedded_lorebook' | 'world_info' | 'chat_recent';
  sourceName: string;
  title: string;
  syntheticTitle?: boolean;
  keys: string[];
  content: string;
  charCount: number;
  recommended: boolean;
}

export interface CharacterCard {
  qualifier?: string;
  voice?: CharacterVoiceConfig;
  id: string;
  name: string;
  avatarImage?: string;
  /** Optional server-stored portrait path used as visual identity anchor (falls back to avatarImage when enabled). */
  referenceImage?: string;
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
  comicProfileId: string;
  textCleaning: TextCleaningConfig;
  contextPreviousMessages: number; // 0..5, default 1
  autoSelectOnAssistantMessage: boolean;
  autoSelectMaxSentences: number; // 1..5, default 2
  autoGenerateAfterPrompt: boolean;
  imageHistoryLimit: number;
  floorStageEnabled?: boolean;
  floorStageTheaterByDefault?: boolean;
  floorStageStyle?: FloorStageStyle;
  ttsEnabled?: boolean;
  voiceLlmConnectionId?: string;
  activeTtsProfileId?: string;
  ttsScriptMode?: TtsScriptMode;
  ttsAutoContinueNextFloor?: boolean;
  ttsPlaybackRate?: number;
  ttsStoragePolicy?: AudioStoragePolicy;
  ttsCacheLimitMb?: number;
  ttsPrefetchCount?: number;
  ttsDirectorExtraRules?: string;
  ttsConnections?: TtsConnection[];
  ttsProfiles?: TtsProfile[];
  /** V2: Enable causal visual continuity ledger & cross-floor ripple tracking (default true). */
  continuityEnabled?: boolean;
  /** V2: Enable native spatial coordinates in Director Stage when supported (default true). */
  directorUseCoordsByDefault?: boolean;
  /** V2: Auto-attach character referenceImage/avatarImage as visual reference (opt-in due to backend ref cost). */
  autoAttachCharacterRefs?: boolean;
  llmConnections: LlmConnection[];
  imageConnections: ImageConnection[];
  profiles: ModelProfile[];
  llmPresets: LlmPromptPreset[];
  stylePresets: StylePreset[];
  globalCharacters: CharacterCard[];
}

export interface InkframeChatMetadata {
  enabledGlobalQualifiers?: string[];
  version: 1;
  autoSelectOverride?: boolean;
  autoGenerateOverride?: boolean;
  continuityOverride?: boolean;
  ttsScriptModeOverride?: TtsScriptMode;
  characters: CharacterCard[];
}

// ============================================================================
// 6. Message-Level Annotation & Candidate Schema (message.extra.sceneweave)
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

export type DynamicResolutionMode = 'default' | 'resolved' | 'empty';

export type DynamicResolution =
  | { mode: 'default' }
  | { mode: 'resolved'; text: string }
  | { mode: 'empty' };

export interface DraftCharacterSlot {
  slotId?: string;
  cardId?: string;
  name: string;
  dynamicOverride?: string;
  suppressStatic?: boolean;
  center?: { x: number; y: number };
  /** Explicit dynamic handling: 'empty' suppresses defaultDynamic fallback (e.g. removed coat). */
  dynamicMode?: DynamicResolutionMode;
  negative?: string;
}

export interface PromptDraft {
  profileId: string;
  mode?: WorkflowMode;
  backendType?: BackendType;
  sizePreset: SizePreset;
  customWidth?: number;
  customHeight?: number;
  basePrompt: string;
  nlPrompt?: string;
  /** Scene UC supplements the style unless negativeOverride replaces both. */
  sceneNegative?: string;
  negativeOverride?: string;
  characters: DraftCharacterSlot[];
  /** V2: Optional structured director framing, blocking coordinates & visual references. */
  shot?: ShotSpec;
}

export interface FinalPromptSnapshot {
  positive: string;
  nl?: string;
  negative: string;
  charCaptions?: Array<{ positive: string; negative: string; center?: { x: number; y: number } }>;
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
  /** Exact quote text frozen when this candidate was generated (prevents floor vs gallery mismatch after re-sync). */
  quoteSnapshot?: string;
  finalPromptSnapshot: FinalPromptSnapshot;
  paramsSnapshot?: GenerationParamsSnapshot;
  lineage?: CandidateLineage;
  critique?: VisualCritique;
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
    useCoords?: boolean;
    legacyUc?: boolean;
    varietyBoost?: boolean;
    decrisper?: boolean;
  };
}

export type ImageHistorySource = 'floor' | 'profile-preview' | 'style-preview' | 'character-avatar';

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
  comicPageId?: string;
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

export interface AudioCandidate {
  id: string;
  createdAt: number;
  path?: string;
  cacheKey?: string;
  storage: 'server' | 'cache';
  mimeType: 'audio/mpeg' | 'audio/ogg' | 'audio/wav' | 'audio/opus';
  extension: AudioFormat;
  byteLength: number;
  durationMs?: number;
  profileId: string;
  backendType: TtsBackendType;
  voiceId: string;
  emotion: SpeechEmotion;
  spokenTextSnapshot: string;
}
export interface SpeechSegment {
  id: string;
  index: number;
  kind: SpeechSegmentKind;
  speaker: string;
  characterId?: string;
  rawText: string;
  spokenText: string;
  expressiveText?: string;
  expressiveDialect?: ExpressiveTextDialect;
  emotion: SpeechEmotion;
  direction?: string;
  pauseAfterMs?: number;
  startOffset?: number;
  endOffset?: number;
  candidates: AudioCandidate[];
  selectedCandidateId: string | null;
}
export interface VoiceScript {
  version: 1;
  mode: TtsScriptMode;
  sourceHash: string;
  createdAt: number;
  updatedAt: number;
  segments: SpeechSegment[];
}

export interface GalBeatPlan {
  id: string;
  title?: string;
  summary?: string;
  startAnchor: TextAnchor;
  annotationId: string;
  candidateId?: string;
}

export interface GalScenePlan {
  version: 1;
  sourceHash: string;
  beats: GalBeatPlan[];
}

export interface SwipeInkframeBucket {
  galRevision?: string;
  gal?: GalScenePlan;
  voice?: VoiceScript;
  autoPlannedHash?: string;
  swipeUid?: string;
  ledger?: LedgerNode[];
  storyboards?: StoryboardPage[];
  sceneAnchorImage?: string;
  sceneAnchorMeta?: {
    sceneId: string;
    sourceCandidateId?: string;
    cutOffset?: number;
  };
  annotations: SentenceAnnotation[];
}

export interface MessageInkframeData {
  version: 1;
  messageUid?: string;
  bySwipe: Record<string, SwipeInkframeBucket>;
}

// ============================================================================
// 9. V2 Causal Visual Continuity Ledger, Director Stage, Critique & Storyboard
// ============================================================================

export type VisualFactCategory =
  | 'wardrobe'
  | 'hair'
  | 'condition'
  | 'held_item'
  | 'location'
  | 'time_of_day'
  | 'weather'
  | 'lighting'
  | 'atmosphere'
  | 'prop';

export type VisualFactScope = 'persistent' | 'scene' | 'shot';
export type VisualFactSource = 'explicit' | 'inferred' | 'user';
export type VisualEventOperation = 'set' | 'clear' | 'transfer' | 'enter_scene' | 'leave_scene';

export interface VisualEvidenceRef {
  messageId?: number;
  messageUid?: string;
  swipeId?: string;
  swipeUid?: string;
  quote: string;
  start?: number;
  end?: number;
}

export interface VisualFact {
  id: string;
  /** 'scene' for scene facts, 'char:<nameOrId>' for character facts, 'obj:<key>' for tracked props. */
  entityId: string;
  entityLabel: string;
  category: VisualFactCategory;
  field: string;
  value: string;
  scope: VisualFactScope;
  source: VisualFactSource;
  sourceEventId?: string;
  pinned?: boolean;
  evidence?: VisualEvidenceRef;
  updatedAt: number;
}

export interface VisualEvent {
  id: string;
  operation: VisualEventOperation;
  entityId: string;
  entityLabel: string;
  category: VisualFactCategory;
  field: string;
  value?: string;
  /** Target entity for atomic 'transfer' operations (e.g. prop handed to another character). */
  targetEntityId?: string;
  targetEntityLabel?: string;
  scope: VisualFactScope;
  source: VisualFactSource;
  /** Optional stable annotation owner for shot-scoped events so deleting an annotation drops its shot fact. */
  annotationId?: string;
  galBeatId?: string;
  /** UTF-16 offset within the message where this event takes effect (intra-floor ordering). */
  effectiveOffset: number;
  evidenceQuote?: string;
  createdAt: number;
}

export interface LedgerNode {
  id: string;
  schemaVersion: 1;
  messageUid: string;
  swipeUid: string;
  sourceHash: string;
  parentDigest: string;
  nodeDigest: string;
  readThrough: number;
  coverage: 'complete' | 'partial' | 'manual';
  events: VisualEvent[];
  createdAt: number;
}

export interface VisualState {
  sceneId: string;
  historyDigest: string;
  scene: Record<string, VisualFact>;
  characters: Record<string, Record<string, VisualFact>>;
  /** Explicitly cleared character fields (prevents defaultDynamic fallback resurrection). */
  clearedCharacterFields: Record<string, string[]>;
  objects: Record<string, VisualFact>;
}

export interface UsedFactSnapshot {
  factId: string;
  entityId: string;
  entityLabel: string;
  category: VisualFactCategory;
  field: string;
  value: string;
  sourceMessageId?: number;
  sourceQuote?: string;
}

export type ImpactReason =
  | 'fact_changed'
  | 'fact_cleared'
  | 'fact_transferred'
  | 'history_diverged'
  | 'reference_missing';

export interface ImpactDetail {
  factId: string;
  entityLabel: string;
  field: string;
  previousValue: string;
  currentValue?: string;
  reason: ImpactReason;
  sourceMessageId?: number;
  sourceQuote?: string;
}

export interface AnnotationImpact {
  annotationId: string;
  messageId: number;
  swipeId: string;
  candidateId?: string;
  severity: 'high' | 'medium';
  reasons: ImpactDetail[];
  summary: string;
}

export type ShotFraming = 'auto' | 'close' | 'medium' | 'wide';
export type ShotAngle = 'auto' | 'eye' | 'high' | 'low' | 'dutch';
export type ShotRelation = 'new' | 'continue' | 'reverse' | 'detail' | 'scene_cut';
export type SubjectDepth = 'front' | 'middle' | 'back';

export interface ShotSubjectLayout {
  slotId: string;
  characterId?: string;
  name: string;
  /** Normalized stage center coordinates in [0.05, 0.95]. */
  x: number;
  y: number;
  /** Relative normalized extent in [0.1, 1.0]. */
  w: number;
  h: number;
  depth: SubjectDepth;
  /** 'viewer' | 'left' | 'right' | another subject's slotId */
  gazeTarget?: string;
}

export type VisualReferenceRole =
  | 'identity'
  | 'outfit'
  | 'style'
  | 'environment'
  | 'composition'
  | 'base'
  | 'mask';

export interface VisualReference {
  id: string;
  role: VisualReferenceRole;
  /** Server-stored relative image path (never Base64 in persisted state). */
  path: string;
  characterId?: string;
  sourceCandidateId?: string;
  strength?: number;
  fidelity?: number;
  required?: boolean;
  label?: string;
}

export interface ShotSpec {
  framing: ShotFraming;
  angle: ShotAngle;
  relation: ShotRelation;
  useCoords: boolean;
  parentCandidateId?: string;
  subjects: ShotSubjectLayout[];
  references: VisualReference[];
  editStrength?: number;
  editNoise?: number;
  editInstruction?: string;
}

export interface BackendCapabilities {
  imageInputs: boolean;
  identityReference: 'none' | 'global' | 'perSubject';
  spatialControl: 'text' | 'centers' | 'regions';
  editing: 'none' | 'instruction' | 'mask';
  maxReferences: number;
  notes: string[];
}

export type CritiqueStatus = 'pass' | 'fail' | 'uncertain' | 'not_visible';

export interface CritiquePredicate {
  id: string;
  factId?: string;
  category: string;
  predicate: string;
  weight: number;
  precondition?: string;
}

export interface CritiqueFinding {
  id: string;
  predicateId: string;
  factId?: string;
  category: string;
  predicate: string;
  weight: number;
  status: CritiqueStatus;
  observation: string;
  source: 'manual' | 'vision';
  confidence?: number;
  repairMode?: 'prompt' | 'edit' | 'inpaint';
  repairHint?: string;
}

export interface VisualCritique {
  candidateId: string;
  createdAt: number;
  source: 'manual' | 'vision';
  findings: CritiqueFinding[];
  /** Passed weight / judgeable weight in [0, 1]. */
  passRate: number;
  /** Judgeable weight / total weight in [0, 1]. */
  coverageRate: number;
}

export interface CandidateLineage {
  parentCandidateId?: string;
  operation: 'generate' | 'img2img' | 'edit' | 'inpaint';
  historyDigest?: string;
  usedFacts?: UsedFactSnapshot[];
  referencePaths?: string[];
  critiqueId?: string;
}

export type StoryboardTemplateId = 'ln-spread' | 'duet-split' | 'hero-inset' | 'comic-triptych' | 'comic-quad' | 'four-koma';
export type StoryboardReadingOrder = 'ltr' | 'rtl' | 'vertical';
export type StoryboardBubbleStyle = 'speech' | 'narration' | 'sfx' | 'caption';

export interface StoryboardOverlay {
  id: string;
  style: StoryboardBubbleStyle;
  text: string;
  /** Normalized position [0, 1] inside the panel rect. */
  x: number;
  y: number;
  maxWidth?: number;
  speaker?: string;
  tailX?: number;
  tailY?: number;
}

export interface StoryboardPanel {
  id: string;
  annotationId?: string;
  candidateId?: string;
  imagePath?: string;
  imageSize?: ImageDimensions;
  quote?: string;
  crop: {
    cx: number;
    cy: number;
    zoom: number;
  };
  overlays: StoryboardOverlay[];
}

export interface StoryboardPage {
  profileId?: string;
  backendType?: BackendType;
  sourceExcerpt?: string;
  sourceSelections?: string[];
  sourceAnchors?: TextAnchor[];
  id: string;
  title: string;
  template: StoryboardTemplateId;
  readingOrder: StoryboardReadingOrder;
  createdAt: number;
  updatedAt: number;
  exportedPath?: string;
  panels: StoryboardPanel[];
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
  | 'saving'
  | 'ready'
  | 'error';

export interface AnnotationRuntimeEntry {
  key: string;
  target: AnnotationTargetKey;
  phase: 'prompting' | 'queued' | 'generating' | 'saving' | 'error';
  failedPhase?: 'prompting' | 'generating' | 'saving';
  /** True only when a prompt/anchor save failed and a cached pending payload is awaiting retrySave without re-calling LLM. */
  retryPromptSave?: boolean;
  runToken: string;
  queuePosition?: number;
  errorMessage?: string;
  startedAt: number;
  cancel?: () => void;
}

// ============================================================================
// 8. Debug Log Schema (In-memory ring buffer, max 80 entries, secret-sanitized)
// ============================================================================

export type DebugLogKind = 'llm' | 'image' | 'tts';
export type DebugLogStatus = 'running' | 'success' | 'cancelled' | 'error';

export type LlmContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export type LlmMessageContent = string | LlmContentPart[];

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: LlmMessageContent;
}

export interface DebugLogLlmDetail {
  url: string;
  model: string;
  stream: boolean;
  taskLabel?: string;
  connectionMode?: LlmConnectionMode;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  stage?: 'request' | 'parse' | 'validate';
  messages: Array<{ role: string; content: LlmMessageContent }>;
  rawResponse?: string;
  rawResponseLength?: number;
  thinkContent?: string;
  parsedDraft?: unknown;
  warning?: string;
  errorCode?: string;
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
  ttsDetail?: { backendType: TtsBackendType; profileId: string; segmentId?: string; emotion: SpeechEmotion;
    textLength: number; extension?: AudioFormat; byteLength?: number; storage?: AudioCandidate['storage']; warning?: string; errorRaw?: string };
}
