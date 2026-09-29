import { memo } from 'react';
import { AlertIcon, DownloadIcon, EyeIcon, XIcon } from '../components/Icons';
import { formatBytes, formatPercent, savedPercent } from '../lib/bytes';
import { ERROR_MESSAGES } from '../lib/errors';
import { FORMAT_LABEL } from '../lib/image/formats';
import type { Note } from '../lib/image/types';
import type { QueueItem } from './useImageQueue';

const NOTE_TEXT: Record<Note, string> = {
  original_kept: 'Already optimized — the original is smaller than any re-encode, so it’s kept as is.',
  downscaled_for_target: 'Dimensions were reduced to reach the target size.',
  target_unreachable: 'Couldn’t reach the target size; this is the smallest possible result.',
  clamped: 'Dimensions were reduced to fit this browser’s canvas limit.',
};

interface Props {
  item: QueueItem;
  onRemove: (id: string) => void;
  onDownload: (item: QueueItem) => void;
  onPreview: (item: QueueItem) => void;
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'bad' }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] tracking-wide text-muted uppercase">{label}</dt>
      <dd
        className={`mt-0.5 font-medium tabular-nums ${tone === 'good' ? 'text-accent' : tone === 'bad' ? 'text-danger' : 'text-fg'}`}
      >
        {value}
      </dd>
    </div>
  );
}

export const ImageRow = memo(function ImageRow({ item, onRemove, onDownload, onPreview }: Props) {
  const { file, result, status } = item;
  const saved = result ? savedPercent(file.size, result.blob.size) : 0;
  const busy = status === 'processing';

  const dims =
    result &&
    (result.width === result.origWidth && result.height === result.origHeight
      ? `${result.width} × ${result.height}`
      : `${result.origWidth} × ${result.origHeight} → ${result.width} × ${result.height}`);
  const fmt =
    result &&
    (FORMAT_LABEL[result.inputFormat] === FORMAT_LABEL[result.format]
      ? FORMAT_LABEL[result.format]
      : `${FORMAT_LABEL[result.inputFormat]} → ${FORMAT_LABEL[result.format]}`);

  return (
    <li className="animate-in grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5 lg:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,19rem)_auto]">
      <div className="checker relative h-14 w-14 overflow-hidden rounded-lg border border-line">
        {item.thumbUrl && <img src={item.thumbUrl} alt="" className="h-full w-full object-cover" decoding="async" />}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-surface/60">
            <span className="animate-spin-slow h-4 w-4 rounded-full border-2 border-line-strong border-t-fg" />
          </div>
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-fg" title={file.name}>
          {file.name}
        </p>
        {status === 'error' && item.error ? (
          <p className="mt-1 flex gap-1.5 text-xs leading-5 text-danger" role="alert">
            <AlertIcon size={14} className="mt-0.5 shrink-0" />
            {ERROR_MESSAGES[item.error]}
          </p>
        ) : result ? (
          <>
            <p className="mt-1 font-mono text-xs leading-5 text-muted sm:truncate">
              {dims} · {fmt}
              {result.qualityLabel && ` · ${/^\d+$/.test(result.qualityLabel) ? `Q${result.qualityLabel}` : result.qualityLabel}`}
            </p>
            {result.notes.length > 0 && <p className="mt-1 text-xs leading-5 text-muted">{NOTE_TEXT[result.notes[0]]}</p>}
          </>
        ) : (
          <p className="mt-1 text-xs text-muted">{formatBytes(file.size)} · Processing…</p>
        )}
      </div>

      <dl
        className={`col-span-3 grid grid-cols-3 gap-4 border-t border-line pt-3 text-sm lg:col-span-1 lg:border-0 lg:pt-0 ${
          busy ? 'opacity-50' : ''
        } ${status === 'error' ? 'hidden lg:grid lg:invisible' : ''}`}
      >
        <Stat label="Original" value={formatBytes(file.size)} />
        <Stat label="Compressed" value={result ? formatBytes(result.blob.size) : '—'} />
        <Stat label={saved < 0 ? 'Larger' : 'Saved'} value={result ? formatPercent(saved) : '—'} tone={result ? (saved < 0 ? 'bad' : saved > 0 ? 'good' : undefined) : undefined} />
      </dl>

      <div className="col-start-3 row-start-1 flex items-center gap-1 lg:col-start-auto lg:row-start-auto">
        <button
          type="button"
          className="btn btn-ghost btn-icon hidden sm:inline-flex"
          disabled={!result}
          onClick={() => onPreview(item)}
          aria-label={`Preview ${file.name}`}
          title="Compare before and after"
        >
          <EyeIcon size={16} />
        </button>
        <button
          type="button"
          className="btn btn-secondary h-8 px-2.5 sm:px-3"
          disabled={!result || busy}
          onClick={() => onDownload(item)}
          aria-label={`Download ${file.name}`}
        >
          <DownloadIcon size={15} />
          <span className="hidden sm:inline">Download</span>
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${file.name}`}
          title="Remove"
        >
          <XIcon size={15} />
        </button>
      </div>
    </li>
  );
});
