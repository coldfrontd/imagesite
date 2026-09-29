import type { InputFormat, Mode, OutputFormat } from './types';

export const OUTPUT_FORMATS: OutputFormat[] = ['jpeg', 'png', 'webp', 'avif'];

export const MIME: Record<OutputFormat, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
};

export const EXT: Record<OutputFormat, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  avif: 'avif',
};

export const FORMAT_LABEL: Record<InputFormat, string> = {
  jpeg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
};

export const ACCEPT =
  'image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp';

/**
 * Lossy quality (0–1) per format and mode. AVIF uses a lower scale because its
 * quantiser is far more efficient: q≈0.58 looks comparable to JPEG q≈0.8.
 */
export const QUALITY: Record<Exclude<OutputFormat, 'png'>, Record<Mode, number>> = {
  jpeg: { quality: 0.9, balanced: 0.8, compression: 0.65 },
  webp: { quality: 0.9, balanced: 0.8, compression: 0.65 },
  avif: { quality: 0.72, balanced: 0.58, compression: 0.45 },
};

/** PNG is lossless by nature; "compression" means palette quantisation. 0 = lossless. */
export const PNG_COLORS: Record<Mode, number> = { quality: 0, balanced: 256, compression: 128 };

/** Identify a file by its magic bytes rather than trusting the extension or MIME type. */
export async function sniffFormat(blob: Blob): Promise<InputFormat | 'heic' | null> {
  const b = new Uint8Array(await blob.slice(0, 64).arrayBuffer());
  if (b.length < 12) return null;
  const ascii = (start: number, end: number) => String.fromCharCode(...b.subarray(start, end));

  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return 'png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  if (ascii(0, 4) === 'GIF8') return 'gif';
  if (ascii(0, 2) === 'BM') return 'bmp';
  if (ascii(4, 8) === 'ftyp') {
    const boxSize = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
    const brands = ascii(8, Math.min(boxSize, b.length));
    if (/avif|avis/.test(brands)) return 'avif';
    if (/heic|heix|hevc|hevx|heim|heis|mif1|msf1/.test(brands)) return 'heic';
  }
  return null;
}

export function resolveOutput(input: InputFormat, format: OutputFormat | 'original'): OutputFormat {
  if (format !== 'original') return format;
  return input === 'gif' || input === 'bmp' ? 'png' : input;
}

export function outputName(name: string, format: OutputFormat): string {
  const base = name.replace(/\.[^./\\]+$/, '') || 'image';
  return `${base}.${EXT[format]}`;
}
