import type { BackendType, ModelProfile, PromptDraft, SentenceAnnotation } from '../core/types';

export const SECRET_KEY_PREFIX = {
  llm: 'llm:',
  nai: 'nai:',
  comfyui: 'comfy:',
  openai: 'openai:',
} as const;

export function llmSecretKey(connectionId: string): string {
  return `${SECRET_KEY_PREFIX.llm}${connectionId}`;
}

export function naiSecretKey(connectionId: string): string {
  return imageSecretKey('nai', connectionId);
}

export function comfySecretKey(connectionId: string): string {
  return imageSecretKey('comfyui', connectionId);
}

export function openaiSecretKey(connectionId: string): string {
  return imageSecretKey('openai', connectionId);
}

export function imageSecretKey(type: BackendType, connectionId: string): string {
  return `${SECRET_KEY_PREFIX[type]}${connectionId}`;
}

export function imageModelOrWorkflow(profile: ModelProfile): string {
  switch (profile.backendType) {
    case 'nai': return profile.naiParams?.model ?? '';
    case 'comfyui': return profile.comfyParams?.workflowJson ?? '';
    case 'openai': return profile.openaiParams?.model ?? '';
  }
}

export interface RetrySaveOptions {
  retrySave?: boolean;
}

export interface FloorActionHandlers {
  onEnterAnnotation: (messageId: number, mesElement: HTMLElement) => void;
  onAutoSelectMessage: (messageId: number) => void | Promise<void>;
  onGenerateImage: (
    messageId: number,
    swipeId: string,
    annotationId: string,
    options?: RetrySaveOptions,
  ) => void | Promise<void>;
  onRerunPrompt: (
    messageId: number,
    swipeId: string,
    annotationId: string,
    options?: RetrySaveOptions,
  ) => void | Promise<void>;
  onSyncAndRerunPrompt?: (messageId: number, swipeId: string, annotationId: string, options?: { domText?: string }) => void | Promise<void>;
  onDismissDrift?: (messageId: number, swipeId: string, annotationId: string, options?: { domText?: string }) => void | Promise<void>;
  onCancelTask: (messageId: number, swipeId: string, annotationId: string) => void;
  onUpdateDraft: (
    messageId: number,
    swipeId: string,
    annotationId: string,
    patch: Partial<PromptDraft>,
  ) => void | Promise<void>;
  onDeleteAnnotation: (messageId: number, swipeId: string, annotationId: string) => void | Promise<void>;
  onSelectCandidate: (
    messageId: number,
    swipeId: string,
    annotationId: string,
    candidateId: string | null,
  ) => void | Promise<void>;
  onOpenLightbox: (annotation: SentenceAnnotation, candidateId?: string | null) => void;
}
