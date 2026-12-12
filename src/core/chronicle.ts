import { isServerImagePath } from '../st/files';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import { sanitizeSecrets } from '../state/secrets';
import { collectValidBranchEvents, resolveVisibleAnchor } from './continuity';
import { escapeMarkup, isInlineRaster, loadStoryboardImage, renderStoryboardSvg, storyboardImageSize } from './storyboard';
import { BUILTIN_TEXT_CLEAN_PRESETS, cleanMessageText } from './textCleaner';
import type {
  CharacterCard, ChronicleChapter, ChronicleConfig, ImageDimensions, StoryboardPage, SwipeInkframeBucket, TextCleaningConfig, VisualEvent,
} from './types';

export interface ChronicleIllustration {
  messageId: number;
  swipeId: string;
  annotationId: string;
  candidateId: string;
  quote: string;
  /** The current, cleaned passage is the only source of a shared caption. */
  matchedQuote?: string;
  imagePath: string;
  imageSize?: ImageDimensions;
  characters: string[];
  /** -1 places a detached illustration after the last paragraph. */
  paragraphIndex: number;
  orphaned: boolean;
  storyboardId?: string;
}

export interface ChronicleStoryboard extends StoryboardPage {
  paragraphIndex: number;
  illustrations: ChronicleIllustration[];
  staleOverlayIds: string[];
}

export interface ChronicleEntry {
  messageId: number;
  swipeId: string;
  chapterId: string;
  speaker: string;
  isUser: boolean;
  paragraphs: string[];
  /** Standalone plates only. Storyboard sources remain in book.illustrations and the character index. */
  illustrations: ChronicleIllustration[];
  storyboards: ChronicleStoryboard[];
  milestones: string[];
}

export interface ChronicleBook {
  title: string;
  authorNote?: string;
  coverImage?: string;
  readingTheme: NonNullable<ChronicleConfig['readingTheme']>;
  fontSize: number;
  entries: ChronicleEntry[];
  chapters: ChronicleChapter[];
  illustrations: ChronicleIllustration[];
  charactersIndex: Record<string, ChronicleIllustration[]>;
  stats: {
    messageCount: number;
    wordCount: number;
    illustrationCount: number;
    storyboardCount: number;
    orphanedCount: number;
    missingCount: number;
    pendingCount: number;
  };
}

export interface BuildChronicleOptions {
  config?: Partial<ChronicleConfig>;
  textCleaning?: Partial<TextCleaningConfig>;
  characters?: CharacterCard[];
  includeSystem?: boolean;
}

const paragraphBreak = /\r?\n[\t ]*\r?\n/;

// Older pages stored only the first 28 UTF-16 code units of a default bubble.
function storyboardQuotes(quote?: string): string[] {
  const text = quote?.trim();
  if (!text) return [];
  return text.length > 28 ? [text, text.slice(0, 28).trim()] : [text];
}

