import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { zipSync } from 'fflate';
import { disposeInkframe, initInkframe } from '../../src/index';
import { annotationSession, confirmAnnotationMode } from '../../src/annotation/mode';
import { createDefaultSettings } from '../../src/core/presets';
import { NAI_V5_HEAVY_UC } from '../../src/core/promptAssemble';
import type { SentenceAnnotation, SizePreset } from '../../src/core/types';
import { clearDebugLogs, debugLogs, exportDebugLogs } from '../../src/state/debugLog';
import { cancelAnnotationTask, generateImageForAnnotation, hashMessageText, notifyFloorRefresh, updateAnnotationDraft } from '../../src/state/pipeline';
import { comfySecretKey, llmSecretKey, naiSecretKey } from '../../src/state/pipelineContract';
import { runtimeEntries } from '../../src/state/runtime';
import { setSecret } from '../../src/state/secrets';
import { chatSettings, exportSettings, saveSettings, settings } from '../../src/state/settings';
import { getMessageBucket } from '../../src/st/storage';
import type { STContext, STMessage } from '../../src/st/types';
import { useConfirm } from '../../src/ui/components/confirmState';
import { closeSettings, uiState } from '../../src/ui/uiState';

// Real entry, selectors, pipeline, adapters, upload and Vue cards; only the host
// and HTTP boundary are simulated. Browser OS menus/layout are not emulated.
type Payload = Record<string, any>;
const encoded = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const png = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
const initialText = '第一句。\n\n过渡句。\n\n第三句。';
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
};
let context: STContext;
let listeners: Map<string, Set<(...args: unknown[]) => void>>;
let llmRequests: Payload[], imageRequests: Array<{ url: string; payload: Payload }>, uploads: Payload[];
let savedJsonl: string;
let reply: (payload: Payload) => string;
let imageReply: () => Response | Promise<Response>;
let llmReply: ((payload: Payload) => Response | Promise<Response>) | undefined;

const annotations = (id = 0) => getMessageBucket(context.chat![id]!)?.annotations ?? [];
const floor = (id = 0) => document.querySelector<HTMLElement>(`#chat .mes[mesid="${id}"]`)!;
const textRoot = (id = 0) => floor(id).querySelector<HTMLElement>('.mes_text')!;
const appRoot = () => document.getElementById('inkframe-app-host')!.shadowRoot!;
const card = (annotation: SentenceAnnotation) => document.querySelector<HTMLElement>(`[data-inkframe-card-id="${annotation.id}"]`)!;
function emit(name: string, ...args: unknown[]): void {
  for (const listener of listeners.get(context.event_types![name] ?? name) ?? []) listener(...args);
}
function render(id = 0): HTMLElement {
  let element = floor(id);
  if (!element) {
    element = document.createElement('div'); element.className = 'mes'; element.setAttribute('mesid', String(id));
    element.innerHTML = '<div class="mes_buttons"></div><div class="mes_text"></div>';
    document.getElementById('chat')!.append(element);
  }
  const root = element.querySelector('.mes_text')!;
  root.replaceChildren(...context.chat![id]!.mes.split('\n\n').map(part => {
    const p = document.createElement('p'); p.textContent = part; return p;
  }));
  return element;
}
function enter(id = 0): void { floor(id).querySelector<HTMLButtonElement>('[data-inkframe-action="annotate"]')!.click(); }
function tokenAt(offset: number, id = 0): HTMLElement {
  return [...textRoot(id).querySelectorAll<HTMLElement>('.ink-token')].find(token => Number(token.dataset.inkStart) <= offset && Number(token.dataset.inkEnd) > offset)!;
}
function mouse(target: EventTarget, type: string): void { target.dispatchEvent(new MouseEvent(type, { button: 0, bubbles: true, cancelable: true })); }
function touch(target: EventTarget, type: string): Event {
  const point = { identifier: 1, clientX: 20, clientY: 20 };
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperties(event, { touches: { value: type === 'touchend' ? [] : [point] }, changedTouches: { value: [point] } });
  target.dispatchEvent(event); return event;
}
function select(quote: string, occurrence = 0, id = 0): void {
  let start = -1;
  for (let i = 0; i <= occurrence; i++) start = context.chat![id]!.mes.indexOf(quote, start + 1);
  expect(start).toBeGreaterThanOrEqual(0);
  if (annotationSession.inputMode === 'mobile') {
    const token = tokenAt(start, id); touch(token, 'touchstart'); touch(token, 'touchend');
  } else {
    mouse(tokenAt(start, id), 'mousedown'); mouse(tokenAt(start + quote.length - 1, id), 'mouseover'); mouse(document, 'mouseup');
  }
}
async function settled(): Promise<void> {
  await Promise.resolve();
  await vi.waitFor(() => expect(runtimeEntries.size).toBe(0));
  await nextTick();
}
async function draft(quote = '第一句。', id = 0): Promise<SentenceAnnotation> {
  enter(id); select(quote, 0, id); await confirmAnnotationMode(); await nextTick();
  const annotation = annotations(id).at(-1)!;
  expect(annotation.draft.basePrompt).toBe('moonlit garden');
  return annotation;
}
function receive(order: 'received-first' | 'ended-first' = 'received-first', id = context.chat!.length - 1): void {
  if (order === 'ended-first') emit('GENERATION_ENDED', context.chat!.length);
  emit('MESSAGE_RECEIVED', { messageId: id });
  if (order === 'received-first') emit('GENERATION_ENDED', context.chat!.length);
}
function newAssistant(text = '新回复。'): number {
  context.chat!.push({ mes: text, swipe_id: 0 });
  const id = context.chat!.length - 1; render(id); return id;
}

