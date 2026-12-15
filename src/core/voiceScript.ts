import type { STMessage } from '../st/types';
import { computeMessageSourceHash } from './continuity';
import { findCharacter } from './charExpand';
import { isRecord, parseProtocolJson } from './promptProtocol';
import { DEFAULT_FISH_AUDIO_MODEL, DEFAULT_MIMO_TTS_MODEL, FISH_AUDIO_MODELS, MIMO_TTS_MODELS, SPEECH_EMOTIONS,
  type CharacterCard, type CharacterVoiceConfig, type ExpressiveTextDialect, type FishAudioModel, type LlmMessage, type MimoTtsModel, type SpeechEmotion,
  type SpeechSegment, type SpeechSegmentKind, type TextCleaningConfig, type TtsProfile, type TtsReadingMode, type VoiceScript } from './types';

export function computeVoiceSourceHash(message: STMessage, textCleaning?: Partial<TextCleaningConfig>): string {
  // Buckets already isolate branches. A constant preserves existing first-swipe hashes across reindexing.
  return computeMessageSourceHash(message, 'voice', '0', textCleaning);
}

export const VOICE_DIRECTOR_SYSTEM_PROMPT = `你是专业有声剧与视觉小说语音导演。请将给定楼层的角色扮演正文（已清洗隐藏标签）拆解为按阅读顺序排列的逐句语音演出剧本，供多角色 TTS 引擎配音使用。

核心规则：
1. 忠实原文顺序与内容，不要遗漏正文，也不要自行编造未出现的台词。
2. 逐条准确标注类型 kind：
   - dialogue：角色说出的对白（含引号内对话及明确的口头语句）；
   - thought：角色内心独白或心理活动；
   - narration：环境描写、动作叙述与旁白。
3. 精准归属说话人 speaker：
   - 若为 narration，speaker 固定填 "narrator"；
   - 若为 dialogue 或 thought，优先从提供的「角色名录」中选择对应的规范角色名（即使原文用了昵称、代词或省略了“某某说”，也要结合上下文准确还原）；名录外角色直接填写原文中的角色称呼，无法判断时填默认楼层说话人。
4. 情绪与表演指导：
   - emotion 必须且只能从以下枚举中选择：neutral、happy、sad、angry、fear、whisper、excited、tender、sarcastic；
   - direction 用不超过 20 字的简短中文描述本句语气、停顿、呼吸感或情绪强弱（供支持表演指令的 TTS 模型使用）；
   - pauseAfterMs 填写本句结束后的建议停顿毫秒数（0 到 1500 的整数，普通句 250~400，转折/情绪停顿 500~900）。
5. spokenText 为实际交给 TTS 合成的朗读文本：保留原意与自然标点，可温和清理破坏朗读的纯装饰符号（如多余星号、分隔线、颜文字），禁止改写剧情语义或输出舞台说明标签。
6. 严格输出合法 JSON 对象，禁止 Markdown 代码块或任何额外解释，格式如下：
{"segments":[{"kind":"dialogue","speaker":"角色名","rawText":"原文片段","spokenText":"待朗读文本","emotion":"tender","direction":"轻声放缓，略带笑意","pauseAfterMs":350}]}`;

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

function speakerFor(kind: SpeechSegmentKind, name: string, options: ScriptOptions) {
  if (kind === 'narration') return { speaker: 'narrator' };
  const speaker = name.trim() || options.defaultSpeaker;
  const card = findCharacter(options.characters ?? [], speaker);
  return { speaker: card?.name ?? speaker, characterId: card?.id };
}