function mergeStoryboards(bucket: SwipeInkframeBucket | undefined, selected: ChronicleIllustration[],
  cleanedText: string, textCleaning?: Partial<TextCleaningConfig>): ChronicleStoryboard[] {
  if (!bucket?.storyboards?.length) return [];
  // A panel may have changed sources while keeping the previous source's bubble.
  const staleQuotes = new Set<string>();
  function remember(quote?: string) {
    if (!quote) return;
    for (const text of [quote, cleanMessageText(quote, textCleaning).cleanedText]) {
      for (const value of storyboardQuotes(text)) if (!cleanedText.includes(value)) staleQuotes.add(value);
    }
  }
  for (const annotation of bucket.annotations) {
    remember(annotation.anchor.exact);
    for (const candidate of annotation.candidates) remember(candidate.quoteSnapshot);
  }
  for (const page of bucket.storyboards) for (const panel of page.panels) remember(panel.quote);
  const result: ChronicleStoryboard[] = [];
  for (const page of bucket.storyboards) {
    const illustrations = new Set<ChronicleIllustration>();
    const staleOverlayIds: string[] = [];
    const panels = page.panels.flatMap(panel => {
      // Persisted pages may still point at a replaced candidate or a hidden image.
      const source = selected.find(item =>
        (panel.annotationId || panel.candidateId || panel.imagePath) &&
        (!panel.annotationId || panel.annotationId === item.annotationId) &&
        (!panel.candidateId || panel.candidateId === item.candidateId) &&
        (!panel.imagePath || panel.imagePath === item.imagePath));
      if (!source) return [];
      source.storyboardId ??= page.id;
      illustrations.add(source);
      for (const overlay of panel.overlays) {
        if (staleQuotes.has(overlay.text.trim())) staleOverlayIds.push(overlay.id);
      }
      return [{ id: panel.id, annotationId: source.annotationId, candidateId: source.candidateId,
        imagePath: source.imagePath, imageSize: source.imageSize, quote: panel.quote ?? source.quote, crop: { ...panel.crop },
        overlays: panel.overlays.map(overlay => ({ ...overlay })) }];
    });
    if (!panels.length) continue;
    const attached = selected.find(item => illustrations.has(item) && !item.orphaned);
    // A flattened export cannot be checked panel by panel. Always recompose from selected images.
    result.push({ id: page.id, title: page.title, template: page.template, readingOrder: page.readingOrder,
      createdAt: page.createdAt, updatedAt: page.updatedAt, paragraphIndex: attached?.paragraphIndex ?? -1,
      panels, illustrations: [...illustrations], staleOverlayIds });
  }
  return result;
}

function milestone(event: VisualEvent): string {
  const { entityLabel, field, value, targetEntityLabel } = event;
  switch (event.operation) {
    case 'enter_scene': return `进入${value || entityLabel}`;
    case 'leave_scene': return `离开${value || entityLabel}`;
    case 'clear': return `${entityLabel} · 移除${value || field}`;
    case 'transfer': return `${entityLabel}将${value || field}交给${targetEntityLabel || '对方'}`;
    case 'set': return `${entityLabel} · ${value || field}`;
  }
}

const defaultCleaning = BUILTIN_TEXT_CLEAN_PRESETS.find(p => p.id === 'preset-deep-cot');
const safeFontSize = (value?: number) => value && Number.isFinite(value) ? Math.max(14, Math.min(32, Math.round(value))) : 19;

