<script lang="ts">
export type IconName =
  | 'highlighter'
  | 'sparkles'
  | 'image'
  | 'refresh'
  | 'trash'
  | 'eye'
  | 'eye-off'
  | 'expand'
  | 'download'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'close'
  | 'settings'
  | 'check'
  | 'plus'
  | 'copy'
  | 'search'
  | 'alert'
  | 'terminal'
  | 'user'
  | 'sliders'
  | 'link'
  | 'palette'
  | 'edit'
  | 'upload'
  | 'layers'
  | 'info'
  | 'x-circle'
  | 'star'
  | 'star-filled'
  | 'external-link'
  | 'book'
  | 'film'
  | 'compass'
  | 'columns'
  | 'shield-check'
  | 'git-branch'
  | 'target'
  | 'swap'
  | 'layout'
  | 'message-circle'
  | 'bookmark'
  | 'wand'
  | 'pin'
  | 'volume-2'
  | 'volume-x'
  | 'play'
  | 'pause'
  | 'square'
  | 'skip-back'
  | 'skip-forward'
  | 'mic'
  | 'headphones'
  | 'music'
  | 'sun'
  | 'moon'
  | 'lock'
  | 'unlock'
  | 'subtitles'
  | 'minimize-2'
  | 'more-horizontal'
  | 'chevron-up'
  | 'arrow-up'
  | 'arrow-down'
  | 'check-circle'
  | 'activity';

