/// <reference types="vite/client" />

// Plain tsc cannot read named exports from SFC scripts. Keep the fallback
// declarations local to their components. vue-tsc checks the SFCs themselves.
type VueSfc = import('vue').DefineComponent<object, object, unknown>;

declare module '*/IllustrationCard.vue' {
  export type SemanticDriftInfo = import('./core/floorLayout').FloorDriftInfo;
  const component: VueSfc;
  export default component;
}

declare module '*/SvgIcon.vue' {
  export type IconName =
    | 'highlighter' | 'sparkles' | 'image' | 'refresh' | 'trash' | 'eye'
    | 'eye-off' | 'expand' | 'download' | 'chevron-left' | 'chevron-right' | 'chevron-down'
    | 'close' | 'settings' | 'check' | 'plus' | 'copy' | 'search'
    | 'alert' | 'terminal' | 'user' | 'sliders' | 'link' | 'palette'
    | 'edit' | 'upload' | 'layers' | 'info' | 'x-circle' | 'star'
    | 'star-filled' | 'external-link' | 'book' | 'film' | 'compass' | 'columns'
    | 'shield-check' | 'git-branch' | 'target' | 'swap' | 'layout' | 'message-circle'
    | 'bookmark' | 'wand' | 'pin' | 'volume-2' | 'volume-x' | 'play'
    | 'pause' | 'square' | 'skip-back' | 'skip-forward' | 'mic' | 'headphones'
    | 'music' | 'sun' | 'moon' | 'lock' | 'unlock' | 'subtitles'
    | 'minimize-2' | 'more-horizontal' | 'chevron-up' | 'arrow-up' | 'arrow-down' | 'check-circle'
    | 'activity';
  const component: VueSfc;
  export default component;
}

declare module '*/InkButton.vue' {
  export type InkButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'capsule';
  export type InkButtonSize = 'sm' | 'md';
  const component: VueSfc;
  export default component;
}

declare module '*/InkSelect.vue' {
  export interface InkSelectOption<T extends string | number = string> {
    value: T;
    label: string;
    subtitle?: string;
    thumbnail?: string;
    group?: string;
    disabled?: boolean;
  }
  const component: VueSfc;
  export default component;
}

declare module '*/InkTabs.vue' {
  export interface InkTabItem {
    id: string;
    label: string;
    icon?: import('./ui/components/SvgIcon.vue').IconName;
    badge?: number | string;
    disabled?: boolean;
  }
  const component: VueSfc;
  export default component;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, unknown>;
  export default component;
}
