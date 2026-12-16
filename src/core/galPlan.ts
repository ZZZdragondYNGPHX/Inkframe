import { DEFAULT_LLM_PRESETS, isNativeMangaPreset } from './presets';
import { isMultiPanelDraft } from './promptAssemble';
import { promptSourceSections, type PromptContextOptions } from './promptContext';
import { checkKeys, continuityEventsSchema, isRecord, optionalString, parseContinuityEvents, parsePromptFields,
  parseProtocolJson, promptFields, type ContinuityProtocolEvent } from './promptProtocol';
import type { DraftCharacterSlot, InkframeSettings, LlmMessage, LlmPromptPreset, ModelProfile, ShotAngle, ShotFraming,
  ShotRelation, SpeechSegmentKind, TextAnchor } from './types';

export const GAL_PLAN_DIRECTOR_RULES = `【GAL 视觉小说分幕导演指令】
你正在为当前楼层的视觉小说（GAL）演出规划完整事件 CG 分幕。本楼正文已按朗读顺序切分为带编号的句子 [1]..[N]。
请识别本楼中真正发生视觉事件推进、动作阶段转换、姿态/距离变化或场景氛围切换的关键节点，规划 1..{maxBeats} 幕完整构图画面（建议节奏清晰、每幕承载一段连贯剧情，避免为普通闲聊频繁无意义切图）。

核心规则：
1. 每幕必须填写 1-based 整数 startLine（该幕从第几句开始切入画面），所有幕次的 startLine 必须严格递增且互不重复；每幕画面将从 startLine 持续展示到下一幕开始前。若开篇几句仅为过渡铺垫，第一幕可从首个关键视觉事件句开始。
2. title 用 12 字以内简短中文概括本幕画面事件；summary 用 30 字以内简短中文说明本幕构图焦点与人物动作阶段。
3. 若「本楼已有可用插画」中已有与某幕高度契合的画面，可直接填写 reuseAnnotationId 复用该插画（此时无需重复填写 basePrompt / characters）；需要新绘制画面时，严禁填写 reuseAnnotationId，必须严格遵循上方单图预设的提示词语法、角色槽（@角色名）、分级与负面规范，填写 basePrompt、characters 及可选的 nlPrompt、negative、framing（auto/close/medium/wide）、angle（auto/eye/high/low/dutch）、relation（new/continue/reverse/detail/scene_cut）。
4. 同一场景内连续推进的动作阶段（如前后动作演进、距离拉近或姿态变换），后一幕建议将 relation 设为 continue 或 detail 以保持环境氛围衔接；明确切换空间或时间时设为 scene_cut。
5. 严格输出单个合法 JSON 对象，禁止解释、Markdown 包裹或未约定字段；严禁输出宽高、画幅或一图多格排版标签。`;

export interface GalPlanDraftBeat {
  id: string;
  startLineIndex: number;
  unmapped?: boolean;
  originalAnchor?: TextAnchor;
  profileId?: string;
  title: string;
  summary?: string;
  reuseAnnotationId?: string;
  basePrompt?: string;
  nlPrompt?: string;
  negative?: string;
  characters?: DraftCharacterSlot[];
  framing?: ShotFraming;
  angle?: ShotAngle;
  relation?: ShotRelation;
}

export interface GalPlanDraft {
  sourceHash: string;
  profileId: string;
  beats: GalPlanDraftBeat[];
  continuityEvents?: ContinuityProtocolEvent[];
  parentDigest?: string;
}

export interface GalExistingIllustrationSummary {
  annotationId: string;
  lineIndex: number;
  quote: string;
  promptSummary: string;
}

export interface GalPlanContextOptions extends Omit<PromptContextOptions, 'mode' | 'maxSelections' | 'selections' | 'singlePanelOverride'> {
  lines: ReadonlyArray<{ index: number; speakerLabel: string; kind: SpeechSegmentKind; text: string }>;
  maxBeats?: number;
  existingIllustrations?: readonly GalExistingIllustrationSummary[];
}

const profileError = 'GAL 分幕仅支持单图模型方案，请切换到非多格单图方案';
export function isGalIllustrationProfile(profile: ModelProfile, presets: readonly LlmPromptPreset[] = []): boolean {
  const manga = (preset: LlmPromptPreset) => preset.id === profile.llmPresetId && isNativeMangaPreset(preset);
  return profile.mode === 'illustration' && !presets.some(manga) && !DEFAULT_LLM_PRESETS.some(manga);
}

export function resolveGalEligibleProfiles(config: Pick<InkframeSettings, 'profiles' | 'llmPresets'>): ModelProfile[] {
  return config.profiles.filter(profile => isGalIllustrationProfile(profile, config.llmPresets));
}

export function resolveGalProfile(config: Pick<InkframeSettings, 'profiles' | 'llmPresets' | 'activeProfileId'>,
  preferredProfileId?: string): ModelProfile {
  const eligible = resolveGalEligibleProfiles(config);
  const profile = preferredProfileId ? eligible.find(item => item.id === preferredProfileId)
    : eligible.find(item => item.id === config.activeProfileId) ?? eligible[0];
  if (!profile) throw new Error(profileError);
  return profile;
}

const budget = (value = 3) => Number.isFinite(value) ? Math.max(1, Math.min(6, Math.trunc(value))) : 3;
const framing: ShotFraming[] = ['auto', 'close', 'medium', 'wide'];
const angle: ShotAngle[] = ['auto', 'eye', 'high', 'low', 'dutch'];
const relation: ShotRelation[] = ['new', 'continue', 'reverse', 'detail', 'scene_cut'];
const beatFields = {
  startLine: { type: 'integer', minimum: 1 }, title: { type: 'string', pattern: '\\S' }, summary: { type: 'string' },
  framing: { enum: framing }, angle: { enum: angle }, relation: { enum: relation },
};

