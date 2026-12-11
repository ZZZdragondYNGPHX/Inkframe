import { describe, expect, it } from 'vitest';
import type { CharacterCard } from '../../src/core/types';
import { expandCharacter, expandInlineCharacters, mergeCharacterCards } from '../../src/core/charExpand';

const card: CharacterCard = { id: 'bailu', name: '白露', aliases: ['Bailu'], briefNote: '向导', staticTraits: { tags: 'silver hair, blue eyes', natural: 'She has silver hair and blue eyes.' }, defaultDynamic: { tags: 'school uniform, handbag', natural: 'She wears a school uniform and carries a handbag.' } };
describe('角色静态保底与动态覆盖', () => {
  it('中文角色名允许紧跟汉字，长名称优先，ASCII 别名保留单词右边界', () => {
    const longer = { ...card, id: 'longer', name: '白露姐姐', aliases: [], staticTraits: { tags: 'longer character', natural: 'Longer character.' } };
    expect(expandInlineCharacters('@白露推开门。', [card], 'natural', [{ name: '白露', dynamicOverride: 'She wears a red dress.' }])).toBe('She has silver hair and blue eyes., She wears a red dress.推开门。');
    expect(expandInlineCharacters('@白露姐姐走来。', [card, longer], 'tags')).toBe('longer character, school uniform, handbag走来。');
    expect(expandInlineCharacters('@BailuExtra @Bailu_2 @Bailu走来。', [card], 'tags')).toBe('@BailuExtra @Bailu_2 silver hair, blue eyes, school uniform, handbag走来。');
  });
  it('同段自然语言重复角色保留主语，标签模式只展开一次', () => {
    const result = expandInlineCharacters('@白露 smiles. @Bailu waves.', [card], 'natural', [{ name: '白露', dynamicOverride: 'She wears a red dress.' }]);
    expect(result).toContain('白露 waves.');
    expect(result).not.toMatch(/uniform|handbag|@/);
    expect(result.match(/silver hair/g)).toHaveLength(1);
  });
  it('有动态覆盖时默认服装和持物零残留，空白覆盖才回退', () => {
    const result = expandCharacter(card, ' wet dress, running ', 'tags');
    expect(result).toBe('silver hair, blue eyes, wet dress, running');
    expect(result).not.toMatch(/school|handbag/);
    expect(expandCharacter(card, '  ', 'tags')).toContain('school uniform, handbag');
    expect(expandCharacter({ ...card, defaultDynamic: undefined }, undefined, 'tags')).toBe(card.staticTraits.tags);
  });
  it('natural 与 tags/hybrid 使用各自形式并按空值回退', () => {
    expect(expandCharacter(card, 'She is running.', 'natural')).toBe(`${card.staticTraits.natural}, She is running.`);
    expect(expandCharacter({ ...card, staticTraits: { tags: 'tag fallback', natural: '' } }, undefined, 'natural')).toContain('tag fallback');
    expect(expandCharacter({ ...card, staticTraits: { tags: '', natural: 'natural fallback' } }, 'action', 'hybrid')).toBe('natural fallback, action');
  });
  it('聊天卡按 id 或忽略大小写名称覆盖全局卡', () => {
    const global = { ...card, name: 'Bailu' };
    expect(mergeCharacterCards([global], [{ ...card, id: 'local', name: 'BAILU' }])).toHaveLength(1);
    expect(mergeCharacterCards([global], [{ ...card, name: '新名字' }])[0]?.name).toBe('新名字');
  });
  it('内联引用别名与重复引用只展开一次，并与槽位共享动态覆盖', () => {
    const result = expandInlineCharacters('@白露, @Bailu, garden', [card], 'tags', [{ name: 'Bailu', dynamicOverride: 'red dress' }]);
    expect(result.match(/silver hair/g)).toHaveLength(1);
    expect(result).toContain('red dress');
    expect(result).not.toContain('school uniform');
  });
});