beforeEach(() => {
  disposeInkframe(); clearDebugLogs(); localStorage.clear();
  document.body.innerHTML = '<nav id="top-settings-holder"></nav><div id="extensionsMenu"></div><div id="chat"></div>';
  listeners = new Map(); llmRequests = []; imageRequests = []; uploads = []; savedJsonl = ''; llmReply = undefined;
  const config = createDefaultSettings();
  Object.assign(config.llmConnections[0]!, { baseUrl: 'https://llm.test/v1', model: 'independent', stream: false });
  config.imageConnections[0]!.endpoint = 'https://nai.test';
  for (const profile of config.profiles.filter(item => item.backendType === 'comfyui')) {
    profile.comfyParams!.workflowJson = JSON.stringify({ '1': { class_type: 'TestSampler', inputs: {
      prompt: '%prompt%', nl: '%nl%', negative: '%negative_prompt%', width: '%width%', height: '%height%', seed: '%seed%',
    } } });
  }
  context = {
    chatId: 'chat-a', chat: [{ mes: initialText, swipe_id: 0 }], extensionSettings: { inkframe: config }, chatMetadata: {},
    event_types: Object.fromEntries(['CHAT_CHANGED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'MESSAGE_RENDERED',
      'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_DELETED', 'MESSAGE_SWIPE_DELETED', 'GENERATION_STARTED',
      'GENERATION_STOPPED', 'MESSAGE_RECEIVED', 'GENERATION_ENDED'].map(name => [name, name.toLowerCase()])),
    eventSource: {
      on: (name, listener) => { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name)!.add(listener); },
      off: (name, listener) => { listeners.get(name)?.delete(listener); },
    },
    getRequestHeaders: () => ({ 'X-CSRF-Token': 'host-csrf' }),
    saveSettingsDebounced: vi.fn(),
    saveChatConditional: vi.fn(() => { savedJsonl = [{ chat_metadata: context.chatMetadata }, ...context.chat!].map(item => JSON.stringify(item)).join('\n'); }),
  };
  Object.assign(window, { SillyTavern: { getContext: () => context } });
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({ matches: false, media: query, onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: () => true }));
  reply = payload => {
    const task = payload.messages[1].content.split('选句任务：\n')[1] as string;
    const selected = [...task.matchAll(/^\[(\d+)\] (.*)$/gm)];
    return '<think>完整思考原文</think>\n```json\n' + JSON.stringify(selected.length
      ? selected.map((match, index) => ({ index: index + 1, basePrompt: 'moonlit garden', nlPrompt: 'Under the moon.', characters: [] }))
      : [{ quote: context.chat!.at(-1)!.mes.split('\n\n')[0], basePrompt: 'moonlit garden', characters: [] }]) + '\n```';
  };
  imageReply = () => new Response(png, { headers: { 'Content-Type': 'image/png' } });
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input), payload = JSON.parse(String(init?.body ?? '{}')) as Payload;
    if (url === '/api/backends/chat-completions/generate') {
      llmRequests.push(payload);
      return llmReply ? llmReply(payload) : json({ choices: [{ message: { content: reply(payload) } }] });
    }
    if (url === 'https://nai.test/ai/generate-image') { imageRequests.push({ url, payload }); return imageReply(); }
    if (url === '/api/sd/comfy/generate') { imageRequests.push({ url, payload }); return json({ data: encoded }); }
    if (url === '/api/images/upload') { uploads.push(payload); return json({ path: `user/images/Inkframe/${uploads.length}.png` }); }
    throw new Error(`未声明的 HTTP 请求：${url}`);
  }));
  render(); initInkframe({ context });
});
afterEach(() => {
  disposeInkframe(); clearDebugLogs(); localStorage.clear();
  vi.restoreAllMocks(); vi.unstubAllGlobals();
  delete (window as Window & { SillyTavern?: unknown }).SillyTavern;
  document.body.innerHTML = '';
});

