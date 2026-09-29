/**
 * Reserved placement for future monetisation. Renders nothing until an ad
 * provider is configured, so there are no fake ads and no layout gaps today.
 *
 * To enable: set ADS_ENABLED, render the provider's unit below, reserve a fixed
 * min-height per position to avoid layout shift (CLS), and allow the provider's
 * hosts in the CSP in vercel.json. Keep ads out of the upload/results area.
 */
export type AdPosition = 'tool-bottom' | 'sidebar' | 'content';

const ADS_ENABLED = false;

export function AdSlot({ position }: { position: AdPosition }) {
  if (!ADS_ENABLED) return null;
  return <aside aria-label="Advertisement" data-ad-position={position} className="my-8" />;
}
