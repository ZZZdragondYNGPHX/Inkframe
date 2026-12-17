import { clampStageCoord } from './director';
import type { DraftCharacterSlot, SemanticUnit, SemanticUnitRole, VisualEventOperation, VisualFactCategory, VisualFactScope } from './types';

export interface ContinuityProtocolEvent {
  operation: VisualEventOperation;
  entity: 'scene' | `@${string}` | `obj:${string}`;
  category: VisualFactCategory;
  field: string;
  value?: string;
  targetEntity?: string;
  scope?: VisualFactScope;
  evidenceQuote?: string;
}

export interface PromptProtocolItem {
  index?: number;
  quote?: string;
  basePrompt: string;
  nlPrompt?: string;
  negative?: string;
  characters: DraftCharacterSlot[];
  semanticUnits?: SemanticUnit[];
  continuityEvents?: ContinuityProtocolEvent[];
}
export interface PromptProtocolOptions {
  mode: 'manual' | 'auto';
  selectionCount?: number;
  maxSelections?: number;
  sourceText?: string;
}

const continuityRule = '若本楼正文发生明确的视觉状态变化（如换装、脱下衣物、头发弄湿、受伤、交接/拿起/放下道具、进入新地点、时间/天气/光线切换），请在对应条目的可选字段 continuityEvents 中输出结构化变化事件；仅记录正文明确表达的变化，未提及的既有服装与环境自动继承，切勿臆测。';
const operations: VisualEventOperation[] = ['set', 'clear', 'transfer', 'enter_scene', 'leave_scene'];
const categories: VisualFactCategory[] = ['wardrobe', 'hair', 'condition', 'held_item', 'location', 'time_of_day', 'weather', 'lighting', 'atmosphere', 'prop'];
const scopes: VisualFactScope[] = ['persistent', 'scene', 'shot'];
const entityPattern = /^(?:scene|(?:[@＠]|obj:)\S[^\r\n]*)$/;
const eventProperties = {
  operation: { enum: operations },
  entity: { type: 'string', pattern: entityPattern.source, description: 'scene、@角色名、@角色名#标注 或 obj:道具名' },
  category: { enum: categories },
  field: { type: 'string', pattern: '\\S' },
  value: { type: 'string' },
  targetEntity: { type: 'string', description: '转交时填写接收方 @角色名' },
  scope: { enum: scopes },
  evidenceQuote: { type: 'string', description: '逐字摘录本楼发生变化的原文' },
};

export const promptFields = {
  basePrompt: { type: 'string', minLength: 1 }, nlPrompt: { type: 'string' },
  negative: { type: 'string', description: '本图场景级通用负面补充（Scene UC），如分级底线与全局场景排除项；不复述画风通用画质负面词' },
  characters: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['characterRef'], properties: {
    characterRef: { type: 'string', description: '必须以 @ 开头（如 @宇都宫紫苑、@路易 或 @faceless male）；名录角色只引用不复述静态外貌，未入名录的同框互动角色也必须建槽并在 dynamicOverride 写清外观、着装与动作' },
    dynamicOverride: { type: 'string', description: '非空时完全替换默认动态；必须完整写清本次保留服装、暴露状态、表情与动作' },
    negative: { type: 'string', description: '单角色负面补充（Char UC）：因景别/背对/遮挡不可见的部位、互斥词、防串色排除其他角色标志特征、防默认视线与构图漂移' },
    suppressStatic: { type: 'boolean', description: '局部无脸特写格（如仅拍手/脚/下身/器物，画面无脸无发）设为 true，跳过角色卡静态外貌展开以防污染' },
    center: { type: 'object', additionalProperties: false, required: ['x', 'y'], properties: {
      x: { type: 'number', minimum: 0.05, maximum: 0.95 }, y: { type: 'number', minimum: 0.05, maximum: 0.95 },
    }, description: '多格漫画或需精确定位时，提供主体所在画格/位置的归一化中心坐标' },
  } } },
};
export const continuityEventsSchema = { type: 'array', items: {
  type: 'object', additionalProperties: false, required: ['operation', 'entity', 'category', 'field'], properties: eventProperties,
} };

