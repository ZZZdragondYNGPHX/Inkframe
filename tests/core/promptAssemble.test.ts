import { describe, expect, it } from 'vitest';
import { assemblePrompt, NAI_V5_HEAVY_UC, resolveDimensions } from '../../src/core/promptAssemble';
import { createDefaultSettings } from '../../src/core/presets';
import type { CharacterCard, PromptDraft } from '../../src/core/types';

const card: CharacterCard = { id: 'a', name: 'Alice', aliases: [], staticTraits: { tags: 'blue eyes', natural: 'Blue eyes.' }, defaultDynamic: { tags: 'school uniform' } };
const draft: PromptDraft = { profileId: 'nai-5', sizePreset: 'portrait', basePrompt: 'garden', characters: [{ name: 'Alice', dynamicOverride: 'red dress', negative: 'bad hands' }] };
describe('提示词确定性拼装', () => {
  it('画风顺序固定且不污染角色分栏，空负面覆盖优先', () => {
    const settings = createDefaultSettings();
    const style = { ...settings.stylePresets[0]!, positivePrefix: ' , masterpiece, ', positiveSuffix: ', no text, ' };
    const result = assemblePrompt({ ...draft, negativeOverride: '' }, settings.profiles[0]!, style, [card]);
    expect(result.positive).toBe('masterpiece, garden, no text');
    expect(result.negative).toBe('');
    expect(result.charCaptions).toEqual([{ positive: 'blue eyes, red dress', negative: 'bad hands' }]);
    expect(JSON.stringify(result)).not.toContain('school uniform');
  });
  it('非分栏模式展开内联和槽位角色时不重复，空前后缀不产生空项', () => {
    const settings = createDefaultSettings();
    const profile = settings.profiles[1]!;
    const style = { ...settings.stylePresets[0]!, positivePrefix: '', positiveSuffix: '' };
    const result = assemblePrompt({ ...draft, basePrompt: '@Alice, @Alice, garden' }, profile, style, [card]);
    expect(result.positive).toBe('blue eyes, red dress, garden');
    expect(result.charCaptions).toBeUndefined();
    const onlyNl = assemblePrompt({ ...draft, nlPrompt: '@Alice in the garden.' }, { ...profile, backendType: 'nai', naiParams: { ...settings.profiles[0]!.naiParams!, useCharCaptions: false } }, style, [card]);
    expect(onlyNl.positive).toContain('blue eyes, red dress');
    expect(onlyNl.nl).toBe('Blue eyes., red dress in the garden.');
  });
  it('混合模式的独立 nl 节点使用自然语言，槽位与主词不会吞掉 nl 主语和动态覆盖', () => {
    const settings = createDefaultSettings();
    const bailu: CharacterCard = { id: 'bailu', name: '白露', aliases: ['Bailu'], staticTraits: { tags: 'silver hair', natural: 'Bailu has silver hair.' }, defaultDynamic: { tags: 'school uniform, handbag', natural: 'Bailu wears a school uniform and carries a handbag.' } };
    const input: PromptDraft = { ...draft, basePrompt: '@白露推开门。', nlPrompt: '@白露 smiles. @Bailu waves.', characters: [{ name: '白露', dynamicOverride: 'red dress' }] };
    for (const useCharCaptions of [false, true]) {
      const profile = { ...settings.profiles[0]!, promptMode: 'hybrid' as const, naiParams: { ...settings.profiles[0]!.naiParams!, useCharCaptions } };
      const result = assemblePrompt(input, profile, settings.stylePresets[0]!, [bailu]);
      expect(result.nl).toBe('Bailu has silver hair., red dress smiles. 白露 waves.');
      expect(JSON.stringify(result)).not.toMatch(/uniform|handbag|@白露|@Bailu/);
      if (useCharCaptions) expect(result.charCaptions?.[0]?.positive).toBe('silver hair, red dress');
      else expect(result.positive).toContain('silver hair, red dress推开门。');
    }
  });
  it('Medium 锁定重度 UC 并清空角色负面词', () => {
    const settings = createDefaultSettings();
    const profile = settings.profiles[0]!;
    profile.naiParams!.model = 'nai-diffusion-5-full-medium';
    const result = assemblePrompt({ ...draft, negativeOverride: 'custom negative' }, profile, settings.stylePresets[0]!, [card]);
    expect(result.negative).toBe(NAI_V5_HEAVY_UC);
    expect(result.charCaptions?.[0]?.negative).toBe('');
  });
  it('V4.5 最多 6 栏，V5 最多 22 栏', () => {
    const settings = createDefaultSettings();
    const profile = settings.profiles[0]!;
    const many = { ...draft, characters: Array.from({ length: 30 }, (_, i) => ({ name: `char${i}`, dynamicOverride: 'standing' })) };
    expect(assemblePrompt(many, profile, settings.stylePresets[0]!).charCaptions).toHaveLength(22);
    profile.naiParams!.model = 'nai-diffusion-4-5-full';
    expect(assemblePrompt(many, profile, settings.stylePresets[0]!).charCaptions).toHaveLength(6);
  });
  it('固定画幅与 64 倍数安全裁剪不受 LLM 影响', () => {
    expect(resolveDimensions('portrait')).toEqual({ width: 832, height: 1216 });
    expect(resolveDimensions('landscape')).toEqual({ width: 1216, height: 832 });
    expect(resolveDimensions('square')).toEqual({ width: 1024, height: 1024 });
    expect(resolveDimensions('custom', 1001, 9000)).toEqual({ width: 960, height: 2048 });
    expect(resolveDimensions('custom', -2, NaN)).toEqual({ width: 64, height: 1024 });
  });
});
