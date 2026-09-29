export const SITE_NAME = 'ImageKit';
export const SITE_URL = __SITE_URL__;
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
/** Placeholder contact address — replace before launch. */
export const CONTACT_EMAIL = 'hello@example.com';

export function absoluteUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}
