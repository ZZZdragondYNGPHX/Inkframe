import { characterRoster } from './characterRoster';
import type { STMessage } from '../st/types';
import { createAnchor, resolveAnchor } from './anchor';
import { computeMessageSourceHash } from './continuity';
import { createCharacterIndex, findCharacter, findCharacterInIndex, type CharacterLookupIndex } from './charExpand';
import { isRecord, stripThinkBlocks } from './promptProtocol';
import { DEFAULT_FISH_AUDIO_MODEL, DEFAULT_MIMO_TTS_MODEL, FISH_AUDIO_MODELS, MIMO_TTS_MODELS, SPEECH_EMOTIONS,
  type CharacterCard, type CharacterVoiceConfig, type ExpressiveTextDialect, type FishAudioModel, type LlmMessage, type MimoTtsModel, type SpeechEmotion,
  type SpeechSegment, type SpeechSegmentKind, type TextCleaningConfig, type TtsProfile, type TtsReadingMode, type VoiceScript, type VisualState } from './types';

export function computeVoiceSourceHash(message: STMessage, textCleaning?: Partial<TextCleaningConfig>): string {
  // Buckets already isolate branches. A constant preserves existing first-swipe hashes across reindexing.
  return computeMessageSourceHash(message, 'voice', '0', textCleaning);
}

export const VOICE_DIRECTOR_SYSTEM_PROMPT = `你是专业有声剧与视觉小说语音导演。请将给定楼层的角色扮演正文（已清洗隐藏标签）按阅读顺序切分为逐句语音演出剧本，同时用于剧场化正文排版与多角色 TTS 引擎配音。

核心规范：
1. 顺次切分，各归其位：按阅读顺序将本楼正文逐段切分为彼此独立、首尾衔接的片段。原文每一处文字只归属一条最贴切的 segment，所有片段的 rawText 按序拼接即可完整还原本楼正文。
2. 旁白与对白在引号边界清晰分界：
   - narration：承载环境描写、动作神态与“某某说道：”等引导语，在引号前自然收束，将引号内的台词交给独立的 dialogue 片段承载；
   - dialogue：承载角色实际说出口的对白。段落内出现「动作引导 + 引号对白」时依次切分为 narration → dialogue；出现「前对白 + 居中动作叙述 + 后对白」时按原文顺序切分为 dialogue → narration → dialogue，使每句台词留在原位独立演出；
   - thought：承载角色内心独白或明确心理活动；
   - 嵌在句子内部的书名、器物名、专有名词或强调词（如『札里夫义手』、『延期利息』）作为所在句子的有机成分，随原句留在同一片段内。
3. 忠实摘录与自然朗读：
   - rawText 直接逐字摘录自本楼正文对应连续区间（dialogue 保留原文外层引号以与前后旁白无缝衔接），以便前端精准对齐插画与分镜漫画位置；
   - spokenText 为剧场排版与 TTS 合成使用的干净纯台词：忠实保留原句含义与自然标点，dialogue 去掉最外层成对引号，并温和清理多余星号、分隔线、颜文字等纯装饰符号，将语气动作提示统一写在 direction 字段中。
4. 精准归属说话人 speaker：
   - narration 固定填 "narrator"；
   - dialogue 与 thought 结合上下文准确还原说话人，优先选用「角色名录」中的规范角色名（原文使用昵称、代词或省略提示语时同样映射为规范名）；名录外角色保留原文称呼，无法判断时使用默认楼层说话人。
5. 情绪与表演指导：
   - emotion 从以下枚举中择一填写：neutral、happy、sad、angry、fear、whisper、excited、tender、sarcastic；
   - direction 用 20 字以内的简短中文描写本句语气、停顿、呼吸感或情绪层次（同时作为剧场视图给读者看的精炼导演注记与 TTS 表演指令）；
   - pauseAfterMs 填写本句结束后的建议停顿毫秒数（0 到 1500 的整数，普通句 250~400，转折或情绪留白 500~900）。
6. 输出格式：直接输出单个合法 JSON 对象（纯 JSON 文本）。
切分示例（原文：“先别急着走。”林深放下桌上的『旧怀表』，压低嗓音道，“雨马上就停了。”）：
{"segments":[{"kind":"dialogue","speaker":"林深","rawText":"“先别急着走。”","spokenText":"先别急着走。","emotion":"tender","direction":"轻声安抚，语速放缓","pauseAfterMs":300},{"kind":"narration","speaker":"narrator","rawText":"林深放下桌上的『旧怀表』，压低嗓音道，","spokenText":"林深放下桌上的『旧怀表』，压低嗓音道，","emotion":"neutral","direction":"平稳叙述，略作停顿","pauseAfterMs":250},{"kind":"dialogue","speaker":"林深","rawText":"“雨马上就停了。”","spokenText":"雨马上就停了。","emotion":"tender","direction":"温和笃定，尾音轻落","pauseAfterMs":400}]}`;

export type DirectorVoiceGuidance =
  | { dialect: 'fish_audio'; models: FishAudioModel[] }
  | { dialect: 'mimo_tts'; models: MimoTtsModel[] };

export function resolveDirectorVoiceGuidance({ activeProfile, profiles = [], characters = [] }: {
  activeProfile?: TtsProfile;
  profiles?: readonly TtsProfile[];
  characters?: readonly CharacterCard[];
}): DirectorVoiceGuidance | undefined {
  const candidates = [activeProfile];
  for (const { voice } of characters) {
    if (voice?.profileId && voice.enabled !== false) candidates.push(profiles.find(profile => profile.id === voice.profileId));
  }
  let dialect: ExpressiveTextDialect | undefined;
  const models = new Set<FishAudioModel | MimoTtsModel>();
  for (const profile of candidates) {
    if (!profile || (dialect && dialect !== profile.backendType)) continue;
    if (profile.backendType === 'fish_audio' && profile.fishAudioParams?.emotionTags !== false) {
      const model = profile.fishAudioParams?.model ?? DEFAULT_FISH_AUDIO_MODEL;
      if (!FISH_AUDIO_MODELS.includes(model)) continue;
      dialect = 'fish_audio';
      models.add(model);
    } else if (profile.backendType === 'mimo_tts' && profile.mimoTtsParams?.emotionTags !== false) {
      const model = profile.mimoTtsParams?.model ?? DEFAULT_MIMO_TTS_MODEL;
      if (!MIMO_TTS_MODELS.includes(model)) continue;
      dialect = 'mimo_tts';
      models.add(model);
    }
  }
  if (dialect === 'fish_audio') return { dialect, models: FISH_AUDIO_MODELS.filter(model => models.has(model)) };
  if (dialect === 'mimo_tts') return { dialect, models: MIMO_TTS_MODELS.filter(model => models.has(model)) };
}

