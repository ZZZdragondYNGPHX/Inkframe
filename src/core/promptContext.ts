import { characterRoster } from './characterRoster';
import type { STMessage } from '../st/types';
import { formatVisualStateForPrompt, isVisibleMessage } from './continuity';
import { cleanMessageText } from './textCleaner';
import type { CharacterCard, LlmMessage, LlmPromptPreset, TextCleaningConfig, VisualState } from './types';
import { getPromptProtocolPreview } from './promptProtocol';

export interface PromptContextOptions {
  preset: LlmPromptPreset;
  singlePanelOverride?: boolean;
  textCleaning?: TextCleaningConfig;
  text: string;
  selections?: string[];
  mode?: 'manual' | 'auto';
  maxSelections?: number;
  previousMessages?: Array<string | STMessage>;
  contextPreviousMessages?: number;
  characters?: CharacterCard[];
  chatCharacterIds?: ReadonlySet<string>;
  continuityState?: VisualState;
  continuityEnabled?: boolean;
}
export type PromptMessage = LlmMessage;

export function preparePromptSourceText(text: string, textCleaning?: TextCleaningConfig): string {
  return cleanMessageText(text, textCleaning).cleanedText;
}

export function promptSourceSections(options: PromptContextOptions): string[] {
  const count = Math.max(0, Math.min(5, Math.floor(options.contextPreviousMessages ?? 1)));
  const previous = count ? (options.previousMessages ?? [])
    .filter(message => typeof message === 'string' || isVisibleMessage(message)).slice(-count).map(message => {
    const text = preparePromptSourceText(typeof message === 'string' ? message : message.mes, options.textCleaning);
    return text.trim() ? (typeof message === 'string' ? text : `${message.name ?? ''}: ${text}`) : '';
  }).filter(Boolean).map((text, index) => `[前文 ${index + 1}] ${text}`).join('\n') : '';
  const body = preparePromptSourceText(options.text, options.textCleaning);
  const roster = characterRoster(options.characters ?? [], body + '\n' + previous, options.continuityState, options.chatCharacterIds)
    .map(({ card, ref }) => ({ name: card.name, aliases: card.aliases, briefNote: card.briefNote ?? '',
      hasDefaultDynamic: Boolean(card.defaultDynamic?.tags?.trim() || card.defaultDynamic?.natural?.trim()),
      ...(ref && { ref, qualifier: card.qualifier }) }));
  const state = options.continuityEnabled && options.continuityState
    ? formatVisualStateForPrompt(options.continuityState, options.characters) : '';
  return [
    previous && `前文（仅供理解，不可选句）：\n${previous}`,
    roster.some(item => item.ref) ? '若条目含 ref 字段，请严格使用 ref 作为 characterRef 与 continuityEvents.entity。' : '',
    `角色名录：\n${JSON.stringify(roster)}`,
    state && `当前已确立视觉状态（请继承，仅输出本楼新变化）：\n${state}`,
    `本楼正文：\n${body}`,
  ];
}

export function buildPromptContext(options: PromptContextOptions): Array<PromptMessage & { content: string }> {
  const mode = options.mode ?? 'manual';
  const selection = mode === 'auto'
    ? `从本楼正文选择 0..${Math.max(1, Math.min(5, options.maxSelections ?? 2))} 处值得配图的原句；quote 必须逐字摘录。`
    : (options.selections ?? []).map((quote, index) => `[${index + 1}] ${quote}`).join('\n');
  if (mode === 'manual' && !options.selections?.length) throw new Error('手动模式至少需要一条选句');
  const override = options.singlePanelOverride
    ? '本次仅重写漫画页中的单个画格：严格沿用上方预设的生图语法、角色槽与分级规范，忽略多格拆镜版式与 overlays 气泡要求，仅按以下单图协议输出本格画面。'
    : '';
  const protocol = getPromptProtocolPreview(mode, { continuityEnabled: options.continuityEnabled });
  return [
    { role: 'system', content: [options.preset.systemRules, options.preset.extraRules, options.preset.contextTemplate, override, protocol].map(part => part.trim()).filter(Boolean).join('\n\n') },
    { role: 'user', content: [
      ...promptSourceSections(options),
      `选句任务：\n${selection}`,
    ].filter(Boolean).join('\n\n') },
  ];
}

export { getPromptProtocolPreview } from './promptProtocol';
