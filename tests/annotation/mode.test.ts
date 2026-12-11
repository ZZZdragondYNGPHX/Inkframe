import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAnchor, resolveAnchor } from '../../src/core/anchor';
import type { SentenceAnnotation } from '../../src/core/types';
import { addAnnotation } from '../../src/st/storage';
import type { STContext, STMessage } from '../../src/st/types';
import type { AnnotationModeCallbacks } from '../../src/annotation/types';
import { addSelectionRange, annotationSession, clearPendingSelections, confirmAnnotationMode, enterAnnotationMode,
  exitAnnotationMode, removePendingSelection } from '../../src/annotation/mode';

let context: STContext, message: STMessage, root: HTMLElement, callbacks: AnnotationModeCallbacks;
const token = (index: number) => root.querySelector<HTMLElement>(`[data-ink-tok="${index}"]`)!;
const tokens = () => [...root.querySelectorAll<HTMLElement>('.ink-token')];
const indexAt = (offset: number) => Number(tokens().find(element => Number(element.dataset.inkStart) <= offset && Number(element.dataset.inkEnd) > offset)!.dataset.inkTok);
function saved(start: number, end: number, fullText = root.textContent!, id: string = crypto.randomUUID()): SentenceAnnotation {
  const annotation: SentenceAnnotation = { id, source: 'manual', createdAt: 0, anchor: createAnchor(fullText, start, end),
    draft: { profileId: 'nai-5', sizePreset: 'portrait', basePrompt: 'scene', characters: [] }, candidates: [], selectedCandidateId: null };
  addAnnotation(message, annotation); return annotation;
}
function mouse(element: EventTarget, type: string, button = 0): MouseEvent {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, button }); element.dispatchEvent(event); return event;
}
function touch(element: EventTarget, type: string, x = 20, y = 20, identifier = 1): Event {
  const point = { identifier, clientX: x, clientY: y };
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperties(event, { touches: { value: type === 'touchend' || type === 'touchcancel' ? [] : [point] }, changedTouches: { value: [point] } });
  element.dispatchEvent(event); return event;
}
function tap(index: number) { touch(token(index), 'touchstart'); return touch(token(index), 'touchend'); }
function enter(inputMode: 'desktop' | 'mobile' = 'desktop', rangeMode = false) {
  enterAnnotationMode(0, root, callbacks, { inputMode, rangeMode });
}
beforeEach(() => {
  message = { mes: '第一句。第二句。第三句。', swipe_id: 0 };
  context = { chatId: 'chat-a', chat: [message], extensionSettings: {} };
  Object.assign(window, { SillyTavern: { getContext: () => context } });
  document.body.innerHTML = '<div class="mes"><div class="mes_text">第一句。第二句。第三句。</div></div>';
  root = document.querySelector('.mes_text')!;
  callbacks = { onConfirm: vi.fn(), onSelectExisting: vi.fn(), onNotice: vi.fn() };
});
afterEach(() => { exitAnnotationMode(); vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ''; });