export function buildChronicleBook(chat: readonly STMessage[], options: BuildChronicleOptions = {}): ChronicleBook {
  const { config = {}, textCleaning = defaultCleaning, characters } = options;
  const { eventsByMessage } = collectValidBranchEvents(chat, { textCleaning, characters });
  const chapters: ChronicleChapter[] = [];
  const custom = [...(config.chapters ?? [])].sort((a, b) => a.startMessageId - b.startMessageId);
  const entries: ChronicleEntry[] = [], illustrations: ChronicleIllustration[] = [];
  const charactersIndex: ChronicleBook['charactersIndex'] = Object.create(null);
  let missingCount = 0, storyboardCount = 0, wordCount = 0, chapterStart = 0, location = '', customIndex = -1;

  chat.forEach((message, messageId) => {
    if (message.is_system && !options.includeSystem) return;
    const swipeId = getSwipeId(message);
    const bucket = getMessageBucket(message, swipeId);
    const clean = cleanMessageText(message.mes, textCleaning);
    const paragraphs = clean.cleanedText ? clean.cleanedText.split(paragraphBreak) : [];
    const selected: ChronicleIllustration[] = [];
    for (const annotation of bucket?.annotations ?? []) {
      if (annotation.manuallyHidden || !annotation.selectedCandidateId) continue;
      const candidate = annotation.candidates.find(c => c.id === annotation.selectedCandidateId);
      if (!candidate || !isServerImagePath(candidate.path)) { missingCount++; continue; }
      const match = resolveVisibleAnchor(clean, annotation.anchor, characters);
      const start = match?.start ?? -1;
      const paragraphIndex = start < 0 ? -1 : clean.cleanedText.slice(0, start).split(paragraphBreak).length - 1;
      const names = annotation.draft.characters.map(slot => slot.name.trim()).filter(Boolean);
      selected.push({ messageId, swipeId, annotationId: annotation.id, candidateId: candidate.id,
        imagePath: candidate.path, quote: cleanMessageText(candidate.quoteSnapshot ?? annotation.anchor.exact, textCleaning).cleanedText,
        matchedQuote: match ? clean.cleanedText.slice(match.start, match.end) : '',
        imageSize: storyboardImageSize(candidate),
        characters: [...new Set(names)], paragraphIndex, orphaned: start < 0 });
    }
    selected.sort((a, b) => Number(a.orphaned) - Number(b.orphaned) || a.paragraphIndex - b.paragraphIndex);
    const storyboards = mergeStoryboards(bucket, selected, clean.cleanedText, textCleaning);
    for (const item of selected) {
      illustrations.push(item);
      for (const name of item.characters) (charactersIndex[name] ??= []).push(item);
    }
    const events = eventsByMessage.get(messageId) ?? [];
    if (custom.length) {
      while (customIndex + 1 < custom.length && custom[customIndex + 1]!.startMessageId <= messageId) customIndex++;
      const chapter = custom[customIndex] ?? { id: 'ink-preface', title: '序章', startMessageId: messageId };
      if (chapter.id !== chapters.at(-1)?.id) chapters.push({ ...chapter });
    } else {
      const scene = events.find(e => e.operation === 'enter_scene' || (e.category === 'location' && e.operation === 'set'));
      const cut = scene?.operation === 'enter_scene' || (scene?.value && scene.value !== location) ||
        bucket?.annotations.some(a => a.draft.shot?.relation === 'scene_cut');
      if (scene?.value) location = scene.value;
      if (!chapters.length || cut || entries.length - chapterStart >= 20) {
        chapterStart = entries.length;
        chapters.push({ id: `chapter-${messageId}`, startMessageId: messageId,
          title: `第 ${chapters.length + 1} 章${scene?.value ? ' · ' + scene.value : ''}` });
      }
    }
    wordCount += Array.from(clean.cleanedText.replace(/\s/gu, '')).length;
    storyboardCount += storyboards.length;
    entries.push({ messageId, swipeId, chapterId: chapters.at(-1)!.id,
      speaker: message.name || (message.is_user ? '我' : message.is_system ? '系统' : '旁白'),
      isUser: !!message.is_user, paragraphs, illustrations: selected.filter(item => !item.storyboardId),
      storyboards, milestones: [...new Set(events.map(milestone))] });
  });

  const orphanedCount = illustrations.filter(item => item.orphaned).length;
  return {
    title: config.bookTitle?.trim() || '插画编年史', authorNote: config.authorNote, coverImage: config.coverImage,
    readingTheme: config.readingTheme ?? 'paper', fontSize: safeFontSize(config.fontSize),
    chapters, entries, illustrations, charactersIndex,
    stats: { messageCount: entries.length, wordCount, illustrationCount: illustrations.length, storyboardCount,
      orphanedCount, missingCount, pendingCount: orphanedCount + missingCount },
  };
}

export interface ChronicleExportOptions {
  mode?: 'archive' | 'share';
  chapterIds?: readonly string[];
  /** Inclusive original ST message ids. */
  messageRange?: { start: number; end: number };
  redactNames?: Record<string, string>;
  maxDimension?: number;
  resolveImageDataUrl?: (path: string, options: { stripMetadata: boolean; maxDimension: number }) => Promise<string> | string;
}

