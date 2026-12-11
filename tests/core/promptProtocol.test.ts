import { describe, expect, it } from 'vitest';
import { parsePromptResponse } from '../../src/core/promptProtocol';
import { buildPromptContext } from '../../src/core/promptContext';
import { createDefaultSettings } from '../../src/core/presets';

describe('独立 LLM 协议', () => {
  it('剥离所有 think 与 JSON 围栏，批量编号排序后严格映射', () => {
    const raw = '<think>推理一</think>\n<think>推理二</think>\n```json\n[{"index":2,"basePrompt":"rain","characters":[]},{"index":1,"basePrompt":"sun","characters":[{"characterRef":"@白露","dynamicOverride":"red dress"}]}]\n```';
    const result = parsePromptResponse(raw, 2);
    expect(result.thinkContent).toBe('推理一\n\n推理二');
    expect(result.items.map(item => item.index)).toEqual([1, 2]);
    expect(result.items[0]?.characters[0]).toMatchObject({ name: '白露', dynamicOverride: 'red dress' });
    expect(result.cleanedText).not.toContain('think');
  });
  it('拒绝重复编号、越界、缺项、错误结构和额外字段', () => {
    const item = { index: 1, basePrompt: 'garden', characters: [] };
    expect(() => parsePromptResponse(JSON.stringify([item, item]), 2)).toThrow('编号');
    expect(() => parsePromptResponse(JSON.stringify([{ ...item, index: 0 }]), 1)).toThrow();
    expect(() => parsePromptResponse(JSON.stringify([item]), 2)).toThrow('数量');
    expect(() => parsePromptResponse(JSON.stringify({ items: [item] }), 1)).toThrow('数组');
    expect(() => parsePromptResponse(JSON.stringify([{ ...item, width: 1024 }]), 1)).toThrow('字段');
    expect(() => parsePromptResponse('<think>unfinished', 1)).toThrow('未闭合');
  });
  it('自动模式 quote 必须来自原文，上限和重复摘录均校验', () => {
    const options = { mode: 'auto' as const, maxSelections: 2, sourceText: '她推开门。夜风吹来。' };
    const item = { quote: '夜风吹来。', basePrompt: 'night wind', characters: [] };
    expect(parsePromptResponse(JSON.stringify([item]), options).items[0]?.quote).toBe(item.quote);
    expect(() => parsePromptResponse(JSON.stringify([{ ...item, quote: '模型编造的句子' }]), options)).toThrow('原文');
    expect(() => parsePromptResponse(JSON.stringify([item, item]), options)).toThrow('不重复');
    expect(parsePromptResponse('[]', options).items).toEqual([]);
  });
  it('上下文三段与协议自动附加，只给角色名录而不泄露静态外貌和默认动态正文', () => {
    const settings = createDefaultSettings();
    const messages = buildPromptContext({ preset: { ...settings.llmPresets[0]!, extraRules: '补充规则' }, text: '本楼正文', selections: ['原句一', '原句二'], previousMessages: ['更早', '最近'], characters: [{ id: 'a', name: '白露', aliases: ['露露'], briefNote: '向导', staticTraits: { tags: 'SECRET_STATIC', natural: 'SECRET_NATURAL' }, defaultDynamic: { tags: 'SECRET_CLOTHES' } }] });
    expect(messages[0]?.content).toContain('补充规则');
    expect(messages[0]?.content).toContain('JSON Schema');
    expect(messages[1]?.content).toContain('[1] 原句一\n[2] 原句二');
    expect(messages[1]?.content).toContain('最近');
    expect(messages[1]?.content).not.toContain('更早');
    expect(messages[1]?.content).toContain('hasDefaultDynamic');
    expect(JSON.stringify(messages)).not.toContain('SECRET_');
    expect(buildPromptContext({ preset: settings.llmPresets[0]!, text: '本楼', selections: ['本楼'], previousMessages: ['前楼'], contextPreviousMessages: 0 })[1]?.content).not.toContain('前楼');
    expect(settings.llmPresets).toHaveLength(3);
    settings.llmPresets[0]!.name = 'changed';
    expect(createDefaultSettings().llmPresets[0]?.name).not.toBe('changed');
  });
});