describe('M4.1 桌面与手机无损标注、一次批量写词', () => {
  it.each(['desktop', 'mobile'] as const)('%s：连续选两句经真实确认栏发送一次，退出后可复制', async mode => {
    vi.mocked(window.matchMedia).mockImplementation(query => ({ matches: mode === 'mobile' && query === '(pointer: coarse)', media: query,
      onchange: null, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: () => true }));
    const root = textRoot(), paragraphs = [...root.children], nodes = paragraphs.map(p => p.firstChild), html = root.innerHTML;
    enter(); expect(annotationSession.inputMode).toBe(mode);
    expect(root.style.userSelect).toBe('none');
    expect(root.style.getPropertyValue('-webkit-touch-callout')).toBe('none');
    if (mode === 'mobile') {
      for (const type of ['contextmenu', 'selectstart']) {
        const event = new Event(type, { cancelable: true, bubbles: true }); tokenAt(0).dispatchEvent(event); expect(event.defaultPrevented).toBe(true);
      }
    }
    select('第一句。'); select('第三句。'); expect(annotationSession.selections).toHaveLength(2);
    await nextTick(); appRoot().querySelector<HTMLButtonElement>('[data-ink-action="confirm"]')!.click();
    expect(annotationSession.active).toBe(false);
    await vi.waitFor(() => expect(llmRequests).toHaveLength(1)); await settled();
    expect(annotations()).toHaveLength(2); expect(imageRequests).toHaveLength(0);
    expect(llmRequests[0]!.messages[1].content).toContain('[1] 第一句。\n[2] 第三句。');
    expect(paragraphs.map(p => p.firstChild)).toEqual(nodes);
    expect(paragraphs.map(p => p.outerHTML).join('')).toBe(html);
    expect(root.querySelector('.ink-token')).toBeNull(); expect(root.style.userSelect).not.toBe('none');
    const range = document.createRange(); range.selectNodeContents(paragraphs[0]!);
    window.getSelection()!.removeAllRanges(); window.getSelection()!.addRange(range);
    expect(window.getSelection()!.toString()).toBe('第一句。');
    expect(context.chat![0]!.mes).toBe(initialText);
    const selectstart = new Event('selectstart', { cancelable: true, bubbles: true });
    root.dispatchEvent(selectstart); expect(selectstart.defaultPrevented).toBe(false);
  });
});

describe('M4.2 重复原句的段落定位', () => {
  it('同文两段分别存锚点并挂在各自段落正下方，重绘仍准确', async () => {
    context.chat![0]!.mes = '同一句。\n\n同一句。'; render(); emit('MESSAGE_RENDERED', 0);
    enter(); select('同一句。'); select('同一句。', 1); await confirmAnnotationMode(); await nextTick();
    const [first, second] = annotations();
    expect(first!.anchor.occurrenceIndex).toBe(0); expect(second!.anchor.occurrenceIndex).toBe(1);
    expect(first!.anchor.paragraphIndex).toBe(0); expect(second!.anchor.paragraphIndex).toBe(1);
    for (let pass = 0; pass < 2; pass++) {
      const paragraphs = textRoot().querySelectorAll('p');
      expect(paragraphs[0]!.nextElementSibling).toBe(card(first!)); expect(paragraphs[1]!.nextElementSibling).toBe(card(second!));
      render(); emit('MESSAGE_RENDERED', { messageId: 0 });
    }
    expect(llmRequests).toHaveLength(1);
  });
});

describe('M4.3 复进追加与旧标注锁定', () => {
  it('保留已有两张卡与锁定区间，追加第三句只发一次新请求', async () => {
    enter(); select('第一句。'); select('第三句。'); await confirmAnnotationMode();
    const ids = annotations().map(item => item.id), hosts = annotations().map(card);
    enter(); expect(textRoot().querySelectorAll('[data-ink-ann-id]')).toHaveLength(8);
    select('第一句。'); expect(annotationSession.selections).toHaveLength(0);
    select('过渡句。'); await confirmAnnotationMode(); await nextTick();
    expect(annotations()).toHaveLength(3); expect(annotations().slice(0, 2).map(item => item.id)).toEqual(ids);
    expect(annotations().slice(0, 2).map(card)).toEqual(hosts); expect(llmRequests).toHaveLength(2);
    expect(imageRequests).toHaveLength(0);
  });
});

describe('M4.4 静态保底、默认常服与动态覆盖', () => {
  it('真实 LLM 草稿进入 NAI 时默认常服只作回退，换装后零残留', async () => {
    settings.globalCharacters.push({ id: 'bailu', name: '白露', aliases: [], staticTraits: { tags: 'silver hair, green eyes', natural: 'Silver hair and green eyes.' },
      defaultDynamic: { tags: 'blue uniform', natural: 'A blue uniform.' } });
    let dynamic = '';
    reply = () => JSON.stringify([{ index: 1, basePrompt: 'moonlit garden', characters: [{ characterRef: '@白露', dynamicOverride: dynamic }] }]);
    const first = await draft(); await generateImageForAnnotation(0, '0', first.id);
    expect(imageRequests[0]!.payload.parameters.v4_prompt.caption.char_captions[0].char_caption).toBe('silver hair, green eyes, blue uniform');
    dynamic = 'red dress, smiling';
    const second = await draft('第三句。'); await generateImageForAnnotation(0, '0', second.id);
    const sent = imageRequests[1]!.payload;
    expect(sent.parameters.v4_prompt.caption.char_captions[0].char_caption).toBe('silver hair, green eyes, red dress, smiling');
    expect(JSON.stringify(sent)).not.toContain('blue uniform'); expect(second.candidates).toHaveLength(1);
  });
});

