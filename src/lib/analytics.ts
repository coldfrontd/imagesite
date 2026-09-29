/**
 * Privacy-first analytics abstraction.
 *
 * Only anonymous, aggregated product metrics are allowed through here: which tool
 * was used, formats, a coarse size bucket and a rounded compression percentage.
 * Never pass file names, image contents, pixel data or anything user-identifying.
 *
 * No provider is wired up by default — events are dropped in production and
 * logged in development. To add one (Plausible, Umami, PostHog…), implement
 * `AnalyticsProvider` and call `analytics.setProvider()` in main.tsx, and
 * remember to allow its host in the Content-Security-Policy in vercel.json.
 */

export type AnalyticsEvent =
  | 'compression_completed'
  | 'image_downloaded'
  | 'format_converted'
  | 'zip_downloaded'
  | 'images_added'
  | 'processing_failed';

export type EventProps = Record<string, string | number | boolean>;

export interface AnalyticsProvider {
  track(event: AnalyticsEvent, props: EventProps): void;
}

const devLogger: AnalyticsProvider = {
  track: (event, props) => console.debug('[analytics]', event, props),
};
const noop: AnalyticsProvider = { track: () => {} };

let provider: AnalyticsProvider = import.meta.env.DEV ? devLogger : noop;

export const analytics = {
  setProvider(p: AnalyticsProvider) {
    provider = p;
  },
  track(event: AnalyticsEvent, props: EventProps = {}) {
    try {
      provider.track(event, props);
    } catch {
      /* analytics must never break the product */
    }
  },
};

/** Coarse bucket so exact file sizes are never reported. */
export function sizeRange(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) return '<100KB';
  if (mb < 0.5) return '100-500KB';
  if (mb < 1) return '0.5-1MB';
  if (mb < 5) return '1-5MB';
  if (mb < 20) return '5-20MB';
  return '20MB+';
}

/** Rounded to the nearest 5% for the same reason. */
export function roundedPercent(p: number): number {
  return Math.round(p / 5) * 5;
}
