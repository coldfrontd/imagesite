export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 100 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

/** Percentage saved, negative when the output is larger. */
export function savedPercent(original: number, compressed: number): number {
  if (!original) return 0;
  return ((original - compressed) / original) * 100;
}

export function formatPercent(p: number): string {
  const abs = Math.abs(p);
  const s = abs >= 10 || abs === 0 ? Math.round(abs).toString() : abs.toFixed(1);
  return p < 0 ? `+${s}%` : `${s}%`;
}