describe('M4.5 方案、画风、画幅和后端协议贯通', () => {
  it('NAI → Anima → Moss → NAI 切换与画风独立切换均进入真实发送 Payload', async () => {
    const annotation = await draft();
    settings.stylePresets.push({ id: 'ink', name: '水墨', positivePrefix: 'ink painting', positiveSuffix: 'paper texture', negativePrompt: 'color artifacts' });
    const requestsBefore = llmRequests.length;
    for (const profileId of ['nai-5', 'comfy-anima', 'comfy-moss', 'nai-5']) {
      await updateAnnotationDraft(0, '0', annotation.id, { profileId, stylePresetId: 'ink' });
      await generateImageForAnnotation(0, '0', annotation.id);
      const sent = imageRequests.at(-1)!;
      const prompt = profileId === 'nai-5' ? sent.payload.input : JSON.parse(sent.payload.prompt).prompt['1'].inputs.prompt;
      expect(prompt).toBe('ink painting, moonlit garden, paper texture');
      if (profileId !== 'nai-5') expect(JSON.parse(sent.payload.prompt).prompt['1'].inputs).toMatchObject({ negative: 'color artifacts', nl: 'Under the moon.' });
      expect(annotation.candidates.at(-1)!.profileId).toBe(profileId);
    }
    expect(llmRequests).toHaveLength(requestsBefore); expect(annotation.candidates).toHaveLength(4);
    await updateAnnotationDraft(0, '0', annotation.id, { stylePresetId: 'default-style' });
    await generateImageForAnnotation(0, '0', annotation.id);
    expect(imageRequests.at(-1)!.payload.input).toContain('very aesthetic, masterpiece');
    expect(imageRequests.at(-1)!.payload.input).not.toContain('ink painting');
  });
  it.each([
    ['portrait', 832, 1216], ['landscape', 1216, 832], ['square', 1024, 1024], ['custom', 640, 1280],
  ] as const)('固定 %s 画幅在 NAI 与 ComfyUI 均生效', async (size, width, height) => {
    const annotation = await draft();
    for (const profileId of ['nai-5', 'comfy-anima']) {
      await updateAnnotationDraft(0, '0', annotation.id, { profileId, sizePreset: size as SizePreset, customWidth: 640, customHeight: 1280 });
      await generateImageForAnnotation(0, '0', annotation.id);
      const sent = imageRequests.at(-1)!.payload;
      expect(profileId === 'nai-5' ? sent.parameters : JSON.parse(sent.prompt).prompt['1'].inputs).toMatchObject({ width, height });
    }
  });
  it.each(['ZIP', 'PNG', 'JSON'] as const)('第三方 NAI %s 响应经真实解包与上传落盘，Medium 参数强制锁定', async format => {
    imageReply = () => format === 'ZIP' ? new Response(zipSync({ 'image.png': png })) : format === 'JSON' ? json({ data: [{ b64_json: encoded }] }) : new Response(png);
    Object.assign(settings.profiles[0]!.naiParams!, { model: 'nai-diffusion-5-full-medium', steps: 40, sampler: 'k_dpmpp_2m', cfgRescale: 0.7, noiseSchedule: 'exponential' });
    const annotation = await draft();
    await updateAnnotationDraft(0, '0', annotation.id, { negativeOverride: 'custom uc', characters: [{ name: '白露', negative: 'per-character uc' }] });
    await generateImageForAnnotation(0, '0', annotation.id);
    expect(imageRequests[0]!.payload.parameters).toMatchObject({ params_version: 4, straight_alpha: true, steps: 14, sampler: 'k_euler_ancestral', cfg_rescale: 0, noise_schedule: 'karras', negative_prompt: NAI_V5_HEAVY_UC,
      v4_negative_prompt: { caption: { char_captions: [{ char_caption: '' }] } } });
    expect(uploads[0]!.image).toBe(encoded); expect(annotation.candidates[0]!.path).toBe('user/images/Inkframe/1.png');
    expect(debugLogs.at(-1)!.imageDetail!.responseFormat).toContain(format === 'ZIP' ? 'ZIP/PNG' : format === 'JSON' ? 'JSON' : 'PNG');
    expect(annotation.draft.basePrompt).not.toContain('<think>'); expect(debugLogs[0]!.llmDetail!.thinkContent).toBe('完整思考原文');
  });
});

describe('M4.6 双开关与本聊覆盖', () => {
  it('默认只建墨签草稿；手动点击生成才请求生图和保存路径', async () => {
    const annotation = await draft(); expect(imageRequests).toHaveLength(0);
    expect(card(annotation).shadowRoot!.querySelector('[data-ink-action="generate"]')).not.toBeNull();
    card(annotation).shadowRoot!.querySelector<HTMLButtonElement>('[data-ink-action="generate"]')!.click();
    await vi.waitFor(() => expect(annotation.candidates).toHaveLength(1)); await settled();
    expect(imageRequests).toHaveLength(1); expect(uploads).toHaveLength(1);
  });
  it.each([
    [true, undefined, true], [false, true, true], [true, false, false],
  ] as const)('手动写词后全局=%s 本聊=%s 连生=%s', async (global, override, generated) => {
    settings.autoGenerateAfterPrompt = global; chatSettings.autoGenerateOverride = override;
    const annotation = await draft(); expect(imageRequests).toHaveLength(generated ? 1 : 0); expect(annotation.candidates).toHaveLength(generated ? 1 : 0);
  });
  it.each([
    [true, undefined, false, false, 1, 0], [false, true, false, true, 1, 1], [true, false, true, true, 0, 0],
  ] as const)('自动选句全局=%s 本聊=%s；连生全局=%s 本聊=%s', async (selectGlobal, selectOverride, generateGlobal, generateOverride, llmCount, imageCount) => {
    settings.autoSelectOnAssistantMessage = selectGlobal; chatSettings.autoSelectOverride = selectOverride;
    settings.autoGenerateAfterPrompt = generateGlobal; chatSettings.autoGenerateOverride = generateOverride;
    emit('GENERATION_STARTED', 'normal', {}, false); newAssistant(); receive();
    if (llmCount) await vi.waitFor(() => expect(llmRequests).toHaveLength(llmCount));
    await settled(); expect(llmRequests).toHaveLength(llmCount); expect(imageRequests).toHaveLength(imageCount);
  });
});

