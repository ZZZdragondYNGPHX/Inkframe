import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultSettings } from '../../src/core/presets';
import type { SentenceAnnotation } from '../../src/core/types';
import { addAnnotation, appendCandidate, getMessageBucket, getMessageInkframe, reindexBucketsAfterSwipeDelete, saveMessageData, selectCandidate } from '../../src/st/storage';
import { isServerImagePath, uploadImage } from '../../src/st/files';
import { createGenerationGate, MESSAGE_SWIPE_DELETED, onStEvent, parseSwipeDeletedEvent } from '../../src/st/events';
import { disconnectChatObserver, observeChat } from '../../src/st/chatObserver';
import type { STMessage } from '../../src/st/types';

const originalFetch = globalThis.fetch;
const originalObserver = globalThis.MutationObserver;
const originalRaf = globalThis.requestAnimationFrame;
const originalCancelRaf = globalThis.cancelAnimationFrame;
afterEach(() => {
  disconnectChatObserver(); globalThis.fetch = originalFetch;
  globalThis.MutationObserver = originalObserver; globalThis.requestAnimationFrame = originalRaf; globalThis.cancelAnimationFrame = originalCancelRaf;
  document.body.innerHTML = '';
});
function annotation(): SentenceAnnotation {
  return { id: 'a', source: 'manual', createdAt: 1, anchor: { exact: '正文', prefix: '', suffix: '', occurrenceIndex: 0, paragraphIndex: 0 }, draft: { profileId: 'nai-5', sizePreset: 'portrait', basePrompt: '', characters: [] }, candidates: [], selectedCandidateId: null };
}
function candidate(id: string, path = 'user/images/Inkframe/image.png') {
  return { id, path, createdAt: 1, profileId: createDefaultSettings().activeProfileId, backendType: 'nai' as const, modelOrWorkflow: 'nai-diffusion-5-full', finalPromptSnapshot: { positive: '', negative: '' } };
}
describe('SillyTavern 宿主边界', () => {
  it('删除 swipe 0 后原 swipe 1 整桶前移，正文与候选状态不变', () => {
    const message: STMessage = { mes: '原 swipe 1 正文', swipe_id: 0, swipes: ['original 0', 'original 1', 'original 2'], extra: { otherPlugin: 'preserve' } };
    for (let i = 0; i < 3; i++) addAnnotation(message, { ...annotation(), id: `a${i}` }, String(i));
    const originalOne = getMessageBucket(message, '1')!;
    appendCandidate(originalOne.annotations[0]!, candidate('selected'));
    const originalTwo = getMessageBucket(message, '2');
    message.swipes!.splice(0, 1);
    expect(reindexBucketsAfterSwipeDelete(message, 0)).toBe(true);
    expect(getMessageBucket(message)).toBe(originalOne);
    expect(getMessageBucket(message)?.annotations[0]?.selectedCandidateId).toBe('selected');
    expect(getMessageBucket(message, '1')).toBe(originalTwo);
    expect(getMessageBucket(message, '2')).toBeUndefined();
    expect(message.mes).toBe('原 swipe 1 正文');
    expect(message.extra?.otherPlugin).toBe('preserve');
  });
  it('删除当前 swipe 0 后同步重编号 swipe_info 中的独立 extra 快照，宿主切到接替 swipe 不丢标注', () => {
    const swipe1Extra: Record<string, unknown> = {};
    const tempMsg: STMessage = { mes: 'original 1', swipe_id: 1, extra: swipe1Extra };
    addAnnotation(tempMsg, { ...annotation(), id: 'from-swipe-1' }, '1');
    const message: STMessage = {
      mes: 'original 0',
      swipe_id: 0,
      swipes: ['original 0', 'original 1'],
      swipe_info: [{ extra: {} }, { extra: structuredClone(swipe1Extra) }],
      extra: {},
    };
    // Simulate ST deleteSwipe(0): splice swipes & swipe_info, emit MESSAGE_SWIPE_DELETED, then syncSwipeToMes
    message.swipes!.splice(0, 1);
    message.swipe_info!.splice(0, 1);
    message.swipe_id = 0;
    expect(reindexBucketsAfterSwipeDelete(message, 0)).toBe(true);
    message.extra = structuredClone(message.swipe_info![0]!.extra) ?? {};
    expect(getMessageBucket(message, '0')?.annotations[0]?.id).toBe('from-swipe-1');
    expect(getMessageBucket(message, '1')).toBeUndefined();
  });
  it('稀疏桶按升序前移，保留前方桶与非索引键，无数据时不创建元数据', () => {
    const empty: STMessage = { mes: 'unchanged' };
    expect(reindexBucketsAfterSwipeDelete(empty, 0)).toBe(false);
    expect(empty.extra).toBeUndefined();
    const message: STMessage = { mes: 'unchanged' };
    for (const key of ['0', '2', '4', '5', 'custom', '-1', '01']) addAnnotation(message, { ...annotation(), id: key }, key);
    expect(reindexBucketsAfterSwipeDelete(message, 2)).toBe(true);
    expect(Object.keys(getMessageInkframe(message)!.bySwipe).sort()).toEqual(['-1', '0', '01', '3', '4', 'custom']);
    expect(getMessageBucket(message, '3')?.annotations[0]?.id).toBe('4');
    expect(getMessageBucket(message, '4')?.annotations[0]?.id).toBe('5');
    expect(reindexBucketsAfterSwipeDelete(message, 9)).toBe(false);
    expect(reindexBucketsAfterSwipeDelete(message, -1)).toBe(false);
  });
  it('订阅删除事件并统一解析宿主载荷，可直接驱动桶重编号', () => {
    const on = vi.fn(), off = vi.fn();
    const message: STMessage = { mes: '正文' };
    addAnnotation(message, annotation(), '1');
    const listener = (value: unknown) => { const event = parseSwipeDeletedEvent(value); if (event) reindexBucketsAfterSwipeDelete(message, event.swipeId); };
    const cleanup = onStEvent(MESSAGE_SWIPE_DELETED, listener, { extensionSettings: {}, event_types: { MESSAGE_SWIPE_DELETED: 'message_swipe_deleted' }, eventSource: { on, off } });
    expect(on).toHaveBeenCalledWith('message_swipe_deleted', listener);
    const payload = { messageId: 0, swipeId: 0, newSwipeId: 0 };
    expect(parseSwipeDeletedEvent(payload)).toEqual(payload);
    listener(payload);
    expect(getMessageBucket(message, '0')?.annotations[0]?.id).toBe('a');
    for (const invalid of [null, [], {}, { ...payload, swipeId: -1 }, { ...payload, messageId: '0' }, { ...payload, newSwipeId: 1.5 }]) expect(parseSwipeDeletedEvent(invalid)).toBeUndefined();
    cleanup(); expect(off).toHaveBeenCalledWith('message_swipe_deleted', listener);
  });
  it('标注按 swipe 隔离，仅改变 extra，绝不写 mes', async () => {
    const message: STMessage = { mes: '原始正文', swipe_id: 0, extra: { otherPlugin: 'preserve' } };
    addAnnotation(message, annotation());
    message.swipe_id = 1;
    expect(getMessageBucket(message)).toBeUndefined();
    addAnnotation(message, { ...annotation(), id: 'b' });
    expect(getMessageBucket(message, '0')?.annotations[0]?.id).toBe('a');
    expect(getMessageBucket(message, '1')?.annotations[0]?.id).toBe('b');
    expect(message.mes).toBe('原始正文');
    expect(message.extra?.otherPlugin).toBe('preserve');
    const save = vi.fn(); await saveMessageData({ extensionSettings: {}, saveChatConditional: save }); expect(save).toHaveBeenCalledOnce();
  });
  it('只允许已上传相对路径；用户隐藏或选图后，后台候选不覆盖选择', () => {
    const item = annotation();
    expect(() => appendCandidate(item, candidate('bad', 'data:image/png;base64,abc'))).toThrow('禁止 Base64');
    appendCandidate(item, candidate('one')); expect(item.selectedCandidateId).toBe('one');
    selectCandidate(item, null); appendCandidate(item, candidate('two')); expect(item.selectedCandidateId).toBeNull();
    selectCandidate(item, 'one'); appendCandidate(item, candidate('three')); expect(item.selectedCandidateId).toBe('one');
    for (const path of ['https://evil/x.png', '//evil/x.png', 'user/images/../secret.png', 'user/images/%2e%2e/secret.png', 'blob:xyz']) expect(isServerImagePath(path)).toBe(false);
    expect(isServerImagePath('user/images/White Lady/image.png')).toBe(true);
  });
  it('图片上传拿到有效服务端相对路径后才返回，异常响应拒绝', async () => {
    globalThis.fetch = async (url, init) => {
      expect(url).toBe('/api/images/upload');
      expect(JSON.parse(init!.body as string)).toMatchObject({ image: 'AQID', format: 'png', ch_name: 'Inkframe' });
      return Response.json({ path: 'user/images/Inkframe/image.png' });
    };
    expect(await uploadImage({ bytes: new Uint8Array([1, 2, 3]), extension: 'png' }, { headers: { 'Content-Type': 'application/json' } })).toBe('user/images/Inkframe/image.png');
    globalThis.fetch = async () => Response.json({ path: 'data:image/png;base64,bad' });
    await expect(uploadImage({ bytes: new Uint8Array([1]), extension: 'png' }, { headers: {} })).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
  it('事件取消订阅与生成完成门控排除中止、quiet、dry-run 和历史重绘', () => {
    const on = vi.fn(), off = vi.fn(), listener = vi.fn();
    const cleanup = onStEvent('CHAT_CHANGED', listener, { extensionSettings: {}, event_types: { CHAT_CHANGED: 'chat-changed' }, eventSource: { on, off } });
    expect(on).toHaveBeenCalledWith('chat-changed', listener); cleanup(); expect(off).toHaveBeenCalledWith('chat-changed', listener);
    const gate = createGenerationGate();
    expect(gate.complete('history')).toBe(false);
    for (const options of [{ quiet: true }, { dryRun: true }, { type: 'quiet' }]) { gate.start(options); expect(gate.complete('x')).toBe(false); }
    gate.start(); gate.stop(); expect(gate.complete('x')).toBe(false);
    gate.start(); expect(gate.complete('x')).toBe(true);
    gate.start(); expect(gate.complete('x')).toBe(false);
  });
  it('#chat 只共享一个 Observer，批量 DOM 变更只调度一次 rAF，最后退订清理资源', () => {
    let instances = 0;
    let callback!: MutationCallback;
    const disconnect = vi.fn();
    globalThis.MutationObserver = class {
      constructor(listener: MutationCallback) { instances++; callback = listener; }
      observe() {}
      disconnect = disconnect;
      takeRecords() { return []; }
    } as unknown as typeof MutationObserver;
    const frames: FrameRequestCallback[] = [];
    globalThis.requestAnimationFrame = listener => { frames.push(listener); return frames.length; };
    globalThis.cancelAnimationFrame = vi.fn();
    document.body.innerHTML = '<div id="chat"><div id="message">正文</div></div>';
    const first = vi.fn(), second = vi.fn();
    const cleanFirst = observeChat(first), cleanSecond = observeChat(second);
    const record = { target: document.querySelector('#message')! } as unknown as MutationRecord;
    callback([record], {} as MutationObserver); callback([record], {} as MutationObserver);
    expect(instances).toBe(1); expect(frames).toHaveLength(1);
    frames.shift()!(0); expect(first).toHaveBeenCalledOnce(); expect(second).toHaveBeenCalledOnce();
    callback([record], {} as MutationObserver); expect(frames).toHaveLength(1);
    cleanFirst(); expect(disconnect).not.toHaveBeenCalled();
    cleanSecond(); expect(disconnect).toHaveBeenCalledOnce(); expect(globalThis.cancelAnimationFrame).toHaveBeenCalledOnce();
  });
});
