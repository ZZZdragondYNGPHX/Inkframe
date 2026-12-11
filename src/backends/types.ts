import type {
  FinalPromptSnapshot,
  ImageConnection,
  ImageDimensions,
  ModelProfile,
} from '../core/types';

export type BackendErrorCode =
  | 'NETWORK'
  | 'CORS'
  | 'AUTH'
  | 'RATE_LIMIT'
  | 'INVALID_RESPONSE'
  | 'WORKFLOW_ERROR'
  | 'CANCELLED'
  | 'TIMEOUT'
  | 'HTTP_ERROR'
  | 'CONFIG_ERROR';

export class BackendError extends Error {
  readonly code: BackendErrorCode;
  readonly userMessage: string;
  readonly httpStatus?: number;
  readonly retryAfterSec?: number;
  readonly rawDetail?: string;

  constructor(options: {
    code: BackendErrorCode;
    userMessage: string;
    message?: string;
    httpStatus?: number;
    retryAfterSec?: number;
    rawDetail?: string;
    cause?: unknown;
  }) {
    super(options.message ?? options.userMessage, { cause: options.cause });
    this.name = 'BackendError';
    this.code = options.code;
    this.userMessage = options.userMessage;
    this.httpStatus = options.httpStatus;
    this.retryAfterSec = options.retryAfterSec;
    this.rawDetail = options.rawDetail;
  }
}

export interface GenerateImageRequest {
  profile: ModelProfile;
  connection: ImageConnection;
  secret: string;
  prompt: FinalPromptSnapshot;
  dimensions: ImageDimensions;
  seed: number;
  signal: AbortSignal;
  getStHeaders?: () => Record<string, string>;
  onPayloadReady?: (payload: unknown, endpoint: string) => void;
}

export interface GenerateImageResult {
  bytes: Uint8Array;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  extension: 'png' | 'jpg' | 'webp';
  seed?: number;
  width: number;
  height: number;
  responseFormat: string;
  payloadSent: unknown;
  endpoint: string;
}

export interface UnpackedImage {
  bytes: Uint8Array;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  extension: 'png' | 'jpg' | 'webp';
  format: string;
}
