import type { CharacterCard, LlmPromptPreset } from './types';
import { getPromptProtocolPreview } from './promptProtocol';

export interface PromptContextOptions {
  preset: LlmPromptPreset;
  text: string;
  selections?: string[];
  mode?: 'manual' | 'auto';
  maxSelections?: number;
  previousMessages?: Array<string | { mes: string; name?: string }>;
  contextPreviousMessages?: number;
  characters?: CharacterCard[];
}
export interface PromptMessage { role: 'system' | 'user' | 'assistant'; content: string }

export function buildPromptContext(options: PromptContextOptions): PromptMessage[] {
  const mode = options.mode ?? 'manual';
  const count = Math.max(0, Math.min(5, Math.floor(options.contextPreviousMessages ?? 1)));
  const previous = count ? (options.previousMessages ?? []).slice(-count).map((message, index) => `[前文 ${index + 1}] ${typeof message === 'string' ? message : `${message.name ?? ''}: ${message.mes}`}`).join('\n') : '';
  const roster = (options.characters ?? []).map(card => ({ name: card.name, aliases: card.aliases, briefNote: card.briefNote ?? '', hasDefaultDynamic: Boolean(card.defaultDynamic?.tags?.trim() || card.defaultDynamic?.natural?.trim()) }));
  const selection = mode === 'auto'
    ? `从本楼正文选择 0..${Math.max(1, Math.min(5, options.maxSelections ?? 2))} 处值得配图的原句；quote 必须逐字摘录。`
    : (options.selections ?? []).map((quote, index) => `[${index + 1}] ${quote}`).join('\n');
  if (mode === 'manual' && !options.selections?.length) throw new Error('手动模式至少需要一条选句');
  return [
    { role: 'system', content: [options.preset.systemRules, options.preset.extraRules, options.preset.contextTemplate, getPromptProtocolPreview(mode)].map(part => part.trim()).filter(Boolean).join('\n\n') },
    { role: 'user', content: [previous && `前文（仅供理解，不可选句）：\n${previous}`, `角色名录：\n${JSON.stringify(roster)}`, `本楼正文：\n${options.text}`, `选句任务：\n${selection}`].filter(Boolean).join('\n\n') },
  ];
}

export { getPromptProtocolPreview } from './promptProtocol';
