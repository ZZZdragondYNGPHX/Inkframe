import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GenerateImageResult } from '../../src/backends/types';
import { BackendError } from '../../src/backends/types';
import { createAnchor } from '../../src/core/anchor';
import { createDefaultSettings } from '../../src/core/presets';
import type { SentenceAnnotation } from '../../src/core/types';
import type { PendingSelection } from '../../src/annotation/types';
import { addSelectionRange, confirmAnnotationMode, exitAnnotationMode } from '../../src/annotation/mode';
import { getMessageBucket } from '../../src/st/storage';
import type { STContext, STMessage } from '../../src/st/types';
import { generateLlmPrompt } from '../../src/st/llmProxy';
import { generateNaiImage } from '../../src/backends/nai';
import { generateComfyImage } from '../../src/backends/comfyui';
import { uploadImage } from '../../src/st/files';
import { chatSettings, settings } from '../../src/state/settings';
import { cancelAllRuntime, runtimeEntries, runtimeKey } from '../../src/state/runtime';
import { clearDebugLogs, debugLogs, exportDebugLogs } from '../../src/state/debugLog';
import { setSecret } from '../../src/state/secrets';
import { comfySecretKey, llmSecretKey, naiSecretKey } from '../../src/state/pipelineContract';
import { cancelAnnotationTask, createFloorActionHandlers, deleteAnnotation, generateImageForAnnotation, handleSwipeDeleted,
  hashMessageText, notifyFloorRefresh, onFloorRefresh, rerunPromptForAnnotation, runAutoSelectForMessage,
  runPromptBatchForSelections, selectAnnotationCandidate, updateAnnotationDraft } from '../../src/state/pipeline';

vi.mock('../../src/st/llmProxy', () => ({ generateLlmPrompt: vi.fn() }));
vi.mock('../../src/backends/nai', async importOriginal => ({ ...await importOriginal<typeof import('../../src/backends/nai')>(), generateNaiImage: vi.fn() }));
vi.mock('../../src/backends/comfyui', async importOriginal => ({ ...await importOriginal<typeof import('../../src/backends/comfyui')>(), generateComfyImage: vi.fn() }));
vi.mock('../../src/st/files', async importOriginal => ({ ...await importOriginal<typeof import('../../src/st/files')>(), uploadImage: vi.fn() }));

