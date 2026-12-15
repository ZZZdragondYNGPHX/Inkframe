import type { TtsBackendType } from '../core/types';
import { BackendError } from './types';

export interface QueueHandle<T> { promise: Promise<T>; cancel: () => void; runToken: string; readonly queuePosition: number }
export interface QueueOptions { signal?: AbortSignal; onPosition?: (position: number) => void }
interface QueuedJob {
  controller: AbortController;
  runToken: string;
  position: number;
  notify?: (position: number) => void;
  execute: () => Promise<void>;
  reject: (error: unknown) => void;
  cleanup: () => void;
  running: boolean;
  cancelled: boolean;
  finished: boolean;
}
const cancelledError = () => new BackendError({ code: 'CANCELLED', userMessage: '任务已取消' });

export class BackendQueue {
  readonly concurrency: number;
  private pending: QueuedJob[] = [];
  private active = 0;
  constructor(backend: string, concurrency = 1) {
    this.concurrency = backend === 'nai' ? 1 : Math.max(1, Math.floor(concurrency) || 1);
  }

  enqueue<T>(task: (signal: AbortSignal, runToken: string) => Promise<T>, options: QueueOptions = {}): QueueHandle<T> {
    const controller = new AbortController();
    let resolve!: (value: T) => void;
    let reject!: (error: unknown) => void;
    const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
    const job: QueuedJob = {
      controller, runToken: crypto.randomUUID(), position: 0, notify: options.onPosition, reject,
      running: false, cancelled: false, finished: false, cleanup: () => options.signal?.removeEventListener('abort', cancel),
      execute: async () => {
        try {
          controller.signal.throwIfAborted();
          const result = await task(controller.signal, job.runToken);
          if (!job.cancelled) resolve(result);
        } catch (error) { if (!job.cancelled) reject(error); }
        finally { job.finished = true; job.cleanup(); }
      },
    };
    const cancel = () => {
      if (job.cancelled || job.finished) return;
      job.cancelled = true;
      controller.abort();
      job.reject(cancelledError());
      job.cleanup();
      if (!job.running) this.pending = this.pending.filter(item => item !== job);
      job.position = -1;
      job.notify?.(-1);
      this.updatePositions();
    };
    options.signal?.addEventListener('abort', cancel, { once: true });
    if (options.signal?.aborted) cancel();
    else {
      this.pending.push(job);
      this.updatePositions();
      this.drain();
    }
    return { promise, cancel, runToken: job.runToken, get queuePosition() { return job.position; } };
  }

  private updatePositions(): void {
    this.pending.forEach((job, index) => { job.position = index + 1; job.notify?.(job.position); });
  }

  private drain(): void {
    while (this.active < this.concurrency && this.pending.length) {
      const job = this.pending.shift()!;
      this.active++;
      job.running = true;
      job.position = 0;
      job.notify?.(0);
      this.updatePositions();
      void job.execute().finally(() => { this.active--; this.drain(); });
    }
  }
}

export const imageQueues = { nai: new BackendQueue('nai'), comfyui: new BackendQueue('comfyui'), openai: new BackendQueue('openai') };

export const ttsQueues: Record<TtsBackendType, BackendQueue> = {
  openai_tts: new BackendQueue('openai_tts', 2),
  fish_audio: new BackendQueue('fish_audio', 2),
  mimo_tts: new BackendQueue('mimo_tts', 2),
  minimax: new BackendQueue('minimax', 2),
  gptsovits: new BackendQueue('gptsovits'),
};