describe('M4.7 宿主生命周期、取消与自动选句门控', () => {
  it('幂等初始化、克制入口与完整释放，重初始化不补发历史请求', async () => {
    const host = document.getElementById('inkframe-app-host');
    initInkframe({ context }); initInkframe({ context });
    expect(document.querySelectorAll('#inkframe-app-host')).toHaveLength(1); expect(document.getElementById('inkframe-app-host')).toBe(host);
    expect(document.querySelectorAll('#inkframe-nav-btn')).toHaveLength(1); expect(document.querySelectorAll('#inkframe-ext-menu-item')).toHaveLength(1);
    expect(document.getElementById('inkframe-floating-ball')).toBeNull();
    expect([...listeners.values()].every(set => set.size === 1)).toBe(true);
    document.getElementById('inkframe-nav-btn')!.click(); expect(uiState.open).toBe(true);
    document.getElementById('inkframe-nav-btn')!.click(); expect(uiState.open).toBe(false);
    document.getElementById('inkframe-ext-menu-item')!.click(); expect(uiState.open).toBe(true); closeSettings();
    settings.showFloatingBall = true; await nextTick(); expect(document.getElementById('inkframe-floating-ball')).not.toBeNull();
    document.getElementById('inkframe-floating-ball')!.click(); expect(uiState.open).toBe(true); closeSettings();
    settings.showFloatingBall = false; await nextTick(); expect(document.getElementById('inkframe-floating-ball')).toBeNull();
    const annotation = await draft(); enter();
    disposeInkframe(); expect(annotationSession.active).toBe(false); expect([...listeners.values()].every(set => set.size === 0)).toBe(true);
    expect(document.getElementById('inkframe-app-host')).toBeNull(); expect(document.getElementById('inkframe-nav-btn')).toBeNull();
    expect(document.getElementById('inkframe-ext-menu-item')).toBeNull(); expect(document.querySelector('.ink-floor-actions')).toBeNull();
    expect(document.querySelector('[data-inkframe-card-id]')).toBeNull();
    notifyFloorRefresh(); textRoot().append(document.createTextNode(''));
    await nextTick(); expect(document.querySelector('.ink-floor-actions')).toBeNull();
    initInkframe({ context }); expect(card(annotation)).not.toBeNull(); expect(llmRequests).toHaveLength(1); expect(imageRequests).toHaveLength(0);
  });
  it.each(['received-first', 'ended-first'] as const)('%s：两种宿主顺序均只在两信号到齐后写词一次，重绘/刷新不重复', async order => {
    settings.autoSelectOnAssistantMessage = true;
    emit('GENERATION_STARTED', 'normal', {}, false); const id = newAssistant('完整助手回复。');
    emit('MESSAGE_UPDATED', id); emit('CHARACTER_MESSAGE_RENDERED', id); expect(llmRequests).toHaveLength(0);
    if (order === 'received-first') emit('MESSAGE_RECEIVED', id); else emit('GENERATION_ENDED', context.chat!.length);
    expect(llmRequests).toHaveLength(0);
    if (order === 'received-first') emit('GENERATION_ENDED', context.chat!.length); else emit('MESSAGE_RECEIVED', id);
    await settled(); expect(llmRequests).toHaveLength(1);
    expect(getMessageBucket(context.chat![id]!)!.autoPlannedHash).toBe(hashMessageText(context.chat![id]!.mes));
    receive(order); emit('MESSAGE_RENDERED', id); emit('MESSAGE_SWIPED', id);
    emit('GENERATION_STARTED', 'normal', {}, false);
    context.chat![id] = { ...context.chat![id]! }; receive(order); await settled();
    saveSettings(context); disposeInkframe(); initInkframe({ context }); receive(order);
    expect(llmRequests).toHaveLength(1); expect(imageRequests).toHaveLength(0);
  });
  it('关闭自动连生会取消当前图片任务，迟到响应不写候选', async () => {
    settings.autoGenerateAfterPrompt = true;
    const late = deferred<Response>(); imageReply = () => late.promise;
    enter(); select('第一句。'); const pending = confirmAnnotationMode();
    await vi.waitFor(() => expect(imageRequests).toHaveLength(1));
    chatSettings.autoGenerateOverride = false;
    late.resolve(new Response(png)); await pending;
    expect(annotations()[0]!.candidates).toHaveLength(0); expect(uploads).toHaveLength(0);
    expect(runtimeEntries.size).toBe(0); expect(debugLogs.at(-1)!.status).toBe('cancelled');
  });
  it('可禁用界面挂载；首次初始化失败释放已注册资源，随后可正常初始化', () => {
    disposeInkframe();
    initInkframe({ context, autoMount: false });
    expect(document.getElementById('inkframe-app-host')).toBeNull();
    expect(document.getElementById('inkframe-nav-btn')).toBeNull();
    expect([...listeners.values()].every(set => set.size === 1)).toBe(true);
    disposeInkframe();
    const events = context.eventSource; context.eventSource = undefined;
    expect(() => initInkframe({ context })).toThrow('酒馆事件总线尚未就绪');
    expect(document.getElementById('inkframe-app-host')).toBeNull();
    expect(document.querySelector('.ink-floor-actions')).toBeNull();
    context.eventSource = events; initInkframe({ context });
    expect(document.querySelectorAll('#inkframe-app-host')).toHaveLength(1);
  });
  it('顶部导航回退与确认队列释放，dispose 后不遗留悬空确认', async () => {
    disposeInkframe();
    document.getElementById('top-settings-holder')!.id = 'top-bar'; initInkframe({ context });
    expect(document.getElementById('inkframe-nav-btn')!.parentElement!.id).toBe('top-bar');
    const confirm = useConfirm();
    const one = confirm.confirm('一个确认'), two = confirm.confirm('另一个确认');
    disposeInkframe(); expect(await Promise.all([one, two])).toEqual([false, false]);
  });
  it.each(['quiet', 'option-quiet', 'dry-run', 'impersonate', 'stopped', 'user', 'system', 'history', 'first-message'] as const)('跳过 %s，所有事件都不发付费请求', async kind => {
    settings.autoSelectOnAssistantMessage = true;
    emit('GENERATION_STARTED', kind === 'quiet' || kind === 'impersonate' ? kind : 'normal', { quiet: kind === 'option-quiet' }, kind === 'dry-run');
    if (kind !== 'history') {
      const id = newAssistant();
      if (kind === 'user') context.chat![id]!.is_user = true;
      if (kind === 'system') context.chat![id]!.is_system = true;
    }
    if (kind === 'stopped') emit('GENERATION_STOPPED');
    if (kind === 'first-message') { emit('MESSAGE_RECEIVED', 1, 'first_message'); emit('GENERATION_ENDED'); }
    else receive();
    await nextTick(); expect(llmRequests).toHaveLength(0); expect(imageRequests).toHaveLength(0);
  });
  it('流式中间渲染与用户中止后落地的部分回复均不触发', async () => {
    settings.autoSelectOnAssistantMessage = true; emit('GENERATION_STARTED', 'normal', {}, false);
    const id = newAssistant('半'); emit('MESSAGE_UPDATED', id); emit('MESSAGE_RENDERED', id); notifyFloorRefresh(id);
    expect(llmRequests).toHaveLength(0); emit('GENERATION_STOPPED'); receive('ended-first', id);
    expect(llmRequests).toHaveLength(0);
  });
  it('宿主中止路径先 ENDED 再 STOPPED：即使已有落地信号也不触发写词', async () => {
    settings.autoSelectOnAssistantMessage = true; emit('GENERATION_STARTED', 'normal'); newAssistant();
    emit('MESSAGE_RECEIVED', 1);
    emit('GENERATION_ENDED', 2); emit('GENERATION_STOPPED');
    await settled(); expect(llmRequests).toHaveLength(0); expect(imageRequests).toHaveLength(0);
  });
  it.each(['MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'MESSAGE_RENDERED'] as const)('%s 接受对象消息号，退出当前标注并按当前版本水合', async event => {
    const annotation = await draft(); enter();
    if (event === 'MESSAGE_SWIPED') { context.chat![0]!.swipe_id = 1; context.chat![0]!.mes = '另一个 swipe。'; }
    else context.chat![0]!.mes = '全新正文，旧句已删除。';
    emit(event, { messageId: 0 }); render(); emit(event, { messageId: 0 });
    expect(annotationSession.active).toBe(false);
    if (event === 'MESSAGE_SWIPED') expect(document.querySelector('[data-inkframe-card-id]')).toBeNull();
    else expect(card(annotation).parentElement!.classList.contains('ink-orphaned-zone')).toBe(true);
    expect(llmRequests).toHaveLength(1);
  });
  it('切 swipe 独立存储；删 swipe 0 正确重编号，活动标注退出且不补发请求', async () => {
    const old = await draft(); context.chat![0]!.swipe_id = 1; context.chat![0]!.mes = '新分支。'; render(); emit('MESSAGE_SWIPED', 0);
    const kept = await draft('新分支。'); expect(getMessageBucket(context.chat![0]!, '0')!.annotations[0]!.id).toBe(old.id);
    enter(); context.chat![0]!.swipe_id = 0;
    emit('MESSAGE_SWIPE_DELETED', { messageId: 0, swipeId: 0, newSwipeId: 0 }); await settled();
    expect(annotationSession.active).toBe(false); expect(annotations()[0]!.id).toBe(kept.id);
    expect(getMessageBucket(context.chat![0]!, '1')).toBeUndefined(); expect(card(kept)).not.toBeNull();
    expect(document.querySelector(`[data-inkframe-card-id="${old.id}"]`)).toBeNull(); expect(llmRequests).toHaveLength(2);
  });
  it('删楼清理超出 chat.length 的残留卡片与运行任务', async () => {
    context.chat!.push({ mes: '尾楼。' }); render(1); emit('MESSAGE_RENDERED', 1);
    const annotation = await draft('尾楼。', 1), late = deferred<Response>(); imageReply = () => late.promise;
    const pending = generateImageForAnnotation(1, '0', annotation.id); enter(1);
    context.chat!.pop(); emit('MESSAGE_DELETED', context.chat!.length);
    expect(annotationSession.active).toBe(false); expect(runtimeEntries.size).toBe(0);
    expect(floor(1).querySelector('[data-inkframe-card-id]')).toBeNull();
    late.resolve(new Response(png)); await pending; expect(uploads).toHaveLength(0); expect(annotation.candidates).toHaveLength(0);
  });
  it('切聊天取消任务并重载本聊开关，旧卡片与迟到 LLM 回复不进入新聊天', async () => {
    settings.autoSelectOnAssistantMessage = true; const late = deferred<Response>(); llmReply = () => late.promise;
    emit('GENERATION_STARTED', 'normal'); newAssistant(); receive();
    await vi.waitFor(() => expect(llmRequests).toHaveLength(1));
    // Like ST getContext(), replace the snapshot rather than mutate the old one.
    context = { ...context, chatId: 'chat-b', chat: [{ mes: '新聊天。' }], chatMetadata: { inkframe: { version: 1, characters: [], autoSelectOverride: false } } };
    document.getElementById('chat')!.replaceChildren(); render(); emit('CHAT_CHANGED');
    expect(runtimeEntries.size).toBe(0); expect(chatSettings.autoSelectOverride).toBe(false);
    late.resolve(json({ choices: [{ message: { content: '[{"quote":"新回复。","basePrompt":"late","characters":[]}]' } }] }));
    await vi.waitFor(() => expect(debugLogs[0]!.status).toBe('cancelled'));
    expect(annotations()).toHaveLength(0); expect(document.querySelector('[data-inkframe-card-id]')).toBeNull();
    receive(); expect(llmRequests).toHaveLength(1);
  });
  it.each(['cancel', 'edit', 'swipe'] as const)('%s 后迟到图片绝不上传或挂回，重复生图点击只发送一次', async action => {
    const annotation = await draft(), late = deferred<Response>(); imageReply = () => late.promise;
    const pending = generateImageForAnnotation(0, '0', annotation.id);
    await generateImageForAnnotation(0, '0', annotation.id); expect(imageRequests).toHaveLength(1);
    if (action === 'cancel') cancelAnnotationTask(0, '0', annotation.id);
    if (action === 'edit') { context.chat![0]!.mes = '编辑正文。'; render(); emit('MESSAGE_EDITED', 0); }
    if (action === 'swipe') { context.chat![0]!.swipe_id = 1; render(); emit('MESSAGE_SWIPED', 0); }
    late.resolve(new Response(png)); await pending;
    expect(uploads).toHaveLength(0); expect(annotation.candidates).toHaveLength(0); expect(runtimeEntries.size).toBe(0);
    expect(debugLogs.at(-1)!.status).toBe('cancelled');
  });
});