export function getPromptProtocolPreview(mode: 'manual' | 'auto' = 'manual', options?: { continuityEnabled?: boolean }): string {
  const properties = {
    ...(mode === 'manual' ? { index: { type: 'integer', minimum: 1, description: '对应 [1]..[N]，每个编号恰好一次' } } : { quote: { type: 'string', minLength: 1, description: '必须逐字摘录本楼正文原句，不得改写' } }),
    ...promptFields,
    semanticUnits: { type: 'array', description: '顺带拆解原句中 2~6 个影响插画的核心视觉语义单元，用原句语言表达；aliases 预展开等价同义、近义表达及指代以容忍改写润色，negated 表示原命题是否否定。', items: { type: 'object', additionalProperties: false, required: ['role', 'text', 'weight'], properties: {
      role: { enum: ['subject', 'action', 'object', 'state', 'setting'] }, text: { type: 'string', minLength: 1 },
      weight: { type: 'number', minimum: 0.1, maximum: 1 }, aliases: { type: 'array', items: { type: 'string' } }, negated: { type: 'boolean' },
    } } },
    ...(options?.continuityEnabled ? { continuityEvents: continuityEventsSchema } : {}),
  };
  const instructions = '严格输出一个 JSON 数组，禁止解释、Markdown 或额外字段。不得生成宽高或画幅。手动模式按全部编号输出，自动模式输出不超过指定上限的原句。'
    + (options?.continuityEnabled ? `\n${continuityRule}\n` : '');
  return instructions + 'JSON Schema:\n' + JSON.stringify({ type: 'array', items: { type: 'object', additionalProperties: false, required: [mode === 'manual' ? 'index' : 'quote', 'basePrompt', 'characters'], properties } }, null, 2);
}

export function stripThinkBlocks(raw: string): { text: string; thinkContent: string } {
  const thoughts: string[] = [];
  const text = raw.replace(/<think\b[^>]*>([\s\S]*?)<\/think\s*>/gi, (_match, content: string) => { thoughts.push(content); return ''; });
  if (/<\/?think\b/i.test(text)) throw new Error('思考块未闭合，无法解析提示词');
  return { text: text.trim(), thinkContent: thoughts.join('\n\n') };
}

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
export function checkKeys(value: Record<string, unknown>, allowed: string[]): void {
  if (Object.keys(value).some(key => !allowed.includes(key))) throw new Error('提示词 JSON 含未约定字段');
}
export function optionalString(value: unknown, field: string): string | undefined {
  if (value !== undefined && typeof value !== 'string') throw new Error(`${field} 必须为字符串`);
  return value as string | undefined;
}

export function parseContinuityEvents(value: unknown): ContinuityProtocolEvent[] {
  if (!Array.isArray(value)) throw new Error('continuityEvents 必须为数组');
  return value.map((entry: unknown) => {
    if (!isRecord(entry)) throw new Error('continuityEvents 事件必须为对象');
    checkKeys(entry, Object.keys(eventProperties));
    const operation = entry.operation as VisualEventOperation;
    const category = entry.category as VisualFactCategory;
    if (!operations.includes(operation)) throw new Error('continuityEvents operation 无效');
    if (!categories.includes(category)) throw new Error('continuityEvents category 无效');
    if (typeof entry.entity !== 'string' || !entityPattern.test(entry.entity.trim())) throw new Error('continuityEvents entity 无效');
    if (typeof entry.field !== 'string' || !entry.field.trim()) throw new Error('continuityEvents field 不能为空');
    const event: ContinuityProtocolEvent = {
      operation, entity: entry.entity.trim().replace(/^＠/, '@') as ContinuityProtocolEvent['entity'], category, field: entry.field.trim(),
    };
    if (entry.scope !== undefined) {
      if (!scopes.includes(entry.scope as VisualFactScope)) throw new Error('continuityEvents scope 无效');
      event.scope = entry.scope as VisualFactScope;
    }
    for (const key of ['value', 'targetEntity', 'evidenceQuote'] as const) {
      if (entry[key] !== undefined) event[key] = optionalString(entry[key], `continuityEvents ${key}`);
    }
    return event;
  });
}

