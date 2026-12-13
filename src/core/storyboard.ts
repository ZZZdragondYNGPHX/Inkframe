import { clampComicOverlay, type ComicPagePlan } from './comicPlan';
import { isServerImagePath } from '../st/files';
import type {
  ImageDimensions, SentenceAnnotation, SizePreset, StoryboardOverlay, StoryboardPage, StoryboardPanel,
  StoryboardReadingOrder, StoryboardTemplateId,
} from './types';

interface Rect { x: number; y: number; w: number; h: number }
export interface StoryboardLayout {
  canvasWidth: number;
  canvasHeight: number;
  gutter: number;
  margin: number;
  /** Page pixels, in reading order. index always refers to page.panels[index]. */
  rects: Array<Rect & { index: number }>;
}

// Template rectangles are fractions of the base sheet, including its margins.
const templates = {
  'ln-spread': { width: 1200, height: 1600, margin: 60, rects: [
    { x: .05, y: 60 / 1600, w: .9, h: 1260 / 1600 },
  ] },
  'duet-split': { width: 1200, height: 1600, margin: 60, rects: [
    { x: .05, y: 60 / 1600, w: .44, h: 1480 / 1600 },
    { x: .51, y: 60 / 1600, w: .44, h: 1480 / 1600 },
  ] },
  'hero-inset': { width: 1200, height: 1680, margin: 60, rects: [
    { x: .05, y: 60 / 1680, w: .9, h: 960 / 1680 },
    { x: .05, y: 1044 / 1680, w: .44, h: 576 / 1680 },
    { x: .51, y: 1044 / 1680, w: .44, h: 576 / 1680 },
  ] },
  'comic-triptych': { width: 1200, height: 1680, margin: 60, rects: [
    { x: .05, y: 60 / 1680, w: .44, h: 576 / 1680 },
    { x: .51, y: 60 / 1680, w: .44, h: 576 / 1680 },
    { x: .05, y: 660 / 1680, w: .9, h: 960 / 1680 },
  ] },
  'comic-quad': { width: 1200, height: 1800, margin: 60, rects: [
    { x: .05, y: 60 / 1800, w: .9, h: 480 / 1800 },
    { x: .05, y: 564 / 1800, w: .44, h: 576 / 1800 },
    { x: .51, y: 564 / 1800, w: .44, h: 576 / 1800 },
    { x: .05, y: 1164 / 1800, w: .9, h: 576 / 1800 },
  ] },
  'four-koma': { width: 960, height: 2400, margin: 48, rects: Array.from({ length: 4 }, (_, i) =>
    ({ x: .05, y: (48 + 582 * i) / 2400, w: .9, h: 558 / 2400 })) },
};