describe('M4.8 诊断记录、密钥边界与轻量 JSONL', () => {
  it('真实 LLM 原文含 think、生图 Payload/HTTP 错误均完整记录并脱敏，导出和 JSONL 不携带密钥或图片', async () => {
    const secrets = ['llm-private-secret', 'nai-private-secret', 'comfy-private-secret'];
    setSecret(llmSecretKey('llm-default'), secrets[0]!); setSecret(naiSecretKey('nai-official'), secrets[1]!); setSecret(comfySecretKey('comfy-default'), secrets[2]!);
    const normalReply = reply;
    reply = payload => normalReply(payload).replace('完整思考原文', `完整思考原文 ${secrets.join(' ')}`);
    const annotation = await draft(); await generateImageForAnnotation(0, '0', annotation.id);
    expect(llmRequests[0]!.proxy_password).toBe(secrets[0]);
    expect(debugLogs[0]!.llmDetail).toMatchObject({ model: 'independent', messages: llmRequests[0]!.messages, thinkContent: '完整思考原文 *** *** ***' });
    expect(debugLogs[0]!.llmDetail!.rawResponse).toContain('<think>'); expect(debugLogs[0]!.llmDetail!.parsedDraft).toHaveLength(1);
    expect(debugLogs[1]!.imageDetail!.payload).toEqual(imageRequests[0]!.payload);
    imageReply = () => new Response(`remote failure: ${secrets.join(' ')}; Authorization: Bearer ${secrets[1]}`, { status: 502 });
    await generateImageForAnnotation(0, '0', annotation.id);
    expect(debugLogs.at(-1)).toMatchObject({ status: 'error', httpStatus: 502, imageDetail: { errorRaw: expect.stringContaining('remote failure:') } });
    const logs = exportDebugLogs(), config = exportSettings();
    for (const secret of secrets) { expect(logs).not.toContain(secret); expect(config).not.toContain(secret); expect(savedJsonl).not.toContain(secret); }
    expect(logs).toContain('***'); expect(logs).toContain('parameters'); expect(config).not.toContain('inkframe_secrets_v1');
    expect(savedJsonl).toContain('user/images/Inkframe/1.png'); expect(savedJsonl).not.toContain(encoded); expect(savedJsonl).not.toMatch(/data:image|b64_json|"bytes"/);
    expect(savedJsonl.split('\n').map(line => JSON.parse(line))).toHaveLength(2);
    expect(context.chat![0]!.mes).toBe(initialText);
  });
});