type SvgNode =
  | { tag: 'path'; d: string; fill?: string }
  | { tag: 'circle'; cx: number; cy: number; r: number; fill?: string }
  | { tag: 'rect'; x: number; y: number; width: number; height: number; rx?: number; ry?: number; fill?: string }
  | { tag: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { tag: 'polyline'; points: string }
  | { tag: 'polygon'; points: string; fill?: string };

const ICON_PATHS: Record<IconName, readonly SvgNode[]> = {
  highlighter: [
    { tag: 'path', d: 'm9 11-6 6v3h9l3-3' },
    { tag: 'path', d: 'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4' },
  ],
  sparkles: [
    {
      tag: 'path',
      d: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
    },
    { tag: 'path', d: 'M20 3v4' },
    { tag: 'path', d: 'M22 5h-4' },
    { tag: 'path', d: 'M4 17v2' },
    { tag: 'path', d: 'M5 18H3' },
  ],
  image: [
    { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 },
    { tag: 'circle', cx: 9, cy: 9, r: 2 },
    { tag: 'path', d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' },
  ],
  refresh: [
    { tag: 'path', d: 'M21 12a9 9 0 1 1-2.64-6.36' },
    { tag: 'polyline', points: '21 3 21 9 15 9' },
  ],
  trash: [
    { tag: 'path', d: 'M3 6h18' },
    { tag: 'path', d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' },
    { tag: 'path', d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' },
    { tag: 'line', x1: 10, y1: 11, x2: 10, y2: 17 },
    { tag: 'line', x1: 14, y1: 11, x2: 14, y2: 17 },
  ],
  eye: [
    { tag: 'path', d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0' },
    { tag: 'circle', cx: 12, cy: 12, r: 3 },
  ],
  'eye-off': [
    { tag: 'path', d: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49' },
    { tag: 'path', d: 'M14.084 14.158a3 3 0 0 1-4.242-4.242' },
    { tag: 'path', d: 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143' },
    { tag: 'line', x1: 2, y1: 2, x2: 22, y2: 22 },
  ],
  expand: [
    { tag: 'polyline', points: '15 3 21 3 21 9' },
    { tag: 'polyline', points: '9 21 3 21 3 15' },
    { tag: 'line', x1: 21, y1: 3, x2: 14, y2: 10 },
    { tag: 'line', x1: 3, y1: 21, x2: 10, y2: 14 },
  ],
  download: [
    { tag: 'path', d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' },
    { tag: 'polyline', points: '7 10 12 15 17 10' },
    { tag: 'line', x1: 12, y1: 15, x2: 12, y2: 3 },
  ],
  'chevron-left': [{ tag: 'polyline', points: '15 18 9 12 15 6' }],
  'chevron-right': [{ tag: 'polyline', points: '9 18 15 12 9 6' }],
  'chevron-down': [{ tag: 'polyline', points: '6 9 12 15 18 9' }],
  close: [
    { tag: 'line', x1: 18, y1: 6, x2: 6, y2: 18 },
    { tag: 'line', x1: 6, y1: 6, x2: 18, y2: 18 },
  ],
  settings: [
    {
      tag: 'path',
      d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z',
    },
    { tag: 'circle', cx: 12, cy: 12, r: 3 },
  ],
  check: [{ tag: 'polyline', points: '20 6 9 17 4 12' }],
  plus: [
    { tag: 'line', x1: 12, y1: 5, x2: 12, y2: 19 },
    { tag: 'line', x1: 5, y1: 12, x2: 19, y2: 12 },
  ],
  copy: [
    { tag: 'rect', x: 9, y: 9, width: 13, height: 13, rx: 2, ry: 2 },
    { tag: 'path', d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' },
  ],
  search: [
    { tag: 'circle', cx: 11, cy: 11, r: 8 },
    { tag: 'line', x1: 21, y1: 21, x2: 16.65, y2: 16.65 },
  ],
  alert: [
    { tag: 'path', d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3' },
    { tag: 'line', x1: 12, y1: 9, x2: 12, y2: 13 },
    { tag: 'line', x1: 12, y1: 17, x2: 12.01, y2: 17 },
  ],
  terminal: [
    { tag: 'polyline', points: '4 17 10 11 4 5' },
    { tag: 'line', x1: 12, y1: 19, x2: 20, y2: 19 },
  ],
  user: [
    { tag: 'path', d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' },
    { tag: 'circle', cx: 12, cy: 7, r: 4 },
  ],
  sliders: [
    { tag: 'line', x1: 4, y1: 21, x2: 4, y2: 14 },
    { tag: 'line', x1: 4, y1: 10, x2: 4, y2: 3 },
    { tag: 'line', x1: 12, y1: 21, x2: 12, y2: 12 },
    { tag: 'line', x1: 12, y1: 8, x2: 12, y2: 3 },
    { tag: 'line', x1: 20, y1: 21, x2: 20, y2: 16 },
    { tag: 'line', x1: 20, y1: 12, x2: 20, y2: 3 },
    { tag: 'line', x1: 2, y1: 14, x2: 6, y2: 14 },
    { tag: 'line', x1: 10, y1: 8, x2: 14, y2: 8 },
    { tag: 'line', x1: 18, y1: 16, x2: 22, y2: 16 },
  ],
  link: [
    { tag: 'path', d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' },
    { tag: 'path', d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' },
  ],
  palette: [
    { tag: 'circle', cx: 13.5, cy: 6.5, r: 0.75 },
    { tag: 'circle', cx: 17.5, cy: 10.5, r: 0.75 },
    { tag: 'circle', cx: 8.5, cy: 7.5, r: 0.75 },
    { tag: 'circle', cx: 6.5, cy: 12.5, r: 0.75 },
    {
      tag: 'path',
      d: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z',
    },
  ],
  edit: [
    { tag: 'path', d: 'M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' },
    { tag: 'path', d: 'M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z' },
  ],
  upload: [
    { tag: 'path', d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' },
    { tag: 'polyline', points: '17 8 12 3 7 8' },
    { tag: 'line', x1: 12, y1: 3, x2: 12, y2: 15 },
  ],
  layers: [
    { tag: 'polygon', points: '12 2 2 7 12 12 22 7 12 2' },
    { tag: 'polyline', points: '2 17 12 22 22 17' },
    { tag: 'polyline', points: '2 12 12 17 22 12' },
  ],
  info: [
    { tag: 'circle', cx: 12, cy: 12, r: 10 },
    { tag: 'line', x1: 12, y1: 16, x2: 12, y2: 12 },
    { tag: 'line', x1: 12, y1: 8, x2: 12.01, y2: 8 },
  ],
  'x-circle': [
    { tag: 'circle', cx: 12, cy: 12, r: 10 },
    { tag: 'line', x1: 15, y1: 9, x2: 9, y2: 15 },
    { tag: 'line', x1: 9, y1: 9, x2: 15, y2: 15 },
  ],
  star: [
    {
      tag: 'polygon',
      points:
        '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
    },
  ],
  'star-filled': [
    {
      tag: 'polygon',
      points:
        '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
      fill: 'currentColor',
    },
  ],
  'external-link': [
    { tag: 'path', d: 'M15 3h6v6' },
    { tag: 'path', d: 'M10 14 21 3' },
    { tag: 'path', d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' },
  ],
  book: [
    { tag: 'path', d: 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20' },
  ],
  film: [
    { tag: 'rect', x: 2, y: 2, width: 20, height: 20, rx: 2.18, ry: 2.18 },
    { tag: 'line', x1: 7, y1: 2, x2: 7, y2: 22 },
    { tag: 'line', x1: 17, y1: 2, x2: 17, y2: 22 },
    { tag: 'line', x1: 2, y1: 12, x2: 22, y2: 12 },
    { tag: 'line', x1: 2, y1: 7, x2: 7, y2: 7 },
    { tag: 'line', x1: 2, y1: 17, x2: 7, y2: 17 },
    { tag: 'line', x1: 17, y1: 17, x2: 22, y2: 17 },
    { tag: 'line', x1: 17, y1: 7, x2: 22, y2: 7 },
  ],
  compass: [
    { tag: 'circle', cx: 12, cy: 12, r: 10 },
    { tag: 'polygon', points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' },
  ],
  columns: [
    { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 },
    { tag: 'line', x1: 12, y1: 3, x2: 12, y2: 21 },
  ],
  'shield-check': [
    { tag: 'path', d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
    { tag: 'polyline', points: '9 12 11 14 15 10' },
  ],
  'git-branch': [
    { tag: 'line', x1: 6, y1: 3, x2: 6, y2: 15 },
    { tag: 'circle', cx: 18, cy: 6, r: 3 },
    { tag: 'circle', cx: 6, cy: 18, r: 3 },
    { tag: 'path', d: 'M18 9a9 9 0 0 1-9 9' },
  ],
  target: [
    { tag: 'circle', cx: 12, cy: 12, r: 10 },
    { tag: 'circle', cx: 12, cy: 12, r: 6 },
    { tag: 'circle', cx: 12, cy: 12, r: 2 },
  ],
  swap: [
    { tag: 'polyline', points: '17 1 21 5 17 9' },
    { tag: 'path', d: 'M3 11V9a4 4 0 0 1 4-4h14' },
    { tag: 'polyline', points: '7 23 3 19 7 15' },
    { tag: 'path', d: 'M21 13v2a4 4 0 0 1-4 4H3' },
  ],
  layout: [
    { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 },
    { tag: 'line', x1: 3, y1: 9, x2: 21, y2: 9 },
    { tag: 'line', x1: 9, y1: 21, x2: 9, y2: 9 },
  ],
  'message-circle': [
    { tag: 'path', d: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' },
  ],
  bookmark: [
    { tag: 'path', d: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z' },
  ],
  wand: [
    { tag: 'path', d: 'M15 4V2' },
    { tag: 'path', d: 'M15 16v-2' },
    { tag: 'path', d: 'M8 9h2' },
    { tag: 'path', d: 'M20 9h2' },
    { tag: 'path', d: 'M17.8 11.8 19 13' },
    { tag: 'path', d: 'M15 9h.01' },
    { tag: 'path', d: 'M17.8 6.2 19 5' },
    { tag: 'path', d: 'm3 21 9-9' },
    { tag: 'path', d: 'M12.2 6.2 11 5' },
  ],
  pin: [
    { tag: 'path', d: 'M12 17v5' },
    { tag: 'path', d: 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z' },
  ],
  'volume-2': [
    { tag: 'polygon', points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' },
    { tag: 'path', d: 'M15.54 8.46a5 5 0 0 1 0 7.07' },
    { tag: 'path', d: 'M19.07 4.93a10 10 0 0 1 0 14.14' },
  ],
  'volume-x': [
    { tag: 'polygon', points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' },
    { tag: 'line', x1: 22, y1: 9, x2: 16, y2: 15 },
    { tag: 'line', x1: 16, y1: 9, x2: 22, y2: 15 },
  ],
  play: [
    { tag: 'polygon', points: '6 3 20 12 6 21 6 3' },
  ],
  pause: [
    { tag: 'rect', x: 6, y: 4, width: 4, height: 16, rx: 1 },
    { tag: 'rect', x: 14, y: 4, width: 4, height: 16, rx: 1 },
  ],
  square: [
    { tag: 'rect', x: 4, y: 4, width: 16, height: 16, rx: 2 },
  ],
  'skip-back': [
    { tag: 'polygon', points: '19 20 9 12 19 4 19 20' },
    { tag: 'line', x1: 5, y1: 19, x2: 5, y2: 5 },
  ],
  'skip-forward': [
    { tag: 'polygon', points: '5 4 15 12 5 20 5 4' },
    { tag: 'line', x1: 19, y1: 5, x2: 19, y2: 19 },
  ],
  mic: [
    { tag: 'rect', x: 9, y: 2, width: 6, height: 11, rx: 3 },
    { tag: 'path', d: 'M5 10v1a7 7 0 0 0 14 0v-1' },
    { tag: 'line', x1: 12, y1: 18, x2: 12, y2: 22 },
    { tag: 'line', x1: 8, y1: 22, x2: 16, y2: 22 },
  ],
  headphones: [
    { tag: 'path', d: 'M3 18v-6a9 9 0 0 1 18 0v6' },
    { tag: 'path', d: 'M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z' },
    { tag: 'path', d: 'M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z' },
  ],
  music: [
    { tag: 'path', d: 'M9 18V5l12-2v13' },
    { tag: 'circle', cx: 6, cy: 18, r: 3 },
    { tag: 'circle', cx: 18, cy: 16, r: 3 },
  ],
  sun: [
    { tag: 'circle', cx: 12, cy: 12, r: 4 },
    { tag: 'path', d: 'M12 2v2' },
    { tag: 'path', d: 'M12 20v2' },
    { tag: 'path', d: 'm4.93 4.93 1.41 1.41' },
    { tag: 'path', d: 'm17.66 17.66 1.41 1.41' },
    { tag: 'path', d: 'M2 12h2' },
    { tag: 'path', d: 'M20 12h2' },
    { tag: 'path', d: 'm6.34 17.66-1.41 1.41' },
    { tag: 'path', d: 'm19.07 4.93-1.41 1.41' },
  ],
  moon: [
    { tag: 'path', d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' },
  ],
  lock: [
    { tag: 'rect', x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 },
    { tag: 'path', d: 'M7 11V7a5 5 0 0 1 10 0v4' },
  ],
  unlock: [
    { tag: 'rect', x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 },
    { tag: 'path', d: 'M7 11V7a5 5 0 0 1 9.9-1' },
  ],
  subtitles: [
    { tag: 'rect', x: 2, y: 5, width: 20, height: 14, rx: 2, ry: 2 },
    { tag: 'path', d: 'M6 15h4' },
    { tag: 'path', d: 'M14 15h4' },
    { tag: 'path', d: 'M6 11h2' },
    { tag: 'path', d: 'M12 11h6' },
  ],
  'minimize-2': [
    { tag: 'polyline', points: '4 14 10 14 10 20' },
    { tag: 'polyline', points: '20 10 14 10 14 4' },
    { tag: 'line', x1: 14, y1: 10, x2: 21, y2: 3 },
    { tag: 'line', x1: 3, y1: 21, x2: 10, y2: 14 },
  ],
  'more-horizontal': [
    { tag: 'circle', cx: 12, cy: 12, r: 1, fill: 'currentColor' },
    { tag: 'circle', cx: 19, cy: 12, r: 1, fill: 'currentColor' },
    { tag: 'circle', cx: 5, cy: 12, r: 1, fill: 'currentColor' },
  ],
  'chevron-up': [{ tag: 'polyline', points: '18 15 12 9 6 15' }],
  'arrow-up': [
    { tag: 'line', x1: 12, y1: 19, x2: 12, y2: 5 },
    { tag: 'polyline', points: '5 12 12 5 19 12' },
  ],
  'arrow-down': [
    { tag: 'line', x1: 12, y1: 5, x2: 12, y2: 19 },
    { tag: 'polyline', points: '19 12 12 19 5 12' },
  ],
  'check-circle': [
    { tag: 'path', d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' },
    { tag: 'polyline', points: '22 4 12 14.01 9 11.01' },
  ],
  activity: [{ tag: 'polyline', points: '22 12 18 12 15 21 9 3 6 12 2 12' }],
};
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    name: IconName;
    size?: number | string;
    strokeWidth?: number | string;
    ariaLabel?: string;
  }>(),
  {
    size: 16,
    strokeWidth: 1.65,
  },
);

const nodes = computed(() => ICON_PATHS[props.name] ?? []);
const pixelSize = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size,
);
</script>

<template>
  <svg
    class="ink-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :width="pixelSize"
    :height="pixelSize"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="ariaLabel ? 'img' : undefined"
    :aria-label="ariaLabel"
    :aria-hidden="ariaLabel ? undefined : 'true'"
  >
    <template v-for="(node, idx) in nodes" :key="idx">
      <path v-if="node.tag === 'path'" :d="node.d" :fill="node.fill" />
      <circle
        v-else-if="node.tag === 'circle'"
        :cx="node.cx"
        :cy="node.cy"
        :r="node.r"
        :fill="node.fill"
      />
      <rect
        v-else-if="node.tag === 'rect'"
        :x="node.x"
        :y="node.y"
        :width="node.width"
        :height="node.height"
        :rx="node.rx"
        :ry="node.ry"
        :fill="node.fill"
      />
      <line
        v-else-if="node.tag === 'line'"
        :x1="node.x1"
        :y1="node.y1"
        :x2="node.x2"
        :y2="node.y2"
      />
      <polyline v-else-if="node.tag === 'polyline'" :points="node.points" />
      <polygon v-else-if="node.tag === 'polygon'" :points="node.points" :fill="node.fill" />
    </template>
  </svg>
</template>
