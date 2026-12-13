import type { TextAnchor } from '../core/types';

export interface PendingSelection {
  id: string;
  start: number;
  end: number;
  tokenStart?: number;
  tokenEnd?: number;
  anchor: TextAnchor;
  preview: string;
}

export type AnnotationInputMode = 'desktop' | 'mobile';

export interface AnnotationSessionState {
  active: boolean;
  chatId: string;
  messageId: number | null;
  swipeId: string;
  inputMode: AnnotationInputMode;
  selections: PendingSelection[];
  /** Active pending selection ID currently showing start/end adjustment handles */
  activeSelectionId?: string | null;
  /** Optional legacy range anchor token kept for AnnotationBar compatibility */
  rangeAnchorToken?: number | null;
}

export interface AnnotationModeCallbacks {
  onConfirm: (payload: {
    chatId: string;
    messageId: number;
    swipeId: string;
    expectedMessageText: string;
    domText: string;
    selections: PendingSelection[];
  }) => void | Promise<void>;
  onConfirmComic?: AnnotationModeCallbacks['onConfirm'];
  onSelectExisting?: (annotationId: string) => void;
  onNotice?: (message: string) => void;
}
