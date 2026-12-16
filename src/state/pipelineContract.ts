import type { GalOpenOptions } from './galSession';
import type { EnterAnnotationOptions } from '../annotation/mode';
import type { PendingSelection } from '../annotation/types';
import type { BackendType, CritiqueFinding, ModelProfile, PromptDraft, SentenceAnnotation, StoryboardPage, TtsBackendType, VisualCritique } from '../core/types';
import type { ComicViewerPayload, IllustrationStudioPayload } from '../ui/studioState';

export const SECRET_KEY_PREFIX = {
  llm: 'llm:',
  nai: 'nai:',
  comfyui: 'comfy:',
  openai: 'openai:',
} as const;

export const TTS_SECRET_KEY_PREFIX = 'tts:';

export function ttsSecretKey(type: TtsBackendType, connectionId: string): string {
  return `${TTS_SECRET_KEY_PREFIX}${type}:${connectionId}`;
}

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
    case 'comfyui': {
      // API workflows can include inline files, secrets and unquoted numeric placeholders.
      const nodes = profile.comfyParams?.workflowJson.match(/"class_type"\s*:/g)?.length;
      return nodes ? `ComfyUI 工作流（${nodes} 节点）` : 'ComfyUI 工作流';
    }
    case 'openai': return profile.openaiParams?.model ?? '';
  }
}

export interface AvatarImageOptions { profileId?: string; signal?: AbortSignal }
export interface SaveAvatarOptions extends AvatarImageOptions { scope?: 'global' | 'chat' }
export interface QuickChatCharacterInput extends AvatarImageOptions {
  qualifier?: string;
  name: string;
  staticTags?: string;
  staticNatural?: string;
  briefNote?: string;
}

export interface RetrySaveOptions {
  retrySave?: boolean;
}

export type FloorAnnotationOptions = Pick<EnterAnnotationOptions, 'mode' | 'profileId' | 'initialSelections' | 'chatId' | 'swipeId'>;

export interface FloorActionHandlers {
  onEnterAnnotation: (messageId: number, mesElement: HTMLElement,
    optionsOrSelections?: FloorAnnotationOptions | readonly PendingSelection[]) => void;
  onRunComicPageForMessage: (messageId: number) => void | Promise<void>;
  onAutoSelectMessage: (messageId: number) => void | Promise<void>;
  onGenerateImage: (
    messageId: number,
    swipeId: string,
    annotationId: string,
    options?: RetrySaveOptions & { storyboardPageId?: string },
  ) => void | Promise<void>;
  onRerunPrompt: (
    messageId: number,
    swipeId: string,
    annotationId: string,
    options?: RetrySaveOptions & { storyboardPageId?: string },
  ) => void | Promise<void>;
  onSyncAndRerunPrompt?: (messageId: number, swipeId: string, annotationId: string, options?: { domText?: string }) => void | Promise<void>;
  onDismissDrift?: (messageId: number, swipeId: string, annotationId: string, options?: { domText?: string }) => void | Promise<void>;
  onCancelTask: (
    messageId: number,
    swipeId: string,
    annotationId: string,
    options?: { expectedStoryboardPageId?: string },
  ) => void;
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
  onRunVisionCritique?: (messageId: number, swipeId: string, annotationId: string, candidateId: string) => Promise<VisualCritique | undefined>;
  onSaveManualCritique?: (messageId: number, swipeId: string, annotationId: string, candidateId: string,
    findings: CritiqueFinding[]) => Promise<VisualCritique | undefined>;
  onSaveAndApplyCritiqueRepair?: (messageId: number, swipeId: string, annotationId: string, candidateId: string,
    findings: CritiqueFinding[], options?: { useBaseImage?: boolean }) => Promise<{ summary: string } | undefined>;
  onApplyCritiqueRepair?: (messageId: number, swipeId: string, annotationId: string, candidateId: string,
    options?: { useBaseImage?: boolean }) => Promise<{ summary: string } | undefined>;
  onSetSceneAnchor?: (messageId: number, swipeId: string, imagePath: string | undefined) => Promise<void>;
  onStartEditFromCandidate?: (messageId: number, swipeId: string, annotationId: string, candidateId: string,
    editInstruction?: string) => Promise<void>;
  onOpenIllustrationStudio?: (payload: IllustrationStudioPayload) => void;
  onOpenComicViewer?: (payload: ComicViewerPayload) => void;
  onOpenStoryboard?: (payload: { messageId: number; swipeId: string; annotationId?: string; candidateId?: string;
    pageId?: string; initialPage?: StoryboardPage }) => void;
  onOpenContinuity?: (messageId?: number) => void;
  onJumpToMessage?: (messageId: number) => void;
}

// The application entry point adds the full-screen stage to the pipeline's floor actions.
export interface GalFloorActionHandlers extends FloorActionHandlers {
  onOpenGalStage?: (payload: GalOpenOptions) => void;
}
