import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultSettings } from '../../src/core/presets';
import { buildLlmConnectionPayload, collectLlmSse, contentFromResponse, fetchLlmModels, generateLlmPrompt } from '../../src/st/llmProxy';
import { getStMainLlmConfig } from '../../src/st/context';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; vi.useRealTimers(); });
function options() {
  const connection = createDefaultSettings().llmConnections[0]!;
  connection.baseUrl = 'https://llm.example/v1'; connection.model = 'test-model';
  return { connection, secret: 'secret', headers: { 'Content-Type': 'application/json' }, messages: [{ role: 'user' as const, content: '本楼独立选句' }] };
}
function sseResponse(events: unknown[]): Response {
  const sse = events.map(value => typeof value === 'string' ? `data: ${value}\n\n` : `data: ${JSON.stringify(value)}\n\n`).join('');
  const bytes = new TextEncoder().encode(sse);
  return new Response(new ReadableStream<Uint8Array>({ start(controller) { for (let i = 0; i < bytes.length; i += 5) controller.enqueue(bytes.slice(i, i + 5)); controller.close(); } }), { headers: { 'Content-Type': 'text/event-stream' } });
}
describe('独立 LLM 代理', () => {
  it.each([
    { source: 'claude', events: [
      { type: 'message_start', message: {} }, { type: 'ping' }, { type: 'content_block_start' },
      { type: 'content_block_delta', delta: { type: 'thinking_delta', thinking: '思考' } },
      { type: 'content_block_delta', delta: { type: 'text_delta', text: '正文' } },
      { type: 'content_block_stop' }, { type: 'message_delta', delta: {} }, { type: 'message_stop' },
    ] },
    { source: 'makersuite', events: [
      { candidates: [{ content: { parts: [{ text: '思考', thought: true }, { text: '正' }] } }] },
      { candidates: [{ content: { parts: [{ text: '文', thought: false }] }, finishReason: 'STOP' }] },
    ] },
    { source: 'vertexai', events: [
      { candidates: [{ content: { parts: [{ text: '思考', thought: true }, { text: '正文' }] } }] },
      { candidates: [{ finishReason: 'STOP' }] },
    ] },
    { source: 'deepseek', events: [{ choices: [{ delta: { reasoning_content: '思考' } }] }, { choices: [{ delta: { content: '正文' }, finish_reason: 'stop' }] }] },
    { source: 'openrouter', events: [{ choices: [{ delta: { reasoning: '思考', content: '正文' } }] }, '[DONE]'] },
    { source: 'xai', events: [{ choices: [{ delta: { reasoning: '思考', content: '正文' }, finish_reason: 'stop' }] }] },
  ])('ST 主 API 的 $source 流式同时保留正文、思考与结束标记', async ({ source, events }) => {
    const input = { ...options(), mainConfig: { source, model: 'main-model' } }; input.connection.mode = 'st_main'; input.connection.stream = true;
    globalThis.fetch = async (_url, init) => { expect(JSON.parse(init!.body as string).chat_completion_source).toBe(source); return sseResponse(events); };
    expect((await generateLlmPrompt(input)).text).toBe('<think>思考</think>\n正文');
  });
  it.each([
    { source: 'claude', payload: { content: [{ type: 'thinking', thinking: '思考' }, { type: 'text', text: '正' }, { type: 'text', text: '文' }] } },
    { source: 'makersuite', payload: { candidates: [{ content: { parts: [{ thought: true, text: '思考' }, { text: '正' }, { text: '文' }] }, finishReason: 'STOP' }] } },
    { source: 'vertexai', payload: { candidates: [{ content: { parts: [{ thought: true, text: '思考' }, { text: '正文' }] }, finishReason: 'STOP' }] } },
    { source: 'openai', payload: { choices: [{ message: { reasoning_content: '思考', content: '正文' } }] } },
    { source: 'openrouter', payload: { choices: [{ message: { reasoning: '思考', content: '正文' } }] } },
  ])('ST 主 API 的 $source 非流式同时保留正文与思考', async ({ source, payload }) => {
    const input = { ...options(), mainConfig: { source, model: 'main-model' } }; input.connection.mode = 'st_main'; input.connection.stream = false;
    globalThis.fetch = async () => Response.json(payload);
    expect((await generateLlmPrompt(input)).text).toBe('<think>思考</think>\n正文');
    expect(contentFromResponse(payload, JSON.stringify(payload))).toBe('<think>思考</think>\n正文');
  });
  it('ST 包装后的 Claude 与 Gemini 非流式响应优先读取完整 content / responseContent 而非有损 choices[0]', () => {
    const claudeWrapped = {
      choices: [{ message: { content: '' } }],
      content: [{ type: 'thinking', thinking: '深度思考' }, { type: 'text', text: '第一段' }, { type: 'text', text: '第二段' }],
    };
    expect(contentFromResponse(claudeWrapped, JSON.stringify(claudeWrapped))).toBe('<think>深度思考</think>\n第一段第二段');
    const geminiWrapped = {
      choices: [{ message: { content: '正文' } }],
      responseContent: { parts: [{ thought: true, text: '隐藏思考' }, { text: '正文' }] },
    };
    expect(contentFromResponse(geminiWrapped, JSON.stringify(geminiWrapped))).toBe('<think>隐藏思考</think>\n正文');
  });
  it('Claude 的 stop_reason 与 Cohere 的 message-end 均可独立正常结束', async () => {
    expect((await collectLlmSse(sseResponse([{ type: 'content_block_delta', delta: { text: '正文' } }, { type: 'message_delta', delta: { stop_reason: 'end_turn' } }]))).text).toBe('正文');
    expect((await collectLlmSse(sseResponse([{ type: 'message-start' }, { type: 'content-start' }, { type: 'content-delta', delta: { message: { content: { text: '正文' } } } }, { type: 'content-end' }, { type: 'message-end' }]))).text).toBe('正文');
    expect(contentFromResponse({ message: { content: [{ type: 'text', text: '正文' }] } }, '')).toBe('正文');
  });
  it.each([
    [{ type: 'content_block_delta', delta: { text: 'partial' } }],
    [{ candidates: [{ content: { parts: [{ text: 'partial' }] } }] }],
    [{ type: 'content-delta', delta: { message: { content: { text: 'partial' } } } }],
  ])('所有提供方仍拒绝缺少结束标记的断流：%j', async event => {
    await expect(collectLlmSse(sseResponse([event]))).rejects.toMatchObject({ code: 'INVALID_RESPONSE', rawDetail: expect.stringContaining('意外中断') });
  });
  it.each([
    [{ type: 'error', error: { message: 'overloaded' } }],
    [{ error: { code: 429 } }],
    ['{broken-json'],
    [{ type: 'message_stop' }],
    [{ candidates: [{ finishReason: 'STOP' }] }],
    [{ choices: [{ delta: { content: [] }, finish_reason: 'stop' }] }],
  ])('所有提供方仍拒绝明确错误、损坏 JSON 与空正文：%j', async event => {
    await expect(collectLlmSse(sseResponse([event]))).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
  it.each([{ error: { message: 'bad' }, content: [{ type: 'text', text: '正文' }] }, { content: [{ type: 'thinking', thinking: '仅思考' }] }, { candidates: [] }])('非流式同样拒绝错误和空正文：%j', payload => {
    expect(() => contentFromResponse(payload, 'invalid-provider-response')).toThrow();
  });
  it('流式 SSE 按 UTF8 字节与事件边界收齐，保留思考和原文', async () => {
    const content = '[{"index":1,"basePrompt":"夜风","characters":[]}]';
    const sse = ': heartbeat\r\n\r\ndata: ' + JSON.stringify({ choices: [{ delta: { reasoning_content: '思考' } }] }) + '\r\n\r\ndata: ' + JSON.stringify({ choices: [{ delta: { content } }] }) + '\r\n\r\ndata: [DONE]\r\n\r\n';
    const bytes = new TextEncoder().encode(sse);
    const response = new Response(new ReadableStream<Uint8Array>({ start(controller) { for (let i = 0; i < bytes.length; i += 3) controller.enqueue(bytes.slice(i, i + 3)); controller.close(); } }), { headers: { 'Content-Type': 'text/event-stream' } });
    const result = await collectLlmSse(response);
    expect(result.text).toBe(`<think>思考</think>\n${content}`);
    expect(result.rawResponse).toBe(sse);
  });
  it('非流式走 ST 代理，只有本次独立 messages，禁用重试', async () => {
    const input = options(); input.connection.stream = false;
    let calls = 0;
    globalThis.fetch = async (url, init) => {
      calls++; expect(url).toBe('/api/backends/chat-completions/generate');
      expect(JSON.parse(init!.body as string)).toMatchObject({ chat_completion_source: 'openai', reverse_proxy: 'https://llm.example/v1', proxy_password: 'secret', model: 'test-model', messages: input.messages, stream: false });
      return Response.json({ choices: [{ message: { content: '<think>reason</think>[]' } }] });
    };
    expect((await generateLlmPrompt(input)).text).toBe('<think>reason</think>[]');
    expect(calls).toBe(1);
  });
  it('st_main 只继承连接配置，status 拉模型不发送主聊天历史', async () => {
    const input = options(); input.connection.mode = 'st_main';
    const mainConfig = { source: 'custom', model: 'main-model', customUrl: 'https://main.example/v1' };
    expect(buildLlmConnectionPayload({ ...input, mainConfig })).toMatchObject({ chat_completion_source: 'custom', model: 'main-model', custom_url: 'https://main.example/v1' });
    expect(getStMainLlmConfig({ extensionSettings: {}, ...{ mainApi: 'openai', chatCompletionSettings: { chat_completion_source: 'custom' }, getChatCompletionModel: () => 'main-model' } })).toMatchObject({ source: 'custom', model: 'main-model' });
    globalThis.fetch = async (url, init) => {
      expect(url).toBe('/api/backends/chat-completions/status');
      expect(JSON.parse(init!.body as string)).not.toHaveProperty('messages');
      return Response.json({ data: [{ id: 'a' }, { id: 'b' }] });
    };
    expect(await fetchLlmModels({ ...input, mainConfig })).toEqual(['a', 'b']);
  });
  it('拒绝截断 SSE 和流内错误 JSON，保留错误原文', async () => {
    await expect(collectLlmSse(new Response('data: {"choices":[{"delta":{"content":"partial"}}]}\n\n'))).rejects.toMatchObject({ code: 'INVALID_RESPONSE', rawDetail: expect.stringContaining('意外中断') });
    await expect(collectLlmSse(new Response('data: {"error":{"message":"quota exceeded"}}\n\n'))).rejects.toMatchObject({ rawDetail: '{"error":{"message":"quota exceeded"}}' });
  });
  it('默认 120 秒超时并取消，无自动重试', async () => {
    vi.useFakeTimers();
    const input = options(); input.connection.timeoutMs = 0;
    let calls = 0;
    globalThis.fetch = async (_url, init) => { calls++; return new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')), { once: true })); };
    const pending = generateLlmPrompt(input);
    const assertion = expect(pending).rejects.toMatchObject({ code: 'TIMEOUT' });
    vi.advanceTimersByTime(120000);
    await assertion; expect(calls).toBe(1);
  });
});
