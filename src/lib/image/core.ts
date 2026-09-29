import { canvasToBlob, drawScaled, pixels, release, type AnyCanvas } from './canvas';
import { MIME, PNG_COLORS, QUALITY, resolveOutput, sniffFormat } from './formats';
import {
  ProcessError,
  isMemoryError,
  type InputFormat,
  type Note,
  type OutputFormat,
  type ProcessRequest,
  type ProcessResult,
  type ResizeSpec,
} from './types';

/**
 * The whole image pipeline: sniff → decode → resize → encode (→ target-size search).
 * Everything happens in memory in the current browser tab; nothing is sent over the network.
 * The only fetches that can happen here are for our own WASM encoder files (same origin).
 */

const MAX_FILE_BYTES = 256 * 1024 * 1024;
const MAX_INPUT_PIXELS = 150_000_000;
const THUMB_EDGE = 192;

interface Encoded {
  blob: Blob;
  qualityLabel: string | null;
  width: number;
  height: number;
}

export async function processImage(req: ProcessRequest): Promise<ProcessResult> {
  const { file, settings } = req;
  if (file.size > MAX_FILE_BYTES) throw new ProcessError('too_large');

  const input = await sniffFormat(file);
  if (input === 'heic') throw new ProcessError('heic');
  if (!input) throw new ProcessError('unsupported_format');

  const bitmap = await decode(file, input);
  try {
    const ow = bitmap.width;
    const oh = bitmap.height;
    if (ow * oh > MAX_INPUT_PIXELS) throw new ProcessError('too_large');

    const notes: Note[] = [];
    const format = resolveOutput(input, settings.format);
    let [w, h] = targetSize(ow, oh, settings.resize);

    // Stay under the browser's canvas area limit (iOS Safari: ~16.7 MP).
    if (w * h > req.maxCanvasPixels) {
      const s = Math.sqrt(req.maxCanvasPixels / (w * h));
      w = Math.max(1, Math.floor(w * s));
      h = Math.max(1, Math.floor(h * s));
      notes.push('clamped');
    }

    const background = format === 'jpeg' ? settings.background : null;
    const render = (rw: number, rh: number) => drawScaled(bitmap, rw, rh, background);

    let out: Encoded;
    if (settings.targetBytes) {
      out = await encodeToTarget(render, w, h, format, settings.targetBytes, notes);
    } else {
      const canvas = render(w, h);
      try {
        out = { ...(await encodeAt(canvas, format, level(format, settings.mode))), width: w, height: h };
      } finally {
        release(canvas);
      }
    }

    // Re-encoding an already-optimised file can make it bigger. When nothing
    // else changes (same format, same dimensions), hand back the original bytes.
    if (format === input && out.width === ow && out.height === oh && out.blob.size >= file.size) {
      out = { blob: file.slice(0, file.size, MIME[format]), qualityLabel: null, width: ow, height: oh };
      notes.push('original_kept');
    }

    let thumb: Blob | undefined;
    if (req.wantThumb) thumb = await makeThumb(bitmap).catch(() => undefined);

    return {
      blob: out.blob,
      inputFormat: input,
      format,
      width: out.width,
      height: out.height,
      origWidth: ow,
      origHeight: oh,
      qualityLabel: out.qualityLabel,
      notes,
      thumb,
    };
  } catch (e) {
    if (e instanceof ProcessError) throw e;
    if (isMemoryError(e)) throw new ProcessError('out_of_memory');
    throw new ProcessError('encode_failed');
  } finally {
    bitmap.close();
  }
}

async function decode(file: Blob, input: InputFormat): Promise<ImageBitmap> {
  try {
    // Applies EXIF orientation, so phone photos come out upright.
    return await createImageBitmap(file);
  } catch (e) {
    if (input === 'avif') {
      // Older browsers can't decode AVIF natively — fall back to the WASM decoder.
      try {
        const { default: decodeAvif } = await import('@jsquash/avif/decode');
        const data = await decodeAvif(await file.arrayBuffer());
        if (data) return await createImageBitmap(data as ImageData);
      } catch {
        /* fall through */
      }
    }
    if (isMemoryError(e)) throw new ProcessError('out_of_memory');
    throw new ProcessError('decode_failed');
  }
}

export function targetSize(w: number, h: number, r: ResizeSpec): [number, number] {
  const clamp = (n: number) => Math.max(1, Math.round(n));
  switch (r.kind) {
    case 'none':
      return [w, h];
    case 'maxWidth':
      return w <= r.width ? [w, h] : [clamp(r.width), clamp((h * r.width) / w)];
    case 'scale':
      return [clamp((w * r.percent) / 100), clamp((h * r.percent) / 100)];
    case 'box': {
      if (!r.keepAspect) return [clamp(r.width), clamp(r.height)];
      const s = Math.min(r.width / w, r.height / h);
      return [clamp(w * s), clamp(h * s)];
    }
  }
}

/** Mode → encoder level: quality 0–1 for lossy formats, palette size for PNG. */
function level(format: OutputFormat, mode: ProcessRequest['settings']['mode']): number {
  return format === 'png' ? PNG_COLORS[mode] : QUALITY[format][mode];
}