function exportScope(book: ChronicleBook, options: ChronicleExportOptions) {
  const share = options.mode === 'share';
  const { chapterIds, messageRange } = options;
  const entries = share ? book.entries.filter(e =>
    (!chapterIds || chapterIds.includes(e.chapterId)) &&
    (!messageRange || (e.messageId >= messageRange.start && e.messageId <= messageRange.end))) : book.entries;
  const active = new Set(entries.map(e => e.chapterId));
  const included = new Set(entries.map(entry => entry.messageId));
  const chapters = book.chapters.filter(c => active.has(c.id)).map((chapter, i) =>
    share && !included.has(chapter.startMessageId) ? { ...chapter, title: `第 ${i + 1} 章` } : chapter);
  const maxDimension = Math.min(4096, Math.floor(options.maxDimension ?? (share ? 1440 : 4096)));
  if (!(maxDimension > 0)) throw new RangeError('插画最大边长无效');
  const cover = !share && book.coverImage && isServerImagePath(book.coverImage) ? book.coverImage : undefined;
  return { entries, chapters, cover, share, maxDimension };
}

/** Estimated bytes in the resulting HTML, counting one encoded raster per distinct source per SVG. */
export function estimateChronicleExportSize(book: ChronicleBook, options: ChronicleExportOptions = {}): number {
  const { entries, cover, share, maxDimension } = exportScope(book, options);
  const rasterBytes = ({ width, height }: ImageDimensions = { width: 1024, height: 1536 }) => {
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    return width * height * scale ** 2 * (share ? .32 : 1.65) * 4 / 3;
  };
  let bytes = 12500 + (cover ? rasterBytes() : 0);
  const encoder = new TextEncoder();
  for (const entry of entries) {
    bytes += 200 + encoder.encode(entry.paragraphs.join('\n')).length;
    for (const plate of entry.illustrations) bytes += rasterBytes(plate.imageSize) + 250;
    for (const page of entry.storyboards) {
      bytes += page.panels.length * 1100;
      const images = new Map(page.illustrations.map(item => [item.imagePath, item.imageSize]));
      for (const size of images.values()) bytes += rasterBytes(size);
    }
  }
  return Math.ceil(bytes);
}

async function encodeIllustration(path: string, { stripMetadata, maxDimension }: { stripMetadata: boolean; maxDimension: number }) {
  const image = await loadStoryboardImage(path);
  const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext('2d', { alpha: !stripMetadata });
  if (!ctx) throw new Error('无法创建插画画布');
  if (stripMetadata) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (!stripMetadata) return canvas.toDataURL('image/png');
  // Re-encoding drops source chunks. Flatten alpha and clear RGB low bits for pixel-embedded Stealth data.
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i]! & 254;
    data[i + 1] = data[i + 1]! & 254;
    data[i + 2] = data[i + 2]! & 254;
    data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas.toDataURL('image/jpeg', .9);
}

