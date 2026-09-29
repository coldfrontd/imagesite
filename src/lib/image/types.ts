export type InputFormat = 'jpeg' | 'png' | 'webp' | 'avif' | 'gif' | 'bmp';
export type OutputFormat = 'jpeg' | 'png' | 'webp' | 'avif';
export type Mode = 'quality' | 'balanced' | 'compression';

export type ResizeSpec =
  | { kind: 'none' }
  /** Downscale only, never upscale. */
  | { kind: 'maxWidth'; width: number }
  /** Fit inside the box (keepAspect) or stretch to exactly width × height. May upscale. */
  | { kind: 'box'; width: number; height: number; keepAspect: boolean }
  | { kind: 'scale'; percent: number };

export interface ProcessSettings {
  format: OutputFormat | 'original';
  mode: Mode;
  resize: ResizeSpec;
  /** When set, quality is searched automatically to land at or below this size. */
  targetBytes: number | null;
  /** Fill colour used when flattening transparency (JPG output). */
  background: string;
}

export type Note =
  | 'original_kept'
  | 'downscaled_for_target'
  | 'target_unreachable'
  | 'clamped';

export interface ProcessRequest {
  file: Blob;
  settings: ProcessSettings;
  wantThumb: boolean;
  maxCanvasPixels: number;
}

export interface ProcessResult {
  blob: Blob;
  inputFormat: InputFormat;
  format: OutputFormat;
  width: number;
  height: number;
  origWidth: number;
  origHeight: number;
  /** Human label for the quality used, e.g. "82", "Lossless", "128 colors". */
  qualityLabel: string | null;
  notes: Note[];
  thumb?: Blob;
}

export type ErrorCode =
  | 'unsupported_format'
  | 'heic'
  | 'decode_failed'
  | 'too_large'
  | 'out_of_memory'
  | 'encode_failed'
  | 'timeout'
  | 'unknown';

export class ProcessError extends Error {
  code: ErrorCode;
  constructor(code: ErrorCode) {
    super(code);
    this.code = code;
  }
}

export function isMemoryError(e: unknown): boolean {
  if (e instanceof RangeError) return true;
  const msg = e instanceof Error ? e.message : String(e);
  return /memory|allocat|too large|exceeds/i.test(msg);
}

export function toErrorCode(e: unknown): ErrorCode {
  if (e instanceof ProcessError) return e.code;
  if (isMemoryError(e)) return 'out_of_memory';
  return 'unknown';
}
