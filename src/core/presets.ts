import { createDefaultTextCleaningConfig } from './textCleaner';
import type { ImageConnection, InkframeSettings, LlmConnection, LlmPromptPreset, ModelProfile, StylePreset } from './types';
import { NAI_V5_HEAVY_UC } from './promptAssemble';

const contextTemplate = '阅读本楼正文与有限前文；只为选定原句生成画面。角色使用 @角色名 引用，动态变化放入 dynamicOverride；不要复述静态外貌。同次输出顺带拆解原句的加权 semanticUnits（含同义 aliases 与否定 negated），供本地语义锚定使用。';
export const DEFAULT_LLM_PRESETS: LlmPromptPreset[] = [
  { id: 'nai-columns', name: 'NAI V4.5/V5 分栏预设', builtin: true, targetHint: 'nai', systemRules: '为 NovelAI V4.5/V5 编写英文 Danbooru 标签。basePrompt 只写公共场景、构图与光线。每个角色单独放入 characters，使用 characterRef 引用名录角色；dynamicOverride 写本次服装、表情和动作，非空时会完全替换默认动态。不得猜测画幅。V4.5 最多 6 个角色，V5 最多 22 个角色。', extraRules: '', contextTemplate },
  { id: 'anima-hybrid', name: 'ComfyUI Anima 混合预设', builtin: true, targetHint: 'anima', systemRules: '为 Anima 生成英文标签 basePrompt 与补充镜头关系的英文自然语言 nlPrompt。角色放入 characters，使用 characterRef；dynamicOverride 描述本次动态并完全替换默认动态。不要重复静态外貌，不得猜测画幅。', extraRules: '', contextTemplate },
  { id: 'moss-natural', name: 'ComfyUI Moss 自然语言预设', builtin: true, targetHint: 'moss', systemRules: '为 Moss 编写清晰连贯的英文自然语言 basePrompt，描述场景、动作、构图与光线。使用角色名录引用，动态变化写入 dynamicOverride，并完全替换默认动态。不要重复静态外貌，不得猜测画幅。', extraRules: '', contextTemplate },
  { id: 'openai-natural', name: 'OpenAI 自然语言预设', builtin: true, targetHint: 'openai', systemRules: '编写清晰连贯的英文自然语言 basePrompt，描述场景、动作、构图与光线。使用角色名录引用，动态变化写入 dynamicOverride，不重复静态外貌，不得猜测画幅。', extraRules: '', contextTemplate },
];

export const DEFAULT_STYLE_PRESETS: StylePreset[] = [
  { id: 'default-style', name: '默认画风', builtin: true, positivePrefix: 'very aesthetic, masterpiece', positiveSuffix: 'no text', negativePrompt: NAI_V5_HEAVY_UC },
];
export const DEFAULT_LLM_CONNECTIONS: LlmConnection[] = [
  { id: 'llm-default', name: '独立提示词 API', mode: 'custom', baseUrl: '', model: '', stream: true, temperature: 0.7, maxTokens: 2048, timeoutMs: 120_000 },
];
export const DEFAULT_IMAGE_CONNECTIONS: ImageConnection[] = [
  { id: 'nai-official', type: 'nai', name: 'NovelAI 官方', endpoint: 'https://image.novelai.net', autoAppendPath: true, timeoutMs: 120_000 },
  { id: 'comfy-default', type: 'comfyui', name: 'ComfyUI', channel: 'st_proxy', endpoint: 'http://127.0.0.1:8188', timeoutMs: 120_000 },
  { id: 'openai-default', type: 'openai', name: 'OpenAI 兼容生图', endpoint: 'https://api.openai.com/v1', autoAppendPath: true, timeoutMs: 120_000 },
];
export const DEFAULT_PROFILES: ModelProfile[] = [
  { id: 'nai-5', name: 'NAI V5', backendType: 'nai', connectionId: 'nai-official', promptMode: 'tags', llmPresetId: 'nai-columns', defaultStylePresetId: 'default-style', defaultSize: 'portrait', naiParams: { model: 'nai-diffusion-5-full', steps: 23, scale: 5, cfgRescale: 0, sampler: 'k_euler_ancestral', noiseSchedule: 'karras', useCharCaptions: true } },
  { id: 'comfy-anima', name: 'ComfyUI Anima', backendType: 'comfyui', connectionId: 'comfy-default', promptMode: 'hybrid', llmPresetId: 'anima-hybrid', defaultStylePresetId: 'default-style', defaultSize: 'portrait', comfyParams: { workflowJson: '' } },
  { id: 'comfy-moss', name: 'ComfyUI Moss', backendType: 'comfyui', connectionId: 'comfy-default', promptMode: 'natural', llmPresetId: 'moss-natural', defaultStylePresetId: 'default-style', defaultSize: 'portrait', comfyParams: { workflowJson: '' } },
];

DEFAULT_PROFILES.push({ id: 'openai-image', name: 'OpenAI 兼容生图', backendType: 'openai', connectionId: 'openai-default', promptMode: 'natural', llmPresetId: 'openai-natural', defaultStylePresetId: 'default-style', defaultSize: 'square', openaiParams: { model: 'gpt-image-1.5', apiMode: 'images', sizeParam: 'size', responseFormat: 'auto' } });

export function createDefaultSettings(): InkframeSettings {
  return JSON.parse(JSON.stringify({ version: 1, textCleaning: createDefaultTextCleaningConfig(), theme: 'auto', showFloatingBall: false, activeLlmConnectionId: 'llm-default', activeProfileId: 'nai-5', contextPreviousMessages: 1, autoSelectOnAssistantMessage: false, autoSelectMaxSentences: 2, autoGenerateAfterPrompt: false, imageHistoryLimit: 500, llmConnections: DEFAULT_LLM_CONNECTIONS, imageConnections: DEFAULT_IMAGE_CONNECTIONS, profiles: DEFAULT_PROFILES, llmPresets: DEFAULT_LLM_PRESETS, stylePresets: DEFAULT_STYLE_PRESETS, globalCharacters: [] })) as InkframeSettings;
}
