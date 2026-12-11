import type { ComfyConnection, FinalPromptSnapshot, ImageDimensions } from '../core/types';
import { joinPromptParts } from '../core/charExpand';
import { BackendError, type GenerateImageRequest, type GenerateImageResult } from './types';
import { checkedFetch, createRequestScope, normalizeRequestError } from './nai';
import { unpackNaiResponse } from './naiUnpack';

export function randomSeed(): number {
  const bits = new Uint32Array(2);
  let seed: number;
  do {
    crypto.getRandomValues(bits);
    seed = (bits[0]! & 0x1fffff) * 0x100000000 + bits[1]!;
  } while (seed >= Number.MAX_SAFE_INTEGER);
  return seed;
}

function workflowError(message: string): never { throw new BackendError({ code: 'WORKFLOW_ERROR', userMessage: message }); }
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

export function substituteWorkflow(workflowJson: string, prompt: FinalPromptSnapshot, dimensions: ImageDimensions, seed: number): Record<string, unknown> {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed >= Number.MAX_SAFE_INTEGER) workflowError('seed 必须是有效的非负安全整数');
  if (![dimensions.width, dimensions.height].every(value => Number.isInteger(value) && value > 0)) workflowError('画幅宽高必须为正整数');
  // Numeric placeholders may be exported as quoted strings or unquoted JSON values.
  let quoted = false;
  let escaped = false;
  let normalized = '';
  for (let index = 0; index < workflowJson.length; index++) {
    const char = workflowJson[index]!;
    if (!quoted && char === '%') {
      const match = /^(%width%|%height%|%seed%)/.exec(workflowJson.slice(index));
      if (match) { normalized += JSON.stringify(match[0]); index += match[0].length - 1; continue; }
    }
    normalized += char;
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = char === '\\' && !escaped;
  }
  let workflow: unknown;
  try { workflow = JSON.parse(normalized); } catch { workflowError('工作流不是有效 JSON，请导出 ComfyUI API 格式'); }
  if (!record(workflow) || !Object.keys(workflow).length || Object.values(workflow).some(node => !record(node) || typeof node.class_type !== 'string' || !record(node.inputs))) workflowError('工作流必须为 ComfyUI API 节点对象（含 class_type 和 inputs）');
  if (!workflowJson.includes('%prompt%') && !workflowJson.includes('%nl%')) workflowError('工作流至少需要 %prompt% 或 %nl% 占位符');
  const values: Record<string, string | number> = {
    '%prompt%': workflowJson.includes('%nl%') ? prompt.positive : joinPromptParts(prompt.positive, prompt.nl),
    '%nl%': prompt.nl ?? '', '%negative_prompt%': prompt.negative,
    '%width%': dimensions.width, '%height%': dimensions.height, '%seed%': seed,
  };
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') {
      if (Object.hasOwn(values, value)) return values[value];
      return value.replace(/%[a-z_]+%/gi, placeholder => {
        if (!Object.hasOwn(values, placeholder)) workflowError(`未知工作流占位符：${placeholder}`);
        return String(values[placeholder]);
      });
    }
    if (Array.isArray(value)) return value.map(walk);
    if (record(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, walk(item)]));
    return value;
  };
  return walk(workflow) as Record<string, unknown>;
}

function endpointFor(connection: ComfyConnection, path: string): string {
  return connection.endpoint.replace(/\/+$/, '') + path;
}

function abortableDelay(signal: AbortSignal, duration = 500): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const abort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, duration);
    signal.addEventListener('abort', abort, { once: true });
  });
}

