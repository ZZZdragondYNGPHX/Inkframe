import { describe, expect, it } from 'vitest';
import { BackendQueue } from '../../src/backends/queue';

describe('后端队列', () => {
  it('NAI 无论配置如何都只允许一个任务，同时维护位次', async () => {
    const queue = new BackendQueue('nai', 9);
    let firstDone!: (value: string) => void;
    const first = queue.enqueue(async () => new Promise<string>(resolve => { firstDone = resolve; }));
    const second = queue.enqueue(async () => 'second');
    expect(queue.concurrency).toBe(1);
    expect(first.queuePosition).toBe(0);
    expect(second.queuePosition).toBe(1);
    firstDone('first');
    expect(await first.promise).toBe('first');
    expect(await second.promise).toBe('second');
  });
  it('排队取消不执行，运行中取消后不接收迟到结果，也不提前释放并发槽', async () => {
    const queue = new BackendQueue('nai');
    let firstDone!: (value: string) => void;
    let executions = 0;
    const first = queue.enqueue(async () => { executions++; return new Promise<string>(resolve => { firstDone = resolve; }); });
    const second = queue.enqueue(async () => { executions++; return 'second'; });
    const third = queue.enqueue(async () => { executions++; return 'third'; });
    const secondCancelled = expect(second.promise).rejects.toMatchObject({ code: 'CANCELLED' });
    second.cancel(); await secondCancelled;
    expect(third.queuePosition).toBe(1);
    const firstCancelled = expect(first.promise).rejects.toMatchObject({ code: 'CANCELLED' });
    first.cancel(); await firstCancelled;
    expect(executions).toBe(1);
    firstDone('late');
    expect(await third.promise).toBe('third');
    expect(executions).toBe(2);
    expect(first.queuePosition).toBe(-1);
  });
  it('已取消的外部信号阻止执行；失败释放槽位', async () => {
    const queue = new BackendQueue('comfyui', 2);
    const controller = new AbortController(); controller.abort();
    const cancelled = queue.enqueue(async () => { throw new Error('should not run'); }, { signal: controller.signal });
    await expect(cancelled.promise).rejects.toMatchObject({ code: 'CANCELLED' });
    const failed = queue.enqueue(async () => { throw new Error('backend failed'); });
    const good = queue.enqueue(async () => 1);
    await expect(failed.promise).rejects.toThrow('backend failed');
    expect(await good.promise).toBe(1);
  });
});
