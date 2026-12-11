import { describe, expect, it } from 'vitest';
import { createAnchor, resolveAnchor } from '../../src/core/anchor';

describe('文本锚点', () => {
  it('第二段重复句被编辑后，唯一剩余 exact 不能夺取它的锚点', () => {
    const text = '清晨花园。她笑了。日光落下。' + '花'.repeat(40) + '\n\n雨夜门廊。她笑了。雨水滴落。';
    const start = text.lastIndexOf('她笑了。');
    const anchor = createAnchor(text, start, start + '她笑了。'.length);
    const edited = text.slice(0, start) + '她轻声笑了。' + text.slice(start + anchor.exact.length);
    expect(resolveAnchor(edited, anchor)).toMatchObject({ status: 'context', start, end: start + '她轻声笑了。'.length, paragraphIndex: 1 });
    expect(resolveAnchor(text.slice(0, text.indexOf('\n\n')), anchor)).toEqual({ status: 'orphaned' });
  });
  it('两段共享相同后文时，编辑第二段重复句不会因仅后文匹配而错挂到第一段', () => {
    const text = '清晨花园。她笑了。雨水滴落。\n\n雨夜门廊。她笑了。雨水滴落。';
    const start = text.lastIndexOf('她笑了。');
    const anchor = createAnchor(text, start, start + '她笑了。'.length);
    const edited = text.slice(0, start) + '她轻声笑了。' + text.slice(start + anchor.exact.length);
    expect(resolveAnchor(edited, anchor)).toMatchObject({ status: 'context', start, end: start + '她轻声笑了。'.length, paragraphIndex: 1 });
  });
  it('多个 exact 均不匹配上下文时仍尝试唯一前后文恢复', () => {
    const text = '0123456789abcdefghijklmnopqrstuvwxyzABCD' + '她笑了。' + 'ZYXWVUTSRQPONMLKJIHGFEDCBA9876543210';
    const anchor = createAnchor(text, 40, 44);
    const edited = '她笑了。\n\n' + text.replace('她笑了。', '她哭了。') + '\n\n她笑了。';
    expect(resolveAnchor(edited, anchor)).toMatchObject({ status: 'context', start: edited.indexOf('她哭了。') });
    expect(resolveAnchor('她笑了。', { ...anchor, prefix: '', suffix: '', occurrenceIndex: 0 })).toMatchObject({ status: 'exact', start: 0 });
  });
  it('上下文配对有歧义时失锚，唯一配对可恢复长篇编辑', () => {
    const anchor = createAnchor('前缀原句后缀', 2, 4);
    expect(resolveAnchor('前缀改句后缀再来后缀', anchor)).toEqual({ status: 'orphaned' });
    expect(resolveAnchor('前缀改句后缀。前缀新句后缀', anchor)).toEqual({ status: 'orphaned' });
    expect(resolveAnchor('前缀' + '新'.repeat(200) + '后缀', anchor)).toMatchObject({ status: 'context', start: 2, end: 202 });
  });
  it('以正文前后文区分重复句，前方插入相同句后仍定位原句', () => {
    const text = '清晨的花园。她笑了。日光落下。\n\n雨夜的门廊。她笑了。雨水滴落。';
    const quote = '她笑了。';
    const first = text.indexOf(quote);
    const second = text.lastIndexOf(quote);
    const firstAnchor = createAnchor(text, first, first + quote.length);
    const secondAnchor = createAnchor(text, second, second + quote.length);
    expect(firstAnchor.occurrenceIndex).toBe(0);
    expect(secondAnchor.occurrenceIndex).toBe(1);
    expect(resolveAnchor(text, firstAnchor)).toMatchObject({ status: 'exact', start: first, paragraphIndex: 0 });
    expect(resolveAnchor(text, secondAnchor)).toMatchObject({ status: 'exact', start: second, paragraphIndex: 1 });
    const edited = '她笑了。序幕。\n\n' + text;
    expect(resolveAnchor(edited, secondAnchor)).toMatchObject({ status: 'exact', start: edited.lastIndexOf(quote), paragraphIndex: 2 });
  });
  it('正文引用被轻微修改后仅用唯一前后文恢复，全部删除则明确失锚', () => {
    const text = '她推开门，夕阳照在脸上。她走进房间。';
    const start = text.indexOf('夕阳');
    const anchor = createAnchor(text, start, start + '夕阳照在脸上。'.length);
    expect(resolveAnchor('她推开门，月光照在脸上。她走进房间。', anchor)).toMatchObject({ status: 'context', start });
    expect(resolveAnchor('完全不同的场景。\n\n新的段落。', anchor)).toEqual({ status: 'orphaned' });
  });
  it('不根据段落索引把失锚引用放入另一段', () => {
    const anchor = createAnchor('AAA 原句 BBB', 4, 6);
    expect(resolveAnchor('AAA 没有结尾', anchor)).toEqual({ status: 'orphaned' });
    expect(() => createAnchor('abc', 1, 1)).toThrow();
  });
});
