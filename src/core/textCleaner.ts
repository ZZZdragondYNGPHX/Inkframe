import type { TextCleaningConfig, TextCleanPreset, TextCleanResult, TextCleanRule } from './types';

export function isValidCleanTagName(tagName: string): boolean {
  return tagName.length > 0 && /^[^\s<>/"'=]+$/.test(tagName);
}

export const DEFAULT_TEXT_CLEAN_RULES: TextCleanRule[] = [
  ...['think', 'thinking', 'thought', 'UpdateVariable', 'update_variable', 'status', 'lk_status'].map((tagName, index): TextCleanRule => ({
    id: `builtin-drop-${tagName}`, name: `移除 <${tagName}>`, enabled: true, builtin: true,
    mode: 'tag_name', tagName, action: 'drop_block', order: (index + 1) * 10,
  })),
  { id: 'builtin-unwrap-content', name: '保留 <content> 正文', enabled: true, builtin: true, mode: 'tag_name', tagName: 'content', action: 'unwrap_keep', order: 80 },
  { id: 'builtin-drop-status-placeholder', name: '移除状态占位符', enabled: true, builtin: true, mode: 'custom_regex', pattern: '<StatusPlaceHolderImpl\\s*/?>', flags: 'gi', action: 'drop_block', order: 90 },
];

const tagRule = (tagName: string, action: TextCleanRule['action'] = 'drop_block'): TextCleanRule => ({
  id: `builtin-${action === 'unwrap_keep' ? 'unwrap' : 'drop'}-${tagName}`, name: `${action === 'unwrap_keep' ? '保留' : '移除'} <${tagName}>`,
  enabled: true, builtin: true, mode: 'tag_name', tagName, action, order: 0,
});
const preset = (id: string, name: string, rules: TextCleanRule[]): TextCleanPreset => ({
  id, name, builtin: true, stripInvisibleChars: true, rules: rules.map((rule, index) => ({ ...rule, order: (index + 1) * 10 })),
});
export const BUILTIN_TEXT_CLEAN_PRESETS: TextCleanPreset[] = [
  preset('preset-standard', '默认标准（酒馆通用）', DEFAULT_TEXT_CLEAN_RULES),
  preset('preset-deep-cot', '深度思维链与旁白净化', [...DEFAULT_TEXT_CLEAN_RULES, ...['reasoning', 'cot', 'analysis', 'ooc', 'summary', 'details'].map(tag => tagRule(tag))]),
  preset('preset-structured-prose', '结构化前端卡（纯正文提取）', [
    ...DEFAULT_TEXT_CLEAN_RULES, ...['story', 'text'].map(tag => tagRule(tag, 'unwrap_keep')),
    ...['statusbar', 'state', 'memory', 'options', 'choices'].map(tag => tagRule(tag)),
  ]),
  preset('preset-minimal', '极简模式（仅去思维链）', ['think', 'thinking', 'thought'].map(tag => tagRule(tag))),
];
export function applyTextCleanPreset(preset: TextCleanPreset): Pick<TextCleaningConfig, 'stripInvisibleChars' | 'rules'> {
  return { stripInvisibleChars: preset.stripInvisibleChars, rules: preset.rules.map((rule, index) => ({ ...rule, order: (index + 1) * 10 })) };
}
export function createDefaultTextCleaningConfig(): TextCleaningConfig {
  return { enabled: true, stripInvisibleChars: true, rules: DEFAULT_TEXT_CLEAN_RULES.map(rule => ({ ...rule })), presets: [] };
}

/** Ignore escaped characters and character classes before inspecting repetition structure.
 * Lazy suffixes belong to the preceding quantifier, so *?, +? and ?? stay valid.
 */
export function isSafeCleanRegex(pattern: string): boolean {
  if (!pattern || pattern.length > 1024 || /\\[1-9]|\\k</.test(pattern)) return false;
  const atoms = pattern.replace(/\\./g, 'x').replace(/\[(?:\\.|[^\]\\])*\]/g, 'x');
  const groups: Array<{ quantified: boolean; alternative: boolean }> = [{ quantified: false, alternative: false }];
  let closed: typeof groups[number] | undefined, quantified = false;
  const tokens = atoms.match(/\(\?(?:[:=!]|<[=!])|\(\?<[^>]+>|[()]|[+*?]\??|\{\d+(?:,\d*)?\}\??|./g) ?? [];
  for (const token of tokens) {
    if (token.startsWith('(')) { groups.push({ quantified: false, alternative: false }); closed = undefined; quantified = false; }
    else if (token === ')') {
      closed = groups.length > 1 ? groups.pop() : undefined;
      if (closed) { groups.at(-1)!.quantified ||= closed.quantified; groups.at(-1)!.alternative ||= closed.alternative; }
      quantified = false;
    } else if (/^[+*?{]/.test(token)) {
      if (quantified || closed?.quantified || closed?.alternative) return false;
      if (token.startsWith('{') && Math.max(...(token.match(/\d+/g) ?? []).map(Number)) > 1000) return false;
      groups.at(-1)!.quantified = true; quantified = true; closed = undefined;
    } else {
      if (token === '|') groups.at(-1)!.alternative = true;
      closed = undefined; quantified = false;
    }
  }
  return !/([a-zA-Z0-9])[+*]\??\1[+*]/.test(atoms);
}

function substitute(template: string, match: RegExpExecArray, source: string): string {
  return template.replace(/\$([$&`']|\d{1,2}|<[^>]+>)/g, (token, key: string) => {
    if (key === '$') return '$';
    if (key === '&') return match[0];
    if (key === '`') return source.slice(0, match.index);
    if (key === "'") return source.slice(match.index + match[0].length);
    if (key.startsWith('<')) return match.groups ? match.groups[key.slice(1, -1)] ?? '' : token;
    const index = Number(key);
    if (index > 0 && index < match.length) return match[index] ?? '';
    const first = Number(key[0]);
    return key.length === 2 && first > 0 && first < match.length ? (match[first] ?? '') + key[1] : token;
  });
}

interface MappedText { text: string; offsets: number[] }
const joinMapped = (parts: MappedText[]): MappedText => ({ text: parts.map(part => part.text).join(''), offsets: parts.flatMap(part => part.offsets) });
const sliceMapped = (source: MappedText, start: number, end = source.text.length): MappedText => ({ text: source.text.slice(start, end), offsets: source.offsets.slice(start, end) });
const syntheticText = (text: string): MappedText => ({ text, offsets: Array(text.length).fill(-1) });

function cleanMessageTextInternal(raw: string, config: Partial<TextCleaningConfig> = {}): { result: TextCleanResult; droppedRanges: Array<{ start: number; end: number }> } {
  let mapped: MappedText = { text: raw, offsets: Array.from({ length: raw.length }, (_, index) => index) };
  const result: TextCleanResult = { raw, cleanedText: raw, sourceOffsets: mapped.offsets, removedSegments: [], appliedRuleIds: [], warnings: [] };
  const droppedRanges: Array<{ start: number; end: number }> = [];
  if (config.enabled === false) return { result, droppedRanges };
  if (config.stripInvisibleChars !== false) {
    const invisible = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\u2800]/;
    mapped = { text: raw.replace(new RegExp(invisible, 'g'), ''), offsets: mapped.offsets.filter(index => !invisible.test(raw[index]!)) };
  }
  for (const rule of [...(config.rules ?? DEFAULT_TEXT_CLEAN_RULES)].filter(rule => rule.enabled).sort((a, b) => a.order - b.order)) {
    let touched = false;
    const record = (rawBlock: string, content: MappedText, rawSpanOffsets?: number[]): MappedText => {
      touched = true;
      result.removedSegments.push({ ruleId: rule.id, ruleName: rule.name, action: rule.action, raw: rawBlock, content: content.text });
      if (rule.action === 'drop_block' && rawSpanOffsets) {
        const valid = rawSpanOffsets.filter(offset => offset >= 0);
        if (valid.length) droppedRanges.push({ start: valid[0]!, end: valid.at(-1)! + 1 });
      }
      return rule.action === 'unwrap_keep' ? content : { text: '', offsets: [] };
    };
    if (rule.mode === 'custom_regex') {
      const pattern = rule.pattern ?? '';
      if (mapped.text.length > 262144 || !isSafeCleanRegex(pattern)) {
        result.warnings.push(`${rule.name}: 正则超出安全执行范围`);
        continue;
      }
      let regex: RegExp;
      // Match indices preserve the exact origin of capture groups used by unwrap_keep.
      try { regex = new RegExp(pattern, (rule.flags ?? 'gis').includes('d') ? rule.flags : (rule.flags ?? 'gis') + 'd'); }
      catch (error) { result.warnings.push(`${rule.name}: ${String(error)}`); continue; }
      const source = mapped, parts: MappedText[] = [];
      let cursor = 0, matches = 0, match: RegExpExecArray | null;
      while ((match = regex.exec(source.text))) {
        if (++matches > 10000) { result.warnings.push(`${rule.name}: 已达到 10000 次匹配上限`); break; }
        const [start, end] = match.indices![1] ?? match.indices![0]!;
        const replacement = record(match[0], sliceMapped(source, start, end), source.offsets.slice(match.index, match.index + match[0].length));
        parts.push(sliceMapped(source, cursor, match.index), rule.replaceWith === undefined ? replacement : syntheticText(substitute(rule.replaceWith, match, source.text)));
        cursor = match.index + match[0].length;
        if (!regex.global && !regex.sticky) break;
        if (!match[0].length) {
          // Advance a complete code point for Unicode regexes to avoid retrying a surrogate pair.
          regex.lastIndex += regex.unicode && (source.text.codePointAt(regex.lastIndex) ?? 0) > 0xffff ? 2 : 1;
        }
      }
      parts.push(sliceMapped(source, cursor));
      mapped = joinMapped(parts);
    } else if (rule.tagName) {
      const name = rule.tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const tokens = new RegExp(`<\\s*(/?)\\s*${name}(?=[\\s/>]|$)(?:"[^"]*"|'[^']*'|[^'">])*(?:>|$)`, 'gi');
      const source = mapped;
      interface Frame { start: number; parts: MappedText[] }
      const root: MappedText[] = [], stack: Frame[] = [];
      const output = () => stack.at(-1)?.parts ?? root;
      let cursor = 0;
      for (const token of source.text.matchAll(tokens)) {
        output().push(sliceMapped(source, cursor, token.index));
        cursor = token.index + token[0].length;
        if (token[1]) {
          const frame = stack.pop();
          if (frame) output().push(record(source.text.slice(frame.start, cursor), joinMapped(frame.parts), source.offsets.slice(frame.start, cursor)));
          else record(token[0], { text: '', offsets: [] }, source.offsets.slice(token.index, cursor));
        } else if (/\/\s*>$/.test(token[0])) output().push(record(token[0], { text: '', offsets: [] }, source.offsets.slice(token.index, cursor)));
        else stack.push({ start: token.index, parts: [] });
      }
      output().push(sliceMapped(source, cursor));
      while (stack.length) {
        const frame = stack.pop()!;
        output().push(record(source.text.slice(frame.start), joinMapped(frame.parts), source.offsets.slice(frame.start)));
      }
      mapped = joinMapped(root);
    }
    if (touched) result.appliedRuleIds.push(rule.id);
  }
  const start = mapped.text.length - mapped.text.trimStart().length;
  const end = mapped.text.trimEnd().length;
  mapped = sliceMapped(mapped, start, Math.max(start, end));
  result.cleanedText = mapped.text;
  result.sourceOffsets = mapped.offsets;
  return { result, droppedRanges };
}

export function cleanMessageText(raw: string, config: Partial<TextCleaningConfig> = {}): TextCleanResult {
  return cleanMessageTextInternal(raw, config).result;
}

/** Resolve only quotes composed entirely of surviving source characters without spanning dropped blocks. */
export function resolveCleanedQuoteRange(raw: string, config: Partial<TextCleaningConfig> | undefined, quote: string,
  occupied: Array<{ start: number; end: number }> = []): { start: number; end: number } | undefined {
  if (!quote) return;
  const { result: { cleanedText, sourceOffsets }, droppedRanges } = cleanMessageTextInternal(raw, config);
  for (let start = cleanedText.indexOf(quote); start >= 0; start = cleanedText.indexOf(quote, start + 1)) {
    const offsets = sourceOffsets.slice(start, start + quote.length);
    if (!offsets.length || offsets.includes(-1)) continue;
    const range = { start: offsets[0]!, end: offsets.at(-1)! + 1 };
    if (droppedRanges.some(drop => drop.start >= range.start && drop.end <= range.end)) continue;
    if (!occupied.some(other => range.start < other.end && range.end > other.start)) return range;
  }
}
