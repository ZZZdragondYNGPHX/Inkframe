import type { ComfyConnection, FinalPromptSnapshot, ImageDimensions } from '../core/types';
import { joinPromptParts } from '../core/charExpand';
import { getStHeaders } from '../st/context';
import { BackendError, type GenerateImageRequest, type GenerateImageResult, type ResolvedVisualReference } from './types';
import { checkedFetch, createRequestScope, normalizeRequestError } from './nai';
import { unpackNaiResponse } from './naiUnpack';
import { extractImageDimensions } from './imageMedia';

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
const placeholderPattern = /%[a-z0-9_]+%/gi;
const filePlaceholder = /^%(?:ref_image(?:_[1-9]\d*)?|scene_image|base_image|mask_image)%$/i;
type WorkflowExtras = Record<string, string | number>;

export function parseComfyWorkflowJson(workflowJson: string): unknown {
  // A placeholder outside a JSON string represents a complete value.
  let quoted = false;
  let escaped = false;
  let normalized = '';
  for (let index = 0; index < workflowJson.length; index++) {
    const char = workflowJson[index]!;
    if (!quoted && char === '%') {
      const match = /^%[a-z0-9_]+%/i.exec(workflowJson.slice(index));
      if (match) { normalized += JSON.stringify(match[0]); index += match[0].length - 1; continue; }
    }
    normalized += char;
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = char === '\\' && !escaped;
  }
  try { return JSON.parse(normalized); } catch { workflowError('工作流不是有效 JSON，请导出 ComfyUI API 格式'); }
}

export function validateComfyWorkflowStructure(workflowJson: string): Record<string, unknown> {
  const workflow = parseComfyWorkflowJson(workflowJson);
  if (!record(workflow) || !Object.keys(workflow).length || Object.values(workflow).some(node => !record(node) || typeof node.class_type !== 'string' || !record(node.inputs))) workflowError('工作流必须为 ComfyUI API 节点对象（含 class_type 和 inputs）');
  return workflow;
}

export function substituteWorkflow(workflowJson: string, prompt: FinalPromptSnapshot, dimensions: ImageDimensions, seed: number, extras?: WorkflowExtras): Record<string, unknown> {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed >= Number.MAX_SAFE_INTEGER) workflowError('seed 必须是有效的非负安全整数');
  if (![dimensions.width, dimensions.height].every(value => Number.isInteger(value) && value > 0)) workflowError('画幅宽高必须为正整数');
  const workflow = validateComfyWorkflowStructure(workflowJson);
  if (!/%(?:prompt|nl)%/i.test(workflowJson)) workflowError('工作流至少需要 %prompt% 或 %nl% 占位符');
  const values: WorkflowExtras = {
    '%prompt%': /%nl%/i.test(workflowJson) ? prompt.positive : joinPromptParts(prompt.positive, prompt.nl),
    '%nl%': prompt.nl ?? '', '%negative_prompt%': prompt.negative,
    '%width%': dimensions.width, '%height%': dimensions.height, '%seed%': seed,
  };
  const resolve = (placeholder: string): string | number => {
    const token = placeholder.toLowerCase();
    if (Object.hasOwn(values, token)) return values[token]!;
    if (!filePlaceholder.test(token) && !/^%(?:char_coords|char_[1-9]\d*_(?:prompt|[xywh])|edit_strength)%$/.test(token)) {
      workflowError(`未知工作流占位符：${placeholder}`);
    }
    const extra = extras?.[token] ?? extras?.[token.slice(1, -1)];
    if (extra !== undefined) return extra;
    if (token === '%edit_strength%') return 0.55;
    if (token === '%char_coords%') return '[]';
    // Profile validation has no shot or uploads. Generation always provides an extras map.
    if (!extras) return placeholder;
    workflowError(`工作流缺少输入：${placeholder}`);
  };
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') {
      if (/^%[a-z0-9_]+%$/i.test(value)) return resolve(value);
      return value.replace(placeholderPattern, placeholder => String(resolve(placeholder)));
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

type WorkflowReference = Pick<ResolvedVisualReference, 'role' | 'characterId' | 'label'>;
type WorkflowRequest<T extends WorkflowReference> = Pick<GenerateImageRequest,
  'connection' | 'profile' | 'prompt' | 'dimensions' | 'seed' | 'shot'> & { resolvedReferences?: readonly T[] };

