import { COMIC_STORYBOARD_PLAN_PRESET_ID, DEFAULT_LLM_PRESETS, singlePanelPresetId } from './presets';
import { preparePromptSourceText, promptSourceSections, type PromptContextOptions } from './promptContext';
import { checkKeys, continuityEventsSchema, isRecord, optionalString, parseContinuityEvents, parsePromptFields,
  parseProtocolJson, promptFields, type ContinuityProtocolEvent, type PromptProtocolItem } from './promptProtocol';
import type { LlmPromptPreset, StoryboardOverlay, StoryboardReadingOrder, StoryboardTemplateId } from './types';

const panelCounts = { 'duet-split': 2, 'hero-inset': 3, 'comic-triptych': 3, 'comic-quad': 4, 'four-koma': 4 } satisfies
  Partial<Record<StoryboardTemplateId, number>>;
export type ComicPlanTemplateId = keyof typeof panelCounts;
export type ComicPlanOverlay = Omit<StoryboardOverlay, 'id' | 'style' | 'maxWidth'> & { style: 'speech' | 'narration' | 'sfx' };
export interface ComicPlanPanel extends Pick<PromptProtocolItem, 'basePrompt' | 'nlPrompt' | 'negative' | 'characters' | 'quote'> {
  overlays: ComicPlanOverlay[];
}
export interface ComicPagePlan {
  title: string;
  template: ComicPlanTemplateId;
  readingOrder?: StoryboardReadingOrder;
  panels: ComicPlanPanel[];
  continuityEvents?: ContinuityProtocolEvent[];
}

export { COMIC_PLAN_SYSTEM_INTRO } from './presets';

export function resolveComicPlanPreset(allPresets?: readonly LlmPromptPreset[]): LlmPromptPreset {
  return allPresets?.find(item => item.id === COMIC_STORYBOARD_PLAN_PRESET_ID)
    ?? allPresets?.find(item => item.targetHint === 'comic')
    ?? DEFAULT_LLM_PRESETS.find(item => item.id === COMIC_STORYBOARD_PLAN_PRESET_ID)!;
}

export function resolveSinglePanelPreset(preset: LlmPromptPreset, allPresets: readonly LlmPromptPreset[]): LlmPromptPreset {
  const pool = allPresets.some(item => item.id === preset.id) ? allPresets : [preset, ...allPresets];
  const id = singlePanelPresetId(preset.id, pool);
  if (id === preset.id) return preset;
  return allPresets.find(item => item.id === id) ?? DEFAULT_LLM_PRESETS.find(item => item.id === id)!;
}

const readingOrders: StoryboardReadingOrder[] = ['ltr', 'rtl', 'vertical'];
const overlayStyles: ComicPlanOverlay['style'][] = ['speech', 'narration', 'sfx'];
const position = { type: 'number', minimum: .12, maximum: .88 };
const tail = { type: 'number', minimum: .08, maximum: .92 };
const overlayFields = {
  style: { enum: overlayStyles }, text: { type: 'string', minLength: 1 }, speaker: { type: 'string' },
  x: position, y: position, tailX: tail, tailY: tail,
};
const panelFields = {
  quote: { type: 'string', minLength: 1, description: '逐字摘录本格对应的选中原文，用于定位标注' },
  ...promptFields,
  overlays: { type: 'array', maxItems: 3, items: { type: 'object', additionalProperties: false,
    required: ['style', 'text', 'x', 'y'], properties: overlayFields } },
};

export function getComicPlanProtocolPreview(options?: { continuityEnabled?: boolean }): string {
  const schema = {
    type: 'object', additionalProperties: false, required: ['title', 'template', 'panels'],
    properties: {
      title: { type: 'string', minLength: 1 }, template: { enum: Object.keys(panelCounts) }, readingOrder: { enum: readingOrders },
      panels: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'object', additionalProperties: false,
        required: ['basePrompt', 'characters', 'overlays'], properties: panelFields } },
      ...(options?.continuityEnabled && { continuityEvents: continuityEventsSchema }),
    },
    oneOf: Object.entries(panelCounts).map(([template, count]) => ({
      properties: { template: { const: template }, panels: { minItems: count, maxItems: count } },
    })),
  };
  return '严格输出一个 JSON 对象，禁止解释、Markdown 或额外字段。所有画内文字仅放入 overlays。'
    + (options?.continuityEnabled ? '仅在页级 continuityEvents 记录本楼明确发生的视觉变化，evidenceQuote 逐字摘录正文。' : '')
    + '\nJSON Schema:\n' + JSON.stringify(schema, null, 2);
}