export async function generateComfyImage(request: GenerateImageRequest): Promise<GenerateImageResult> {
  if (request.connection.type !== 'comfyui' || !request.profile.comfyParams) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '缺少 ComfyUI 连接或工作流' });
  const connection = request.connection;
  const workflow = substituteWorkflow(request.profile.comfyParams.workflowJson, request.prompt, request.dimensions, request.seed);
  const scope = createRequestScope(request.signal, connection.timeoutMs);
  const stHeaders = { ...request.getStHeaders?.(), 'Content-Type': 'application/json' };
  const directHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
  if (connection.authHeaderName && request.secret) directHeaders[connection.authHeaderName] = request.secret;
  const endpoint = connection.channel === 'st_proxy' ? '/api/sd/comfy/generate' : endpointFor(connection, '/prompt');
  const clientId = crypto.randomUUID();
  const payload = connection.channel === 'st_proxy' ? { url: connection.endpoint, prompt: JSON.stringify({ prompt: workflow }) } : { prompt: workflow, client_id: clientId };
  let promptId: string | undefined;
  let submitted = false;
  let cancellation: Promise<void> | undefined;
  const cancelDirectTask = async () => {
    let queue: unknown;
    try { queue = await (await checkedFetch(endpointFor(connection, '/queue'), { headers: directHeaders })).json(); }
    catch { /* A known prompt can still be removed from pending work if queue lookup fails. */ }
    const findOwnPrompt = (entries: unknown): string | undefined => {
      if (!Array.isArray(entries)) return undefined;
      const entry = entries.find((item: unknown) => Array.isArray(item) && typeof item[1] === 'string' &&
        (promptId ? item[1] === promptId : record(item[3]) && item[3].client_id === clientId));
      return Array.isArray(entry) ? entry[1] as string : undefined;
    };
    const running = record(queue) ? findOwnPrompt(queue.queue_running) : undefined;
    const pending = record(queue) ? findOwnPrompt(queue.queue_pending) : undefined;
    const target = running ?? pending ?? promptId;
    if (!target) return;
    await checkedFetch(endpointFor(connection, running ? '/interrupt' : '/queue'), {
      method: 'POST', headers: directHeaders, body: JSON.stringify(running ? { prompt_id: target } : { delete: [target] }),
    });
  };
  const interrupt = () => {
    if (connection.channel !== 'direct' || !submitted) return;
    // ST proxy interrupts on socket close; direct cancellation must identify this request.
    cancellation = cancelDirectTask().catch(error => console.warn('Inkframe ComfyUI 取消请求失败', error instanceof BackendError ? error.code : 'NETWORK'));
  };
  scope.signal.addEventListener('abort', interrupt, { once: true });
  try {
    request.onPayloadReady?.(payload, endpoint);
    submitted = true;
    const response = await checkedFetch(endpoint, { method: 'POST', headers: connection.channel === 'st_proxy' ? stHeaders : directHeaders, body: JSON.stringify(payload), signal: scope.signal });
    let image;
    if (connection.channel === 'st_proxy') {
      const result: unknown = await response.json();
      image = await unpackNaiResponse(record(result) && typeof result.data === 'string' ? result.data : result, { signal: scope.signal });
    } else {
      const queued: unknown = await response.json();
      if (!record(queued) || typeof queued.prompt_id !== 'string') workflowError(`ComfyUI 未返回 prompt_id：${JSON.stringify(queued)}`);
      promptId = queued.prompt_id;
      for (;;) {
        scope.signal.throwIfAborted();
        const historyResponse = await checkedFetch(endpointFor(connection, `/history/${encodeURIComponent(promptId)}`), { headers: directHeaders, signal: scope.signal });
        const history: unknown = await historyResponse.json();
        if (!record(history)) workflowError('ComfyUI history 格式无效');
        const entry = history[promptId];
        if (record(entry)) {
          if (record(entry.status) && entry.status.status_str === 'error') workflowError(`ComfyUI 执行失败：${JSON.stringify(entry.status)}`);
          if (!record(entry.outputs)) workflowError('ComfyUI 输出缺失');
          const images = Object.values(entry.outputs).flatMap(output => record(output) && Array.isArray(output.images) ? output.images : []);
          const first: unknown = images[0];
          if (!record(first) || typeof first.filename !== 'string') workflowError('ComfyUI 未返回有效图片文件');
          const search = new URLSearchParams({ filename: first.filename, subfolder: typeof first.subfolder === 'string' ? first.subfolder : '', type: typeof first.type === 'string' ? first.type : 'output' });
          const file = await checkedFetch(endpointFor(connection, `/view?${search}`), { headers: directHeaders, signal: scope.signal });
          image = await unpackNaiResponse(await file.arrayBuffer(), { signal: scope.signal });
          break;
        }
        await abortableDelay(scope.signal);
      }
    }
    scope.signal.throwIfAborted();
    return { ...image, responseFormat: image.format, seed: request.seed, ...request.dimensions, payloadSent: payload, endpoint };
  } catch (error) { throw normalizeRequestError(error, scope); }
  finally { scope.signal.removeEventListener('abort', interrupt); scope.dispose(); await cancellation; }
}