function parseSemanticUnits(value: unknown): SemanticUnit[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) throw new Error('semanticUnits 必须为数组');
  const roles: SemanticUnitRole[] = ['subject', 'action', 'object', 'state', 'setting'];
  return value.map((entry: unknown) => {
    if (!isRecord(entry)) throw new Error('semanticUnits 单元必须为对象');
    checkKeys(entry, ['role', 'text', 'weight', 'aliases', 'negated']);
    if (!roles.includes(entry.role as SemanticUnitRole)) throw new Error('semanticUnits role 无效');
    if (typeof entry.text !== 'string' || !entry.text.trim()) throw new Error('semanticUnits text 不能为空');
    if (typeof entry.weight !== 'number' || !Number.isFinite(entry.weight)) throw new Error('semanticUnits weight 必须为有限数值');
    if (entry.aliases !== undefined && (!Array.isArray(entry.aliases) || entry.aliases.some(alias => typeof alias !== 'string'))) throw new Error('semanticUnits aliases 必须为字符串数组');
    if (entry.negated !== undefined && typeof entry.negated !== 'boolean') throw new Error('semanticUnits negated 必须为布尔值');
    const unit: SemanticUnit = { role: entry.role as SemanticUnitRole, text: entry.text.trim(), weight: Math.max(0.1, Math.min(1, entry.weight)) };
    if (entry.aliases !== undefined) unit.aliases = [...new Set((entry.aliases as string[]).map(alias => alias.trim()).filter(alias => alias && alias !== unit.text))];
    if (entry.negated !== undefined) unit.negated = entry.negated;
    return unit;
  });
}

