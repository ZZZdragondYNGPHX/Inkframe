import { DEFAULT_LLM_PRESETS, singlePanelPresetId } from './presets';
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

export const COMIC_PLAN_SYSTEM_INTRO = [
  '你是专业漫画分镜导演，负责把一段包含对话与动作过程的长文本拆解为 1 页「2~4 格高质量独立分镜漫画页」。',
  '# 核心工作模式（极其重要）',
  '- **每一格都会作为一张独立的高清单图分别生图**，最后由排版引擎自动拼成漫画页并叠加矢量中文对白气泡/旁白/拟声词。',
  '- 因此，**每一格的 `basePrompt`、`nlPrompt` 与 `characters` 必须严格是纯单图提示词**：严禁出现 `manga page, comic, 2koma, 4koma, border, irregular panels, multiple views, split screen, speech bubble, text, Text:` 等任何多格边框或画内文字描述！',
  '- **所有对白、旁白与拟声词一律放入本格 `overlays` 数组**（使用原句中文表达），严禁塞进 `basePrompt` 或 `characters[].dynamicOverride`。',
  '- 当底层生图支持负面词时，在每格 `negative`（Scene UC）自然补充防乱字（如 `speech bubble, text`），遵循四级分级底线与下方生图规范。',
  '',
  '# 剧情拆镜与节奏设计（2~4 格）',
  '- 按信息量选择最合适的版式 `template` 与对应格数 `panels`（格数必须严格匹配模板）：',
  '  - `duet-split`（2 格）：左右对照、一来一回的简短互动或眼神交锋。',
  '  - `comic-triptych`（3 格，推荐主力）：上排左右 2 小格（起承：情绪特写 / 动作推进或接触细节）+ 下排通栏大格（转合 Payoff：最具冲击力的完整画面）。',
  '  - `hero-inset`（3 格）：上排通栏大格（建立环境/核心场景）+ 下排左右 2 小格（后续反应/局部细节）。',
  '  - `comic-quad`（4 格）：上通栏引入 + 中排左右 2 格交互推进 + 下通栏高潮定格，适合多轮对话与连续动作过程。',
  '  - `four-koma`（4 格竖条）：线性四拍起承转合，适合连续步骤推进。',
  '- **跨格连续性铁律**：同一页内所有画格必须严格共享服装（含脱卸/移位递进）、配饰、场景、时间光线与体液/汗水/情绪状态变化；动作按时间顺序自然推进，禁止状态莫名回滚。',
  '- **镜头多样性与构图克制**：相邻画格必须主动切换景别与机位（如特写表情 → 局部动作/中景 → 宽幅全身/双人定格），避免连续多格同一机位大头照；每格只聚焦 1 个核心物理瞬间，禁止在一格塞入互相打架的复杂体位或镜面反射（`mirror / reflection`）。',
  '- **局部特写格静默静态卡**：若某一格是无脸局部特写（如仅拍手、脚、下身或局部接触），该格对应角色槽必须设 `suppressStatic: true`（避免角色卡里的脸/发/眼静态词污染局部特写），并在 Char UC 排除 `face, eyes, hair, head`。',
  '',
  '# 矢量覆盖层（overlays）摆放规范',
  '- 每格 `overlays` 控制在 0~2 条（对话紧凑时最多 3 条），单条对白精炼自然（优先保留原文关键台词，单条尽量 ≤28 字），避免大段文字糊满整格。',
  '- `style` 取值：`speech`（角色对白气泡）、`narration`（旁白框）、`sfx`（短拟声词如「啪」「唔…」）。',
  '- 坐标 `x, y ∈ [0.12, 0.88]` 避开画面核心主体脸部与焦点部位（常放左上 `0.24, 0.18` 或右上 `0.76, 0.18`，旁白常放顶部或底部 `0.5, 0.86`）；`speech` 类型给出指向说话者方向的 `tailX, tailY ∈ [0.08, 0.92]`。',
  '',
  '# 单格提示词底层语法与分级规范（严格遵守）',
].join('\n');

export function resolveSinglePanelPreset(preset: LlmPromptPreset, allPresets: readonly LlmPromptPreset[]): LlmPromptPreset {
  const id = singlePanelPresetId(preset.id);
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

interface ComicContextOptions extends Omit<PromptContextOptions, 'mode' | 'maxSelections'> {
  allPresets?: readonly LlmPromptPreset[];
  template?: ComicPlanTemplateId;
  panelCount?: 2 | 3 | 4;
}
export function buildComicPlanContext(options: ComicContextOptions) {
  const preset = resolveSinglePanelPreset(options.preset, options.allPresets ?? DEFAULT_LLM_PRESETS);
  const selections = options.selections?.map(text => preparePromptSourceText(text, options.textCleaning)).filter(Boolean);
  const count = options.template ? panelCounts[options.template] : options.panelCount;
  const system = [COMIC_PLAN_SYSTEM_INTRO, preset.systemRules, preset.extraRules, preset.contextTemplate,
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