export function buildVoiceDirectorSystemPrompt(guidance?: DirectorVoiceGuidance): string {
  if (!guidance?.models.length) return VOICE_DIRECTOR_SYSTEM_PROMPT;
  const models = [...new Set<string>(guidance.models)].join('、');
  if (guidance.dialect === 'mimo_tts') {
    const guide = `MiMo-V2.5-TTS 语音表现控制指南（当前启用模型：${models}）：
除上述字段外，请为每条 segment 额外输出可选字段 "expressiveText"（嵌入 MiMo-V2.5 行内音频/风格标签的朗读文本），同时保持 "spokenText" 为干净的纯台词（不含任何控制标签）。本引擎会同时把你的 "direction" 作为自然语言全局风格指令传给模型，因此 "direction" 应精准写明本句的语气基调、复合情绪、语速或气息质感（如「压抑愤怒，语速偏慢」「轻快带笑，尾音微微上扬」）。

expressiveText 编写规范：
1. 忠实保留 spokenText 的完整台词文本，不得增删剧情台词或改写原意，仅在合适位置插入控制标签。
2. 风格与局部情绪标签（使用半角圆括号 (...)，支持简短中文或多维度组合）：
   - 放在句首或句中情绪转折处，引导语气、音量、语速与状态切换，例如 (调侃)、(声音变轻)、(突然停顿)、(轻笑｜带点释然)、(低声｜情绪塌陷般平静)、(急促｜呼喊)、(爆发，愤怒压不住)。
3. 副语言与节奏点标签（使用方括号 [...] 或圆括号 (...)，放在实际发生处）：
   - 例如 [pause]、[sigh]、[sniffles]、[crying]、[whispering]、(叹气)、(轻笑)、(深吸一口气)。
4. 仅在明确为歌词演唱的片段且模型为 mimo-v2.5-tts 时，可在句首使用 (唱歌) 标签；普通对白与旁白禁止使用 (唱歌)。
5. 严禁输出尖括号 XML 标签（如 <whisper>...</whisper>）或多说话人标记（如 <|speaker:0|>）。
6. 克制自然原则：全局基调优先交给 direction 表达；平静旁白或无明显句内转折的普通句子可省略 expressiveText；每句内联标签建议不超过 2～3 处，避免过度标注。`;
    const design = 'VoiceDesign 音色定制提示：当前包含 mimo-v2.5-tts-voicedesign 模型，该模型依据自然语言指令实时塑造音色与情绪，不支持 (唱歌) 标签。请在 direction 中兼顾当句语气、语速与发声质感（如气声、沙哑、清亮、克制），以便与角色/方案的音色描述自然融合。';
    const example = `含 expressiveText 的输出示例：
{"segments":[{"kind":"dialogue","speaker":"角色名","rawText":"原文片段","spokenText":"今天的雨下得有点久，不过没关系，你辛苦了。","expressiveText":"今天的雨下得有点久。[pause] (声音变轻) 不过没关系，[sniffles] 你辛苦了。","emotion":"tender","direction":"克制温柔，略带疲惫，语速放缓","pauseAfterMs":450}]}`;
    return [VOICE_DIRECTOR_SYSTEM_PROMPT, guide, ...(guidance.models.includes('mimo-v2.5-tts-voicedesign') ? [design] : []), example].join('\n\n');
  }
  const guide = `Fish Audio 语音表现控制指南（当前启用模型：${models}）：
除上述字段外，请为每条 segment 额外输出可选字段 "expressiveText"（带 Fish Audio 表现控制标记的朗读文本），同时保持 "spokenText" 为干净的纯台词（不含任何控制标签）。

expressiveText 编写规范：
1. 忠实保留 spokenText 的完整台词文本，不得增删剧情台词或改写原意，仅在合适位置插入控制标签。
2. 方括号行内指令 [...]（使用简短英文）：
   - 情绪/语气与自然语言演出指导：放在句首或情绪转折前，例如 [happy]、[sad]、[angry]、[scared]、[excited]、[whisper]、[soft tone]、[sarcastic]、[warm, reassuring]、[voice breaking]、[barely holding it together, forcing a smile]；
   - 停顿与副语言点标签：放在实际发生处，例如 [pause]、[long pause]、[breath]、[sigh]、[chuckle]、[laughing]、[shaky breath]、[gasp]。
3. 成对作用域标签 <tag>...</tag>（仅用于需要局部强调或变调的少数关键词句）：
   - 仅允许使用以下 7 种官方标签：<whisper>...</whisper>、<soft>...</soft>、<emphasis>...</emphasis>、<stress>...</stress>、<forceful>...</forceful>、<slow>...</slow>、<fast>...</fast>；
   - 标签必须严格成对闭合，不得嵌套同名标签，不得自造其他尖括号标签。
4. 严禁使用已弃用的圆括号情绪标签（如 (happy)、(whispering)），严禁输出多说话人标记（如 <|speaker:0|>）。
5. 克制自然原则：平静旁白或普通陈述句可省略 expressiveText（或仅加少量 [pause]）；每句控制标签建议不超过 2～3 处，避免堆砌导致发声失真。`;
  const drama = 'Drama 3 戏剧化增强提示：当前包含 drama-3 模型，适合有声剧与强情绪角色演绎。在情绪爆发、压抑哭腔、轻笑试探或语速骤变的关键对白中，可更充分地使用自然语言方括号演出指令（如 [voice trembling, holding back tears]）、副语言点标签与局部作用域标签来拉开戏剧张力；常规过渡句仍保持克制。';
  const example = `含 expressiveText 的输出示例：
{"segments":[{"kind":"dialogue","speaker":"角色名","rawText":"原文片段","spokenText":"我没事，你先走吧。","expressiveText":"[soft tone] 我没事。[pause] <whisper>你先走吧。</whisper>","emotion":"tender","direction":"强装镇定，末尾轻声","pauseAfterMs":450}]}`;
  return [VOICE_DIRECTOR_SYSTEM_PROMPT, guide, ...(guidance.models.includes('drama-3') ? [drama] : []), example].join('\n\n');
}