function deferred<T>() {
  let resolve!: (value: T) => void, reject!: (reason: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
const llmResult = (text: string) => ({ text, rawResponse: text, payloadSent: {}, httpStatus: 200 });
const manualResponse = (count = 1) => llmResult('<think>private reasoning</think>' + JSON.stringify(Array.from({ length: count }, (_, i) =>
  ({ index: i + 1, basePrompt: `scene ${i + 1}`, characters: [{ characterRef: '@Alice', dynamicOverride: 'red dress' }] }))));
const image: GenerateImageResult = { bytes: new Uint8Array([1, 2, 3]), extension: 'png', mimeType: 'image/png', seed: 123,
  width: 832, height: 1216, responseFormat: 'PNG', payloadSent: { input: 'scene' }, endpoint: 'https://image.test/generate' };
let context: STContext, message: STMessage;
let unsubscribes: Array<() => void> = [];
const save = vi.fn();
const annotations = () => getMessageBucket(message, '0')?.annotations ?? [];
function selection(start = 0, end = 4, id = crypto.randomUUID()): PendingSelection {
  return { id, start, end, tokenStart: start, tokenEnd: end - 1, anchor: createAnchor(message.mes, start, end), preview: message.mes.slice(start, end) };
}
async function draft(): Promise<SentenceAnnotation> {
  await runPromptBatchForSelections(1, [selection()]);
  return annotations()[0]!;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(generateLlmPrompt).mockReset().mockResolvedValue(manualResponse());
  vi.mocked(generateNaiImage).mockReset().mockImplementation(async request => {
    request.onPayloadReady?.({ input: request.prompt.positive, secret: request.secret }, image.endpoint);
    return { ...image, seed: request.seed, ...request.dimensions, payloadSent: { input: request.prompt.positive } };
  });
  vi.mocked(generateComfyImage).mockReset().mockResolvedValue(image);
  vi.mocked(uploadImage).mockReset().mockResolvedValue('user/images/Inkframe/image.png');
  save.mockReset().mockResolvedValue(undefined);
  cancelAllRuntime(); clearDebugLogs(); localStorage.clear();
  Object.assign(settings, createDefaultSettings());
  settings.llmConnections[0]!.baseUrl = 'https://llm.test/v1'; settings.llmConnections[0]!.model = 'writer';
  settings.globalCharacters = [{ id: 'alice-global', name: 'Alice', aliases: [], staticTraits: { tags: 'blue eyes', natural: '' } }];
  Object.assign(chatSettings, { version: 1, characters: [{ id: 'alice-chat', name: 'Alice', aliases: ['Al'], staticTraits: { tags: 'green eyes', natural: '' } }] });
  delete chatSettings.autoGenerateOverride; delete chatSettings.autoSelectOverride;
  message = { mes: '第一句。第二句。第三句。', swipe_id: 0 };
  context = { chatId: 'chat-a', chat: [{ mes: '前楼内容', name: 'Alice' }, message], extensionSettings: {}, saveChatConditional: save };
  Object.assign(window, { SillyTavern: { getContext: () => context } });
  setSecret(llmSecretKey('llm-default'), 'llm-private-key'); setSecret(naiSecretKey('nai-official'), 'nai-private-key');
  setSecret(comfySecretKey('comfy-default'), 'comfy-private-key');
});
afterEach(() => { exitAnnotationMode(); cancelAllRuntime(); for (const unsubscribe of unsubscribes.splice(0)) unsubscribe(); vi.restoreAllMocks(); });

describe('阶段一批量写词与两阶段闸门', () => {
  it('选句期间正文变更时拒绝确认，不建旧标注、不保存也不发请求', async () => {
    const chosen = selection(), expectedMessageText = message.mes;
    message.mes = '正文已经编辑';
    await expect(runPromptBatchForSelections(1, [chosen], { expectedMessageText })).rejects.toThrow('消息正文已修改');
    expect(getMessageBucket(message)).toBeUndefined(); expect(save).not.toHaveBeenCalled();
    expect(generateLlmPrompt).not.toHaveBeenCalled(); expect(runtimeEntries.size).toBe(0);
  });
  it('确认时复核并发新增标注区间，过滤同句及交叉区间并保留其余选区', async () => {
    const chosen = [selection(), selection(2, 6), selection(4, 8), selection(6, 10)];
    vi.mocked(generateLlmPrompt).mockResolvedValueOnce(llmResult('[{"quote":"第一句。","basePrompt":"auto","characters":[]}]'));
    await runAutoSelectForMessage(1);
    const existingId = annotations()[0]!.id;
    expect(await runPromptBatchForSelections(1, chosen)).toHaveLength(1);
    expect(annotations().map(annotation => annotation.anchor.exact)).toEqual(['第一句。', '第二句。']);
    expect(annotations()[0]!.id).toBe(existingId);
    expect(vi.mocked(generateLlmPrompt).mock.calls[1]![0].messages[1]!.content).toContain('[1] 第二句。');
    expect(generateLlmPrompt).toHaveBeenCalledTimes(2);
    expect(await runPromptBatchForSelections(1, [selection()])).toEqual([]);
    expect(generateLlmPrompt).toHaveBeenCalledTimes(2);
  });
  it('初始保存期间取消单条后只请求其余选句，重新从 1 编号并正确映射结果', async () => {
    const initialSave = deferred<void>(); save.mockReturnValueOnce(initialSave.promise);
    const pending = runPromptBatchForSelections(1, [selection(), selection(4, 8)]);
    cancelAnnotationTask(1, '0', annotations()[0]!.id);
    expect(generateLlmPrompt).not.toHaveBeenCalled(); initialSave.resolve(); await pending;
    const request = vi.mocked(generateLlmPrompt).mock.calls[0]![0];
    expect(request.messages[1]!.content).toContain('[1] 第二句。');
    expect(request.messages[1]!.content).not.toContain('[1] 第一句。'); expect(request.messages[1]!.content).not.toContain('[2]');
    expect(annotations().map(annotation => annotation.draft.basePrompt)).toEqual(['', 'scene 1']);
    expect(debugLogs[0]!.annotationIds).toEqual([annotations()[1]!.id]); expect(runtimeEntries.size).toBe(0);
  });
  it('初始保存期间全部取消，不发 LLM 请求', async () => {
    const initialSave = deferred<void>(); save.mockReturnValueOnce(initialSave.promise);
    const pending = runPromptBatchForSelections(1, [selection(), selection(4, 8)]);
    for (const annotation of annotations()) cancelAnnotationTask(1, '0', annotation.id);
    initialSave.resolve(); await pending;
    expect(generateLlmPrompt).not.toHaveBeenCalled(); expect(runtimeEntries.size).toBe(0);
  });
  it('整批草稿一次保存且保留全部锁，自动连生直接切换阶段，每条只付费一次', async () => {
    settings.autoGenerateAfterPrompt = true;
    vi.mocked(generateLlmPrompt).mockResolvedValue(manualResponse(2));
    const draftSave = deferred<void>(); save.mockResolvedValueOnce(undefined).mockReturnValueOnce(draftSave.promise);
    const pending = runPromptBatchForSelections(1, [selection(), selection(4, 8)]);
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(annotations().map(annotation => annotation.draft.basePrompt)).toEqual(['scene 1', 'scene 2']);
    expect([...runtimeEntries.values()].map(entry => entry.phase)).toEqual(['prompting', 'prompting']);
    await Promise.all(annotations().map(annotation => generateImageForAnnotation(1, '0', annotation.id)));
    expect(generateNaiImage).not.toHaveBeenCalled();
    const tokens = [...runtimeEntries.values()].map(entry => entry.runToken);
    const handedOver: string[] = [];
    unsubscribes.push(onFloorRefresh(() => {
      for (const entry of runtimeEntries.values()) if (entry.phase === 'queued' || entry.phase === 'generating') handedOver.push(entry.runToken);
      for (const annotation of annotations()) if (!annotation.candidates.length) void generateImageForAnnotation(1, '0', annotation.id);
    }));
    draftSave.resolve(); await pending;
    expect(generateNaiImage).toHaveBeenCalledTimes(2); expect(uploadImage).toHaveBeenCalledTimes(2);
    expect(annotations().map(annotation => annotation.candidates.length)).toEqual([1, 1]);
    expect(handedOver.length).toBeGreaterThan(0); expect(handedOver.every(token => !tokens.includes(token))).toBe(true);
    expect(save).toHaveBeenCalledTimes(4); expect(runtimeEntries.size).toBe(0);
  });
  it('批内取消后被手动生图接管的标注不会再被自动派单', async () => {
    settings.autoGenerateAfterPrompt = true; vi.mocked(generateLlmPrompt).mockResolvedValue(manualResponse(2));
    const draftSave = deferred<void>(); save.mockResolvedValueOnce(undefined).mockReturnValueOnce(draftSave.promise);
    const pending = runPromptBatchForSelections(1, [selection(), selection(4, 8)]);
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    const annotation = annotations()[0]!;
    cancelAnnotationTask(1, '0', annotation.id);
    const manual = generateImageForAnnotation(1, '0', annotation.id);
    draftSave.resolve(); await Promise.all([pending, manual]);
    expect(generateNaiImage).toHaveBeenCalledTimes(2); expect(annotations().map(item => item.candidates.length)).toEqual([1, 1]);
  });
  it('重写期间手动编辑立即取消 prompting，迟到 LLM 不覆盖手动草稿也不自动生图', async () => {
    const annotation = await draft(); settings.autoGenerateAfterPrompt = true;
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>(); vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    const pending = rerunPromptForAnnotation(1, '0', annotation.id);
    await vi.waitFor(() => expect(generateLlmPrompt).toHaveBeenCalledTimes(2));
    const signal = vi.mocked(generateLlmPrompt).mock.calls[1]![0].signal!;
    await updateAnnotationDraft(1, '0', annotation.id, { basePrompt: 'user edit', negativeOverride: 'user negative' });
    expect(signal.aborted).toBe(true); expect(runtimeEntries.size).toBe(0);
    response.resolve(manualResponse()); await pending;
    expect(annotation.draft).toMatchObject({ basePrompt: 'user edit', negativeOverride: 'user negative' });
    expect(generateNaiImage).not.toHaveBeenCalled();
  });
  it('草稿显式 undefined 删除可选字段，恢复画风默认负面词', async () => {
    const annotation = await draft();
    await updateAnnotationDraft(1, '0', annotation.id, { negativeOverride: 'override', stylePresetId: 'default-style', nlPrompt: 'natural', customWidth: 640, customHeight: 960 });
    await updateAnnotationDraft(1, '0', annotation.id, { negativeOverride: undefined, stylePresetId: undefined, nlPrompt: undefined, customWidth: undefined, customHeight: undefined });
    for (const key of ['negativeOverride', 'stylePresetId', 'nlPrompt', 'customWidth', 'customHeight']) expect(Object.hasOwn(annotation.draft, key)).toBe(false);
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(vi.mocked(generateNaiImage).mock.calls[0]![0].prompt.negative).toBe(settings.stylePresets[0]!.negativePrompt);
  });
  it('先持久化全部两句，再打包一次请求；默认仅保存草稿、上下文和角色卡正确', async () => {
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>();
    vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    const pending = runPromptBatchForSelections(1, [selection(), selection(4, 8)]);
    expect(annotations()).toHaveLength(2);
    expect(annotations()[0]!.draft).toMatchObject({ profileId: settings.activeProfileId, stylePresetId: 'default-style', sizePreset: 'portrait', basePrompt: '' });
    expect([...runtimeEntries.values()].every(entry => entry.phase === 'prompting')).toBe(true);
    await vi.waitFor(() => expect(generateLlmPrompt).toHaveBeenCalledOnce());
    expect(save).toHaveBeenCalledOnce();
    const request = vi.mocked(generateLlmPrompt).mock.calls[0]![0];
    expect(request.secret).toBe('llm-private-key');
    expect(request.messages[1]!.content).toContain('[1] 第一句。\n[2] 第二句。');
    expect(request.messages[1]!.content).toContain('前楼内容');
    expect(request.messages[1]!.content.match(/"name":"Alice"/g)).toHaveLength(1);
    response.resolve(manualResponse(2));
    expect(await pending).toHaveLength(2);
    expect(annotations().map(annotation => annotation.draft.basePrompt)).toEqual(['scene 1', 'scene 2']);
    expect(annotations()[0]!.draft.characters[0]!.cardId).toBe('alice-chat');
    expect(annotations().every(annotation => annotation.source === 'manual')).toBe(true);
    expect(generateNaiImage).not.toHaveBeenCalled(); expect(uploadImage).not.toHaveBeenCalled();
    expect(runtimeEntries.size).toBe(0); expect(message.mes).toBe('第一句。第二句。第三句。');
    expect(debugLogs[0]).toMatchObject({ kind: 'llm', status: 'success', httpStatus: 200,
      llmDetail: { model: 'writer', stream: true, thinkContent: 'private reasoning' } });
    expect(debugLogs[0]!.llmDetail!.parsedDraft).toHaveLength(2);
  });
  it('聊天覆盖优先：仅有效自动连生开关开启时衔接生图', async () => {
    settings.autoGenerateAfterPrompt = true; chatSettings.autoGenerateOverride = false;
    await draft(); expect(generateNaiImage).not.toHaveBeenCalled();
    chatSettings.autoGenerateOverride = true;
    await runPromptBatchForSelections(1, [selection(4, 8)]);
    expect(generateNaiImage).toHaveBeenCalledOnce(); expect(annotations()[1]!.candidates).toHaveLength(1);
    expect(annotations()[0]!.candidates).toHaveLength(0);
  });
  it('批处理重复确认与单句重写重复点击不重复付费，重写保留候选及选择', async () => {
    const chosen = selection();
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>();
    vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    const pending = runPromptBatchForSelections(1, [chosen]);
    await runPromptBatchForSelections(1, [chosen]);
    await vi.waitFor(() => expect(generateLlmPrompt).toHaveBeenCalledOnce()); response.resolve(manualResponse()); await pending;
    const annotation = annotations()[0]!;
    await generateImageForAnnotation(1, '0', annotation.id);
    const candidate = annotation.selectedCandidateId;
    const rewrite = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>();
    vi.mocked(generateLlmPrompt).mockReturnValue(rewrite.promise);
    const first = rerunPromptForAnnotation(1, '0', annotation.id);
    await rerunPromptForAnnotation(1, '0', annotation.id);
    await vi.waitFor(() => expect(generateLlmPrompt).toHaveBeenCalledTimes(2));
    expect(vi.mocked(generateLlmPrompt).mock.calls[1]![0].messages[1]!.content).toContain('[1] 第一句。');
    rewrite.resolve(llmResult('[{"index":1,"basePrompt":"rewrite","characters":[]}]')); await first;
    expect(annotation.draft.basePrompt).toBe('rewrite'); expect(annotation.candidates).toHaveLength(1); expect(annotation.selectedCandidateId).toBe(candidate);
  });
  it('取消批内一条只移除该 runtime，其余句子正常落地；全部取消才 abort HTTP', async () => {
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>();
    vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    const pending = runPromptBatchForSelections(1, [selection(), selection(4, 8)]);
    await vi.waitFor(() => expect(generateLlmPrompt).toHaveBeenCalledOnce());
    const signal = vi.mocked(generateLlmPrompt).mock.calls[0]![0].signal!;
    cancelAnnotationTask(1, '0', annotations()[0]!.id); expect(signal.aborted).toBe(false);
    response.resolve(manualResponse(2)); await pending;
    expect(annotations().map(annotation => annotation.draft.basePrompt)).toEqual(['', 'scene 2']);
    const second = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>();
    vi.mocked(generateLlmPrompt).mockReturnValue(second.promise);
    const rewrite = rerunPromptForAnnotation(1, '0', annotations()[1]!.id);
    await vi.waitFor(() => expect(generateLlmPrompt).toHaveBeenCalledTimes(2));
    cancelAnnotationTask(1, '0', annotations()[1]!.id);
    expect(vi.mocked(generateLlmPrompt).mock.calls[1]![0].signal!.aborted).toBe(true);
    second.resolve(manualResponse()); await rewrite;
    expect(annotations()[1]!.draft.basePrompt).toBe('scene 2'); expect(debugLogs.at(-1)!.status).toBe('cancelled');
  });
  it.each(['chat', 'swipe', 'text', 'message', 'delete'] as const)('阶段一 %s 变更后丢弃迟到结果', async change => {
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>();
    vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    const pending = runPromptBatchForSelections(1, [selection()]);
    await vi.waitFor(() => expect(generateLlmPrompt).toHaveBeenCalledOnce());
    const original = annotations()[0]!;
    if (change === 'chat') context.chatId = 'chat-b';
    if (change === 'swipe') message.swipe_id = 1;
    if (change === 'text') message.mes = '编辑后的正文';
    if (change === 'message') context.chat![1] = { mes: message.mes };
    if (change === 'delete') await deleteAnnotation(1, '0', original.id);
    response.resolve(manualResponse()); await pending;
    expect(original.draft.basePrompt).toBe(''); expect(runtimeEntries.size).toBe(0); expect(generateNaiImage).not.toHaveBeenCalled();
  });
  it('解析失败保留原草稿及原始响应、思考和 HTTP 状态，允许用户重试', async () => {
    vi.mocked(generateLlmPrompt).mockResolvedValue(llmResult('<think>reason</think>not json'));
    await runPromptBatchForSelections(1, [selection()]);
    expect(annotations()[0]!.draft.basePrompt).toBe(''); expect([...runtimeEntries.values()][0]).toMatchObject({ phase: 'error', failedPhase: 'prompting' });
    expect(debugLogs[0]).toMatchObject({ status: 'error', httpStatus: 200,
      llmDetail: { rawResponse: '<think>reason</think>not json', thinkContent: 'reason' } });
    vi.mocked(generateLlmPrompt).mockResolvedValue(manualResponse()); await rerunPromptForAnnotation(1, '0', annotations()[0]!.id);
    expect(annotations()[0]!.draft.basePrompt).toBe('scene 1'); expect(runtimeEntries.size).toBe(0);
  });
});

describe('阶段二排队、生图和原子落盘', () => {
  it('自动开关已关闭时不排队，排队启动前关闭也不会调用后端', async () => {
    const annotation = await draft();
    await generateImageForAnnotation(1, '0', annotation.id, { trigger: 'auto' });
    expect(generateNaiImage).not.toHaveBeenCalled(); expect(runtimeEntries.size).toBe(0);
    settings.autoGenerateAfterPrompt = true;
    unsubscribes.push(onFloorRefresh(() => { settings.autoGenerateAfterPrompt = false; }));
    await generateImageForAnnotation(1, '0', annotation.id, { trigger: 'auto' });
    expect(generateNaiImage).not.toHaveBeenCalled(); expect(uploadImage).not.toHaveBeenCalled(); expect(runtimeEntries.size).toBe(0);
  });
  it('排队中的自动任务在开关关闭后立即取消，手动任务继续', async () => {
    vi.mocked(generateLlmPrompt).mockResolvedValue(manualResponse(2));
    await runPromptBatchForSelections(1, [selection(), selection(4, 8)]); settings.autoGenerateAfterPrompt = true;
    const response = deferred<GenerateImageResult>(); vi.mocked(generateNaiImage).mockReturnValue(response.promise);
    const manual = generateImageForAnnotation(1, '0', annotations()[0]!.id);
    const automatic = generateImageForAnnotation(1, '0', annotations()[1]!.id, { trigger: 'auto' });
    expect([...runtimeEntries.values()].map(entry => entry.phase)).toEqual(['generating', 'queued']);
    chatSettings.autoGenerateOverride = false;
    expect([...runtimeEntries.values()].map(entry => entry.phase)).toEqual(['generating']);
    await automatic; response.resolve(image); await manual;
    expect(generateNaiImage).toHaveBeenCalledOnce(); expect(annotations().map(item => item.candidates.length)).toEqual([1, 0]);
  });
  it.each(['global', 'chat'] as const)('自动生图返回前关闭 %s 开关，重新打开仍丢弃迟到结果且不上传', async scope => {
    const annotation = await draft(); settings.autoGenerateAfterPrompt = true;
    const response = deferred<GenerateImageResult>(); vi.mocked(generateNaiImage).mockReturnValue(response.promise);
    const pending = generateImageForAnnotation(1, '0', annotation.id, { trigger: 'auto' });
    expect(generateNaiImage).toHaveBeenCalledOnce();
    if (scope === 'global') settings.autoGenerateAfterPrompt = false; else chatSettings.autoGenerateOverride = false;
    expect(runtimeEntries.size).toBe(0);
    settings.autoGenerateAfterPrompt = true; delete chatSettings.autoGenerateOverride;
    response.resolve(image); await pending;
    expect(uploadImage).not.toHaveBeenCalled(); expect(annotation.candidates).toHaveLength(0);
    expect(annotation.selectedCandidateId).toBeNull(); expect(debugLogs.at(-1)!.status).toBe('cancelled');
  });
  it.each(['global', 'chat'] as const)('自动上传期间关闭 %s 开关，上传返回后不写入候选也不选图', async scope => {
    const annotation = await draft(); settings.autoGenerateAfterPrompt = true;
    const upload = deferred<string>(); vi.mocked(uploadImage).mockReturnValue(upload.promise);
    const pending = generateImageForAnnotation(1, '0', annotation.id, { trigger: 'auto' });
    await vi.waitFor(() => expect(uploadImage).toHaveBeenCalledOnce());
    if (scope === 'global') settings.autoGenerateAfterPrompt = false; else chatSettings.autoGenerateOverride = false;
    expect(vi.mocked(uploadImage).mock.calls[0]![1]!.signal!.aborted).toBe(true);
    upload.resolve('user/images/Inkframe/late-auto.png'); await pending;
    expect(annotation.candidates).toHaveLength(0); expect(annotation.selectedCandidateId).toBeNull();
    expect(runtimeEntries.size).toBe(0); expect(debugLogs.at(-1)!.status).toBe('cancelled');
  });
  it('已上传候选保存失败后回滚内存，反复重试只保存同一候选，不重调后端或上传', async () => {
    const annotation = await draft(); save.mockRejectedValueOnce(new Error('save failed'));
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(annotation.candidates).toHaveLength(0); expect(annotation.selectedCandidateId).toBeNull();
    const entry = [...runtimeEntries.values()][0]!;
    expect(entry).toMatchObject({ phase: 'error', failedPhase: 'saving', errorMessage: 'save failed',
      pendingCandidate: { path: 'user/images/Inkframe/image.png', finalPromptSnapshot: { positive: expect.stringContaining('scene 1') } } });
    const candidateId = entry.pendingCandidate!.id;
    settings.imageConnections = []; save.mockRejectedValueOnce(new Error('save failed again'));
    await generateImageForAnnotation(1, '0', annotation.id, { retrySave: true });
    expect(annotation.candidates).toHaveLength(0); expect(annotation.selectedCandidateId).toBeNull();
    expect([...runtimeEntries.values()][0]).toMatchObject({ phase: 'error', failedPhase: 'saving', pendingCandidate: { id: candidateId } });
    await generateImageForAnnotation(1, '0', annotation.id, { retrySave: true });
    expect(annotation.candidates).toHaveLength(1); expect(annotation.selectedCandidateId).toBe(candidateId);
    expect(annotation.candidates[0]!.id).toBe(candidateId); expect(runtimeEntries.size).toBe(0);
    expect(generateNaiImage).toHaveBeenCalledOnce(); expect(uploadImage).toHaveBeenCalledOnce(); expect(save).toHaveBeenCalledTimes(5);
  });
  it('候选保存失败后若用户编辑新词并点击生图，不复用旧候选而是按新词重新生图', async () => {
    const annotation = await draft(); save.mockRejectedValueOnce(new Error('save failed'));
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(annotation.candidates).toHaveLength(0);
    await updateAnnotationDraft(1, '0', annotation.id, { basePrompt: 'brand new edited scene' });
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(generateNaiImage).toHaveBeenCalledTimes(2);
    expect(annotation.candidates).toHaveLength(1);
    expect(annotation.candidates[0]!.finalPromptSnapshot.positive).toContain('brand new edited scene');
  });
  it('提示词草稿保存失败后回滚并仅在明确重试时补存草稿，不重复调用 LLM', async () => {
    const annotation = await draft();
    const beforePrompt = annotation.draft.basePrompt;
    vi.mocked(generateLlmPrompt).mockResolvedValueOnce({ text: '[{"index":1,"basePrompt":"fresh prompt","characters":[]}]', rawResponse: '[]', payloadSent: {}, httpStatus: 200 });
    save.mockRejectedValueOnce(new Error('draft save failed'));
    await rerunPromptForAnnotation(1, '0', annotation.id);
    expect(annotation.draft.basePrompt).toBe(beforePrompt);
    expect([...runtimeEntries.values()][0]).toMatchObject({ phase: 'error', failedPhase: 'prompting', errorMessage: 'draft save failed' });
    await rerunPromptForAnnotation(1, '0', annotation.id, { retrySave: true });
    expect(annotation.draft.basePrompt).toBe('fresh prompt');
    expect(generateLlmPrompt).toHaveBeenCalledTimes(2);
    expect(runtimeEntries.size).toBe(0);
  });
  it('带 Markdown 的双段正文通过 DOM 确认第二段不会因原文含星号而失锚被过滤', async () => {
    context.chat![1]!.mes = '*甲。*\n\n乙。';
    const root = document.createElement('div');
    root.innerHTML = '<p><em>甲。</em></p><p>乙。</p>';
    const domText = '甲。\n\n乙。';
    const anchor = createAnchor(domText, domText.indexOf('乙。'), domText.length);
    const landed = await runPromptBatchForSelections(1, [{ id: 'md-p2', start: 4, end: 6, tokenStart: 2, tokenEnd: 3, anchor, preview: '乙。' }], {
      expectedMessageText: '*甲。*\n\n乙。',
      domText,
    });
    expect(landed).toHaveLength(1);
    expect(landed[0]!.anchor.exact).toBe('乙。');
    expect(landed[0]!.anchor.paragraphIndex).toBe(1);
  });
  it('候选保存失败不影响旧候选和手动隐藏，重试仍尊重隐藏状态', async () => {
    const annotation = await draft(); await generateImageForAnnotation(1, '0', annotation.id);
    const selected = annotation.selectedCandidateId;
    const candidateSave = deferred<void>(); save.mockReturnValueOnce(candidateSave.promise);
    const pending = generateImageForAnnotation(1, '0', annotation.id);
    await vi.waitFor(() => expect(annotation.candidates).toHaveLength(2));
    const hide = selectAnnotationCandidate(1, '0', annotation.id, null);
    candidateSave.reject(new Error('save candidate failed')); await Promise.all([pending, hide]);
    expect(annotation.candidates).toHaveLength(1); expect(annotation.candidates[0]!.id).toBe(selected);
    expect(annotation.selectedCandidateId).toBeNull(); expect(annotation.manuallyHidden).toBe(true);
    await generateImageForAnnotation(1, '0', annotation.id, { retrySave: true });
    expect(annotation.candidates).toHaveLength(2); expect(annotation.selectedCandidateId).toBeNull();
    expect(generateNaiImage).toHaveBeenCalledTimes(2); expect(uploadImage).toHaveBeenCalledTimes(2);
  });
  it('阶段切换必须匹配原 runToken，旧回调不能接管已完成或重试中的标注', async () => {
    const annotation = await draft(); const target = { chatId: 'chat-a', messageId: 1, swipeId: '0', annotationId: annotation.id };
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>(); vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    const rewrite = rerunPromptForAnnotation(1, '0', annotation.id);
    const token = runtimeEntries.get(runtimeKey(target))!.runToken;
    cancelAnnotationTask(1, '0', annotation.id);
    await generateImageForAnnotation(1, '0', annotation.id);
    settings.autoGenerateAfterPrompt = true;
    await generateImageForAnnotation(1, '0', annotation.id, { trigger: 'auto', expectedRunToken: token });
    response.resolve(manualResponse()); await rewrite;
    expect(generateNaiImage).toHaveBeenCalledOnce(); expect(annotation.candidates).toHaveLength(1); expect(runtimeEntries.size).toBe(0);
  });
  it('活跃标注忽略重复点击，固定 seed/尺寸/展开词生效，成功后允许再画', async () => {
    const annotation = await draft();
    settings.profiles[0]!.naiParams!.seed = 42;
    await updateAnnotationDraft(1, '0', annotation.id, { sizePreset: 'square' });
    const response = deferred<GenerateImageResult>(); vi.mocked(generateNaiImage).mockReturnValue(response.promise);
    const pending = generateImageForAnnotation(1, '0', annotation.id);
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(generateNaiImage).toHaveBeenCalledOnce();
    expect(vi.mocked(generateNaiImage).mock.calls[0]![0]).toMatchObject({ secret: 'nai-private-key', seed: 42, dimensions: { width: 1024, height: 1024 },
      prompt: { charCaptions: [{ positive: 'green eyes, red dress' }] } });
    expect([...runtimeEntries.values()][0]!.phase).toBe('generating'); expect(annotation.candidates).toHaveLength(0);
    response.resolve(image); await pending;
    expect(annotation.candidates).toHaveLength(1); expect(annotation.selectedCandidateId).toBe(annotation.candidates[0]!.id);
    await generateImageForAnnotation(1, '0', annotation.id); expect(annotation.candidates).toHaveLength(2);
    expect(annotation.selectedCandidateId).toBe(annotation.candidates[0]!.id); expect(message.mes).toBe('第一句。第二句。第三句。');
  });
  it('不同标注按 NAI 队列串行，取消排队任务不会发起后端请求', async () => {
    vi.mocked(generateLlmPrompt).mockResolvedValue(manualResponse(2));
    await runPromptBatchForSelections(1, [selection(), selection(4, 8)]);
    const response = deferred<GenerateImageResult>(); vi.mocked(generateNaiImage).mockReturnValue(response.promise);
    const one = generateImageForAnnotation(1, '0', annotations()[0]!.id);
    const two = generateImageForAnnotation(1, '0', annotations()[1]!.id);
    expect([...runtimeEntries.values()].find(entry => entry.target.annotationId === annotations()[1]!.id)).toMatchObject({ phase: 'queued', queuePosition: 1 });
    cancelAnnotationTask(1, '0', annotations()[1]!.id); await two;
    response.resolve(image); await one; expect(generateNaiImage).toHaveBeenCalledOnce(); expect(annotations()[1]!.candidates).toHaveLength(0);
  });
  it('后端生成期间取消，忽略不遵守 AbortSignal 的迟到返回且不上传', async () => {
    const annotation = await draft(), response = deferred<GenerateImageResult>();
    vi.mocked(generateNaiImage).mockReturnValue(response.promise);
    const pending = generateImageForAnnotation(1, '0', annotation.id);
    cancelAnnotationTask(1, '0', annotation.id); response.resolve(image); await pending;
    expect(uploadImage).not.toHaveBeenCalled(); expect(annotation.candidates).toHaveLength(0); expect(debugLogs.at(-1)!.status).toBe('cancelled');
  });
  it.each(['cancel', 'delete', 'chat', 'swipe', 'text'] as const)('上传过程中 %s 后再次校验，迟到路径不写入候选', async change => {
    const annotation = await draft(), upload = deferred<string>();
    vi.mocked(uploadImage).mockReturnValue(upload.promise);
    const pending = generateImageForAnnotation(1, '0', annotation.id);
    await vi.waitFor(() => expect(uploadImage).toHaveBeenCalledOnce());
    if (change === 'cancel') cancelAnnotationTask(1, '0', annotation.id);
    if (change === 'delete') await deleteAnnotation(1, '0', annotation.id);
    if (change === 'chat') context.chatId = 'chat-b';
    if (change === 'swipe') message.swipe_id = 1;
    if (change === 'text') message.mes = 'edited';
    upload.resolve('user/images/Inkframe/late.png'); await pending;
    expect(annotation.candidates).toHaveLength(0); expect(annotation.selectedCandidateId).toBeNull(); expect(runtimeEntries.size).toBe(0);
    expect(debugLogs.at(-1)!.status).toBe('cancelled');
  });
  it('上传失败或返回非法路径都不留下坏图指针，保留已有候选', async () => {
    const annotation = await draft(); await generateImageForAnnotation(1, '0', annotation.id);
    const selected = annotation.selectedCandidateId;
    vi.mocked(uploadImage).mockRejectedValueOnce(new Error('upload failed'));
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(annotation.candidates).toHaveLength(1); expect(annotation.selectedCandidateId).toBe(selected);
    expect([...runtimeEntries.values()][0]).toMatchObject({ phase: 'error', failedPhase: 'generating' });
    expect(debugLogs.at(-1)).toMatchObject({ status: 'error', imageDetail: { errorRaw: 'Error: upload failed' } });
    vi.mocked(uploadImage).mockResolvedValueOnce('data:image/png;base64,bad'); await generateImageForAnnotation(1, '0', annotation.id);
    expect(annotation.candidates).toHaveLength(1); expect(annotation.selectedCandidateId).toBe(selected);
  });
  it('手动隐藏与切候选优先于后台新图，不覆盖当前选择', async () => {
    const annotation = await draft(), upload = deferred<string>();
    vi.mocked(uploadImage).mockReturnValueOnce(upload.promise);
    const pending = generateImageForAnnotation(1, '0', annotation.id);
    await vi.waitFor(() => expect(uploadImage).toHaveBeenCalledOnce());
    await selectAnnotationCandidate(1, '0', annotation.id, null);
    upload.resolve('user/images/Inkframe/hidden.png'); await pending;
    expect(annotation.candidates).toHaveLength(1); expect(annotation.selectedCandidateId).toBeNull(); expect(annotation.manuallyHidden).toBe(true);
    await generateImageForAnnotation(1, '0', annotation.id); expect(annotation.selectedCandidateId).toBeNull();
    const first = annotation.candidates[0]!.id; await selectAnnotationCandidate(1, '0', annotation.id, first);
    await generateImageForAnnotation(1, '0', annotation.id); expect(annotation.selectedCandidateId).toBe(first);
  });
  it('ComfyUI 使用统一 comfySecretKey，保留实际 payload、channel、格式和路径日志', async () => {
    const annotation = await draft();
    await updateAnnotationDraft(1, '0', annotation.id, { profileId: 'comfy-anima' });
    vi.mocked(generateComfyImage).mockImplementation(async request => {
      request.onPayloadReady?.({ workflow: 'expanded', token: request.secret }, 'http://comfy.test/prompt');
      return { ...image, payloadSent: { workflow: 'expanded' }, endpoint: 'http://comfy.test/prompt' };
    });
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(generateNaiImage).not.toHaveBeenCalled();
    expect(vi.mocked(generateComfyImage).mock.calls[0]![0].secret).toBe('comfy-private-key');
    expect(debugLogs.at(-1)).toMatchObject({ status: 'success', imageDetail: { backendType: 'comfyui', channel: 'st_proxy',
      payload: { workflow: 'expanded' }, responseFormat: 'PNG', savedPath: 'user/images/Inkframe/image.png' } });
    expect(exportDebugLogs()).not.toContain('comfy-private-key');
  });
  it('HTTP 错误记录原文及状态并脱敏密钥', async () => {
    const annotation = await draft();
    vi.mocked(generateNaiImage).mockRejectedValue(new BackendError({ code: 'HTTP_ERROR', userMessage: 'remote failure', httpStatus: 502,
      rawDetail: 'Bearer nai-private-key; llm-private-key' }));
    await generateImageForAnnotation(1, '0', annotation.id);
    expect(debugLogs.at(-1)).toMatchObject({ status: 'error', httpStatus: 502, errorSummary: 'remote failure' });
    expect([...runtimeEntries.values()][0]).toMatchObject({ phase: 'error', failedPhase: 'generating' });
    expect(exportDebugLogs()).not.toContain('nai-private-key'); expect(exportDebugLogs()).not.toContain('llm-private-key');
  });
});

describe('自动选句、统一写入及楼层契约', () => {
  const autoResponse = () => llmResult('[{"quote":"第一句。","basePrompt":"auto scene","characters":[]}]');
  it('自动选句落盘期间锁定标注，阶段二同样监听自动开关并丢弃迟到结果', async () => {
    vi.mocked(generateLlmPrompt).mockResolvedValue(autoResponse()); settings.autoGenerateAfterPrompt = true;
    const plannedSave = deferred<void>(); save.mockReturnValueOnce(plannedSave.promise);
    const response = deferred<GenerateImageResult>(); vi.mocked(generateNaiImage).mockReturnValue(response.promise);
    const pending = runAutoSelectForMessage(1);
    await vi.waitFor(() => expect(annotations()).toHaveLength(1));
    const annotation = annotations()[0]!;
    expect([...runtimeEntries.values()].find(entry => entry.target.annotationId === annotation.id)).toMatchObject({ phase: 'prompting' });
    await generateImageForAnnotation(1, '0', annotation.id); expect(generateNaiImage).not.toHaveBeenCalled();
    plannedSave.resolve(); await vi.waitFor(() => expect(generateNaiImage).toHaveBeenCalledOnce());
    chatSettings.autoGenerateOverride = false; response.resolve(image); await pending;
    expect(uploadImage).not.toHaveBeenCalled(); expect(annotation.candidates).toHaveLength(0); expect(runtimeEntries.size).toBe(0);
  });
  it('楼层确认完整传递正文快照，二段锚点可保存且旧版本确认被拦截', async () => {
    const handlers = createFloorActionHandlers({ onOpenLightbox: vi.fn() });
    message.mes = '甲。\n\n乙。';
    const root = document.createElement('div'); root.className = 'mes_text'; root.innerHTML = '<p>甲。</p><p>乙。</p>';
    handlers.onEnterAnnotation(1, root); addSelectionRange(2, 3); await confirmAnnotationMode();
    expect(annotations()[0]!.anchor).toMatchObject({ exact: '乙。', prefix: '甲。\n\n', paragraphIndex: 1 });
    expect(vi.mocked(generateLlmPrompt).mock.calls[0]![0].messages[1]!.content).toContain('[1] 乙。');
    handlers.onEnterAnnotation(1, root); addSelectionRange(0, 1); message.mes = '编辑后的正文';
    await expect(confirmAnnotationMode()).rejects.toThrow('消息正文已修改');
    expect(annotations()).toHaveLength(1); expect(generateLlmPrompt).toHaveBeenCalledOnce();
    expect(root.querySelector('.ink-token')).toBeNull();
  });
  it('自动模式按哈希去重，手动入口绕过去重；重复原句选择可用位置并挂当前方案', async () => {
    message.mes = '第一句。第一句。第二句。'; settings.autoSelectOnAssistantMessage = true;
    vi.mocked(generateLlmPrompt).mockResolvedValue(autoResponse());
    const automatic = await runAutoSelectForMessage(1, { source: 'auto' });
    expect(automatic[0]).toMatchObject({ source: 'auto', draft: { profileId: 'nai-5', basePrompt: 'auto scene' } });
    expect(getMessageBucket(message)!.autoPlannedHash).toBe(hashMessageText(message.mes));
    expect(await runAutoSelectForMessage(1, { source: 'auto' })).toEqual([]); expect(generateLlmPrompt).toHaveBeenCalledOnce();
    const manual = await runAutoSelectForMessage(1, { source: 'manual' });
    expect(generateLlmPrompt).toHaveBeenCalledTimes(2); expect(manual[0]!.source).toBe('manual');
    expect(manual[0]!.anchor.occurrenceIndex).toBe(1); expect(generateNaiImage).not.toHaveBeenCalled();
  });
  it('自动选句同样遵守连生开关和活跃防重', async () => {
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>(); vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    settings.autoGenerateAfterPrompt = true;
    const pending = runAutoSelectForMessage(1); await runAutoSelectForMessage(1);
    expect(generateLlmPrompt).toHaveBeenCalledOnce(); response.resolve(autoResponse()); await pending;
    expect(annotations()).toHaveLength(1); expect(annotations()[0]!.candidates).toHaveLength(1);
  });
  it('自动选句关闭、聊天切换或协议失败后不写去重哈希、不建标注', async () => {
    settings.autoSelectOnAssistantMessage = true;
    const response = deferred<Awaited<ReturnType<typeof generateLlmPrompt>>>(); vi.mocked(generateLlmPrompt).mockReturnValue(response.promise);
    const pending = runAutoSelectForMessage(1, { source: 'auto' }); settings.autoSelectOnAssistantMessage = false;
    response.resolve(autoResponse()); await pending; expect(getMessageBucket(message)).toBeUndefined();
    settings.autoSelectOnAssistantMessage = true;
    vi.mocked(generateLlmPrompt).mockResolvedValue(llmResult('[{"quote":"不存在的句子","basePrompt":"bad","characters":[]}]'));
    await runAutoSelectForMessage(1, { source: 'auto' }); expect(getMessageBucket(message)).toBeUndefined();
  });
  it('所有增改删与 swipe 重编号都触发保存和刷新，且保存串行、不改正文', async () => {
    const refresh = vi.fn(); unsubscribes.push(onFloorRefresh(refresh));
    const annotation = await draft(); const original = message.mes;
    const one = deferred<void>(); save.mockReturnValueOnce(one.promise);
    const edit = updateAnnotationDraft(1, '0', annotation.id, { basePrompt: 'edit' });
    const hide = selectAnnotationCandidate(1, '0', annotation.id, null);
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(3));
    one.resolve(); await Promise.all([edit, hide]); expect(save).toHaveBeenCalledTimes(4);
    getMessageBucket(message, '2', true)!.annotations.push({ ...annotation, id: 'swipe-two' });
    await handleSwipeDeleted({ messageId: 1, swipeId: 0, newSwipeId: 0 });
    expect(getMessageBucket(message, '0')).toBeUndefined(); expect(getMessageBucket(message, '1')!.annotations[0]!.id).toBe('swipe-two');
    expect(message.mes).toBe(original); expect(refresh.mock.calls.every(call => call[0] === 1)).toBe(true);
    notifyFloorRefresh(); expect(refresh).toHaveBeenLastCalledWith(undefined);
    await runPromptBatchForSelections(1, [selection(8, 12)]); const added = annotations()[0]!;
    const beforeDelete = save.mock.calls.length; await deleteAnnotation(1, '0', added.id);
    expect(annotations()).toHaveLength(0); expect(save).toHaveBeenCalledTimes(beforeDelete + 1);
  });
  it('刷新退订后不再通知，FloorActionHandlers 直接使用同一套写入方法', async () => {
    const refresh = vi.fn(), unsubscribe = onFloorRefresh(refresh); unsubscribe(); notifyFloorRefresh(1); expect(refresh).not.toHaveBeenCalled();
    const handlers = createFloorActionHandlers({ onOpenLightbox: vi.fn() }); const annotation = await draft();
    await handlers.onUpdateDraft(1, '0', annotation.id, { basePrompt: 'from floor' });
    expect(annotation.draft.basePrompt).toBe('from floor'); await handlers.onGenerateImage(1, '0', annotation.id);
    await handlers.onSelectCandidate(1, '0', annotation.id, null); expect(annotation.manuallyHidden).toBe(true);
    await handlers.onDeleteAnnotation(1, '0', annotation.id); expect(annotations()).toHaveLength(0);
  });
});
