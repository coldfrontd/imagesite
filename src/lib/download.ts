import { analytics, sizeRange } from './analytics';

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give the browser time to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Unique names inside a ZIP: photo.jpg, photo-2.jpg, photo-3.jpg… */
export function dedupeNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const key = name.toLowerCase();
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    if (n === 1) return name;
    const dot = name.lastIndexOf('.');
    return dot > 0 ? `${name.slice(0, dot)}-${n}${name.slice(dot)}` : `${name}-${n}`;
  });
}

/** Builds the archive in the browser. Images are already compressed, so entries are stored, not deflated. */
export async function downloadZip(files: { name: string; blob: Blob }[], zipName: string, tool: string): Promise<void> {
  const { zip } = await import('fflate');
  const names = dedupeNames(files.map((f) => f.name));
  const entries: Record<string, [Uint8Array, { level: 0 }]> = {};
  const buffers = await Promise.all(files.map((f) => f.blob.arrayBuffer()));
  buffers.forEach((buf, i) => (entries[names[i]] = [new Uint8Array(buf), { level: 0 }]));

  const data = await new Promise<Uint8Array>((resolve, reject) =>
    zip(entries, (err, out) => (err ? reject(err) : resolve(out))),
  );
  const blob = new Blob([data as BlobPart], { type: 'application/zip' });
  downloadBlob(blob, zipName);
  analytics.track('zip_downloaded', { tool, count: files.length, size_range: sizeRange(blob.size) });
}
