import type { ErrorCode } from './image/types';

export const ERROR_MESSAGES: Record<ErrorCode | 'zip_failed', string> = {
  unsupported_format: 'This file type isn’t supported. Use JPG, PNG, WebP or AVIF.',
  heic: 'HEIC photos aren’t supported yet. On iPhone, export as JPG or set Camera → Formats → Most Compatible.',
  decode_failed: 'This image couldn’t be read. The file may be damaged or incomplete.',
  too_large: 'This image is too large to process in the browser (limit: 256 MB or 150 megapixels).',
  out_of_memory: 'Your browser ran out of memory on this image. Try a smaller max width, or fewer images at once.',
  encode_failed: 'Conversion failed. Try a different output format.',
  timeout: 'This image took too long to process. Try a smaller max width or a faster format like WebP.',
  unknown: 'Something went wrong while processing this image. Please try again.',
  zip_failed: 'The ZIP file couldn’t be created, probably due to memory limits. Try downloading images individually.',
};

/** Errors that won't go away by changing settings. */
export const FATAL_ERRORS: ErrorCode[] = ['unsupported_format', 'heic', 'decode_failed', 'too_large'];