const cue = /(?:说(?:道)?|道|问|答|喊|叫|低语|开口|回应|嘀咕|心想|暗想|said|says|asked|whispered)[：:,，\s*]*$/i;
const thought = /(?:心想|暗想|心道|心里|内心|默念|寻思|心声|独白)/;
const maxLength = 220;
const sentenceEnd = /(?:[。！？!?…]|\.{3,}|\.(?=\s|$))+[\p{Pe}\p{Pf}"']*/gu;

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

export function buildRuleVoiceScript(options: ScriptOptions & { text: string }): VoiceScript {
  const { text, characters = [], defaultSpeaker } = options;
  const segments: SpeechSegment[] = [];
  const names = characters.flatMap(card => [card.name, ...card.aliases]).filter(Boolean).sort((a, b) => b.length - a.length);
  const nearby = (before: string, after: string) => {
    const left = before.toLowerCase().replace(/[\s，,：:*]+$/, '');
    const right = after.toLowerCase().replace(/^[\s，,。*]+/, '');
    let speaker = '', closest = Infinity;
    for (const name of names) {
      const key = name.toLowerCase(), at = left.lastIndexOf(key);
      const tail = left.slice(at + key.length);
      if (at >= 0 && tail.length <= 16 && !/[，,。！？“”「」『』"]/.test(tail) &&
        (cue.test(tail) || /^[\s：:*]*$/.test(tail)) && tail.length < closest) {
        speaker = name;
        closest = tail.length;
      }
      if (!speaker && right.startsWith(key) && cue.test(right.slice(key.length).split(/[，,。！？“”「」『』"]/)[0]!.slice(0, 16))) speaker = name;
    }
    return speaker || defaultSpeaker;
  };
  function addSentence(start: number, end: number, kind: SpeechSegmentKind, name: string, punctuationStart = end) {
    while (start < end) {
      const next = splitEnd(text, start, end, punctuationStart);
      const part = text.slice(start, next), rawText = part.trim();
      const startOffset = start + part.length - part.trimStart().length;
      const spokenText = sanitizeSpokenText(rawText);
      if (spokenText && (kind !== 'narration' || /[\p{L}\p{N}]/u.test(spokenText))) {
        segments.push({ id: crypto.randomUUID(), index: segments.length, kind, ...speakerFor(kind, name, options),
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
    const label = line.match(/^\s*([\p{L}][\p{L}\p{N}·.' _-]{0,31})[：:]\s*/u);
    const explicit = label && (!cue.test(label[1]!) || findCharacter(characters, label[1]!)) ? label : undefined;
    let cursor = explicit?.[0].length ?? 0;
    const plain = (end: number) => add(base + cursor, base + end, explicit ? 'dialogue' : 'narration', explicit?.[1]);
    for (const token of line.matchAll(/“[^”]*”|「[^」]*」|『[^』]*』|"[^"]*"|(?<!\*)\*[^*]+\*(?!\*)/g)) {
      const start = token.index!, end = start + token[0].length;
      plain(start);
      const action = token[0].startsWith('*');
      const before = line.slice(Math.max(0, start - 32), start);
      const inner = action ? token[0] : before.split(/[，,。！？“”「」『』"]/).at(-1)!;
      const kind = thought.test(inner) ? 'thought' : action ? 'narration' : 'dialogue';
      const speaker = explicit?.[1] ?? nearby(action ? inner : before, line.slice(end, end + 32));
      add(base + start + 1, base + end - 1, kind, speaker);
      cursor = end;
    }
    plain(line.length);
  }
  return makeScript('rule', options, segments);
}

export function filterPlayableSegments(script: VoiceScript, readingMode = script.readingMode): SpeechSegment[] {
  return script.segments.filter(segment => segment.spokenText.trim() && (readingMode === 'audiobook' || segment.kind === 'dialogue'));
}

export function buildVoiceDirectorMessages(options: {
  cleanedText: string; previousContext?: string; defaultSpeaker: string; characters?: CharacterCard[]; extraRules?: string;
  guidance?: DirectorVoiceGuidance;
}): LlmMessage[] {
  const roster = (options.characters ?? []).map(({ name, aliases }) => ({ name, aliases }));
  return [{ role: 'system', content: buildVoiceDirectorSystemPrompt(options.guidance) }, { role: 'user', content: [
    '默认楼层说话人：' + options.defaultSpeaker, '角色名录：' + JSON.stringify(roster),
    options.extraRules?.trim() && '附加规则：' + options.extraRules,
    options.previousContext?.trim() && '上文（仅供参考，不要朗读）：\n' + options.previousContext,
    '本楼正文：\n' + options.cleanedText,
  ].filter(Boolean).join('\n\n') }];
}

export function parseVoiceDirectorResponse(raw: string, options: ScriptOptions & {
  cleanedText: string; expressiveDialect?: ExpressiveTextDialect;
}): VoiceScript {
  const { parsed } = parseProtocolJson(raw, '语音导演返回的 JSON 无效');
  if (!isRecord(parsed) || !Array.isArray(parsed.segments) || !parsed.segments.length) throw new Error('语音导演缺少非空 segments 数组');
  let cursor = 0;
  const segments = parsed.segments.map((row: unknown, index): SpeechSegment => {
    const invalid = (field: string) => new Error(`语音导演第 ${index + 1} 句的 ${field} 无效`);
    if (!isRecord(row)) throw invalid('segment');
    const { kind, speaker, rawText, spokenText, emotion, direction, pauseAfterMs } = row;
    if (kind !== 'dialogue' && kind !== 'thought' && kind !== 'narration') throw invalid('kind');
    if (typeof speaker !== 'string') throw invalid('speaker');
    if (typeof rawText !== 'string' || !rawText.trim()) throw invalid('rawText');
    if (typeof spokenText !== 'string' || !sanitizeSpokenText(spokenText)) throw invalid('spokenText');
    if (row.expressiveText !== undefined && typeof row.expressiveText !== 'string') throw invalid('expressiveText');
    const expressiveText = row.expressiveText?.replace(/\s+/g, ' ').trim();
    if (!SPEECH_EMOTIONS.includes(emotion as SpeechEmotion)) throw invalid('emotion');
    if (direction !== undefined && (typeof direction !== 'string' || [...direction].length > 20)) throw invalid('direction');
    if (typeof pauseAfterMs !== 'number' || !Number.isInteger(pauseAfterMs) || pauseAfterMs < 0 || pauseAfterMs > 1500) throw invalid('pauseAfterMs');
    const start = options.cleanedText.indexOf(rawText, cursor);
    if (start >= 0) cursor = start + rawText.length;
    return { id: crypto.randomUUID(), index, kind, ...speakerFor(kind, speaker, options), rawText,
      spokenText: sanitizeSpokenText(spokenText), ...(expressiveText ? { expressiveText } : {}),
      ...(expressiveText && options.expressiveDialect ? { expressiveDialect: options.expressiveDialect } : {}),
      emotion: emotion as SpeechEmotion, direction, pauseAfterMs,
      ...(start >= 0 ? { startOffset: start, endOffset: cursor } : {}), candidates: [], selectedCandidateId: null };
  });
  return makeScript('director', options, segments);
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
