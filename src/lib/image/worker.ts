import { processImage } from './core';
import { toErrorCode, type ProcessRequest } from './types';

// Typed loosely so this file can share the DOM tsconfig with the rest of the app.
const scope = self as unknown as {
  onmessage: ((e: MessageEvent<{ id: number; req: ProcessRequest }>) => void) | null;
  postMessage(message: unknown): void;
};

scope.onmessage = async (e) => {
  const { id, req } = e.data;
  try {
    const result = await processImage(req);
    scope.postMessage({ id, ok: true, result });
  } catch (err) {
    scope.postMessage({ id, ok: false, code: toErrorCode(err) });
  }
};