export function getGalPlanProtocolPreview(options: { maxBeats?: number; continuityEnabled?: boolean; allowReuse?: boolean } = {}): string {
  const item = { type: 'object', additionalProperties: false, required: ['startLine', 'title'] };
  const draw = { ...item, required: [...item.required, 'basePrompt', 'characters'], properties: { ...beatFields, ...promptFields } };
  const reuse = { ...item, required: [...item.required, 'reuseAnnotationId'],
    properties: { ...beatFields, reuseAnnotationId: { type: 'string', minLength: 1 } } };
  const schema = { type: 'object', additionalProperties: false, required: ['beats'], properties: {
    beats: { type: 'array', minItems: 1, maxItems: budget(options.maxBeats),
      items: options.allowReuse === false ? draw : { oneOf: [draw, reuse] } },
    ...(options.continuityEnabled && { continuityEvents: continuityEventsSchema }),
  } };
  return (options.continuityEnabled ? '顶层 continuityEvents 只记录本楼明确发生的视觉变化，evidenceQuote 逐字摘录正文。\n' : '')
    + 'JSON Schema:\n' + JSON.stringify(schema, null, 2);
}

export function buildGalPlanContext(options: GalPlanContextOptions): Array<LlmMessage & { content: string }> {
  const { preset, lines, existingIllustrations } = options;
  if (preset.mode !== 'illustration' || isNativeMangaPreset(preset)) throw new Error(profileError);
  const maxBeats = budget(options.maxBeats);
  const system = [preset.systemRules, preset.extraRules, preset.contextTemplate,
    GAL_PLAN_DIRECTOR_RULES.replace('{maxBeats}', String(maxBeats)),
    getGalPlanProtocolPreview({ maxBeats, continuityEnabled: options.continuityEnabled, allowReuse: !!existingIllustrations?.length })];
  const user = [...promptSourceSections(options),
    '本楼朗读顺序：\n' + lines.map(line => `[${line.index + 1}] (${line.speakerLabel}) ${line.text}`).join('\n'),
    existingIllustrations?.length && '本楼已有可用插画（优先复用，避免重复生图）：\n' +
      existingIllustrations.map(({ lineIndex, ...rest }) => JSON.stringify({ startLine: lineIndex + 1, ...rest })).join('\n')];
  return [{ role: 'system', content: system.map(part => part.trim()).filter(Boolean).join('\n\n') },
    { role: 'user', content: user.filter(Boolean).join('\n\n') }];
}

function shotField<T extends string>(value: unknown, key: string, choices: T[]): T | undefined {
  if (value === undefined) return;
  if (!choices.includes(value as T)) throw new Error(`GAL 分幕 ${key} 无效`);
  return value as T;
}

export function parseGalPlanResponse(raw: string, options: {
  lineCount: number; maxBeats?: number; validReuseIds?: ReadonlySet<string>; profileId: string; sourceHash: string;
}): { draft: GalPlanDraft; thinkContent: string; cleanedText: string } {
  const { parsed, thinkContent, cleanedText } = parseProtocolJson(raw, 'GAL 分幕响应不是有效 JSON 对象');
  if (!isRecord(parsed)) throw new Error('GAL 分幕响应必须是 JSON 对象');
  checkKeys(parsed, ['beats', 'continuityEvents']);
  const limit = budget(options.maxBeats);
  if (!Array.isArray(parsed.beats) || !parsed.beats.length || parsed.beats.length > limit) {
    throw new Error(`GAL 分幕 beats 数量必须为 1..${limit}`);
  }
  let previous = 0;
  const beats = parsed.beats.map((value: unknown): GalPlanDraftBeat => {
    if (!isRecord(value)) throw new Error('GAL 分幕条目必须为对象');
    checkKeys(value, [...Object.keys(beatFields), ...Object.keys(promptFields), 'reuseAnnotationId']);
    const { startLine, title } = value;
    if (typeof startLine !== 'number' || !Number.isInteger(startLine) || startLine <= previous || startLine > options.lineCount) {
      throw new Error('GAL 分幕 startLine 必须是范围内严格递增的句子编号');
    }
    previous = startLine;
    if (typeof title !== 'string' || !title.trim()) throw new Error('GAL 分幕 title 不能为空');
    const beat = { id: crypto.randomUUID(), startLineIndex: startLine - 1, title: title.trim(),
      summary: optionalString(value.summary, 'summary'), framing: shotField(value.framing, 'framing', framing),
      angle: shotField(value.angle, 'angle', angle), relation: shotField(value.relation, 'relation', relation) };
    if (value.reuseAnnotationId !== undefined) {
      const id = optionalString(value.reuseAnnotationId, 'reuseAnnotationId')?.trim();
      if (!id || !options.validReuseIds?.has(id)) throw new Error('reuseAnnotationId 必须指向本楼可用插画');
      if (Object.keys(promptFields).some(key => key in value)) throw new Error('reuseAnnotationId 与 basePrompt 等生图字段不能并存');
      return { ...beat, reuseAnnotationId: id };
    }
    const prompt = parsePromptFields(value);
    if (isMultiPanelDraft(prompt)) throw new Error('GAL 分幕不允许多格漫画');
    return { ...beat, ...prompt };
  });
  const draft: GalPlanDraft = { sourceHash: options.sourceHash, profileId: options.profileId, beats };
  if (parsed.continuityEvents !== undefined) draft.continuityEvents = parseContinuityEvents(parsed.continuityEvents);
  return { draft, thinkContent, cleanedText };
}