function workflowFiles<T extends WorkflowReference>(tokens: string[], request: WorkflowRequest<T>) {
  const refs = request.resolvedReferences ?? [], subjects = request.shot?.subjects ?? [];
  const scene = tokens.includes('%scene_image%')
    ? refs.find(ref => ref.role === 'environment') ?? refs.find(ref => ref.role === 'composition') : undefined;
  const references = refs.filter(ref => ref !== scene && ref.role !== 'base' && ref.role !== 'mask');
  const identities = references.filter(ref => ref.role === 'identity');
  const characterSlots = subjects.length || request.prompt.charCaptions?.length ||
    identities.some(ref => ref.characterId || ref.label) || (identities.length && identities.length === references.length);
  const files = new Map<T, string[]>();
  for (const token of tokens) {
    let ref: T | undefined;
    if (token === '%scene_image%') ref = scene;
    else if (token === '%base_image%') ref = refs.find(item => item.role === 'base');
    else if (token === '%mask_image%') ref = refs.find(item => item.role === 'mask');
    else {
      const index = Number(token.match(/\d+/)?.[0] ?? 1) - 1;
      if (characterSlots && token !== '%ref_image%') {
        if (!subjects.length) throw new BackendError({ code: 'CONFIG_ERROR',
          userMessage: `ComfyUI ${token} 缺少角色站位，无法确定身份参考图` });
        const subject = subjects[index];
        if (subject) {
          const name = subject.name.trim().toLowerCase();
          ref = identities.find(item => subject.characterId && item.characterId === subject.characterId)
            ?? identities.find(item => !(subject.characterId && item.characterId) && name && item.label?.trim().toLowerCase() === name);
          if (!ref) throw new BackendError({ code: 'CONFIG_ERROR',
            userMessage: `ComfyUI ${token} 缺少第 ${index + 1} 位角色（${subject.name}）的身份参考图` });
        }
      } else ref = references[index];
    }
    if (!ref) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: `请为 ComfyUI 工作流提供 ${token} 对应的图片` });
    files.set(ref, [...(files.get(ref) ?? []), token]);
  }
  if (refs.some(ref => !files.has(ref))) {
    workflowError('当前 ComfyUI 工作流缺少对应参考图/底图占位符（如 %base_image%），无法执行此次参考/重绘');
  }
  return files;
}

async function uploadReference(connection: ComfyConnection, ref: ResolvedVisualReference, headers: Record<string, string>, signal: AbortSignal) {
  signal.throwIfAborted();
  const body = new FormData();
  const extension = ref.mimeType === 'image/jpeg' ? 'jpg' : ref.mimeType.slice(6);
  body.append('image', new Blob([ref.bytes.slice()], { type: ref.mimeType }), `sceneweave-${crypto.randomUUID()}.${extension}`);
  body.append('overwrite', 'true');
  const response = await checkedFetch(endpointFor(connection, '/upload/image'), { method: 'POST', headers, body, signal });
  const uploaded: unknown = await response.json();
  signal.throwIfAborted();
  if (!record(uploaded) || typeof uploaded.name !== 'string' || !uploaded.name.trim() ||
    (uploaded.subfolder !== undefined && typeof uploaded.subfolder !== 'string')) {
    throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: 'ComfyUI 上传参考图后未返回有效文件名' });
  }
  return uploaded.subfolder ? `${uploaded.subfolder}/${uploaded.name}` : uploaded.name;
}

function abortableDelay(signal: AbortSignal, duration = 500): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const abort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, duration);
    signal.addEventListener('abort', abort, { once: true });
  });
}

export function prepareComfyWorkflow<T extends WorkflowReference>(request: WorkflowRequest<T>) {
  if (request.connection.type !== 'comfyui' || !request.profile.comfyParams) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '缺少 ComfyUI 连接或工作流' });
  const connection = request.connection;
  const { workflowJson } = request.profile.comfyParams;
  const tokens = [...new Set((workflowJson.match(placeholderPattern) ?? []).filter(token => filePlaceholder.test(token)).map(token => token.toLowerCase()))];
  if (tokens.length && connection.channel === 'st_proxy') {
    throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'ComfyUI 酒馆代理通道不支持自动上传参考图，请改用直连模式' });
  }
  const files = workflowFiles(tokens, request);
  const extras: WorkflowExtras = Object.fromEntries(tokens.map(token => [token, token]));
  if (request.shot) {
    const { useCoords, subjects } = request.shot;
    if (!useCoords && /%char_[1-9]\d*_[xywh]%/i.test(workflowJson)) workflowError('工作流需要角色坐标，请开启坐标站位或移除坐标占位符');
    extras.char_coords = JSON.stringify(useCoords ? subjects : []);
    extras.edit_strength = request.shot.editStrength ?? 0.55;
    subjects.forEach((subject, index) => {
      const prefix = `char_${index + 1}_`;
      extras[prefix + 'prompt'] = request.prompt.charCaptions?.[index]?.positive.trim() || subject.name;
      if (useCoords) for (const key of ['x', 'y', 'w', 'h'] as const) extras[prefix + key] = subject[key];
    });
  }
  // Validate the entire workflow before transmitting any reference image.
  const compile = () => substituteWorkflow(workflowJson, request.prompt, request.dimensions, request.seed, extras);
  return { connection, tokens, files, extras, compile, workflow: compile() };
}