export interface ComicPlanContextOptions extends Omit<PromptContextOptions, 'mode' | 'maxSelections'> {
  comicPlanPreset?: LlmPromptPreset;
  allPresets?: readonly LlmPromptPreset[];
  template?: ComicPlanTemplateId;
  panelCount?: 2 | 3 | 4;
}
export function buildComicPlanContext(options: ComicPlanContextOptions) {
  const plan = options.comicPlanPreset ?? resolveComicPlanPreset(options.allPresets);
  const preset = resolveSinglePanelPreset(options.preset, options.allPresets ?? DEFAULT_LLM_PRESETS);
  const selections = options.selections?.map(text => preparePromptSourceText(text, options.textCleaning)).filter(Boolean);
  const count = options.template ? panelCounts[options.template] : options.panelCount;
  const system = [plan.systemRules, plan.extraRules, plan.contextTemplate, preset.systemRules, preset.extraRules,
    '本次仅按以下漫画页协议输出。忽略单图规则中的画内台词和语义单元输出要求。', getComicPlanProtocolPreview(options)];
  const user = [...promptSourceSections(options),
    selections?.length ? '选中剧情（按原文顺序合并拆镜）：\n' + selections.map((text, i) => `[${i + 1}] ${text}`).join('\n') : '对本楼正文整体拆镜。',
    count && `期望版式：${options.template ?? '自动选择'}，共 ${count} 格。`];
  return [
    { role: 'system' as const, content: system.map(part => part.trim()).filter(Boolean).join('\n\n') },
    { role: 'user' as const, content: user.filter(Boolean).join('\n\n') },
  ];
}

export function clampComicOverlay(overlay: ComicPlanOverlay): ComicPlanOverlay {
  const result = { ...overlay };
  for (const key of ['x', 'y', 'tailX', 'tailY'] as const) {
    const value = overlay[key];
    if (value === undefined && (key === 'tailX' || key === 'tailY')) continue;
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`overlays.${key} 必须为有限数值`);
    const { minimum, maximum } = overlayFields[key];
    result[key] = Math.max(minimum, Math.min(maximum, value));
  }
  return result;
}

function parseOverlay(value: unknown): ComicPlanOverlay {
  if (!isRecord(value)) throw new Error('overlays 条目必须为对象');
  checkKeys(value, Object.keys(overlayFields));
  if (!overlayStyles.includes(value.style as ComicPlanOverlay['style'])) throw new Error('overlays.style 无效');
  if (typeof value.text !== 'string' || !value.text.trim()) throw new Error('overlays.text 不能为空');
  optionalString(value.speaker, 'overlays.speaker');
  return clampComicOverlay({ ...value, text: value.text.trim() } as ComicPlanOverlay);
}

function parsePanel(value: unknown): ComicPlanPanel {
  if (!isRecord(value)) throw new Error('画格必须为对象');
  checkKeys(value, Object.keys(panelFields));
  if (!Array.isArray(value.overlays) || value.overlays.length > 3) throw new Error('overlays 必须是最多 3 条的数组');
  const panel = parsePromptFields(value);
  if (value.quote !== undefined) {
    if (typeof value.quote !== 'string' || !value.quote.trim()) throw new Error('画格 quote 不能为空');
    panel.quote = value.quote;
  }
  return { ...panel, overlays: value.overlays.map(parseOverlay) };
}

export function parseComicPlanResponse(raw: string): ComicPagePlan {
  const { parsed } = parseProtocolJson(raw, '漫画拆镜响应不是有效 JSON 对象');
  if (!isRecord(parsed)) throw new Error('漫画拆镜响应必须是 JSON 对象');
  checkKeys(parsed, ['title', 'template', 'readingOrder', 'panels', 'continuityEvents']);
  if (typeof parsed.title !== 'string' || !parsed.title.trim()) throw new Error('漫画标题 title 不能为空');
  if (typeof parsed.template !== 'string' || !Object.hasOwn(panelCounts, parsed.template)) throw new Error('漫画模板 template 无效');
  const template = parsed.template as ComicPlanTemplateId;
  const readingOrder = (parsed.readingOrder === undefined ? 'ltr' : parsed.readingOrder) as StoryboardReadingOrder;
  if (!readingOrders.includes(readingOrder)) throw new Error('漫画阅读顺序 readingOrder 无效');
  if (!Array.isArray(parsed.panels) || parsed.panels.length !== panelCounts[template]) {
    throw new Error(`画格数量与模板不匹配，${template} 需要 ${panelCounts[template]} 格`);
  }
  const plan: ComicPagePlan = { title: parsed.title.trim(), template, readingOrder, panels: parsed.panels.map(parsePanel) };
  if (parsed.continuityEvents !== undefined) plan.continuityEvents = parseContinuityEvents(parsed.continuityEvents);
  return plan;
}
