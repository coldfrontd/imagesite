/**
 * The mark: an image frame whose content collapses into a 2×2 pixel block in
 * one corner — "image" + "compression" + "pixels" in a single glyph.
 */
export function LogoMark({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect x="2.25" y="2.25" width="19.5" height="19.5" rx="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="6.5" y="11.5" width="2.75" height="2.75" rx="0.6" fill="currentColor" opacity="0.45" />
      <rect x="6.5" y="14.75" width="2.75" height="2.75" rx="0.6" fill="currentColor" />
      <rect x="9.75" y="14.75" width="2.75" height="2.75" rx="0.6" fill="currentColor" opacity="0.45" />
      <path d="M17.5 6.5 12.75 11.25M12.75 8v3.25H16" fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-fg">
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-tight">ImageKit</span>
    </span>
  );
}
