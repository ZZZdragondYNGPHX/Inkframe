import { beforeEach, describe, expect, it, vi } from 'vitest';
import { beginRuntime, cancelAllRuntime, cancelRuntime, finishRuntime, isCurrentRun, runtimeEntries, runtimeKey, updateRuntime } from '../../src/state/runtime';

const target = { chatId: 'chat', messageId: 1, swipeId: '0', annotationId: 'a' };
beforeEach(() => { runtimeEntries.clear(); });
describe('运行态取消令牌', () => {
  it('阻止重复点击并隔离 chat/message/swipe/annotation', () => {
    const first = beginRuntime(target, 'prompting')!;
    expect(beginRuntime(target, 'generating')).toBeUndefined();
    expect(beginRuntime({ ...target, swipeId: '1' }, 'generating')).toBeDefined();
    expect(runtimeKey({ ...target, chatId: 'chat:1' })).not.toBe(runtimeKey({ ...target, messageId: 11 }));
    expect(updateRuntime(target, first.runToken, { phase: 'queued', queuePosition: 1 })).toBe(true);
    expect(runtimeEntries.get(first.key)?.queuePosition).toBe(1);
  });
  it('先失效令牌再调用取消，迟到结果和旧任务不能结束新任务', () => {
    const cancel = vi.fn(() => { expect(isCurrentRun(target, first.runToken)).toBe(false); });
    const first = beginRuntime(target, 'generating', cancel)!;
    cancelRuntime(target); expect(cancel).toHaveBeenCalledOnce();
    const second = beginRuntime(target, 'generating')!;
    expect(updateRuntime(target, first.runToken, { phase: 'error' })).toBe(false);
    expect(finishRuntime(target, first.runToken)).toBe(false);
    expect(isCurrentRun(target, second.runToken)).toBe(true);
    cancelAllRuntime('other'); expect(runtimeEntries.size).toBe(1);
    cancelAllRuntime('chat'); expect(runtimeEntries.size).toBe(0);
  });
});
