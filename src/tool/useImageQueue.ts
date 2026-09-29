import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { analytics, roundedPercent, sizeRange } from '../lib/analytics';
import { savedPercent } from '../lib/bytes';
import { FATAL_ERRORS } from '../lib/errors';
import { ProcessError, type ErrorCode, type ProcessResult, type ProcessSettings } from '../lib/image/types';
import type { ImageProcessor } from '../lib/image/processor';

export interface QueueItem {
  id: string;
  file: File;
  status: 'processing' | 'done' | 'error';
  /** Serialized settings this item was last processed with. */
  runKey: string | null;
  result?: ProcessResult;
  error?: ErrorCode;
  fatal?: boolean;
  thumbUrl?: string;
}

const SETTINGS_DEBOUNCE_MS = 280;
let counter = 0;

// The processor (and its workers) is loaded only once the user adds a file.
let processorPromise: Promise<ImageProcessor> | null = null;
const loadProcessor = () => (processorPromise ??= import('../lib/image/processor').then((m) => m.getProcessor()));

export function useImageQueue(settings: ProcessSettings, tool: string) {
  const [items, setItems] = useState<QueueItem[]>([]);
  const settingsKey = JSON.stringify(settings);
  const [appliedKey, setAppliedKey] = useState(settingsKey);
  const thumbRequested = useRef(new Set<string>());
  const tracked = useRef(new Set<string>());
  const thumbs = useRef(new Map<string, string>());
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Debounce settings so dragging through options doesn't queue dozens of encodes.
  useEffect(() => {
    if (settingsKey === appliedKey) return;
    const t = setTimeout(() => setAppliedKey(settingsKey), SETTINGS_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [settingsKey, appliedKey]);

  const run = useCallback(
    async (item: QueueItem, key: string) => {
      const processor = await loadProcessor();
      processor.cancel(item.id);
      const wantThumb = !thumbRequested.current.has(item.id);
      thumbRequested.current.add(item.id);
      try {
        const result = await processor.run(item.id, { file: item.file, settings: JSON.parse(key), wantThumb });
        // Thumbnail URLs are owned by this ref (not by state updaters, which React may run later).
        if (result.thumb && !thumbs.current.has(item.id) && itemsRef.current.some((i) => i.id === item.id)) {
          thumbs.current.set(item.id, URL.createObjectURL(result.thumb));
        }
        const thumbUrl = thumbs.current.get(item.id);
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id && i.runKey === key
              ? { ...i, status: 'done', result: { ...result, thumb: undefined }, error: undefined, thumbUrl: i.thumbUrl ?? thumbUrl }
              : i,
          ),
        );

        if (!tracked.current.has(item.id)) {
          tracked.current.add(item.id);
          analytics.track('compression_completed', {
            tool,
            input_format: result.inputFormat,
            output_format: result.format,
            size_range: sizeRange(item.file.size),
            saved_percent: roundedPercent(savedPercent(item.file.size, result.blob.size)),
          });
        }
      } catch (e) {
        // Superseded by newer settings or removed: a newer run owns this item now.
        if (e instanceof Error && e.name === 'CancelledError') return;
        const code: ErrorCode = e instanceof ProcessError ? e.code : 'unknown';
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id && i.runKey === key
              ? { ...i, status: 'error', error: code, fatal: FATAL_ERRORS.includes(code), result: undefined }
              : i,
          ),
        );
        analytics.track('processing_failed', { tool, error: code });
      }
    },
    [tool],
  );

  // Process anything that hasn't been processed with the current settings.
  useEffect(() => {
    const stale = items.filter((i) => !i.fatal && i.runKey !== appliedKey);
    if (!stale.length) return;
    const ids = new Set(stale.map((i) => i.id));
    setItems((prev) => prev.map((i) => (ids.has(i.id) ? { ...i, status: 'processing', runKey: appliedKey } : i)));
    for (const item of stale) void run(item, appliedKey);
  }, [items, appliedKey, run]);

  const add = useCallback(
    (files: File[]) => {
      if (!files.length) return;
      const next: QueueItem[] = files.map((file) => ({ id: `img-${++counter}`, file, status: 'processing', runKey: null }));
      setItems((prev) => [...prev, ...next]);
      analytics.track('images_added', { tool, count: files.length });
    },
    [tool],
  );

  const dropThumb = (id: string) => {
    const url = thumbs.current.get(id);
    if (url) URL.revokeObjectURL(url);
    thumbs.current.delete(id);
  };

  const remove = useCallback((id: string) => {
    void processorPromise?.then((p) => p.cancel(id));
    dropThumb(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => {
    for (const i of itemsRef.current) {
      void processorPromise?.then((p) => p.cancel(i.id));
      dropThumb(i.id);
    }
    setItems([]);
  }, []);

  // Free thumbnails when leaving the page.
  useEffect(
    () => () => {
      for (const url of thumbs.current.values()) URL.revokeObjectURL(url);
      thumbs.current.clear();
    },
    [],
  );

  const stats = useMemo(() => {
    const done = items.filter((i) => i.status === 'done' && i.result);
    const original = done.reduce((s, i) => s + i.file.size, 0);
    const compressed = done.reduce((s, i) => s + i.result!.blob.size, 0);
    return {
      total: items.length,
      done: done.length,
      processing: items.filter((i) => i.status === 'processing').length,
      failed: items.filter((i) => i.status === 'error').length,
      original,
      compressed,
      saved: savedPercent(original, compressed),
    };
  }, [items]);

  return { items, add, remove, clear, stats, pending: settingsKey !== appliedKey };
}
