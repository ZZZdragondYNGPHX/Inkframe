import { afterEach, describe, expect, it } from 'vitest';
import { generateComfyImage, randomSeed, substituteWorkflow } from '../../src/backends/comfyui';
import { createDefaultSettings } from '../../src/core/presets';
import type { GenerateImageRequest } from '../../src/backends/types';

const encoded = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const png = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });
const workflow = JSON.stringify({ '1': { class_type: 'Text', inputs: { text: '%prompt%', negative: '%negative_prompt%' } }, '2': { class_type: 'Latent', inputs: { width: '%width%', height: '%height%', seed: '%seed%' } } });
function request(): GenerateImageRequest {
  const settings = createDefaultSettings();
  const profile = settings.profiles[1]!; profile.comfyParams!.workflowJson = workflow;
  return { profile, connection: settings.imageConnections[1]!, secret: 'secret', prompt: { positive: 'tags', nl: 'natural language', negative: 'bad' }, dimensions: { width: 832, height: 1216 }, seed: 42, signal: new AbortController().signal, getStHeaders: () => ({ 'X-CSRF': 'csrf' }) };
}
describe('ComfyUI 占位符与双通道', () => {
  it('类型安全地替换全部占位符；没有 nl 占位符时自动合并正文', () => {
    const input = request();
    const result = substituteWorkflow(workflow, input.prompt, input.dimensions, input.seed);
    expect(result).toEqual({ '1': { class_type: 'Text', inputs: { text: 'tags, natural language', negative: 'bad' } }, '2': { class_type: 'Latent', inputs: { width: 832, height: 1216, seed: 42 } } });
    const separated = workflow.replace('"%negative_prompt%"', '"%nl%"');
    expect(JSON.stringify(substituteWorkflow(separated, input.prompt, input.dimensions, 0))).toContain('"text":"tags"');
    const rawNumbers = workflow.replace('"%seed%"', '%seed%');
    expect(JSON.stringify(substituteWorkflow(rawNumbers, input.prompt, input.dimensions, 0))).toContain('"seed":0');
  });
  it('提示词转义不破坏 JSON，无尺寸占位符时保持原尺寸', () => {
    const raw = JSON.stringify({ '1': { class_type: 'Text', inputs: { text: '%prompt%', width: 777, height: 999 } } });
    expect(substituteWorkflow(raw, { positive: '"quote"\nnew line \\path', negative: '' }, { width: 832, height: 1216 }, 0)).toEqual({ '1': { class_type: 'Text', inputs: { text: '"quote"\nnew line \\path', width: 777, height: 999 } } });
  });
  it('拒绝非 API 工作流、未知占位符、负 seed 或越界 seed', () => {
    const input = request();
    for (const seed of [-1, Number.MAX_SAFE_INTEGER, 1.1]) expect(() => substituteWorkflow(workflow, input.prompt, input.dimensions, seed)).toThrow('seed');
    expect(() => substituteWorkflow('{"nodes":[]}', input.prompt, input.dimensions, 1)).toThrow('API');
    expect(() => substituteWorkflow(workflow.replace('%width%', '%unknown%'), input.prompt, input.dimensions, 1)).toThrow('未知');
    for (let i = 0; i < 20; i++) { const seed = randomSeed(); expect(Number.isSafeInteger(seed) && seed >= 0 && seed < Number.MAX_SAFE_INTEGER).toBe(true); }
  });
  it('ST 代理发送正确包装并解包 Base64，不泄露直接鉴权头', async () => {
    let sent: unknown;
    let headers: HeadersInit | undefined;
    globalThis.fetch = async (url, init) => {
      expect(url).toBe('/api/sd/comfy/generate'); sent = JSON.parse(init!.body as string); headers = init?.headers;
      return Response.json({ format: 'png', data: encoded });
    };
    const result = await generateComfyImage(request());
    expect(sent).toMatchObject({ url: 'http://127.0.0.1:8188', prompt: expect.any(String) });
    expect(JSON.parse((sent as { prompt: string }).prompt)).toHaveProperty('prompt');
    expect(headers).toEqual({ 'X-CSRF': 'csrf', 'Content-Type': 'application/json' });
    expect(result.bytes).toEqual(png);
  });
  it('直连执行 prompt → history → view，并保留自定义鉴权头', async () => {
    const input = request(); Object.assign(input.connection, { channel: 'direct', authHeaderName: 'X-Api-Key' });
    const urls: string[] = [];
    globalThis.fetch = async (url, init) => {
      urls.push(String(url)); expect(init?.headers).toMatchObject({ 'X-Api-Key': 'secret' });
      if (String(url).endsWith('/prompt')) return Response.json({ prompt_id: 'job-1' });
      if (String(url).includes('/history/')) return Response.json({ 'job-1': { status: { status_str: 'success' }, outputs: { '9': { images: [{ filename: 'image.png', subfolder: '', type: 'output' }] } } } });
      return new Response(png);
    };
    expect((await generateComfyImage(input)).bytes).toEqual(png);
    expect(urls).toHaveLength(3);
    expect(urls[2]).toContain('/view?filename=image.png');
  });
  it('提交响应未到时按唯一 client_id 删除排队任务 B，不中断其他人的运行任务 A', async () => {
    const input = request(); const controller = new AbortController(); input.signal = controller.signal; Object.assign(input.connection, { channel: 'direct' });
    let finish!: (response: Response) => void;
    const calls: Array<{ url: string; method: string; body?: unknown }> = [];
    let clientId = '';
    globalThis.fetch = async (url, init) => {
      calls.push({ url: String(url), method: init?.method ?? 'GET', body: init?.body ? JSON.parse(init.body as string) : undefined });
      if (String(url).endsWith('/prompt')) { clientId = JSON.parse(init!.body as string).client_id; return new Promise<Response>(resolve => { finish = resolve; }); }
      if (init?.method === 'POST') return Response.json({});
      return Response.json({ queue_running: [[0, 'A', {}, { client_id: 'another-client' }]], queue_pending: [[1, 'B', {}, { client_id: clientId }]] });
    };
    const pending = generateComfyImage(input);
    const assertion = expect(pending).rejects.toMatchObject({ code: 'CANCELLED' });
    controller.abort(); finish(Response.json({ prompt_id: 'late' }));
    await assertion;
    expect(calls.filter(call => call.method === 'POST' && call.url.endsWith('/queue'))).toEqual([{ url: 'http://127.0.0.1:8188/queue', method: 'POST', body: { delete: ['B'] } }]);
    expect(calls.some(call => call.url.endsWith('/interrupt'))).toBe(false);
    expect(calls.some(call => call.url.includes('/history/'))).toBe(false);
    expect(clientId).not.toBe('');
  });
  it.each(['running', 'pending', 'absent', 'lookup-fails'])('已知 promptId 时按队列状态精准取消：%s', async state => {
    const input = request(); const controller = new AbortController(); input.signal = controller.signal; Object.assign(input.connection, { channel: 'direct' });
    const calls: Array<{ url: string; method: string; body?: unknown }> = [];
    let historyStarted!: () => void;
    const started = new Promise<void>(resolve => { historyStarted = resolve; });
    globalThis.fetch = async (url, init) => {
      calls.push({ url: String(url), method: init?.method ?? 'GET', body: init?.body ? JSON.parse(init.body as string) : undefined });
      if (String(url).endsWith('/prompt')) return Response.json({ prompt_id: 'B' });
      if (String(url).includes('/history/')) { historyStarted(); return new Promise<Response>((_resolve, reject) => init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason), { once: true })); }
      if (init?.method === 'POST') return Response.json({});
      if (state === 'lookup-fails') return new Response('unavailable', { status: 503 });
      return Response.json({ queue_running: state === 'running' ? [[0, 'B']] : [[0, 'A']], queue_pending: state === 'pending' ? [[1, 'B']] : [] });
    };
    const pending = generateComfyImage(input);
    const assertion = expect(pending).rejects.toMatchObject({ code: 'CANCELLED' });
    await started; controller.abort(); await assertion;
    const cancellation = calls.filter(call => call.method === 'POST' && !call.url.endsWith('/prompt'));
    expect(cancellation).toEqual([{ url: `http://127.0.0.1:8188/${state === 'running' ? 'interrupt' : 'queue'}`, method: 'POST', body: state === 'running' ? { prompt_id: 'B' } : { delete: ['B'] } }]);
  });
  it('未知 promptId 且队列中找不到 client_id 时不发送任何取消写请求', async () => {
    const input = request(); const controller = new AbortController(); input.signal = controller.signal; Object.assign(input.connection, { channel: 'direct' });
    let finish!: (response: Response) => void;
    const calls: string[] = [];
    globalThis.fetch = async (url, init) => {
      calls.push(`${init?.method ?? 'GET'} ${String(url)}`);
      if (String(url).endsWith('/prompt')) return new Promise<Response>(resolve => { finish = resolve; });
      return Response.json({ queue_running: [[0, 'A', {}, { client_id: 'other' }]], queue_pending: [] });
    };
    const pending = generateComfyImage(input);
    const assertion = expect(pending).rejects.toMatchObject({ code: 'CANCELLED' });
    controller.abort(); finish(Response.json({ prompt_id: 'late' })); await assertion;
    expect(calls).toEqual(['POST http://127.0.0.1:8188/prompt', 'GET http://127.0.0.1:8188/queue']);
  });
});