async function encodeAt(canvas: AnyCanvas, format: OutputFormat, lvl: number) {
  return format === 'png'
    ? { blob: await encodePng(canvas, lvl), qualityLabel: lvl === 0 ? 'Lossless' : `${lvl} colors` }
    : { blob: await encodeLossy(canvas, format, lvl), qualityLabel: String(Math.round(lvl * 100)) };
}

async function encodeLossy(canvas: AnyCanvas, format: Exclude<OutputFormat, 'png'>, q: number): Promise<Blob> {
  if (format === 'jpeg') return canvasToBlob(canvas, MIME.jpeg, q);

  if (format === 'webp') {
    const native = await canvasToBlob(canvas, MIME.webp, q);
    // Safari silently returns PNG when it can't encode WebP.
    if (native.type === MIME.webp) return native;
    const { default: encodeWebp } = await import('@jsquash/webp/encode');
    const buf = await encodeWebp(pixels(canvas), { quality: Math.round(q * 100) });
    return new Blob([buf], { type: MIME.webp });
  }

  // No browser encodes AVIF via canvas yet, so always use the WASM encoder (libavif).
  const { default: encodeAvif } = await import('@jsquash/avif/encode');
  const px = canvas.width * canvas.height;
  const buf = await encodeAvif(pixels(canvas), {
    quality: Math.round(q * 100),
    speed: px > 4_000_000 ? 8 : 6,
  });
  return new Blob([buf], { type: MIME.avif });
}

async function encodePng(canvas: AnyCanvas, colors: number): Promise<Blob> {
  const { default: UPNG } = await import('upng-js');
  const data = pixels(canvas);
  const buf = UPNG.encode([data.data.buffer as ArrayBuffer], canvas.width, canvas.height, colors);
  return new Blob([buf], { type: MIME.png });
}

/**
 * Find the highest quality that fits the byte budget (binary search). If even the
 * lowest sensible quality is too big, progressively reduce dimensions.
 */
async function encodeToTarget(
  render: (w: number, h: number) => AnyCanvas,
  w: number,
  h: number,
  format: OutputFormat,
  target: number,
  notes: Note[],
): Promise<Encoded> {
  const scales = [1, 0.85, 0.7, 0.55, 0.42, 0.32, 0.25];
  let smallest: Encoded | null = null;

  for (const s of scales) {
    const rw = Math.max(1, Math.round(w * s));
    const rh = Math.max(1, Math.round(h * s));
    const canvas = render(rw, rh);
    try {
      const r = format === 'png' ? await searchPng(canvas, target) : await searchQuality(canvas, format, target);
      const enc = { ...r, width: rw, height: rh };
      if (!smallest || enc.blob.size < smallest.blob.size) smallest = enc;
      if (enc.blob.size <= target) {
        if (s < 1) notes.push('downscaled_for_target');
        return enc;
      }
    } finally {
      release(canvas);
    }
  }
  notes.push('target_unreachable');
  return smallest!;
}

async function searchQuality(canvas: AnyCanvas, format: Exclude<OutputFormat, 'png'>, target: number) {
  // AVIF encodes are slow, so it gets fewer iterations over a narrower range.
  const [minQ, maxQ, iterations] = format === 'avif' ? [0.2, 0.85, 4] : [0.1, 0.95, 6];
  const label = (q: number) => String(Math.round(q * 100));

  const top = await encodeLossy(canvas, format, maxQ);
  if (top.size <= target) return { blob: top, qualityLabel: label(maxQ) };
  const bottom = await encodeLossy(canvas, format, minQ);
  if (bottom.size > target) return { blob: bottom, qualityLabel: label(minQ) };

  let best = { blob: bottom, qualityLabel: label(minQ) };
  let lo = minQ;
  let hi = maxQ;
  for (let i = 0; i < iterations; i++) {
    const mid = Math.round(((lo + hi) / 2) * 100) / 100;
    if (mid <= lo || mid >= hi) break;
    const blob = await encodeLossy(canvas, format, mid);
    if (blob.size <= target) {
      best = { blob, qualityLabel: label(mid) };
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return best;
}

async function searchPng(canvas: AnyCanvas, target: number) {
  let smallest: { blob: Blob; qualityLabel: string } | null = null;
  for (const colors of [0, 256, 128, 64, 32, 16]) {
    const blob = await encodePng(canvas, colors);
    const r = { blob, qualityLabel: colors === 0 ? 'Lossless' : `${colors} colors` };
    if (blob.size <= target) return r;
    if (!smallest || blob.size < smallest.blob.size) smallest = r;
  }
  return smallest!;
}

async function makeThumb(bitmap: ImageBitmap): Promise<Blob> {
  const s = Math.min(1, THUMB_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = drawScaled(
    bitmap,
    Math.max(1, Math.round(bitmap.width * s)),
    Math.max(1, Math.round(bitmap.height * s)),
    null,
  );
  try {
    return await canvasToBlob(canvas, MIME.webp, 0.8);
  } finally {
    release(canvas);
  }
}