export function sanitizeSpokenText(raw: string): string {
  return raw.replace(/[（(][\s~～*☆★♪ノヽづっゝ▽ω艸∀﹏︶◕•́ʕʔ≧≦╯╰┬┻益Д゜ﾟ°＾^_><;；TQA0oOvV-]{2,}[）)]/gu, '')
    .replace(/\^[_-]?\^|[TQಥ]_[TQಥ]|>_<|[Oo]_+[Oo]/g, '')
    .replace(/-{3,}/g, ' ').replace(/[*`]+|_{2,}|(?<!\w)_|_(?!\w)/g, '')
    .replace(/\s+/g, ' ').trim();
}

interface ScriptOptions {
  sourceHash: string;
  readingMode: TtsReadingMode;
  defaultSpeaker: string;
  characters?: CharacterCard[];
}

function makeScript(mode: VoiceScript['mode'], { sourceHash, readingMode }: ScriptOptions, segments: SpeechSegment[]): VoiceScript {
  const now = Date.now();
  return { version: 1, mode, readingMode, sourceHash, createdAt: now, updatedAt: now, segments };
}

function speakerFor(kind: SpeechSegmentKind, name: string, options: ScriptOptions, index: CharacterLookupIndex) {
  if (kind === 'narration') return { speaker: 'narrator' };
  const speaker = name.trim() || options.defaultSpeaker;
  const card = findCharacterInIndex(index, speaker);
  return { speaker: card?.name ?? speaker, characterId: card?.id };
}

const cue = /(?:说(?:道)?|道|问|答|喊|叫|低语|开口|回应|嘀咕|心想|暗想|said|says|asked|whispered)[：:,，\s*]*$/i;
const thought = /(?:心想|暗想|心道|心里|内心|默念|寻思|心声|独白)/;
function isQuotedSpeech(line: string, start: number, end: number): boolean {
  const before = line.slice(0, start).trimEnd();
  if (!before && !line.slice(end).trim()) return true;
  return /[：:]$/.test(before) && cue.test(before);
}

const quotePattern = /“[^”]*”|「[^」]*」|『[^』]*』|"[^"]*"|＂[^＂]*＂/g;
const singleQuote = new RegExp('^(?:' + quotePattern.source + ')$');
const ruleToken = new RegExp(quotePattern.source + '|' + /(?<!\*)\*[^*]+\*(?!\*)/.source, 'g');

const maxLength = 220;
const sentenceEnd = /(?:[。！？!?…]|\.{3,}|\.(?=\s|$))+[\p{Pe}\p{Pf}"']*/gu;

export const VOICE_DIRECTOR_CHUNK_THRESHOLD = 1000;
export const VOICE_DIRECTOR_CHUNK_TARGET = 800;
export const VOICE_DIRECTOR_CHUNK_CONTEXT_CHARS = 400;
export const VOICE_DIRECTOR_MAX_DIRECTION_LENGTH = 40;

export interface VoiceDirectorChunk { index: number; start: number; end: number; text: string }

export function splitVoiceDirectorChunks(cleanedText: string): VoiceDirectorChunk[] {
  const whole = { index: 0, start: 0, end: cleanedText.length, text: cleanedText };
  if (cleanedText.length <= VOICE_DIRECTOR_CHUNK_THRESHOLD) return [whole];

  const ranges: SegmentRange[] = [];
  function append(start: number, end: number) {
    const last = ranges.at(-1);
    if (last && end - last.start <= VOICE_DIRECTOR_CHUNK_TARGET) last.end = end;
    else ranges.push({ start, end });
  }
  for (const { 0: line, index } of cleanedText.matchAll(/[^\r\n]+/g)) {
    if (!line.trim()) continue;
    let start = index;
    if (line.length > 1200) {
      for (const stop of line.matchAll(sentenceEnd)) {
        const end = index + stop.index + stop[0].length;
        append(start, end);
        start = end;
      }
    }
    if (start < index + line.length) append(start, index + line.length);
  }
  if (!ranges.length) return [whole];
  const tail = ranges.at(-1)!, previous = ranges.at(-2);
  if (previous && tail.end - tail.start < 200 && tail.end - previous.start <= 1150) {
    previous.end = tail.end;
    ranges.pop();
  }
  return ranges.map(({ start, end }, index) => ({ index, start, end, text: cleanedText.slice(start, end) }));
}

function splitEnd(text: string, start: number, end: number, punctuationStart: number): number {
  if (end - start <= maxLength) return end;
  // Keep at least one character with the final punctuation when it straddles the length limit.
  const limit = Math.min(start + maxLength, punctuationStart - 1);
  if (limit <= start) return end;
  const part = text.slice(start, limit);
  const boundary = Array.from(part.matchAll(/[，,、；;\s]/g)).at(-1);
  if (boundary) return start + boundary.index! + 1;
  if (!/[\uD800-\uDBFF]$/.test(part)) return limit;
  return limit - 1 > start ? limit - 1 : end;
}

export function buildRuleVoiceScript(options: ScriptOptions & { text: string; preview?: boolean },
  index = createCharacterIndex(options.characters ?? [])): VoiceScript {
  const { text, defaultSpeaker } = options;
  const segments: SpeechSegment[] = [];
  // Probe the bounded context around a quote, closest cue first, longest name first.
  const known = (key: string) => index.names.has(key) || index.aliases.has(key) ||
    index.fallbackNames.has(key) || index.fallbackAliases.has(key);
  const nearby = (before: string, after: string) => {
    if (!index.byId.size) return defaultSpeaker;
    const left = before.slice(-32).toLocaleLowerCase().replace(/[\s，,：:*]+$/, '');
    for (let end = left.length; end > 0 && left.length - end <= 16; end--) {
      const tail = left.slice(end);
      if (/[，,。！？“”「」『』"＂]/.test(tail)) break;
      if (tail && !cue.test(tail) && !/^[\s：:*]*$/.test(tail)) continue;
      for (let start = 0; start < end; start++) {
        const name = left.slice(start, end);
        if (known(name)) return name;
      }
    }
    const right = after.toLocaleLowerCase().replace(/^[\s，,。*]+/, '');
    for (let end = right.length; end > 0; end--) {
      const name = right.slice(0, end);
      if (known(name) && cue.test(right.slice(end).split(/[，,。！？“”「」『』"＂]/)[0]!.slice(0, 16))) return name;
    }
    return defaultSpeaker;
  };
  function addSentence(start: number, end: number, kind: SpeechSegmentKind, name: string, punctuationStart = end) {
    while (start < end) {
      const next = splitEnd(text, start, end, punctuationStart);
      const part = text.slice(start, next), rawText = part.trim();
      const startOffset = start + part.length - part.trimStart().length;
      const spokenText = sanitizeSpokenText(rawText);
      if (spokenText && (kind !== 'narration' || /[\p{L}\p{N}]/u.test(spokenText))) {
        const id = options.preview ? ['preview', options.sourceHash, segments.length, startOffset, startOffset + rawText.length].join(':')
          : crypto.randomUUID();
        segments.push({ id, index: segments.length, kind, ...speakerFor(kind, name, options, index),
          rawText, spokenText, startOffset, endOffset: startOffset + rawText.length, emotion: 'neutral',
          pauseAfterMs: 300, candidates: [], selectedCandidateId: null });
      }
      start = next;
    }
  }
  function add(start: number, end: number, kind: SpeechSegmentKind, name = '') {
    let cursor = start;
    for (const match of text.slice(start, end).matchAll(sentenceEnd)) {
      const next = start + match.index + match[0].length;
      addSentence(cursor, next, kind, name, start + match.index);
      cursor = next;
    }
    addSentence(cursor, end, kind, name);
  }

  for (const lineMatch of text.matchAll(/[^\r\n]+/g)) {
    const line = lineMatch[0], base = lineMatch.index!;
    const label = line.match(/^\s*([@＠]?[\p{L}][\p{L}\p{N}·.' _-]{0,31}(?:#[^\s#：:]{1,32})?)[：:]\s*/u);
    const explicit = label && (!cue.test(label[1]!) || findCharacterInIndex(index, label[1]!)) ? label : undefined;
    const splitSpans = (from: number, to: number, inAction: boolean): boolean => {
      let cursor = from;
      const plain = (end: number) => add(base + cursor, base + end, explicit && !inAction ? 'dialogue' : 'narration', explicit?.[1]);
      for (const token of line.slice(from, to).matchAll(inAction ? quotePattern : ruleToken)) {
        const start = from + token.index, end = start + token[0].length;
        if (token[0].startsWith('『') && !isQuotedSpeech(line, start, end)) continue;
        plain(start);
        cursor = end;
        const action = token[0].startsWith('*');
        // Consume both stars before scanning for speech inside the action.
        if (action && splitSpans(start + 1, end - 1, true)) continue;
        const before = line.slice(Math.max(0, start - 32), start);
        const inner = action ? token[0] : before.split(/[，,。！？“”「」『』"＂]/).at(-1)!;
        const kind = thought.test(inner) ? 'thought' : action ? 'narration' : 'dialogue';
        const speaker = explicit?.[1] ?? nearby(action ? inner : before, line.slice(end, end + 32));
        add(base + start + 1, base + end - 1, kind, speaker);
      }
      if (inAction && cursor === from) return false;
      plain(to);
      return true;
    };
    splitSpans(explicit?.[0].length ?? 0, line.length, false);
  }
  return makeScript('rule', options, segments);
}

export function filterPlayableSegments(script: VoiceScript, readingMode = script.readingMode): SpeechSegment[] {
  return script.segments.filter(segment => segment.spokenText.trim() && (readingMode === 'audiobook' || segment.kind === 'dialogue'));
}

export function buildVoiceDirectorMessages(options: {
  cleanedText: string; previousContext?: string; defaultSpeaker: string; characters?: CharacterCard[]; extraRules?: string;
  guidance?: DirectorVoiceGuidance; rosterText?: string;
  continuityState?: VisualState; chatCharacterIds?: ReadonlySet<string>;
}): LlmMessage[] {
  const roster = characterRoster(options.characters ?? [], [options.rosterText ?? options.cleanedText, options.previousContext, options.defaultSpeaker].join('\n'),
    options.continuityState, options.chatCharacterIds).map(({ card, ref }) => ({
      name: card.name, aliases: card.aliases, ...(ref && { ref: ref.slice(1), briefNote: card.briefNote ?? '' }),
    }));
  return [{ role: 'system', content: buildVoiceDirectorSystemPrompt(options.guidance) }, { role: 'user', content: [
    '默认楼层说话人：' + options.defaultSpeaker, '角色名录：' + JSON.stringify(roster),
    roster.some(item => item.ref) && '名录中有 ref 的角色，请将 ref 原样填入 speaker。',
    options.extraRules?.trim() && '附加规则：' + options.extraRules,
    options.previousContext?.trim() && '上文（仅供参考，不要朗读）：\n' + options.previousContext,
    '本楼正文：\n' + options.cleanedText,
  ].filter(Boolean).join('\n\n') }];
}

export function buildVoiceDirectorRepairMessages(options: Parameters<typeof buildVoiceDirectorMessages>[0], errorReason: string): LlmMessage[] {
  const messages = buildVoiceDirectorMessages(options);
  messages[1]!.content += `\n\n上一次输出解析失败（原因：${errorReason}）。请重新对「本楼正文」输出严格合法的单个 JSON 对象（不要输出任何解释文字、代码块外的多余说明或未闭合的括号），确保顶层包含非空 "segments" 数组，每条包含 kind、speaker、rawText、spokenText、emotion（仅限 neutral/happy/sad/angry/fear/whisper/excited/tender/sarcastic）、direction、pauseAfterMs。`;
  return messages;
}

function normalizeQuotes(text: string): string {
  return text.replace(/[“”「」『』＂]/g, '"').replace(/[‘’]/g, "'");
}

interface SegmentRange { start: number; end: number }

/** All indices, including those in the normalization map, are UTF-16 offsets. */
function matchLiteralRange(cleanedText: string, rawText: string, cursor: number, backward = false): SegmentRange | undefined {
  if (!rawText.trim() || !Number.isInteger(cursor) || cursor < 0 || cursor >= cleanedText.length) return;
  const exact = backward ? cleanedText.lastIndexOf(rawText) : cleanedText.indexOf(rawText, cursor);
  if (exact >= cursor) return { start: exact, end: exact + rawText.length };

  const tail = cleanedText.slice(cursor);
  const haystack = normalizeQuotes(tail).replace(/\s+/g, '');
  const needle = normalizeQuotes(rawText).replace(/\s/g, '');
  const inner = needle.replace(/^["']|["']$/g, '');
  for (const value of [needle, inner]) {
    if (!value) continue;
    const at = backward ? haystack.lastIndexOf(value) : haystack.indexOf(value);
    if (at < 0) continue;
    // Count UTF-16 units, not code points, and only walk as far as this match.
    let normalized = 0, start = cursor;
    for (let i = cursor; i < cleanedText.length; i++) {
      if (/\s/.test(cleanedText[i]!)) continue;
      if (normalized === at) start = i;
      if (++normalized === at + value.length) return { start, end: i + 1 };
    }
  }
}

function matchFuzzyRange(cleanedText: string, rawText: string, cursor: number): SegmentRange | undefined {
  if (!rawText.trim() || !Number.isInteger(cursor) || cursor < 0 || cursor >= cleanedText.length) return;
  const tail = cleanedText.slice(cursor);
  const match = resolveAnchor(tail, createAnchor(rawText, 0, rawText.length));
  if (match.status === 'orphaned') return;
  // Context-free recovery may include a speaker label or the next short
  // sentence. Tighten the range when only punctuation changed inside it.
  const letters = (value: string) => value.replace(/[\p{P}\s]/gu, '');
  const wanted = letters(rawText);
  const at = letters(match.matchedText).indexOf(wanted);
  if (wanted && at >= 0) {
    let start = match.start, end = start, seen = 0;
    for (const char of match.matchedText) {
      const length = letters(char).length;
      if (seen === at && length) start = end;
      if (seen === at + wanted.length && !/[\p{Pe}\p{Pf}。！？!?…，,、；;：:.]/u.test(char)) break;
      seen += length;
      end += char.length;
    }
    if (start > match.start && /[“「『"]/.test(tail[start - 1]!)) start--;
    return { start: cursor + start, end: cursor + end };
  }
  return { start: cursor + match.start, end: cursor + match.end };
}

export function alignSegmentRange(cleanedText: string, rawText: string, cursor: number): SegmentRange | undefined {
  return matchLiteralRange(cleanedText, rawText, cursor) ?? matchFuzzyRange(cleanedText, rawText, cursor);
}

const containsWords = (value: string) => /[\p{L}\p{N}]/u.test(value);

function dialogueText(text: string): string {
  if (!singleQuote.test(text)) return text;
  return sanitizeSpokenText(text.slice(1, -1)) || text;
}

interface Quote extends SegmentRange {
  inner: string;
  from: 'narration' | 'forward';
  contiguous?: boolean;
  inlineTerm?: boolean;
  remainderEnd?: number;
}

function quotesIn(text: string, start: number, end: number, from: Quote['from'], cursor = start): Quote[] {
  return Array.from(text.slice(start, end).matchAll(quotePattern), match => {
    const at = start + match.index, to = at + match[0].length;
    const quote: Quote = { start: at, end: to, inner: match[0].slice(1, -1), from };
    if (from === 'forward') quote.contiguous = !containsWords(text.slice(cursor, at));
    if (match[0].startsWith('『')) {
      const base = lineStartAt(text, at);
      quote.inlineTerm = !isQuotedSpeech(text.slice(base, lineEndAt(text, at)), at - base, to - base);
    }
    return quote;
  });
}

const compact = (s: string) => normalizeQuotes(s).replace(/\s/g, '');
const words = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

function quotePrefix(quote: Quote, part: string, value: string, normalize: typeof compact): Quote | undefined {
  let length = value.length;
  if (!part.startsWith(value)) {
    // A changed sentence stop still identifies the first clause of a longer quote.
    if (normalize !== compact || !/[。！？!?]$/.test(value)) return;
    const stem = value.replace(/[。！？!?]+$/, '');
    if (!stem || !part.startsWith(stem)) return;
    const stop = part.slice(stem.length).match(/^[。！？!?]+/);
    if (!stop) return;
    length = stem.length + stop[0].length;
    if (!containsWords(part.slice(length))) return;
  }
  if (normalize === compact && length === part.length) return;
  let cut = 0;
  for (const char of quote.inner) {
    cut += char.length;
    length -= normalize(char).length;
    if (length <= 0) break;
  }
  if (length !== 0) return;
  if (normalize === compact) {
    if (!/(?:[。！？!?…，,；;：:]|\.(?=\s|$))[\p{Pe}\p{Pf}]*$/u.test(quote.inner.slice(0, cut))) return;
    if (quote.inner[cut - 1] === '.' && /\S/.test(quote.inner[cut]!)) return;
  } else {
    const punctuation = quote.inner.slice(cut).match(/^\s*(?:[。！？!?]+|…+|\.(?=\s|$))[\p{Pe}\p{Pf}]*/u);
    if (!punctuation) return;
    cut += punctuation[0].length;
    if (!/[^\s\p{Pe}\p{Pf}。！？!?，,、；;：:.]/u.test(sanitizeSpokenText(quote.inner.slice(cut)))) return;
  }
  return { ...quote, end: quote.end - 1 - quote.inner.length + cut, remainderEnd: quote.end };
}

function matchQuotes(quotes: Quote[], segment: SpeechSegment, allowForwardMerge: boolean): Quote[] | undefined {
  if (!quotes.length) return;
  const raw = segment.rawText.trim();
  const targets = [segment.kind === 'dialogue' ? dialogueText(raw) : raw, segment.spokenText];
  const inners = quotes.map(q => sanitizeSpokenText(q.inner) ? q.inner : '');
  const modes = [compact, words].map(normalize => ({
    normalize, wanted: [...new Set(targets.map(normalize).filter(Boolean))], parts: inners.map(normalize),
  }));
  // Try actual speech in both modes before falling back to inline terms.
  for (const allowTerms of [false, true]) {
    if (allowTerms && !quotes.some(q => q.inlineTerm)) break;
    for (const { normalize, wanted, parts } of modes) {
      for (const [i, quote] of quotes.entries()) {
        const part = parts[i];
        if (!part || (!allowTerms && quote.inlineTerm)) continue;
        if (quote.from === 'narration' && wanted.includes(part)) {
          // A full words match may still leave an emoji or an ellipsis to read.
          return [quotePrefix(quote, part, part, normalize) ?? quote];
        }
        if (quote.from === 'narration' || allowForwardMerge) {
          let joined = part;
          for (let j = i + 1; j < quotes.length; j++) {
            if (!parts[j] || (!allowTerms && quotes[j]!.inlineTerm)) break;
            if (!wanted.some(value => value.startsWith(joined))) break;
            joined += parts[j];
            if (wanted.includes(joined)) return quotes.slice(i, j + 1);
          }
        }
        if (quote.from === 'forward' && !quote.contiguous) continue;
        for (const value of wanted) {
          const prefix = quotePrefix(quote, part, value, normalize);
          if (prefix) return [prefix];
        }
      }
    }
  }
}

function located(segment: SpeechSegment, text: string, { start, end }: SegmentRange): SpeechSegment {
  return { ...segment, rawText: text.slice(start, end), startOffset: start, endOffset: end };
}

// Performance tags refer to the entire original utterance and cannot be reused on a slice.
function sliced(segment: SpeechSegment, text: string, range: SegmentRange, spokenText: string): SpeechSegment {
  const result = located(segment, text, range);
  result.id = crypto.randomUUID();
  result.candidates = [];
  result.spokenText = sanitizeSpokenText(spokenText);
  delete result.expressiveText;
  delete result.expressiveDialect;
  return result;
}

function narrationSlice(segment: SpeechSegment, text: string, start: number, end: number): SpeechSegment[] {
  const part = text.slice(start, end), rawText = part.trim();
  if (!containsWords(rawText)) return [];
  start += part.length - part.trimStart().length;
  return [sliced(segment, text, { start, end: start + rawText.length }, rawText)];
}

function lineStartAt(text: string, cursor: number): number {
  if (cursor <= 0) return 0;
  return Math.max(text.lastIndexOf('\n', cursor - 1), text.lastIndexOf('\r', cursor - 1)) + 1;
}

function lineEndAt(text: string, cursor: number): number {
  return cursor + text.slice(cursor).match(/^[^\r\n]*/)![0].length;
}

// Unlocated rows have no source range and cannot interrupt a run of narration.
function narratedQuotes(segments: SpeechSegment[], text: string, cursor: number, pending?: Quote): Quote[] {
  const quotes: Quote[] = [];
  const lineStart = pending?.end ?? lineStartAt(text, cursor);
  for (let i = segments.length - 1; i >= 0; i--) {
    const { kind, startOffset, endOffset } = segments[i]!;
    if (startOffset === undefined || endOffset === undefined) continue;
    if (kind !== 'narration' || endOffset <= lineStart) break;
    quotes.unshift(...quotesIn(text, Math.max(startOffset, lineStart), endOffset, 'narration'));
  }
  if (pending) quotes.unshift(pending);
  return quotes;
}

function speechQuotes(segments: SpeechSegment[], text: string, cursor: number, row: SpeechSegment, pending: Quote | undefined,
  allowForwardMerge: boolean): Quote[] | undefined {
  const end = lineEndAt(text, cursor);
  const quotes = narratedQuotes(segments, text, cursor, pending);
  const forwardStart = Math.max(cursor, pending?.end ?? cursor);
  quotes.push(...quotesIn(text, forwardStart, end, 'forward', cursor));
  const match = matchQuotes(quotes, row, allowForwardMerge);
  if (match || !allowForwardMerge || end === text.length) return match;
  const start = end + text.slice(end).match(/^\s*/)![0].length;
  return matchQuotes(quotesIn(text, start, lineEndAt(text, start), 'forward', cursor), row, true);
}

function insertLocated(segments: SpeechSegment[], segment: SpeechSegment) {
  const at = segments.findIndex(s => s.startOffset !== undefined && s.startOffset > segment.startOffset!);
  if (at === -1) segments.push(segment);
  else segments.splice(at, 0, segment);
}

function extractSpeech(segments: SpeechSegment[], text: string, row: SpeechSegment, quotes: Quote[]) {
  const speech = (q: Quote) => quotes.length === 1 ? located(row, text, q) : sliced(row, text, q, q.inner);
  let i = 0;
  if (quotes[0]!.from === 'narration') {
    // A punctuation-only remainder may have no narration left to cut.
    const first = segments.findIndex(s => s.endOffset !== undefined && s.endOffset > quotes[0]!.start);
    const tail = first < 0 ? [] : segments.splice(first);
    for (const narration of tail) {
      let start = narration.startOffset;
      const end = narration.endOffset;
      if (start === undefined || end === undefined) {
        segments.push(narration);
        continue;
      }
      while (quotes[i] && quotes[i]!.end <= start) segments.push(speech(quotes[i++]!));
      if (!quotes[i] || quotes[i]!.start >= end) {
        segments.push(narration);
        continue;
      }
      while (quotes[i] && quotes[i]!.start < end) {
        const quote = quotes[i++]!;
        segments.push(...narrationSlice(narration, text, start, quote.start), speech(quote));
        start = quote.end;
      }
      segments.push(...narrationSlice(narration, text, start, end));
    }
  }
  for (; i < quotes.length; i++) segments.push(speech(quotes[i]!));
}

function intersects(segment: SpeechSegment, range: SegmentRange): boolean {
  return segment.startOffset !== undefined && segment.endOffset !== undefined &&
    segment.startOffset < range.end && segment.endOffset > range.start;
}

function matchNarration(segments: SpeechSegment[], text: string, raw: string, cursor: number): SegmentRange | undefined {
  const start = lineStartAt(text, cursor), source = text.slice(0, lineEndAt(text, cursor));
  let from = start;
  while (from < cursor) {
    const match = matchLiteralRange(source, raw, from);
    if (!match) break;
    const owner = segments.find(s => intersects(s, match));
    if (!owner) return match;
    from = owner.endOffset!;
  }
  return matchLiteralRange(source, raw, start, true);
}

function insertNarration(segments: SpeechSegment[], text: string, row: SpeechSegment, overlap: SegmentRange) {
  const occupied = segments.filter(s => intersects(s, overlap));
  if (!occupied.length) {
    insertLocated(segments, located(row, text, overlap));
    return;
  }

  let cursor = overlap.start;
  const fill = (end: number) => {
    if (cursor >= end) return;
    for (const part of narrationSlice(row, text, cursor, end)) insertLocated(segments, part);
  };
  for (let i = 0; i < occupied.length; i++) {
    const first = occupied[i]!;
    let last = first;
    if (first.kind !== 'narration') {
      // A single pair can enclose several consecutive speech rows.
      while (occupied[i + 1] && occupied[i + 1]!.kind !== 'narration' &&
          !text.slice(last.endOffset, occupied[i + 1]!.startOffset).trim()) {
        last = occupied[++i]!;
      }
      let open = first.startOffset! - 1, close = last.endOffset!;
      const limit = Math.min(overlap.end, occupied[i + 1]?.startOffset ?? overlap.end);
      while (open >= cursor && /\s/.test(text[open]!)) open--;
      while (close < limit && /\s/.test(text[close]!)) close++;
      if (open >= cursor && close < limit && singleQuote.test(text[open]! + text[close]!)) {
        first.startOffset = open;
        last.endOffset = close + 1;
        first.rawText = text.slice(open, first.endOffset);
        last.rawText = text.slice(last.startOffset, close + 1);
      }
    }
    fill(first.startOffset!);
    cursor = last.endOffset!;
  }
  fill(overlap.end);
}

function alignDirectorRows(rows: SpeechSegment[], text: string, strict = false): SpeechSegment[] {
  const segments: SpeechSegment[] = [];
  let cursor = 0;
  let pendingRemainder: Quote | undefined;
  for (const row of rows) {
    const direct = matchLiteralRange(text, row.rawText, cursor);
    if (row.kind === 'narration' && !direct && cursor > 0) {
      const overlap = matchNarration(segments, text, row.rawText, cursor);
      if (overlap && overlap.start < cursor) {
        insertNarration(segments, text, row, overlap);
        cursor = Math.max(cursor, overlap.end);
        pendingRemainder = undefined;
        continue;
      }
    }
    const atRemainder = pendingRemainder?.start === cursor;
    const quotes = row.kind !== 'narration' && (!direct || atRemainder || containsWords(text.slice(cursor, direct.start)))
      ? speechQuotes(segments, text, cursor, row, pendingRemainder, !direct) : undefined;
    const last = quotes?.at(-1);
    let forward = direct ?? (strict || last?.from === 'forward' ? undefined : matchFuzzyRange(text, row.rawText, cursor));
    if (quotes && last && (last.from === 'forward' || atRemainder || !forward || containsWords(text.slice(cursor, forward.start)))) {
      extractSpeech(segments, text, row, quotes);
      cursor = Math.max(cursor, last.end);
      pendingRemainder = undefined;
      if (last.remainderEnd !== undefined) {
        const inner = text.slice(last.end, last.remainderEnd - 1);
        if (sanitizeSpokenText(inner)) pendingRemainder = { start: last.end, end: last.remainderEnd, inner, from: 'narration' };
      }
      continue;
    }
    if (!forward && row.spokenText && row.spokenText !== row.rawText) {
      forward = strict ? matchLiteralRange(text, row.spokenText, cursor) : alignSegmentRange(text, row.spokenText, cursor);
    }
    segments.push(forward ? located(row, text, forward) : row);
    if (forward) {
      cursor = forward.end;
      pendingRemainder = undefined;
    }
  }
  return segments;
}

function uncoveredRuleSlice(rule: SpeechSegment, text: string, from: number, to: number, partial: boolean) {
  const start = Math.max(from, rule.startOffset!), end = Math.min(to, rule.endOffset!);
  if (end <= start) return;
  const part = text.slice(start, end), rawText = part.trim();
  const spokenText = sanitizeSpokenText(rawText);
  if (!spokenText) return;
  const wholeSpeech = rule.kind !== 'narration' && start === rule.startOffset && end === rule.endOffset;
  const hasSymbol = /[^\p{P}\p{Z}\s]/u.test(spokenText);
  if (!containsWords(rawText) && !(partial && rule.kind !== 'narration' && (wholeSpeech || hasSymbol))) return;
  const startOffset = start + part.length - part.trimStart().length;
  return { rawText, spokenText, startOffset, endOffset: startOffset + rawText.length };
}

export function hasUncoveredRuleTail(fullText: string, coveredEndOffset: number, options: ScriptOptions): boolean {
  if (coveredEndOffset >= fullText.length) return false;
  return buildRuleVoiceScript({ ...options, text: fullText, preview: true }).segments
    .some(rule => uncoveredRuleSlice(rule, fullText, coveredEndOffset, fullText.length, true));
}

function dialogueInSameQuote(text: string, start: number, end: number, segments: SpeechSegment[]) {
  const base = lineStartAt(text, start);
  for (const match of text.slice(base, lineEndAt(text, start)).matchAll(quotePattern)) {
    const qStart = base + match.index, qEnd = qStart + match[0].length;
    if (start < qStart || end > qEnd) continue;
    let previous: SpeechSegment | undefined;
    for (const row of segments) {
      if (row.kind !== 'dialogue' || row.startOffset === undefined || row.endOffset === undefined) continue;
      if (row.startOffset < qStart || row.endOffset > qEnd) continue;
      if (row.endOffset <= start) previous = row;
      else if (row.startOffset >= end) return previous ?? row;
    }
    return previous;
  }
}

// Limit the intervals we fill, never the source used to identify quotes and their speakers.
function restoreDirectorText(segments: SpeechSegment[], options: ScriptOptions & { cleanedText: string },
  index: CharacterLookupIndex, partial = false, endOffset = options.cleanedText.length) {
  // On intact responses an unlocated row could already account for an apparent gap.
  if (!partial && segments.some(row => row.startOffset === undefined || row.endOffset === undefined)) {
    return { segments, restoredCount: 0 };
  }
  const text = options.cleanedText;
  const restored: SpeechSegment[] = [];
  let rules: SpeechSegment[] | undefined;
  let cursor = 0, ruleIndex = 0, restoredCount = 0;
  const fill = (to: number) => {
    if (to <= cursor || (!partial && !containsWords(text.slice(cursor, to)))) return;
    rules ??= buildRuleVoiceScript({ ...options, text, preview: true }, index).segments;
    while (ruleIndex < rules.length && rules[ruleIndex]!.endOffset! <= cursor) ruleIndex++;
    for (let i = ruleIndex; i < rules.length; i++) {
      const rule = rules[i]!;
      if (rule.startOffset! >= to) break;
      const slice = uncoveredRuleSlice(rule, text, cursor, to, partial);
      if (!slice) continue;
      const source = rule.kind === 'dialogue' && dialogueInSameQuote(text, slice.startOffset, slice.endOffset, segments);
      restored.push({ ...rule, ...slice, id: crypto.randomUUID(),
        ...(source && { speaker: source.speaker, characterId: source.characterId }) });
      restoredCount++;
    }
  };
  for (const row of segments) {
    if (row.startOffset === undefined || row.endOffset === undefined) continue;
    fill(row.startOffset);
    restored.push(row);
    cursor = row.endOffset;
  }
  fill(endOffset);
  return { segments: restored, restoredCount };
}

export interface VoiceDirectorParseResult {
  script: VoiceScript;
  warnings: string[];
  truncated: boolean;
  salvaged: boolean;
  coveredEndOffset: number;
  restoredCount: number;
  droppedRowCount: number;
  totalRowCount: number;
}

function unwrapDirectorFence(text: string): string {
  if (!text.startsWith('```')) return text;
  const body = text.replace(/^```(?:json)?\s*/i, '');
  const close = body.indexOf('```');
  if (close < 0) return body;
  return close === body.length - 3 ? body.slice(0, close).trim() : text;
}

// Scan through the root even after segments closes. Only an incomplete final token or
// unclosed container can be recovered. A second root or duplicate segments is ambiguous.
function salvageDirectorRows(text: string): { rows: unknown[]; closed: boolean } {
  const invalid = { rows: [], closed: false };
  if (!text.startsWith('{')) return invalid;
  const stack = ['}'];
  const stringBody = /"(?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*/;
  const literal = /true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?(?![\d.eE])/;
  const token = new RegExp(stringBody.source + '"|' + literal.source + '|[{}[\\],:]', 'y');
  const partialString = new RegExp('^' + stringBody.source + /(?:\\(?:u[\da-fA-F]{0,3})?)?$/.source);
  const partialNumber = /^-?(?:0|[1-9]\d*)(?:\.|(?:\.\d+)?[Ee][+-]?)$/;
  let expected: 'key' | 'colon' | 'value' | 'separator' = 'key';
  let empty = true, segmentsKey = false, arrayStart = -1, lastRowEnd = -1, arrayEnd = -1;
  for (let i = 1; i < text.length;) {
    if (/[ \t\r\n]/.test(text[i]!)) { i++; continue; }
    token.lastIndex = i;
    const value = token.exec(text)?.[0];
    if (!value) {
      const rest = text.slice(i);
      if ((expected === 'key' || expected === 'value') && partialString.test(rest)) break;
      if (expected === 'value' && (partialNumber.test(rest) || ['true', 'false', 'null', '-'].some(word => word.startsWith(rest)))) break;
      return invalid;
    }
    const start = i;
    i = token.lastIndex;
    if (value === '}' || value === ']') {
      if ((!empty && expected !== 'separator') || stack.pop() !== value) return invalid;
      if (!stack.length) {
        if (text.slice(i).trim()) return invalid;
        break;
      }
      if (arrayStart >= 0 && arrayEnd < 0) {
        if (stack.length === 1) arrayEnd = i;
        else if (stack.length === 2 && value === '}') lastRowEnd = i;
      }
      expected = 'separator';
    } else if (expected === 'key') {
      if (value[0] !== '"') return invalid;
      segmentsKey = stack.length === 1 && JSON.parse(value) === 'segments';
      if (segmentsKey && arrayStart >= 0) return invalid;
      expected = 'colon';
    } else if (expected === 'colon') {
      if (value !== ':') return invalid;
      expected = 'value';
    } else if (expected === 'separator') {
      if (value !== ',') return invalid;
      expected = stack.at(-1) === '}' ? 'key' : 'value';
    } else {
      if (segmentsKey) {
        if (value !== '[') return invalid;
        arrayStart = start;
        segmentsKey = false;
      }
      if (value === '{' || value === '[') {
        stack.push(value === '{' ? '}' : ']');
        expected = value === '{' ? 'key' : 'value';
        empty = true;
        continue;
      }
      if (value === ',' || value === ':') return invalid;
      expected = 'separator';
    }
    empty = false;
  }
  // Closed arrays count all entries. For an open array keep only complete direct child objects.
  if (arrayEnd >= 0) return { rows: JSON.parse(text.slice(arrayStart, arrayEnd)), closed: true };
  if (lastRowEnd < 0) return invalid;
  const rows: unknown[] = JSON.parse(text.slice(arrayStart, lastRowEnd) + ']');
  return { rows: rows.filter(isRecord), closed: false };
}

const directorKinds = new Map<string, SpeechSegmentKind>([
  ['narration', 'narration'], ['narrator', 'narration'],
  ['dialogue', 'dialogue'], ['dialog', 'dialogue'], ['speech', 'dialogue'],
  ['thought', 'thought'], ['monologue', 'thought'], ['inner', 'thought'],
]);
const emotionAliases: Record<SpeechEmotion, string> = {
  neutral: 'calm normal flat plain serious solemn composed steady 平静 中性 正常 冷静 严肃',
  happy: 'joy joyful cheerful glad delighted amused playful smiling lighthearted 开心 高兴 愉快 愉悦 欢快 喜悦 轻松 轻快',
  sad: 'sorrow sorrowful melancholy depressed gloomy grief crying tearful hurt lonely regret bitter 悲伤 难过 低落 失落 忧郁 哀伤 痛苦 哭泣 哽咽 遗憾',
  angry: 'anger furious mad rage irritated annoyed hostile stern harsh cold sharp indignant frustrated 愤怒 生气 恼怒 暴怒 烦躁 不耐烦 冷厉 严厉',
  fear: 'fearful scared afraid terrified anxious nervous tense panicked panic worried uneasy hesitant shy timid 害怕 恐惧 惊恐 紧张 焦虑 慌张 不安 担心 畏惧 忐忑',
  whisper: 'whispering quiet hushed murmur murmuring mutter muttering low softly breathless 耳语 低语 轻声 小声 喃喃 呢喃 气声',
  excited: 'excitement enthusiastic energetic eager thrilled surprised surprise shocked amazed astonished passionate urgent 兴奋 激动 热情 惊讶 震惊 惊喜 急切 振奋',
  tender: 'gentle warm soft affectionate loving love caring comforting reassuring soothing sweet intimate fond 温柔 柔和 温和 体贴 宠溺 深情 安抚 温暖 轻柔',
  sarcastic: 'sarcasm mocking ironic teasing smug cynical scornful disdainful contempt wry dry 讽刺 嘲讽 调侃 戏谑 讥讽 轻蔑 挖苦',
};
const directorEmotions = new Map<string, SpeechEmotion>();
for (const emotion of SPEECH_EMOTIONS) {
  directorEmotions.set(emotion, emotion);
  for (const alias of emotionAliases[emotion].split(' ')) directorEmotions.set(alias, emotion);
}

function directorModifiers(row: Record<string, unknown>, warn: (message: string) => void) {
  const emotion = directorEmotions.get(typeof row.emotion === 'string' ? row.emotion.trim().toLowerCase() : '') ?? 'neutral';
  if (row.emotion !== emotion) warn('emotion 已规范化为 ' + emotion);

  const optionalText = (field: 'direction' | 'expressiveText') => {
    const value = row[field];
    if (value == null) return;
    if (typeof value === 'string') return value.replace(/\s+/g, ' ').trim() || undefined;
    warn(field + ' 非字符串，已忽略');
  };
  let direction = optionalText('direction');
  const chars = [...(direction ?? '')];
  if (chars.length > VOICE_DIRECTOR_MAX_DIRECTION_LENGTH) {
    let end = VOICE_DIRECTOR_MAX_DIRECTION_LENGTH;
    while (end >= 24 && !/\p{P}/u.test(chars[end - 1]!)) end--;
    direction = chars.slice(0, end >= 24 ? end : VOICE_DIRECTOR_MAX_DIRECTION_LENGTH).join('').trimEnd();
    warn('direction 过长，已截断');
  }
  const expressiveText = optionalText('expressiveText');
  const pause = row.pauseAfterMs;
  const value = typeof pause === 'string' && /^-?\d+(?:\.\d+)?$/.test(pause.trim()) ? Number(pause) : pause;
  const pauseAfterMs = typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1500, Math.round(value))) : 300;
  if (pause != null && pause !== pauseAfterMs) warn('pauseAfterMs 已规范化为 ' + pauseAfterMs);
  return { emotion, pauseAfterMs, ...(direction && { direction }), ...(expressiveText && { expressiveText }) };
}

export function parseVoiceDirectorOutput(raw: string, options: ScriptOptions & {
  cleanedText: string; expressiveDialect?: ExpressiveTextDialect; restoreUncoveredTail?: boolean; partialRecovery?: boolean;
}): VoiceDirectorParseResult {
  const text = unwrapDirectorFence(stripThinkBlocks(raw).text);
  let parsed: unknown, truncated = false;
  try { parsed = JSON.parse(text); }
  catch { /* Incomplete envelopes are handled below. */ }
  // JSON.parse silently replaces duplicate keys. Scan ambiguous envelopes even if parsing succeeded.
  if (parsed === undefined || (isRecord(parsed) && ('segments' in parsed) &&
      (text.includes('\\u') || text.indexOf('"segments"') !== text.lastIndexOf('"segments"')))) {
    const { rows, closed } = salvageDirectorRows(text);
    if (!rows.length) throw new Error('语音导演返回的 JSON 无效');
    parsed = { segments: rows };
    truncated = !closed;
  }
  if (!isRecord(parsed) || !Array.isArray(parsed.segments) || !parsed.segments.length) throw new Error('语音导演缺少非空 segments 数组');

  const characters = createCharacterIndex(options.characters ?? []);
  const rows: SpeechSegment[] = [], warnings: string[] = [];
  let firstError: Error | undefined;
  parsed.segments.forEach((row: unknown, index) => {
    const warn = (message: string) => warnings.push(`第 ${index + 1} 句 ${message}`);
    function drop(field: string) {
      firstError ??= new Error(`语音导演第 ${index + 1} 句的 ${field} 无效`);
      warn(field + ' 无效，已跳过');
    }
    if (!isRecord(row)) return drop('segment');
    const { kind, speaker, rawText, spokenText } = row;
    const normalizedKind = typeof kind === 'string' && directorKinds.get(kind.trim().toLowerCase());
    if (!normalizedKind) return drop('kind');
    if (typeof rawText !== 'string' || !rawText.trim()) return drop('rawText');
    const spoken = typeof spokenText === 'string' && sanitizeSpokenText(spokenText);
    if (!spoken) return drop('spokenText');
    if (normalizedKind !== kind) warn('kind 已规范化为 ' + normalizedKind);
    const name = typeof speaker === 'string' ? speaker.trim() : '';
    if (normalizedKind !== 'narration' && !name) warn('speaker 已使用默认说话人');
    const modifiers = directorModifiers(row, warn);
    rows.push({ id: crypto.randomUUID(), index, kind: normalizedKind, ...speakerFor(normalizedKind, name, options, characters), rawText,
      spokenText: normalizedKind === 'dialogue' ? dialogueText(spoken) : spoken, ...modifiers,
      ...(modifiers.expressiveText && options.expressiveDialect ? { expressiveDialect: options.expressiveDialect } : {}),
      candidates: [], selectedCandidateId: null });
  });
  if (!rows.length) throw firstError;
  const totalRowCount = parsed.segments.length, droppedRowCount = totalRowCount - rows.length;
  if (!truncated && droppedRowCount / totalRowCount > 0.3) {
    throw new Error(`语音导演有效片段不足（${droppedRowCount}/${totalRowCount} 句结构异常）`);
  }
  const aligned = alignDirectorRows(rows, options.cleanedText, Boolean(options.partialRecovery));
  const coveredEndOffset = aligned.reduce((end, row) => Math.max(end, row.endOffset ?? 0), 0);
  const partial = truncated || droppedRowCount > 0 || options.partialRecovery;
  // Continuations are aligned locally, then restored only after rebasing to the complete chunk.
  const { segments, restoredCount } = options.partialRecovery && options.restoreUncoveredTail === false
    ? { segments: aligned.filter(row => row.startOffset !== undefined && row.endOffset !== undefined), restoredCount: 0 }
    : restoreDirectorText(aligned, options, characters, partial,
      truncated && options.restoreUncoveredTail === false ? coveredEndOffset : undefined);
  segments.forEach((row, index) => { row.index = index; });
  return { script: makeScript('director', options, segments), warnings, truncated, salvaged: truncated,
    coveredEndOffset, restoredCount, droppedRowCount, totalRowCount };
}

export function parseVoiceDirectorResponse(raw: string, options: ScriptOptions & {
  cleanedText: string; expressiveDialect?: ExpressiveTextDialect;
}): VoiceScript {
  return parseVoiceDirectorOutput(raw, options).script;
}

export function mergeVoiceDirectorChunks(parts: { chunk: VoiceDirectorChunk; segments: SpeechSegment[] }[],
  options: ScriptOptions & { cleanedText: string }): VoiceScript {
  return restoreVoiceDirectorGaps(parts, options).script;
}

export function restoreVoiceDirectorGaps(parts: { chunk: Pick<VoiceDirectorChunk, 'index' | 'start'>; segments: SpeechSegment[] }[],
  options: ScriptOptions & { cleanedText: string }, partial = false) {
  const merged = [...parts].sort((a, b) => a.chunk.index - b.chunk.index).flatMap(({ chunk, segments }) =>
    segments.map(row => ({ ...row,
      ...(row.startOffset !== undefined && { startOffset: chunk.start + row.startOffset }),
      ...(row.endOffset !== undefined && { endOffset: chunk.start + row.endOffset }),
    })));
  const { segments, restoredCount } = restoreDirectorText(merged, options, createCharacterIndex(options.characters ?? []), partial);
  segments.forEach((row, index) => { row.index = index; });
  return { script: makeScript('director', options, segments), restoredCount };
}

export function resolveVoiceForSegment({ segment, profile, profiles, characters }: {
  segment: SpeechSegment; profile: TtsProfile; profiles: TtsProfile[]; characters: CharacterCard[];
}): { profile: TtsProfile; voiceId: string; characterVoice?: CharacterVoiceConfig } {
  if (segment.kind === 'narration') return { profile, voiceId: profile.narratorVoiceId || profile.defaultVoiceId };
  const voice = findCharacter(characters, segment.speaker, segment.characterId)?.voice;
  if (!voice || voice.enabled === false) return { profile, voiceId: profile.defaultVoiceId };
  const selected = profiles.find(item => item.id === voice.profileId) ?? profile;
  const override = voice.emotionRefs?.[segment.emotion];
  return { profile: selected, voiceId: override?.voiceId || voice.voiceId || selected.defaultVoiceId,
    characterVoice: { ...voice, ...override } };
}