export function getStoryboardLayout(template: StoryboardTemplateId, readingOrder: StoryboardReadingOrder = 'ltr',
  panelCount?: number): StoryboardLayout {
  const { width, height, margin, rects } = templates[template];
  const count = panelCount ?? rects.length, gutter = 24;
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError('分镜画格数量无效');
  const frames = rects.map(r => ({
    x: Math.round(r.x * width), y: Math.round(r.y * height),
    w: Math.round(r.w * width), h: Math.round(r.h * height),
  }));
  const result: StoryboardLayout = { canvasWidth: width, canvasHeight: height, margin, gutter, rects: [] };
  for (let index = 0; index < count; index++) {
    const slot = index % frames.length;
    const r = { ...frames[slot]! };
    if (template === 'four-koma' && index >= frames.length) {
      r.y = margin + index * (r.h + gutter);
      result.canvasHeight = r.y + r.h + margin;
    } else {
      const sheet = Math.floor(index / frames.length);
      r.y += sheet * height;
      result.canvasHeight = (sheet + 1) * height;
      if (r.w < width - 2 * margin) {
        const right = r.x > margin;
        if (!right && index + 1 === count) r.w = width - 2 * margin;
        else if (readingOrder === 'vertical') {
          r.h = (r.h - gutter) / 2;
          if (right) r.y += r.h + gutter;
          r.x = margin;
          r.w = width - 2 * margin;
        } else if (readingOrder === 'rtl') r.x = width - r.x - r.w;
      }
    }
    result.rects.push({ index, ...r });
  }
  return result;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const unit = (value: number, fallback = .5) => Number.isFinite(value) ? clamp(value, 0, 1) : fallback;

/** Destination rectangle relative to the panel's top left, in page pixels. */
export function computeCropTransform(imgW: number, imgH: number, panelW: number, panelH: number,
  crop: StoryboardPanel['crop']) {
  if (![imgW, imgH, panelW, panelH].every(n => Number.isFinite(n) && n > 0)) throw new RangeError('图片或画格尺寸无效');
  const zoom = Number.isFinite(crop.zoom) ? Math.max(1, crop.zoom) : 1;
  const scale = Math.max(panelW / imgW, panelH / imgH) * zoom;
  const width = Math.max(panelW, imgW * scale), height = Math.max(panelH, imgH * scale);
  const x = clamp(panelW / 2 - unit(crop.cx) * width, panelW - width, 0);
  const y = clamp(panelH / 2 - unit(crop.cy) * height, panelH - height, 0);
  return { x, y, width, height, scale };
}

const newId = () => crypto.getRandomValues(new Uint32Array(4)).join('-');
function initialOverlays(quote: string | undefined, template: StoryboardTemplateId): StoryboardOverlay[] {
  const text = quote?.trim();
  if (!text) return [];
  const speech = /(?:^|[：:]\s*)(?:“[\s\S]+”|「[\s\S]+」|『[\s\S]+』|"[\s\S]+"|‘[\s\S]+’|'[\s\S]+')[。！？!?…]*$/u.test(text);
  const id = newId();
  if (speech) return [{ id, style: 'speech', text, x: .36, y: .21, maxWidth: .66, tailX: .46, tailY: .43 }];
  if (template === 'ln-spread') return [{ id, style: 'caption', text, x: .5, y: .95, maxWidth: .9 }];
  return [{ id, style: 'narration', text, x: .58, y: .84, maxWidth: .76 }];
}

// Preserve known aspect ratios so a synchronous preview can match the decoded PNG crop.
export function storyboardImageSize(image?: Partial<ImageDimensions>): ImageDimensions | undefined {
  const { width, height } = image ?? {};
  if (width && height && Number.isSafeInteger(width) && Number.isSafeInteger(height) && width > 0 && height > 0) {
    return { width, height };
  }
}

function makePage(template: StoryboardTemplateId, panels: StoryboardPanel[], title?: string,
  readingOrder: StoryboardReadingOrder = 'ltr'): StoryboardPage {
  const now = Date.now();
  return { id: newId(), template, panels, title: title?.trim() || '分镜页', readingOrder, createdAt: now, updatedAt: now };
}

export function recommendedPanelSizePreset(template: StoryboardTemplateId, panelIndex: number,
  readingOrder?: StoryboardReadingOrder): Exclude<SizePreset, 'custom'> {
  const frame = getStoryboardLayout(template, readingOrder).rects[panelIndex];
  if (!frame) throw new RangeError('分镜画格索引无效');
  return frame.w / frame.h >= 1.15 ? 'landscape' : frame.h / frame.w >= 1.15 ? 'portrait' : 'square';
}

export function createStoryboardFromComicPlan(plan: ComicPagePlan, bindings: ReadonlyArray<{
  annotationId: string; candidateId?: string; imagePath?: string; imageSize?: ImageDimensions; quote?: string;
}>): StoryboardPage {
  if (bindings.length !== plan.panels.length || bindings.length !== templates[plan.template].rects.length) {
    throw new Error('分镜画格、标注与模板数量不一致');
  }
  const panels = plan.panels.map((panel, i) => {
    const binding = bindings[i]!;
    return { ...binding, id: newId(), quote: binding.quote ?? panel.quote, imageSize: storyboardImageSize(binding.imageSize),
      crop: { cx: .5, cy: .5, zoom: 1 },
      overlays: panel.overlays.map(overlay => ({ ...clampComicOverlay(overlay), id: newId() })) };
  });
  return makePage(plan.template, panels, plan.title, plan.readingOrder);
}

export interface SingleImageStoryboardOptions {
  title?: string;
  imagePath: string;
  imageSize?: ImageDimensions;
  quote?: string;
  annotationId?: string;
  candidateId?: string;
  template?: StoryboardTemplateId;
  sentences?: string[];
}

export function createStoryboardFromSingleImage(options: SingleImageStoryboardOptions): StoryboardPage {
  const sentences = options.sentences?.map(s => s.trim()).filter(Boolean);
  const { imagePath, annotationId, candidateId } = options;
  const template = options.template ?? (sentences?.length === 2 ? 'duet-split' : (sentences?.length ?? 0) >= 4 ? 'four-koma' : 'hero-inset');
  const count = templates[template].rects.length;
  const crops = [
    { cx: .36, cy: .58, zoom: 1.85 }, { cx: .56, cy: .32, zoom: 1.45 },
    { cx: .68, cy: .42, zoom: 1.2 }, { cx: .5, cy: .5, zoom: 1 },
  ];
  const panels = Array.from({ length: count }, (_, i) => {
    const last = i === count - 1;
    const quote = sentences?.length ? (last ? sentences.slice(i).join(' ') : sentences[i]) : last ? options.quote : undefined;
    return { id: newId(), imagePath, imageSize: storyboardImageSize(options.imageSize),
      annotationId, candidateId, quote, crop: crops[last ? 3 : i]!,
      overlays: initialOverlays(quote, template) };
  });
  return makePage(template, panels, options.title);
}

export function createStoryboardFromAnnotations(annotations: readonly SentenceAnnotation[], options: {
  title?: string; template?: StoryboardTemplateId; readingOrder?: StoryboardReadingOrder;
} = {}): StoryboardPage {
  const panels: StoryboardPanel[] = [];
  for (const a of annotations) {
    if (a.manuallyHidden || !a.candidates.length) continue;
    const chosen = a.candidates.find(c => c.id === a.selectedCandidateId) ??
      a.candidates.reduce((latest, c) => c.createdAt >= latest.createdAt ? c : latest);
    if (!chosen?.path) continue;
    panels.push({ id: newId(), annotationId: a.id, candidateId: chosen.id, imagePath: chosen.path, imageSize: storyboardImageSize(chosen),
      quote: chosen.quoteSnapshot ?? a.anchor.exact, crop: { cx: .5, cy: .5, zoom: 1 }, overlays: [] });
  }
  const template = options.template ?? (panels.length <= 1 ? 'ln-spread' : panels.length === 2 ? 'duet-split' :
    panels.length === 3 ? 'hero-inset' : 'four-koma');
  for (const panel of panels) panel.overlays = initialOverlays(panel.quote, template);
  return makePage(template, panels, options.title, options.readingOrder);
}

/** Width in em. ASCII runs prefer word boundaries, CJK and long tokens break at grapheme boundaries. */
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const charWidth = (s: string) => /^[\x20-\x7e]$/.test(s) ? .56 : 1;
function lineWidth(text: string): number {
  let width = 0;
  for (const { segment } of graphemes.segment(text)) width += charWidth(segment);
  return width;
}
export function wrapStoryboardText(text: string, maxCharsPerLine: number, maxLines = 6): string[] {
  const limit = Math.max(1, Math.floor(maxCharsPerLine) || 1);
  const rows = clamp(Math.floor(maxLines) || 1, 1, 12);
  const lines: string[] = [];
  let line = '', width = 0;
  const flush = () => { lines.push(line.trimEnd()); line = ''; width = 0; };
  const clean = text.trim();
  for (const { segment, index } of graphemes.segment(clean)) {
    if (/^[\r\n]/.test(segment)) flush();
    else {
      const space = /^\s$/u.test(segment);
      if (/^[\w]$/.test(segment) && /\s$/.test(line)) {
        const word = clean.slice(index, index + Math.ceil(limit / .56) + 1).match(/^[\w'-]+/)?.[0] ?? '';
        if (width + word.length * .56 > limit) flush();
      }
      if (width + charWidth(segment) > limit && line) flush();
      if (!space || line) { line += space ? ' ' : segment; width += charWidth(segment); }
    }
    if (lines.length >= rows) {
      const last = Array.from(graphemes.segment(lines[rows - 1]!), g => g.segment);
      while (last.length && lineWidth(last.join('')) + 1 > limit) last.pop();
      lines[rows - 1] = last.join('').trimEnd() + '…';
      return lines;
    }
  }
  if (line) flush();
  return lines;
}

export function escapeMarkup(text: string): string {
  return text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]/gu, '\uFFFD')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function isInlineRaster(url: string): boolean {
  return /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(url);
}

export interface StoryboardRenderOptions {
  theme?: 'paper' | 'ink';
  highlightPanelIndex?: number;
  /** Natural image sizes keyed by imagePath. Without dimensions, SVG delegates cover to the browser. */
  imageSizes?: Readonly<Record<string, ImageDimensions>>;
}

const font = '"Noto Serif CJK SC", "Songti SC", serif';
const palettes = {
  ink: { paper: '#191b20', border: '#c5b598', empty: '#2e3138', ink: '#f6ead6', accent: '#e0aa7d' },
  paper: { paper: '#f9f4e9', border: '#403730', empty: '#e2daca', ink: '#302822', accent: '#a14a33' },
};
const darkInk = '#26201d', lightPaper = '#fffaf0';
const frameRadius = 14;

function layoutOverlay(item: StoryboardOverlay, frame: Rect, footer: boolean, palette: typeof palettes.paper) {
  const speech = item.style === 'speech', caption = item.style === 'caption', sfx = item.style === 'sfx';
  const area = footer && caption ? { x: frame.x, y: frame.y + frame.h + 20, w: frame.w, h: 180 } : frame;
  const size = sfx ? 62 : caption ? 36 : frame.w < 600 ? 29 : 34;
  const lineHeight = size * 1.35, pad = sfx ? 10 : 23;
  const maxWidth = clamp(unit(item.maxWidth ?? .72) * area.w, size * 2 + pad * 2, area.w - 32);
  const lines = wrapStoryboardText(item.text, (maxWidth - 2 * pad) / size, Math.floor((area.h - 2 * pad - 24) / lineHeight));
  const w = Math.min(maxWidth, Math.max(speech ? 112 : 80, Math.max(0, ...lines.map(lineWidth)) * size + 2 * pad));
  const h = lines.length * lineHeight + pad * 2;
  const x = area.x + clamp(unit(item.x) * area.w - w / 2, 12, area.w - w - 12);
  const y = area.y + clamp((footer && caption ? .5 : unit(item.y)) * area.h - h / 2, 12, area.h - h - 12);
  const cx = x + w / 2, cy = y + h / 2;
  const tailX = area.x + unit(item.tailX ?? item.x) * area.w;
  const tailY = area.y + unit(item.tailY ?? item.y + .2) * area.h;
  const base = tailY < cy ? y + 2 : y + h - 2;
  const fill = speech ? '#fffefb' : caption ? palette.paper : lightPaper;
  const color = sfx ? lightPaper : caption ? palette.ink : darkInk;
  return { lines, size, lineHeight, x, y, w, h, cx, cy, radius: speech ? Math.min(h / 2, w / 3) : 3,
    tailX, tailY, base, speech, sfx, caption, fill, color, accent: palette.accent };
}
type OverlayLayout = ReturnType<typeof layoutOverlay>;

function panelLayers(page: StoryboardPage, options: StoryboardRenderOptions) {
  const layout = getStoryboardLayout(page.template, page.readingOrder, page.panels.length);
  const palette = options.theme === 'ink' ? palettes.ink : palettes.paper;
  const focus = options.highlightPanelIndex;
  const panels = layout.rects.map(frame => {
    const panel: StoryboardPanel = page.panels[frame.index]!;
    const dim = focus !== undefined && focus >= 0 && focus < page.panels.length && focus !== frame.index;
    const overlays = panel.overlays.filter(o => o.text.trim()).map(o =>
      layoutOverlay(o, frame, page.template === 'ln-spread', palette));
    return { panel, frame, overlays, dim };
  });
  return { layout, palette, panels };
}

function svgOverlay(o: OverlayLayout): string {
  const { x, y, w, h, cx, cy, base, tailX, tailY } = o;
  const box = o.sfx ? '' : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.radius}" fill="${o.fill}" stroke="${o.caption ? 'none' : darkInk}" stroke-width="2.5"/>`;
  const ornament = o.speech
    ? `<path d="M${cx - 16},${base} L${tailX},${tailY} ${cx + 16},${base}" fill="${o.fill}" stroke="${darkInk}" stroke-width="2.5" stroke-linejoin="round"/>`
    : o.caption ? `<path d="M${cx - 28},${y}h56" stroke="${o.accent}" stroke-width="4"/>` : '';
  const effect = o.sfx ? ` transform="rotate(-10 ${cx} ${cy})" stroke="${darkInk}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` : '';
  const text = o.lines.map((line, i) =>
    `<text x="${cx}" y="${cy + (i - (o.lines.length - 1) / 2) * o.lineHeight}" dominant-baseline="central">${escapeMarkup(line)}</text>`).join('');
  return `<g>${box}${ornament}<g fill="${o.color}" font-size="${o.size}" font-weight="${o.sfx ? 900 : 600}" text-anchor="middle"${effect}>${text}</g></g>`;
}

let svgSequence = 0;
export function renderStoryboardSvg(page: StoryboardPage, options: StoryboardRenderOptions = {}): string {
  const { layout: { canvasWidth, canvasHeight }, panels, palette } = panelLayers(page, options);
  const prefix = `ink-page-${++svgSequence}`;
  const defs: string[] = [], symbols = new Map<string, string>();
  const content = panels.map(({ panel, frame, overlays, dim }) => {
    const { x, y, w, h, index } = frame;
    const clip = `${prefix}-clip-${index}`;
    const rect = `x="${x}" y="${y}" width="${w}" height="${h}" rx="${frameRadius}"`;
    defs.push(`<clipPath id="${clip}"><rect ${rect}/></clipPath>`);
    const path = panel.imagePath;
    let image = '';
    if (path && (symbols.has(path) || isServerImagePath(path) || isInlineRaster(path))) {
      let id = symbols.get(path);
      if (!id) {
        id = `${prefix}-image-${index}`;
        symbols.set(path, id);
        defs.push(`<symbol id="${id}"><image width="100%" height="100%" href="${escapeMarkup(path)}" preserveAspectRatio="xMidYMid slice"/></symbol>`);
      }
      const size = storyboardImageSize(options.imageSizes?.[path] ?? panel.imageSize);
      const crop = computeCropTransform(size?.width ?? w, size?.height ?? h, w, h, panel.crop);
      image = `<use href="#${id}" x="${x + crop.x}" y="${y + crop.y}" width="${crop.width}" height="${crop.height}"/>`;
    }
    const shade = dim ? `<rect ${rect} fill="#100f16" opacity=".58"/>` : '';
    return `<g data-panel-index="${index}"><rect ${rect} fill="${palette.empty}"/><g clip-path="url(#${clip})">${image}</g><rect ${rect} fill="none" stroke="${palette.border}" stroke-width="3"/>${overlays.map(svgOverlay).join('')}${shade}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvasWidth} ${canvasHeight}" width="${canvasWidth}" height="${canvasHeight}" role="img" font-family='${font}'><title>${escapeMarkup(page.title)}</title><defs>${defs.join('')}</defs><rect width="100%" height="100%" fill="${palette.paper}"/>${content}</svg>`;
}

function drawOverlay(ctx: CanvasRenderingContext2D, o: OverlayLayout): void {
  const { x, y, w, h, cx, cy, tailX, tailY, base } = o;
  ctx.save();
  ctx.strokeStyle = darkInk;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.5;
  if (o.sfx) {
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 18);
    ctx.translate(-cx, -cy);
    ctx.lineWidth = 8;
  } else {
    ctx.fillStyle = o.fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, o.radius);
    ctx.fill();
    if (!o.caption) ctx.stroke();
    if (o.speech) {
      ctx.beginPath();
      ctx.moveTo(cx - 16, base);
      ctx.lineTo(tailX, tailY);
      ctx.lineTo(cx + 16, base);
      ctx.fill();
      ctx.stroke();
    } else if (o.caption) {
      ctx.fillStyle = o.accent;
      ctx.fillRect(cx - 28, y - 2, 56, 4);
    }
  }
  ctx.fillStyle = o.color;
  ctx.font = `${o.sfx ? 900 : 600} ${o.size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  o.lines.forEach((line, i) => {
    const ty = cy + (i - (o.lines.length - 1) / 2) * o.lineHeight;
    if (o.sfx) ctx.strokeText(line, cx, ty);
    ctx.fillText(line, cx, ty);
  });
  ctx.restore();
}

export async function loadStoryboardImage(path: string): Promise<HTMLImageElement> {
  if (!isServerImagePath(path) && !isInlineRaster(path)) throw new Error('插画路径无效');
  const image = new Image();
  image.src = path;
  await image.decode();
  return image;
}

type PanelImage = HTMLImageElement | ImageBitmap | HTMLCanvasElement;
export interface StoryboardPngOptions extends StoryboardRenderOptions {
  scale?: number;
  maxDimension?: number;
  maxPixels?: number;
  loadImage?: (path: string) => Promise<PanelImage>;
}

export async function renderStoryboardToPng(page: StoryboardPage, options: StoryboardPngOptions = {}) {
  const snapshot = { ...page, panels: page.panels.map((panel: StoryboardPanel) => ({
    ...panel, imageSize: storyboardImageSize(panel.imageSize), crop: { ...panel.crop },
    overlays: panel.overlays.map(overlay => ({ ...overlay })),
  })) };
  const { layout: { canvasWidth, canvasHeight }, panels, palette } = panelLayers(snapshot, options);
  const { scale = 2, maxDimension = 8192, maxPixels = 16_000_000, loadImage = loadStoryboardImage } = options;
  if (![scale, maxDimension, maxPixels].every(n => Number.isFinite(n) && n > 0)) throw new RangeError('导出尺寸无效');
  const ratio = Math.min(scale, Math.min(8192, maxDimension) / Math.max(canvasWidth, canvasHeight),
    Math.sqrt(Math.min(16_000_000, maxPixels) / (canvasWidth * canvasHeight)));
  const width = Math.max(1, Math.floor(canvasWidth * ratio)), height = Math.max(1, Math.floor(canvasHeight * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建分镜画布');
  ctx.scale(width / canvasWidth, height / canvasHeight);
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.imageSmoothingQuality = 'high';
  let previousPath: string | undefined, image: PanelImage | undefined;
  for (const { panel, frame: { x, y, w, h }, overlays, dim } of panels) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, frameRadius);
    ctx.clip();
    ctx.fillStyle = palette.empty;
    ctx.fillRect(x, y, w, h);
    if (panel.imagePath) {
      if (!image || panel.imagePath !== previousPath) image = await loadImage(panel.imagePath);
      previousPath = panel.imagePath;
      const iw = 'naturalWidth' in image ? image.naturalWidth : image.width;
      const ih = 'naturalHeight' in image ? image.naturalHeight : image.height;
      const crop = computeCropTransform(iw, ih, w, h, panel.crop);
      ctx.drawImage(image, x + crop.x, y + crop.y, crop.width, crop.height);
    }
    ctx.restore();
    ctx.lineWidth = 3;
    ctx.strokeStyle = palette.border;
    ctx.stroke();
    for (const overlay of overlays) drawOverlay(ctx, overlay);
    if (dim) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, frameRadius);
      ctx.fillStyle = 'rgba(16,15,22,.58)';
      ctx.fill();
    }
  }
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
    data => data ? resolve(data) : reject(new Error('分镜 PNG 编码失败')), 'image/png'));
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height, mimeType: 'image/png' as const, extension: 'png' as const };
}