describe('无损分词、锚点与标注生命周期', () => {
  it('块级正文坐标贯通第二段选句、持久锚点与复进高亮，并透传进入时的正文版本', async () => {
    message.mes = '甲。\n\n乙。'; root.innerHTML = '<p>甲。</p>\n<p>乙。</p>';
    const originalHtml = root.outerHTML, secondText = root.querySelectorAll('p')[1]!.firstChild;
    enter();
    expect(tokens().map(element => [Number(element.dataset.inkStart), Number(element.dataset.inkEnd)])).toEqual([[0, 1], [1, 2], [4, 5], [5, 6]]);
    const selected = addSelectionRange(2, 3)!;
    expect(selected).toMatchObject({ start: 4, end: 6, preview: '乙。', anchor: { paragraphIndex: 1, prefix: '甲。\n\n' } });
    expect(resolveAnchor(message.mes, selected.anchor)).toEqual({ status: 'exact', start: 4, end: 6, paragraphIndex: 1 });
    message.mes = '修改后的正文'; await confirmAnnotationMode();
    expect(callbacks.onConfirm).toHaveBeenCalledWith(expect.objectContaining({ expectedMessageText: '甲。\n\n乙。' }));
    expect(root.outerHTML).toBe(originalHtml); expect(root.querySelectorAll('p')[1]!.firstChild).toBe(secondText);
    message.mes = '甲。\n\n乙。'; const annotation = saved(4, 6, message.mes, selected.id);
    enter(); expect(root.querySelectorAll('.ink-highlight-saved')).toHaveLength(2);
    expect(token(2).dataset.inkAnnId).toBe(annotation.id); expect(addSelectionRange(2, 3)).toBeUndefined();
  });
  it('br 和段间换行占据正文偏移，无标点的块级文本在手机上仍分句', () => {
    message.mes = '甲\n乙\n\n丙'; root.innerHTML = '<p>甲<br><em>乙</em></p><p>丙</p>';
    enter('mobile');
    expect(tokens().map(element => Number(element.dataset.inkStart))).toEqual([0, 2, 5]);
    expect(tokens().map(element => element.dataset.inkSent)).toEqual(['0', '1', '2']);
    tap(1); expect(annotationSession.selections[0]).toMatchObject({ start: 2, end: 3, preview: '乙' });
    expect(resolveAnchor(message.mes, annotationSession.selections[0]!.anchor)).toMatchObject({ status: 'exact', start: 2, end: 3, paragraphIndex: 0 });
    clearPendingSelections(); addSelectionRange(0, 2);
    expect(annotationSession.selections[0]!.preview).toBe(message.mes);
  });
  it('已存标注优先解析 DOM 正文，DOM 失锚时使用消息正文回退', () => {
    message.mes = '原始正文'; root.innerHTML = '<p>甲。</p><p>乙。</p>';
    const domAnnotation = saved(4, 6, '甲。\n\n乙。');
    enter(); expect(token(2).dataset.inkAnnId).toBe(domAnnotation.id);
    exitAnnotationMode(); root.textContent = '丙。乙。'; message.mes = '甲。乙。';
    const fallbackAnnotation = saved(2, 4, message.mes);
    expect(resolveAnchor(root.textContent!, fallbackAnnotation.anchor)).toEqual({ status: 'orphaned' });
    enter(); expect(token(2).dataset.inkAnnId).toBe(fallbackAnnotation.id);
  });
  it('只包装正文文本，保留富文本、原始 Text 节点与空白，排除插件节点', () => {
    root.innerHTML = '  Hello <em>world</em>！<br>中日한。<span data-inkframe-ignore>忽略</span><div class="ink-floor-card-host">card</div><div class="ink-orphaned-zone">orphan</div>\n尾句。';
    root.setAttribute('style', 'color: red; user-select: text;');
    const html = root.outerHTML, nodes = [...root.childNodes], nested = root.querySelector('em')!.firstChild;
    const originalMes = message.mes;
    enter();
    expect(root.classList.contains('ink-annotating')).toBe(true); expect(root.style.userSelect).toBe('none');
    expect(tokens().map(element => element.textContent).join('')).toBe('  Hello world！中日한。\n尾句。');
    expect(root.querySelector('[data-inkframe-ignore] .ink-token')).toBeNull(); expect(root.querySelector('.ink-floor-card-host .ink-token')).toBeNull();
    expect(root.querySelector('.ink-orphaned-zone .ink-token')).toBeNull();
    expect(tokens().filter(element => element.textContent === 'Hello')).toHaveLength(1);
    expect(tokens().filter(element => element.textContent === '中')).toHaveLength(1);
    expect(tokens().map(element => element.dataset.inkSent)).toContain('2');
    exitAnnotationMode();
    expect(root.outerHTML).toBe(html); expect([...root.childNodes]).toEqual(nodes); expect(root.querySelector('em')!.firstChild).toBe(nested);
    expect(message.mes).toBe(originalMes); expect(annotationSession.active).toBe(false);
  });
  it('重叠待选片段合并，空白和非法范围忽略，删除/清空同步清除高亮', () => {
    root.textContent = '  第一段。第二段。'; enter();
    expect(addSelectionRange(0, 0)).toBeUndefined(); expect(addSelectionRange(-1, 2)).toBeUndefined();
    expect(addSelectionRange(0.5, 2)).toBeUndefined(); expect(addSelectionRange(0, 500)).toBeUndefined();
    addSelectionRange(1, 2); addSelectionRange(2, 4);
    expect(annotationSession.selections).toHaveLength(1); expect(annotationSession.selections[0]!.preview).toBe('第一段。');
    expect(root.querySelectorAll('.ink-highlight-pending')).toHaveLength(4);
    removePendingSelection(annotationSession.selections[0]!.id); expect(annotationSession.selections).toHaveLength(0);
    expect(root.querySelector('.ink-highlight-pending')).toBeNull();
    addSelectionRange(1, 3); annotationSession.rangeAnchorToken = 1; clearPendingSelections();
    expect(annotationSession.rangeAnchorToken).toBeNull(); expect(root.querySelector('.ink-highlight-pending')).toBeNull();
  });
  it('重复原句使用 prefix/suffix/occurrenceIndex 精确区分，确认回调前已还原 DOM', async () => {
    root.textContent = '同一句。同一句。'; const originalNode = root.firstChild, originalHtml = root.outerHTML;
    callbacks.onConfirm = vi.fn((payload: Parameters<AnnotationModeCallbacks['onConfirm']>[0]) => {
      expect(root.outerHTML).toBe(originalHtml); expect(root.firstChild).toBe(originalNode); expect(annotationSession.active).toBe(false);
      expect(payload.selections.map(selection => selection.anchor.occurrenceIndex)).toEqual([0, 1]);
      expect(payload.selections[0]!.anchor.suffix).toBe('同一句。'); expect(payload.selections[1]!.anchor.prefix).toBe('同一句。');
    });
    enter(); addSelectionRange(0, 3); addSelectionRange(4, 7); await confirmAnnotationMode();
    expect(callbacks.onConfirm).toHaveBeenCalledOnce(); expect(callbacks.onConfirm).toHaveBeenCalledWith(expect.objectContaining({ chatId: 'chat-a', messageId: 0, swipeId: '0' }));
    expect(message.mes).toBe('第一句。第二句。第三句。');
  });
  it('已保存标注锁定，禁止任何交叉重叠，点击已有标注回调', () => {
    const annotation = saved(0, 4); enter();
    expect(root.querySelectorAll('.ink-highlight-saved')).toHaveLength(4);
    expect(token(0).dataset.inkAnnId).toBe(annotation.id);
    expect(addSelectionRange(2, 5)).toBeUndefined(); expect(annotationSession.selections).toHaveLength(0);
    expect(callbacks.onNotice).toHaveBeenCalledOnce(); mouse(token(0), 'mousedown'); mouse(document, 'mouseup'); mouse(token(0), 'click');
    expect(callbacks.onSelectExisting).toHaveBeenCalledWith(annotation.id);
    addSelectionRange(4, 7); expect(annotationSession.selections[0]!.preview).toBe('第二句。');
  });
  it('同一楼层复进可以追加，已保存范围保留，别的 swipe 不锁当前文本', async () => {
    callbacks.onConfirm = vi.fn(payload => { for (const selection of payload.selections) saved(selection.start, selection.end, root.textContent!, selection.id); });
    enter(); addSelectionRange(0, 3); await confirmAnnotationMode();
    enter(); expect(root.querySelectorAll('.ink-highlight-saved')).toHaveLength(4); expect(annotationSession.selections).toHaveLength(0);
    addSelectionRange(4, 7); await confirmAnnotationMode();
    enter(); expect(root.querySelectorAll('.ink-highlight-saved')).toHaveLength(8);
    exitAnnotationMode(); message.swipe_id = 1; enter(); expect(root.querySelector('.ink-highlight-saved')).toBeNull();
  });
  it('新楼进入前退出旧楼；Esc 丢弃待选，完全还原并清理 document 监听', () => {
    const firstNode = root.firstChild, firstHtml = root.outerHTML; enter(); addSelectionRange(0, 2);
    const second = document.createElement('div'); second.className = 'mes_text'; second.textContent = '另一楼。'; document.body.append(second);
    context.chat!.push({ mes: '另一楼。' }); const secondNode = second.firstChild;
    enterAnnotationMode(1, second, callbacks, { inputMode: 'desktop' });
    expect(root.outerHTML).toBe(firstHtml); expect(root.firstChild).toBe(firstNode); expect(second.classList.contains('ink-annotating')).toBe(true);
    addSelectionRange(0, 1);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, isComposing: true })); expect(annotationSession.active).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(annotationSession.active).toBe(false); expect(annotationSession.messageId).toBeNull(); expect(annotationSession.selections).toEqual([]);
    expect(second.firstChild).toBe(secondNode); expect(second.querySelector('.ink-token')).toBeNull(); expect(callbacks.onConfirm).not.toHaveBeenCalled();
    expect(mouse(document, 'mouseup').defaultPrevented).toBe(false);
    exitAnnotationMode(); expect(second.firstChild).toBe(secondNode);
  });
  it('确认空队列不发请求，旧聊天或 swipe 的入口不启动会话', async () => {
    enter(); await confirmAnnotationMode(); expect(callbacks.onConfirm).not.toHaveBeenCalled();
    enterAnnotationMode(0, root, callbacks, { chatId: 'other' }); expect(annotationSession.active).toBe(false);
    enterAnnotationMode(0, root, callbacks, { swipeId: '2' }); expect(annotationSession.active).toBe(false);
  });
});

