import { useEffect, useRef, useState } from 'react';
import { DownloadIcon, XIcon } from '../components/Icons';
import { formatBytes, formatPercent, savedPercent } from '../lib/bytes';
import type { QueueItem } from './useImageQueue';

/** Before/after comparison in a native <dialog> (focus trap and Esc for free). */
export function PreviewDialog({
  item,
  onClose,
  onDownload,
}: {
  item: QueueItem | null;
  onClose: () => void;
  onDownload: (item: QueueItem) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [split, setSplit] = useState(50);
  const [urls, setUrls] = useState<{ before: string; after: string } | null>(null);

  useEffect(() => {
    if (!item?.result) return;
    const before = URL.createObjectURL(item.file);
    const after = URL.createObjectURL(item.result.blob);
    setUrls({ before, after });
    setSplit(50);
    ref.current?.showModal();
    return () => {
      URL.revokeObjectURL(before);
      URL.revokeObjectURL(after);
      setUrls(null);
    };
  }, [item]);

  const result = item?.result;
  const saved = item && result ? savedPercent(item.file.size, result.blob.size) : 0;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="preview-title"
      className="m-auto w-[min(64rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {item && result && urls && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
            <h2 id="preview-title" className="min-w-0 truncate text-sm font-medium">
              {item.file.name}
            </h2>
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => ref.current?.close()} aria-label="Close preview">
              <XIcon size={16} />
            </button>
          </div>

          <div className="checker relative min-h-0 flex-1 select-none">
            <div className="relative mx-auto aspect-[var(--ar)] max-h-[65dvh]" style={{ ['--ar' as string]: `${result.width}/${result.height}` }}>
              <img src={urls.before} alt="Original" className="absolute inset-0 h-full w-full object-contain" draggable={false} />
              <img
                src={urls.after}
                alt="Compressed"
                className="absolute inset-0 h-full w-full object-contain"
                style={{ clipPath: `inset(0 0 0 ${split}%)` }}
                draggable={false}
              />
              <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.25)]" style={{ left: `${split}%` }} />
              <span className="absolute top-3 left-3 rounded-md bg-black/65 px-2 py-1 text-xs font-medium text-white">
                Original · {formatBytes(item.file.size)}
              </span>
              <span className="absolute top-3 right-3 rounded-md bg-black/65 px-2 py-1 text-xs font-medium text-white">
                Compressed · {formatBytes(result.blob.size)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-line px-5 py-4 sm:flex-row sm:items-center">
            <label className="flex flex-1 items-center gap-3 text-xs text-muted">
              <span className="shrink-0">Compare</span>
              <input
                type="range"
                min={0}
                max={100}
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
                aria-label="Comparison divider position"
              />
            </label>
            <p className="text-sm text-muted tabular-nums">
              {saved >= 0 ? 'Saved' : 'Larger by'} <span className="font-medium text-fg">{formatPercent(saved)}</span>
            </p>
            <button type="button" className="btn btn-primary" onClick={() => onDownload(item)}>
              <DownloadIcon size={15} /> Download
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