function nameReplacer(names: Record<string, string> = {}) {
  const keys = Object.keys(names).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!keys.length) return (text: string) => text;
  const pattern = new RegExp(keys.map(key => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gu');
  return (text: string) => text.replace(pattern, match => names[match]!);
}

function exportText(options: ChronicleExportOptions) {
  const rename = nameReplacer(options.mode === 'share' ? options.redactNames : undefined);
  // Chat prose can contain pasted request fragments outside a well-formed JSON document.
  const field = /(?<![\w-])["']?(?:authorization|(?:x[_-]?)?api[_-]?key|(?:positive|negative|base|nl)?[_-]?prompt|seed)["']?\s*[:=]\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s"'<>;,，。}\]]+)/gi;
  return (value: string) => {
    const safe = sanitizeSecrets(value);
    const renamed = rename(safe);
    return (renamed === safe ? safe : sanitizeSecrets(renamed))
      .replace(field, '***').replace(/\b(?:sk|pst)-[a-z0-9_.-]+|\bBearer\s+[^\s"'<>;,}]+/gi, '***');
  };
}

export function formatChronicleExportFilename(book: Pick<ChronicleBook, 'title'>, options: ChronicleExportOptions = {}): string {
  const title = exportText(options)(book.title).trim().replace(/[\\/:*?"<>|\x00-\x1f\x7f]+/g, '_');
  const name = Array.from(title).slice(0, 48).join('').replace(/[. ]+$/, '') || 'inkframe-chronicle';
  const safe = /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(name) ? '_' + name : name;
  return options.mode === 'share' ? `${safe}-分享版.html` : `${safe}.html`;
}

export async function exportChronicleHtml(book: ChronicleBook, options: ChronicleExportOptions = {}): Promise<string> {
  const { entries, chapters, cover, share, maxDimension } = exportScope(book, options);
  const redact = exportText(options);
  const text = (value: string) => escapeMarkup(redact(value));
  const resolve = options.resolveImageDataUrl ?? encodeIllustration;
  const images = new Map<string, string>();
  async function inline(path: string): Promise<string> {
    const existing = images.get(path);
    if (existing) return existing;
    const data = await resolve(path, { stripMetadata: share, maxDimension });
    if (!isInlineRaster(data)) throw new Error('插画导出需要内联 PNG、JPEG 或 WebP 数据');
    images.set(path, data);
    return data;
  }

  const cast = new Map<string, number>();
  function castIds(plates: ChronicleIllustration[]): string {
    const ids = new Set<number>();
    for (const plate of plates) for (const rawName of plate.characters) {
      const name = redact(rawName);
      if (!name) continue;
      if (!cast.has(name)) cast.set(name, cast.size);
      ids.add(cast.get(name)!);
    }
    return [...ids].join(' ');
  }

  // Write only visible, typed book fields. No serialized chat, candidate records or paths reach the reader.
  const body: string[] = [];
  const chapterNumbers = new Map(chapters.map((chapter, i) => [chapter.id, i]));
  const jump = (index: number) => `chapter-${index + 1}`;
  let previousChapter: string | undefined;
  for (const entry of entries) {
    if (entry.chapterId !== previousChapter) {
      previousChapter = entry.chapterId;
      const index = chapterNumbers.get(entry.chapterId)!;
      body.push(`<h2 id="${jump(index)}">${text(chapters[index]!.title)}</h2>`);
    }
    const figures = new Map<number, string[]>();
    function attach(index: number, plates: ChronicleIllustration[], content: string, caption: string) {
      const list = figures.get(index) ?? [];
      list.push(`<figure data-cast="${castIds(plates)}">${content}<figcaption>${text(caption)}</figcaption></figure>`);
      figures.set(index, list);
    }
    for (const plate of entry.illustrations) {
      const src = await inline(plate.imagePath);
      const size = plate.imageSize ? ` width="${plate.imageSize.width}" height="${plate.imageSize.height}"` : '';
      const caption = share ? (plate.orphaned ? '' : plate.matchedQuote ?? '') : plate.quote;
      attach(plate.paragraphIndex, [plate], `<img loading="lazy"${size} src="${src}" alt="${text(caption)}">`, caption);
    }
    for (const page of entry.storyboards) {
      const urls = new Map<string, string>();
      for (const item of page.illustrations) {
        urls.set(item.imagePath, await inline(item.imagePath));
      }
      const panels = page.panels.map(panel => {
        const source = page.illustrations.find(item => item.annotationId === panel.annotationId && item.candidateId === panel.candidateId);
        const current = source && !source.orphaned ? source.matchedQuote ?? '' : '';
        const sourceQuotes = storyboardQuotes(source?.quote), panelQuotes = storyboardQuotes(panel.quote);
        const overlays = panel.overlays.map(overlay => {
          let value = overlay.text;
          const quote = value.trim();
          if (share) {
            // Only the source's own caption can be refreshed. Drop stale bubbles from a previous source.
            if (sourceQuotes.includes(quote)) value = current;
            else if (page.staleOverlayIds.includes(overlay.id) || (!current && panelQuotes.includes(quote))) value = '';
          }
          return { ...overlay, text: redact(value) };
        });
        return { ...panel, imagePath: urls.get(panel.imagePath!), quote: share ? current : panel.quote, overlays };
      });
      const svg = renderStoryboardSvg({ ...page, title: redact(page.title), panels });
      attach(page.paragraphIndex, page.illustrations, svg, page.title);
    }
    body.push(`<article id="floor-${entry.messageId}"><header><b>${text(entry.speaker)}</b><span>第 ${entry.messageId} 楼</span></header>`);
    entry.paragraphs.forEach((paragraph, index) => {
      body.push(`<p>${text(paragraph)}</p>`, ...(figures.get(index) ?? []));
    });
    body.push(...(figures.get(-1) ?? []));
    if (!share && entry.milestones.length) body.push(`<aside>${entry.milestones.map(text).join(' · ')}</aside>`);
    body.push('</article>');
  }

  const title = text(book.title);
  const contents = chapters.map((c, i) => `<a href="#${jump(i)}">${text(c.title)}</a>`).join('');
  const people = [...cast].map(([name, id]) => `<option value="${id}">${escapeMarkup(name)}</option>`).join('');
  const front = cover ? `<img class="cover" fetchpriority="high" src="${await inline(cover)}" alt="封面">` : '';
  const note = !share && book.authorNote ? `<p>${text(book.authorNote)}</p>` : '';
  const theme = book.readingTheme === 'ink' || book.readingTheme === 'sepia' ? book.readingTheme : 'paper';
  const nonce = crypto.getRandomValues(new Uint32Array(4)).join('');
  return `<!doctype html>
<html lang="zh-CN" data-theme="${theme}" style="--size:${safeFontSize(book.fontSize)}px">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'">
<title>${title}</title><style>${readerCss}</style></head>
<body>
<a class="skip" href="#story">跳到正文</a>
<nav id="tools" hidden aria-label="阅读设置">
<a href="#contents">目录</a><button id="mode" aria-pressed="false">逐镜</button>
<select id="theme" aria-label="纸张主题"><option value="paper">暖纸</option><option value="ink">暗墨</option><option value="sepia">羊皮纸</option></select>
<button id="smaller" aria-label="减小字号">字−</button><button id="larger" aria-label="增大字号">字＋</button>
<select id="cast" aria-label="筛选角色"><option value="">全部角色</option>${people}</select>
</nav>
<main><header id="contents">${front}<h1>${title}</h1>${note}<nav aria-label="章节目录">${contents}</nav></header>
<div id="steps" hidden><button id="prev">上一镜</button><output id="position" aria-live="polite"></output><button id="next">下一镜</button></div>
<section id="story" aria-label="正文">${body.join('') || '<p>选定范围内没有正文。</p>'}</section>
</main>
<dialog id="zoom" aria-label="查看大图"><button id="close" aria-label="关闭大图">关闭</button></dialog>
<script nonce="${nonce}">${readerScript}</script></body></html>`;
}

const readerCss = `
:root{--paper:#faf6ee;--ink:#302920;--muted:#73604f;--rule:#d8cebb;--seal:#923f30;color-scheme:light;scroll-padding-top:5rem}
:root[data-theme=ink]{--paper:#1e2025;--ink:#f0e7d6;--muted:#c8b8a5;--rule:#514940;--seal:#ffa98f;color-scheme:dark}
:root[data-theme=sepia]{--paper:#f2e2be;--ink:#412f20;--muted:#705137;--rule:#ccaf86;--seal:#8d3422}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--paper);color:var(--ink);font:var(--size)/1.95 "Songti SC","Noto Serif CJK SC",serif;overflow-wrap:anywhere}
main{max-width:42em;padding:0 clamp(18px,5vw,54px) 14vh;margin:auto}
#contents{text-align:center;padding:8vh 0 4vh}
h1,h2{font-weight:600;text-wrap:balance;line-height:1.45}
h1{font-size:clamp(1.75em,6vw,2.8em);letter-spacing:.08em}
h2{text-align:center;font-size:1.45em;margin:2em 0}
h2:before{content:"";display:block;width:1.6em;border-top:3px solid var(--seal);margin:0 auto .85em}
article{padding:1.8em 0;border-top:1px solid var(--rule)}
article header{display:flex;align-items:baseline;justify-content:space-between;gap:1em;color:var(--seal)}
article header span,aside,figcaption{font-size:.82em;color:var(--muted)}
article header span{white-space:nowrap}
p{white-space:pre-wrap;margin:.8em 0}
figure{margin:1.5em 0;text-align:center}
figure img,figure svg,.cover{display:block;height:auto;max-width:100%;margin:auto;box-shadow:0 .4em 1.3em #211a1417}
.cover{max-height:45vh}
figcaption{margin-top:.65em}
a{color:var(--seal);text-underline-offset:.3em}
.skip{position:fixed;z-index:2;top:0;left:0;padding:.6em;background:var(--paper)}
.skip:not(:focus){transform:translateY(-110%)}
#contents nav{display:grid;justify-content:center;gap:.35em;margin-top:2em}
#tools,#steps{display:flex;align-items:center;justify-content:center;gap:.4rem;flex-wrap:wrap;padding:.55rem;font:15px/1.5 system-ui,sans-serif}
#tools{position:sticky;top:0;z-index:1;background:var(--paper);border-bottom:1px solid var(--rule)}
button,select,#tools a{background:var(--paper);color:var(--ink);border:1px solid var(--rule);border-radius:.4rem;min-height:40px;padding:.45rem .7rem;font:inherit;cursor:pointer;touch-action:manipulation}
select{max-width:min(12rem,46vw)}
button:disabled{opacity:.45;cursor:default}
button[aria-pressed=true]{background:var(--seal);color:var(--paper)}
@media(hover:hover){button:enabled:hover,select:hover,#tools a:hover{border-color:var(--seal)}a:hover{text-decoration-thickness:2px}}
:focus-visible{outline:3px solid var(--seal);outline-offset:3px}
#position{min-width:6em;text-align:center;font-variant-numeric:tabular-nums}
#story [role=button]{cursor:zoom-in}
.film article,.filtered article{border:none;padding:0}
.film #story :is(p,header,aside,h2),.filtered #story :is(p,aside){display:none}
.film #story{min-height:calc(100dvh - 12rem)}
.film figure{margin:.6em 0}
.film figure :is(img,svg){max-height:68vh;object-fit:contain}
svg.frame>rect,svg.frame>g:not(.current){display:none}
dialog{max-width:100vw;max-height:100dvh;overscroll-behavior:contain;background:var(--paper);color:var(--ink);border:none;padding:.5rem}
dialog::backdrop{background:#090906e0}
dialog button{position:sticky;top:0;float:right;font:15px system-ui}
dialog :is(img,svg){display:block;clear:both;max-width:100%;height:auto}
@media(max-width:540px){
  :root{scroll-padding-top:7rem}
  #tools{display:grid;grid-template-columns:1fr 1fr 1.5fr;gap:.3rem}
  #tools>*{min-width:0;max-width:none;width:100%;text-align:center;padding:.35rem .52rem}
}
`;

// This script is constant. Chapter links, typed text and raster URLs live exclusively in the static markup.
const readerScript = `
(() => {
  const byId = id => document.getElementById(id);
  const root = document.documentElement;
  const figures = Array.from(document.querySelectorAll('#story figure'));
  const mode = byId('mode'), cast = byId('cast'), theme = byId('theme'), zoom = byId('zoom');
  const shots = figures.flatMap(figure => {
    const panels = Array.from(figure.querySelectorAll('[data-panel-index]'));
    return panels.length > 1 ? panels.map(panel => ({figure, panel})) : [{figure}];
  });
  let film = false, index = 0, active = shots, restorePanel, source;
  function preferences() {
    try {
      localStorage.setItem('inkframe-reader-theme', root.dataset.theme);
      localStorage.setItem('inkframe-reader-size', root.style.getPropertyValue('--size'));
    } catch {}
  }
  try {
    const saved = localStorage.getItem('inkframe-reader-theme');
    if (['ink','paper','sepia'].includes(saved)) root.dataset.theme = saved;
    const size = parseInt(localStorage.getItem('inkframe-reader-size'), 10);
    if (size >= 14 && size <= 32) root.style.setProperty('--size', size + 'px');
  } catch {}
  theme.value = root.dataset.theme;
  theme.onchange = () => { root.dataset.theme = theme.value; preferences(); };
  function resize(delta) {
    const size = parseInt(root.style.getPropertyValue('--size'), 10);
    root.style.setProperty('--size', Math.max(14, Math.min(32, size + delta)) + 'px');
    preferences();
  }
  byId('larger').onclick = () => resize(2);
  byId('smaller').onclick = () => resize(-2);

  function show() {
    if (restorePanel) { restorePanel(); restorePanel = null; }
    const current = active[index];
    root.classList.toggle('film', film);
    root.classList.toggle('filtered', !!cast.value);
    mode.setAttribute('aria-pressed', String(film));
    mode.textContent = film ? '书页' : '逐镜';
    byId('steps').hidden = !film;
    for (const f of figures) f.hidden = film ? f !== current.figure : !matches(f);
    for (const article of document.querySelectorAll('article')) {
      article.hidden = (film || !!cast.value) && !article.querySelector('figure:not([hidden])');
    }
    if (!film) return;
    if (current.panel) {
      const svg = current.panel.ownerSVGElement;
      const frame = current.panel.querySelector('rect');
      const box = svg.getAttribute('viewBox'), w = svg.getAttribute('width'), h = svg.getAttribute('height');
      const rect = ['x','y','width','height'].map(key => frame.getAttribute(key));
      svg.classList.add('frame');
      current.panel.classList.add('current');
      svg.setAttribute('viewBox', rect.join(' '));
      svg.setAttribute('width', rect[2]);
      svg.setAttribute('height', rect[3]);
      restorePanel = () => {
        svg.classList.remove('frame');
        current.panel.classList.remove('current');
        svg.setAttribute('viewBox', box);
        svg.setAttribute('width', w);
        svg.setAttribute('height', h);
      };
    }
    byId('prev').disabled = index === 0;
    byId('next').disabled = index === active.length - 1;
    byId('position').value = (index + 1) + ' / ' + active.length;
  }
  function matches(figure) { return !cast.value || figure.dataset.cast.split(' ').includes(cast.value); }
  function move(delta) {
    index = Math.min(active.length - 1, Math.max(0, index + delta));
    show();
    byId('steps').scrollIntoView();
  }
  mode.disabled = !shots.length;
  mode.onclick = () => {
    film = !film;
    show();
    (film ? byId('steps') : active[index].figure).scrollIntoView();
  };
  cast.onchange = () => {
    active = shots.filter(s => matches(s.figure));
    index = 0;
    show();
    (film ? byId('steps') : byId('story')).scrollIntoView();
  };
  byId('prev').onclick = () => move(-1);
  byId('next').onclick = () => move(1);
  document.addEventListener('keydown', e => {
    if (!film || zoom.open || e.target.tagName === 'SELECT' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      move(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const target = byId(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (target.tagName === 'H2') {
      film = false;
      cast.value = '';
      active = shots;
      index = Math.max(0, shots.findIndex(s => target.compareDocumentPosition(s.figure) & Node.DOCUMENT_POSITION_FOLLOWING));
      show();
    }
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView();
  });
  for (const f of figures) {
    const media = f.firstElementChild;
    media.setAttribute('role', 'button');
    media.setAttribute('tabindex', '0');
    media.setAttribute('aria-label', '查看大图 ' + f.lastElementChild.textContent);
    media.onclick = () => {
      if (zoom.open) { zoom.close(); return; }
      source = f;
      zoom.appendChild(media);
      zoom.showModal();
    };
    media.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); media.onclick(); }
    };
  }
  zoom.onclose = () => {
    source.prepend(zoom.lastElementChild);
    source.firstElementChild.focus({preventScroll:true});
  };
  zoom.onclick = e => { if (e.target === zoom) zoom.close(); };
  byId('close').onclick = () => zoom.close();
  byId('tools').hidden = false;
})();
`;
