import type { STContext, STGlobal } from './types';

export function tryGetStContext(): STContext | undefined {
  return (window as Window & { SillyTavern?: STGlobal }).SillyTavern?.getContext?.();
}
export function getStContext(): STContext {
  const context = tryGetStContext();
  if (!context) throw new Error('SillyTavern 尚未就绪');
  return context;
}
export function getChatId(context = getStContext()): string {
  const raw = context.getCurrentChatId?.() ?? context.chatId ?? '';
  if (context.groupId) return `group:${context.groupId}:${raw}`;
  if (context.characterId !== undefined && context.characterId !== null && context.characterId !== '') {
    const idx = Number(context.characterId);
    const avatar = Number.isInteger(idx) ? context.characters?.[idx]?.avatar : undefined;
    const scope = avatar || String(context.characterId);
    return `char:${scope}:${raw}`;
  }
  return raw;
}
export function getStHeaders(context = getStContext()): Record<string, string> {
  return { ...context.getRequestHeaders?.(), 'Content-Type': 'application/json' };
}

export interface StMainLlmConfig { source: string; model: string; reverseProxy?: string; proxyPassword?: string; customUrl?: string; customIncludeHeaders?: string; customIncludeBody?: string; customExcludeBody?: string }
export function getStMainLlmConfig(context = getStContext()): StMainLlmConfig {
  const host = context as STContext & { mainApi?: string; chatCompletionSettings?: Record<string, unknown>; getChatCompletionModel?: () => string };
  const current = host.chatCompletionSettings;
  if (host.mainApi && host.mainApi !== 'openai') throw new Error('跟随酒馆主 API 需要选择聊天补全 API');
  if (!current || typeof current.chat_completion_source !== 'string') throw new Error('无法读取酒馆主 API 连接，请切换到独立提示词渠道');
  const string = (key: string) => typeof current[key] === 'string' ? current[key] as string : '';
  const model = host.getChatCompletionModel?.() || string('openai_model');
  if (!model) throw new Error('酒馆主 API 尚未选择模型');
  return { source: current.chat_completion_source, model, reverseProxy: string('reverse_proxy'), proxyPassword: string('proxy_password'), customUrl: string('custom_url'), customIncludeHeaders: string('custom_include_headers'), customIncludeBody: string('custom_include_body'), customExcludeBody: string('custom_exclude_body') };
}
