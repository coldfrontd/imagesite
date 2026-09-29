import { ProcessError } from './types';

// Works both inside a Web Worker (OffscreenCanvas) and on the main thread.
export type AnyCanvas = OffscreenCanvas | HTMLCanvasElement;
type Ctx = CanvasRenderingContext2D;

export function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

export function context(canvas: AnyCanvas): Ctx {
  // Browsers return null (rather than throwing) when a canvas is too large for available memory.
  const ctx = canvas.getContext('2d') as Ctx | null;
  if (!ctx) throw new ProcessError('out_of_memory');
  return ctx;
}

export function canvasToBlob(canvas: AnyCanvas, type: string, quality?: number): Promise<Blob> {
  if ('convertToBlob' in canvas) return canvas.convertToBlob({ type, quality });
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new ProcessError('encode_failed'))), type, quality),
  );
}

export function pixels(canvas: AnyCanvas): ImageData {
  return context(canvas).getImageData(0, 0, canvas.width, canvas.height);
}

/** Free the backing store immediately instead of waiting for GC. */
export function release(canvas: AnyCanvas): void {
  canvas.width = 0;
  canvas.height = 0;
}

/**
 * High-quality resize. Large reductions are done in successive halvings, which
 * avoids the aliasing a single bilinear drawImage produces in some browsers.
 */
export function drawScaled(
  source: ImageBitmap,
  width: number,
  height: number,
  background: string | null,
): AnyCanvas {
  let current: CanvasImageSource = source;
  let cw = source.width;
  let ch = source.height;
  let step: AnyCanvas | null = null;

  while (cw / 2 >= width && ch / 2 >= height) {
    const nw = Math.max(width, Math.round(cw / 2));
    const nh = Math.max(height, Math.round(ch / 2));
    const next = createCanvas(nw, nh);
    const ctx = context(next);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(current, 0, 0, nw, nh);
    if (step) release(step);
    step = next;
    current = next;
    cw = nw;
    ch = nh;
  }

  const out = createCanvas(width, height);
  const ctx = context(out);
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(current, 0, 0, width, height);
  if (step) release(step);
  return out;
}