describe('桌面荧光笔拖选', () => {
  it('仅左键拖动，实时高亮，document 松手提交，反向拖选正确', () => {
    enter(); mouse(token(0), 'mousedown', 2); mouse(token(3), 'mouseover'); mouse(document, 'mouseup');
    expect(annotationSession.selections).toHaveLength(0);
    expect(mouse(token(6), 'mousedown').defaultPrevented).toBe(true); mouse(token(4), 'mouseover');
    expect(root.querySelectorAll('.ink-highlight-pending')).toHaveLength(3); expect(annotationSession.selections).toHaveLength(0);
    mouse(document, 'mouseup'); expect(annotationSession.selections[0]!.preview).toBe('第二句');
    mouse(token(3), 'mousedown'); mouse(token(0), 'mousemove'); mouse(document, 'mouseup');
    expect(annotationSession.selections.map(selection => selection.preview)).toEqual(['第一句。', '第二句']);
  });
});

describe('手机点选、长按与原生滚动', () => {
  it('单击选整句，相邻句点选自动合并，不相邻仍是两片段', () => {
    enter('mobile'); expect(tap(1).defaultPrevented).toBe(true);
    expect(annotationSession.selections[0]!.preview).toBe('第一句。'); tap(9);
    expect(annotationSession.selections).toHaveLength(2); tap(5);
    expect(annotationSession.selections).toHaveLength(1); expect(annotationSession.selections[0]!.preview).toBe('第一句。第二句。第三句。');
  });
  it('contextmenu/selectstart 被拦截，退出后恢复；位移超过 10px 保留原生滚动且不选句', () => {
    vi.useFakeTimers(); enter('mobile');
    for (const type of ['contextmenu', 'selectstart']) {
      const event = new Event(type, { bubbles: true, cancelable: true }); token(0).dispatchEvent(event); expect(event.defaultPrevented).toBe(true);
    }
    expect(touch(token(0), 'touchstart').defaultPrevented).toBe(false);
    expect(touch(token(0), 'touchmove', 20, 31).defaultPrevented).toBe(false); vi.advanceTimersByTime(250);
    expect(touch(token(0), 'touchend', 20, 31).defaultPrevented).toBe(false);
    expect(annotationSession.selections).toHaveLength(0); expect(annotationSession.rangeAnchorToken).toBeNull();
    exitAnnotationMode();
    for (const type of ['contextmenu', 'selectstart']) {
      const event = new Event(type, { bubbles: true, cancelable: true }); root.dispatchEvent(event); expect(event.defaultPrevented).toBe(false);
    }
  });
  it('长按 200ms 设置起点并轻震，第二次点击结束词精确划选子句', () => {
    vi.useFakeTimers(); const vibrate = vi.fn(); Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate });
    enter('mobile'); touch(token(1), 'touchstart'); vi.advanceTimersByTime(199); expect(annotationSession.rangeAnchorToken).toBeNull();
    vi.advanceTimersByTime(1); expect(annotationSession.rangeAnchorToken).toBe(1); expect(vibrate).toHaveBeenCalledWith(15);
    touch(token(1), 'touchend'); expect(annotationSession.selections).toHaveLength(0);
    tap(2); expect(annotationSession.selections[0]!.preview).toBe('一句'); expect(annotationSession.rangeAnchorToken).toBeNull();
    expect(annotationSession.selections[0]!.anchor.exact).toBe('一句');
  });
  it('首尾点选模式支持反向划子句，取消触摸和退出清理长按定时器', () => {
    vi.useFakeTimers(); enter('mobile', true);
    tap(2); expect(annotationSession.rangeAnchorToken).toBe(2); expect(annotationSession.selections).toHaveLength(0);
    tap(0); expect(annotationSession.selections[0]!.preview).toBe('第一句');
    touch(token(5), 'touchstart'); touch(token(5), 'touchcancel'); vi.advanceTimersByTime(250);
    expect(annotationSession.rangeAnchorToken).toBeNull(); expect(annotationSession.selections).toHaveLength(1);
    touch(token(5), 'touchstart'); exitAnnotationMode(); vi.advanceTimersByTime(250); expect(annotationSession.active).toBe(false);
    expect(annotationSession.rangeAnchorToken).toBeNull();
  });
  it('手机已有标注点击定位，禁止点选扩展越过已保存区间', () => {
    const annotation = saved(4, 8); enter('mobile'); tap(indexAt(5)); expect(callbacks.onSelectExisting).toHaveBeenCalledWith(annotation.id);
    expect(annotationSession.selections).toHaveLength(0); tap(indexAt(0)); expect(annotationSession.selections).toHaveLength(1);
    expect(addSelectionRange(2, 8)).toBeUndefined(); expect(callbacks.onNotice).toHaveBeenCalled();
    expect(annotationSession.selections[0]!.preview).toBe('第一句。');
  });
});