export async function generateComfyImage(request: GenerateImageRequest): Promise<GenerateImageResult> {
  const { connection, files, extras, compile, workflow: prepared } = prepareComfyWorkflow(request);
  const stHeaders = connection.channel === 'st_proxy' ? { ...(request.getStHeaders ?? getStHeaders)(), 'Content-Type': 'application/json' } : {};
  const authHeaders: Record<string, string> = {};
  if (connection.authHeaderName && connection.authHeaderName.toLowerCase() !== 'content-type' && request.secret) authHeaders[connection.authHeaderName] = request.secret;
  const directHeaders = { ...authHeaders, 'Content-Type': 'application/json' };
  const endpoint = connection.channel === 'st_proxy' ? '/api/sd/comfy/generate' : endpointFor(connection, '/prompt');
  const clientId = crypto.randomUUID();
  const scope = createRequestScope(request.signal, connection.timeoutMs);
  let promptId: string | undefined;
  let submitted = false;
  let cancellation: Promise<void> | undefined;
  const cancelDirectTask = async (signal: AbortSignal) => {
    let queue: unknown;
    try { queue = await (await checkedFetch(endpointFor(connection, '/queue'), { headers: directHeaders, signal })).json(); }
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
    if (!target || signal.aborted) return;
    await checkedFetch(endpointFor(connection, running ? '/interrupt' : '/queue'), {
      method: 'POST', headers: directHeaders, signal, body: JSON.stringify(running ? { prompt_id: target } : { delete: [target] }),
    });
  };
  const interrupt = () => {
    if (connection.channel !== 'direct' || !submitted) return;
    // ST proxy interrupts on socket close; direct cancellation must identify this request.
    const cleanup = createRequestScope(undefined, 3000);
    // Release the queue even if a transport ignores the cleanup signal.
    const timeout = new Promise<void>(resolve => cleanup.signal.addEventListener('abort', () => resolve(), { once: true }));
    cancellation = Promise.race([cancelDirectTask(cleanup.signal), timeout])
      .catch(error => console.warn('SceneWeave ComfyUI 取消请求失败', error instanceof BackendError ? error.code : 'NETWORK'))
      .finally(cleanup.dispose);
  };
  scope.signal.addEventListener('abort', interrupt, { once: true });
  try {
    for (const [ref, placeholders] of files) {
      const filename = await uploadReference(connection, ref, authHeaders, scope.signal);
      for (const placeholder of placeholders) extras[placeholder] = filename;
    }
    scope.signal.throwIfAborted();
    const workflow = files.size ? compile() : prepared;
    const payload = connection.channel === 'st_proxy' ? { url: connection.endpoint, prompt: JSON.stringify({ prompt: workflow }) } : { prompt: workflow, client_id: clientId };
    request.onPayloadReady?.(payload, endpoint);
    submitted = true;
    const response = await checkedFetch(endpoint, { method: 'POST', headers: connection.channel === 'st_proxy' ? stHeaders : directHeaders, body: JSON.stringify(payload), signal: scope.signal });
    let image;
    if (connection.channel === 'st_proxy') {
      const result: unknown = await response.json();
      if (record(result) && result.error) workflowError(`ComfyUI 执行失败：${JSON.stringify(result.error)}`);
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
    return { ...image, responseFormat: image.format, seed: request.seed, ...(extractImageDimensions(image) ?? request.dimensions), payloadSent: payload, endpoint };
  } catch (error) { throw normalizeRequestError(error, scope); }
  finally { scope.signal.removeEventListener('abort', interrupt); scope.dispose(); await cancellation; }
}
