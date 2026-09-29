import { useRef } from 'react';
import { ClipboardIcon, LockIcon, PlusIcon, UploadIcon } from '../components/Icons';
import { ACCEPT } from '../lib/image/formats';

interface Props {
  onFiles: (files: File[]) => void;
  dragging: boolean;
  compact?: boolean;
  formats?: string;
  label?: string;
}

/**
 * The whole zone is a native <button>, so it is focusable and opens the file
 * picker with Enter/Space. Dropping works anywhere on the page (see Workspace).
 */
export function Dropzone({ onFiles, dragging, compact, formats = 'JPG · PNG · WebP · AVIF', label = 'Drop images here' }: Props) {
  const input = useRef<HTMLInputElement>(null);

  const picker = (
    <input
      ref={input}
      type="file"
      accept={ACCEPT}
      multiple
      tabIndex={-1}
      className="hidden"
      onChange={(e) => {
        onFiles(Array.from(e.target.files ?? []));
        e.target.value = ''; // allow re-selecting the same file
      }}
    />
  );

  if (compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3.5 text-sm transition-colors ${
            dragging ? 'border-accent bg-accent-soft text-fg' : 'border-line-strong text-muted hover:border-fg/30 hover:text-fg'
          }`}
        >
          <PlusIcon size={15} />
          Add more images
          <span className="hidden text-faint sm:inline">— drop, browse or paste</span>
        </button>
        {picker}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        aria-describedby="dropzone-hint"
        className={`group relative flex min-h-72 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed px-6 py-12 text-center transition-colors sm:min-h-80 ${
          dragging ? 'border-accent bg-accent-soft' : 'border-line-strong bg-surface hover:border-fg/25'
        }`}
      >
        <span
          className={`grid h-12 w-12 place-items-center rounded-xl border transition-colors ${
            dragging ? 'border-accent/40 bg-surface text-accent' : 'border-line bg-subtle text-fg'
          }`}
        >
          <UploadIcon size={20} />
        </span>
        <span className="mt-5 block text-lg font-semibold tracking-tight text-fg">{label}</span>
        <span className="mt-1 block text-sm text-muted">
          or <span className="font-medium text-accent underline decoration-accent/30 underline-offset-4 group-hover:decoration-accent">Browse</span>
        </span>
        <span id="dropzone-hint" className="mt-6 block font-mono text-xs tracking-wide text-muted">
          {formats}
        </span>
        <span className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <LockIcon size={13} /> Processed on your device
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <ClipboardIcon size={13} /> Paste with Ctrl+V
          </span>
        </span>
      </button>
      {picker}
    </>
  );
}