function protocolJsonBody(text: string): string {
  // Scan outside quoted strings for markdown code fences.
  // Only unwrap when there is exactly one closed fence block and no extra JSON/unclosed fence outside it.
  const fences: number[] = [];
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (inString) {
      if (c === '\\' && i + 1 < text.length) i++;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') {
      inString = true;
    } else if (c === '`' && text.startsWith('```', i)) {
      fences.push(i);
      i += 2;
    }
  }
  if (fences.length === 2) {
    const openEnd = text.slice(fences[0]! + 3, fences[1]!).match(/^(?:json)?[ \t]*\r?\n?/i);
    if (openEnd) {
      const innerStart = fences[0]! + 3 + openEnd[0].length;
      const before = text.slice(0, fences[0]!);
      const after = text.slice(fences[1]! + 3);
      const hasJsonPayload = (segment: string) => /\{|\[\s*(?:["{\[\-\d]|true|false|null)/.test(segment);
      if (!hasJsonPayload(before) && !hasJsonPayload(after)) {
        return text.slice(innerStart, fences[1]!).trim();
      }
    }
  } else if (fences.length > 0) {
    // Odd/unclosed fence or multiple fenced blocks: never silently drop later blocks.
    return text;
  }
  if (text.startsWith('{') || text.startsWith('[') || text.startsWith('"')) return text;
  const start = text.search(/[{\[]/);
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
  if (start < 0 || end < start || /[{\[]/.test(text.slice(end + 1))) return text;
  return text.slice(start, end + 1);
}

function repairProtocolJson(raw: string): string {
  const text = protocolJsonBody(raw);
  const closers: string[] = [];
  let result = '', inString = false, lastToken = '', trailingComma = -1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (inString) {
      if (c === '\\' && i + 1 < text.length) {
        result += c + text[++i];
        continue;
      }
      if (c === '"') inString = false;
      result += c === '\n' ? '\\n' : c === '\r' ? '\\r' : c === '\t' ? '\\t' : c;
      continue;
    }
    if (c === '"') inString = true;
    else if (c === '{' || c === '[') closers.push(c === '{' ? '}' : ']');
    else if (c === '}' || c === ']') {
      if (closers.at(-1) !== c) {
        result += ' '; // Keep adjacent tokens separate when discarding an extra closer.
        continue;
      }
      closers.pop();
      if (trailingComma >= 0) result = result.slice(0, trailingComma);
    }
    if (!/\s/.test(c)) {
      trailingComma = c === ',' && lastToken !== '[' && lastToken !== '{' ? result.length : -1;
      lastToken = c;
    }
    result += c;
  }
  // Never synthesize missing delimiters. JSON.parse rejects incomplete containers and strings.
  return result.trim();
}

export function parseProtocolJson(raw: string, errorMessage: string) {
  const stripped = stripThinkBlocks(raw);
  let cleanedText = stripped.text.replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, '$1').trim();
  let parsed: unknown;
  try { parsed = JSON.parse(cleanedText); }
  catch {
    cleanedText = repairProtocolJson(stripped.text);
    try { parsed = JSON.parse(cleanedText); } catch { throw new Error(errorMessage); }
  }
  return { parsed, cleanedText, thinkContent: stripped.thinkContent };
}

function parseCharacterSlot(slot: unknown): DraftCharacterSlot {
  if (!isRecord(slot)) throw new Error('角色槽必须为对象');
  checkKeys(slot, Object.keys(promptFields.characters.items.properties));
  const name = typeof slot.characterRef === 'string' ? slot.characterRef.trim().replace(/^[@＠]+/, '').trim() : '';
  if (!name) throw new Error('角色 characterRef 不能为空');
  const character: DraftCharacterSlot = { name,
    dynamicOverride: optionalString(slot.dynamicOverride, 'dynamicOverride'), negative: optionalString(slot.negative, 'negative') };
  if (slot.suppressStatic !== undefined) {
    if (typeof slot.suppressStatic !== 'boolean') throw new Error('suppressStatic 必须为布尔值');
    character.suppressStatic = slot.suppressStatic;
  }
  if (slot.center !== undefined) {
    const center = slot.center;
    if (!isRecord(center) || Object.keys(center).length !== 2 ||
        typeof center.x !== 'number' || !Number.isFinite(center.x) || typeof center.y !== 'number' || !Number.isFinite(center.y)) {
      throw new Error('center 必须是仅含有限数值 x、y 的对象');
    }
    character.center = { x: clampStageCoord(center.x), y: clampStageCoord(center.y) };
  }
  return character;
}

export function parsePromptFields(value: Record<string, unknown>): PromptProtocolItem {
  if (typeof value.basePrompt !== 'string' || !value.basePrompt.trim()) throw new Error('basePrompt 不能为空');
  if (!Array.isArray(value.characters)) throw new Error('characters 必须为数组');
  const item: PromptProtocolItem = { basePrompt: value.basePrompt.trim(), nlPrompt: optionalString(value.nlPrompt, 'nlPrompt'),
    characters: value.characters.map(parseCharacterSlot) };
  if (value.negative !== undefined) item.negative = optionalString(value.negative, 'negative');
  return item;
}

export function parsePromptResponse(raw: string, options: PromptProtocolOptions | number = { mode: 'manual', selectionCount: 1 }): { items: PromptProtocolItem[]; thinkContent: string; cleanedText: string } {
  const config = typeof options === 'number' ? { mode: 'manual' as const, selectionCount: options } : options;
  const { parsed, cleanedText, thinkContent } = parseProtocolJson(raw, '提示词响应不是有效 JSON 数组');
  if (!Array.isArray(parsed)) throw new Error('提示词响应必须是 JSON 数组');
  const expected = config.selectionCount ?? 1;
  if (config.mode === 'manual' && parsed.length !== expected) throw new Error('返回数量与选句数量不一致');
  if (config.mode === 'auto' && parsed.length > (config.maxSelections ?? 2)) throw new Error('自动选句超过数量上限');
  const indices = new Set<number>();
  const quotes = new Set<string>();
  const items: PromptProtocolItem[] = parsed.map((value: unknown) => {
    if (!isRecord(value)) throw new Error('提示词条目必须为对象');
    checkKeys(value, [config.mode === 'manual' ? 'index' : 'quote', ...Object.keys(promptFields), 'semanticUnits', 'continuityEvents']);
    const item = parsePromptFields(value);
    if (value.semanticUnits !== undefined) item.semanticUnits = parseSemanticUnits(value.semanticUnits);
    if (value.continuityEvents !== undefined) item.continuityEvents = parseContinuityEvents(value.continuityEvents);
    if (config.mode === 'manual') {
      if (!Number.isInteger(value.index) || (value.index as number) < 1 || (value.index as number) > expected || indices.has(value.index as number)) throw new Error('选句编号缺失、重复或越界');
      item.index = value.index as number;
      indices.add(item.index);
    } else {
      if (typeof value.quote !== 'string' || !value.quote.trim() || quotes.has(value.quote) || (config.sourceText !== undefined && !config.sourceText.includes(value.quote))) throw new Error('自动选句 quote 必须为本楼不重复的原文摘录');
      item.quote = value.quote;
      quotes.add(item.quote);
    }
    return item;
  });
  if (config.mode === 'manual') items.sort((a, b) => a.index! - b.index!);
  return { items, thinkContent, cleanedText };
}
