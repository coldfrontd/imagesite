import { ProcessError, toErrorCode, type ErrorCode, type ProcessRequest, type ProcessResult } from './types';

/**
 * A small pool of Web Workers that run the image pipeline off the main thread,
 * so the UI never freezes. Falls back to the main thread when the browser lacks
 * OffscreenCanvas or module workers.
 */

const TASK_TIMEOUT_MS = 180_000;

export class CancelledError extends Error {
  name = 'CancelledError';
}

interface Task {
  id: string;
  req: Omit<ProcessRequest, 'maxCanvasPixels'>;
  resolve: (r: ProcessResult) => void;
  reject: (e: unknown) => void;
}

interface Slot {
  worker: Worker | null; // null = main-thread slot
  busy: boolean;
  completed: number;
  pending?: { msgId: number; task: Task; timer: ReturnType<typeof setTimeout> };
}

function supportsWorkerCanvas(): boolean {
  try {
    return (
      typeof Worker !== 'undefined' &&
      typeof OffscreenCanvas !== 'undefined' &&
      !!new OffscreenCanvas(1, 1).getContext('2d')
    );
  } catch {
    return false;
  }
}

function maxCanvasPixels(): number {
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  return iOS ? 16_777_216 : 100_000_000;
}

function poolSize(): number {
  const cores = navigator.hardwareConcurrency || 2;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (memory !== undefined && memory <= 4) return 1;
  return Math.max(1, Math.min(3, Math.floor(cores / 2)));
}

export class ImageProcessor {
  private slots: Slot[] = [];
  private queue: Task[] = [];
  private useWorkers = supportsWorkerCanvas();
  private size = this.useWorkers ? poolSize() : 1;
  private maxPixels = maxCanvasPixels();
  private seq = 0;

  run(id: string, req: Task['req']): Promise<ProcessResult> {
    return new Promise((resolve, reject) => {
      this.queue.push({ id, req, resolve, reject });
      this.pump();
    });
  }

  /** Drop queued (not yet started) work for this item. */
  cancel(id: string): void {
    this.queue = this.queue.filter((t) => {
      if (t.id !== id) return true;
      t.reject(new CancelledError());
      return false;
    });
  }

  dispose(): void {
    for (const s of this.slots) s.worker?.terminate();
    this.slots = [];
    this.queue = [];
  }

  private pump(): void {
    while (this.queue.length) {
      const slot = this.freeSlot();
      if (!slot) return;
      this.exec(slot, this.queue.shift()!);
    }
  }

  private freeSlot(): Slot | null {
    const idle = this.slots.find((s) => !s.busy);
    if (idle) return idle;
    if (this.slots.length >= this.size) return null;
    const slot: Slot = { worker: this.useWorkers ? this.spawn() : null, busy: false, completed: 0 };
    this.slots.push(slot);
    if (slot.worker) this.wire(slot);
    return slot;
  }

  private spawn(): Worker | null {
    try {
      return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    } catch {
      this.fallBackToMainThread();
      return null;
    }
  }

  private fallBackToMainThread(): void {
    this.useWorkers = false;
    this.size = 1;
  }

  private wire(slot: Slot): void {
    const worker = slot.worker!;
    worker.onmessage = (e: MessageEvent<{ id: number; ok: boolean; result?: ProcessResult; code?: ErrorCode }>) => {
      const p = slot.pending;
      if (!p || e.data.id !== p.msgId) return;
      clearTimeout(p.timer);
      slot.pending = undefined;
      slot.busy = false;
      slot.completed++;
      if (e.data.ok) p.task.resolve(e.data.result!);
      else p.task.reject(new ProcessError(e.data.code ?? 'unknown'));
      this.pump();
    };
    worker.onerror = (e) => {
      e.preventDefault();
      const p = slot.pending;
      if (p) clearTimeout(p.timer);
      slot.pending = undefined;
      if (slot.completed === 0) {
        // The worker never ran a task: the browser can't load it. Retry on the main thread.
        this.slots.forEach((s) => s.worker?.terminate());
        this.slots = [];
        this.fallBackToMainThread();
        if (p) this.queue.unshift(p.task);
      } else {
        this.recycle(slot);
        p?.task.reject(new ProcessError('out_of_memory'));
      }
      this.pump();
    };
  }

  private recycle(slot: Slot): void {
    slot.worker?.terminate();
    this.slots = this.slots.filter((s) => s !== slot);
  }

  private exec(slot: Slot, task: Task): void {
    slot.busy = true;
    const req: ProcessRequest = { ...task.req, maxCanvasPixels: this.maxPixels };

    if (!slot.worker) {
      // Main-thread fallback: yield first so the UI can paint the "processing" state.
      setTimeout(async () => {
        try {
          const { processImage } = await import('./core');
          task.resolve(await processImage(req));
        } catch (e) {
          task.reject(new ProcessError(toErrorCode(e)));
        } finally {
          slot.busy = false;
          this.pump();
        }
      }, 16);
      return;
    }

    const msgId = ++this.seq;
    const timer = setTimeout(() => {
      // A hung or crashed worker: replace it so the rest of the queue keeps moving.
      slot.pending = undefined;
      this.recycle(slot);
      task.reject(new ProcessError('timeout'));
      this.pump();
    }, TASK_TIMEOUT_MS);
    slot.pending = { msgId, task, timer };
    slot.worker.postMessage({ id: msgId, req });
  }
}

let shared: ImageProcessor | null = null;
export function getProcessor(): ImageProcessor {
  return (shared ??= new ImageProcessor());
}
