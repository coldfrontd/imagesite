import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertIcon, DownloadIcon } from '../components/Icons';
import { analytics, roundedPercent, sizeRange } from '../lib/analytics';
import { formatBytes, formatPercent, savedPercent } from '../lib/bytes';
import { downloadBlob, downloadZip } from '../lib/download';
import { ERROR_MESSAGES } from '../lib/errors';
import { outputName } from '../lib/image/formats';
import { Dropzone } from './Dropzone';
import { ImageRow } from './ImageRow';
import { PreviewDialog } from './PreviewDialog';
import type { QueueItem, useImageQueue } from './useImageQueue';

type Queue = ReturnType<typeof useImageQueue>;

interface Props {
  queue: Queue;
  tool: string;
  settings: ReactNode;
  formats?: string;
  dropLabel?: string;
}

function filesFrom(dt: DataTransfer | null): File[] {
  return dt ? Array.from(dt.files) : [];
}

/** Dropzone → settings → per-image results → totals & bulk download. Shared by every tool page. */
export function Workspace({ queue, tool, settings, formats, dropLabel }: Props) {
  const { items, add, remove, clear, stats } = queue;
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<QueueItem | null>(null);
  const [zipState, setZipState] = useState<'idle' | 'working' | 'error'>('idle');
  const dragDepth = useRef(0);

  // Accept drops and pastes anywhere on the page, not just on the zone.
  useEffect(() => {
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes('Files');
    const onEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragDepth.current++;
      setDragging(true);
    };
    const onLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (!dragDepth.current) setDragging(false);
    };
    const onOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      add(filesFrom(e.dataTransfer));
    };
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith('image/'));
      if (!files.length) return;
      e.preventDefault();
      // Clipboard images are usually called "image.png"; give them distinct names.
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      add(files.map((f, i) => new File([f], f.name === 'image.png' ? `pasted-${stamp}${i ? `-${i}` : ''}.png` : f.name, { type: f.type })));
    };
    addEventListener('dragenter', onEnter);
    addEventListener('dragleave', onLeave);
    addEventListener('dragover', onOver);
    addEventListener('drop', onDrop);
    addEventListener('paste', onPaste);
    return () => {
      removeEventListener('dragenter', onEnter);
      removeEventListener('dragleave', onLeave);
      removeEventListener('dragover', onOver);
      removeEventListener('drop', onDrop);
      removeEventListener('paste', onPaste);
    };
  }, [add]);

  const downloadOne = useCallback(
    (item: QueueItem) => {
      const r = item.result;
      if (!r) return;
      downloadBlob(r.blob, outputName(item.file.name, r.format));
      const props = {
        tool,
        input_format: r.inputFormat,
        output_format: r.format,
        size_range: sizeRange(item.file.size),
        saved_percent: roundedPercent(savedPercent(item.file.size, r.blob.size)),
      };
      analytics.track('image_downloaded', props);
      if (r.inputFormat !== r.format) analytics.track('format_converted', props);
    },
    [tool],
  );

  const downloadAll = async () => {
    const done = items.filter((i) => i.status === 'done' && i.result);
    if (done.length === 1) return downloadOne(done[0]);
    setZipState('working');
    try {
      await downloadZip(
        done.map((i) => ({ name: outputName(i.file.name, i.result!.format), blob: i.result!.blob })),
        'imagekit-images.zip',
        tool,
      );
      setZipState('idle');
    } catch {
      setZipState('error');
    }
  };

  const busy = stats.processing > 0 || queue.pending;
  const status = !items.length
    ? ''
    : busy
      ? `Processing ${stats.processing || items.length} of ${stats.total} images…`
      : `Done. ${stats.done} ${stats.done === 1 ? 'image' : 'images'} ready, ${formatPercent(stats.saved)} ${stats.saved >= 0 ? 'smaller' : 'larger'} in total.${
          stats.failed ? ` ${stats.failed} could not be processed.` : ''
        }`;

  return (
    <div>
      {/* Screen-reader progress announcements */}
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      {items.length === 0 ? (
        <Dropzone onFiles={add} dragging={dragging} formats={formats} label={dropLabel} />
      ) : (
        <div className="card overflow-hidden">
          <div className="border-b border-line bg-subtle/50 p-4 sm:p-5">{settings}</div>

          <div className="flex flex-col gap-4 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:flex sm:gap-8">
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Images</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {stats.total}
                  {busy && <span className="ml-1.5 text-xs font-normal text-muted">({stats.done} done)</span>}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Original size</dt>
                <dd className="mt-0.5 font-medium tabular-nums">{formatBytes(stats.original)}</dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Compressed</dt>
                <dd className="mt-0.5 font-medium tabular-nums">{formatBytes(stats.compressed)}</dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Saved</dt>
                <dd className={`mt-0.5 font-medium tabular-nums ${stats.saved > 0 ? 'text-accent' : stats.saved < 0 ? 'text-danger' : ''}`}>
                  {stats.done ? formatPercent(stats.saved) : '—'}
                </dd>
              </div>
            </dl>
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost" onClick={clear}>
                Clear
              </button>
              <button type="button" className="btn btn-primary flex-1 sm:flex-none" disabled={!stats.done || busy || zipState === 'working'} onClick={downloadAll}>
                <DownloadIcon size={15} />
                {zipState === 'working' ? 'Creating ZIP…' : stats.done > 1 ? 'Download all as ZIP' : 'Download'}
              </button>
            </div>
          </div>

          {zipState === 'error' && (
            <p className="flex gap-2 border-b border-line bg-danger-soft px-5 py-3 text-sm text-danger" role="alert">
              <AlertIcon size={16} className="mt-0.5 shrink-0" />
              {ERROR_MESSAGES.zip_failed}
            </p>
          )}

          <ul className="divide-y divide-line" aria-label="Images">
            {items.map((item) => (
              <ImageRow key={item.id} item={item} onRemove={remove} onDownload={downloadOne} onPreview={setPreview} />
            ))}
          </ul>

          <div className="border-t border-line p-4 sm:p-5">
            <Dropzone onFiles={add} dragging={dragging} compact />
          </div>
        </div>
      )}

      <PreviewDialog item={preview} onClose={() => setPreview(null)} onDownload={downloadOne} />
    </div>
  );
}