describe('M4 终审边界回归守卫', () => {
  it('流式回复中途报错（streamingProcessor.isStopped）即使发出 ENDED 与 MESSAGE_RECEIVED 也不触发自动选句', async () => {
    settings.autoSelectOnAssistantMessage = true;
    emit('GENERATION_STARTED', 'normal');
    context.chat!.push({ mes: '半截流式片段', is_user: false, swipe_id: 0 });
    context.streamingProcessor = { isStopped: true, isFinished: false, abortController: { signal: { aborted: true } } };
    emit('GENERATION_ENDED');
    emit('MESSAGE_RECEIVED', context.chat!.length - 1, 'normal');
    await Promise.resolve(); await Promise.resolve();
    expect(llmRequests).toHaveLength(0);
    context.streamingProcessor = null;
  });
  it('主回复进行期间并发触发 quiet 生成不会清空主回复门控，主回复落地正常触发一次选句', async () => {
    settings.autoSelectOnAssistantMessage = true;
    emit('GENERATION_STARTED', 'normal');
    emit('GENERATION_STARTED', 'quiet', { quiet: true }, false);
    newAssistant('正常回复。');
    receive();
    await vi.waitFor(() => expect(llmRequests).toHaveLength(1));
  });
  it('切 swipe 后再切回原 swipe、或编辑后再改回原文，均不会复活旧在途生图任务', async () => {
    const annotation = await draft(), late = deferred<Response>(); imageReply = () => late.promise;
    const pending = generateImageForAnnotation(0, '0', annotation.id);
    context.chat![0]!.swipe_id = 1; emit('MESSAGE_SWIPED', 0);
    context.chat![0]!.swipe_id = 0; emit('MESSAGE_SWIPED', 0);
    late.resolve(new Response(png)); await pending;
    expect(uploads).toHaveLength(0); expect(annotation.candidates).toHaveLength(0);
  });
  it('删除中间楼层（ST 传入新 chat.length）会取消前移楼层的任务并退出标注模式', async () => {
    context.chat!.push({ mes: '一楼。' }, { mes: '二楼。' }, { mes: '三楼。' });
    render(1); render(2); render(3);
    emit('MESSAGE_RENDERED', 1); emit('MESSAGE_RENDERED', 2); emit('MESSAGE_RENDERED', 3);
    const annotation = await draft('二楼。', 2), late = deferred<Response>(); imageReply = () => late.promise;
    const pending = generateImageForAnnotation(2, '0', annotation.id); enter(2);
    // Simulate ST deleting message 1: chat.length drops from 4 to 3, ST emits MESSAGE_DELETED(3)
    context.chat!.splice(1, 1);
    emit('MESSAGE_DELETED', context.chat!.length);
    expect(annotationSession.active).toBe(false);
    expect(runtimeEntries.size).toBe(0);
    late.resolve(new Response(png)); await pending;
    expect(uploads).toHaveLength(0);
  });
  it('自动选句在途时关闭再重新开启开关，关闭前的迟到回复不会落卡或触发自动生图', async () => {
    settings.autoSelectOnAssistantMessage = true;
    settings.autoGenerateAfterPrompt = true;
    const late = deferred<Response>(); llmReply = () => late.promise;
    emit('GENERATION_STARTED', 'normal'); newAssistant('迟到自动选句正文。'); receive();
    await vi.waitFor(() => expect(llmRequests).toHaveLength(1));
    settings.autoSelectOnAssistantMessage = false;
    settings.autoSelectOnAssistantMessage = true;
    late.resolve(json({ choices: [{ message: { content: '[{"quote":"迟到自动选句正文。","basePrompt":"late","characters":[]}]' } }] }));
    await vi.waitFor(() => expect(debugLogs[0]!.status).toBe('cancelled'));
    expect(annotations(context.chat!.length - 1)).toHaveLength(0);
    expect(imageRequests).toHaveLength(0);
  });
  it('disposeInkframe 卸载后彻底移除 #inkframe-host-styles', () => {
    expect(document.getElementById('inkframe-host-styles')).not.toBeNull();
    disposeInkframe();
    expect(document.getElementById('inkframe-host-styles')).toBeNull();
  });
});
