import type { ComponentType } from 'react';
import type { FaqItem } from './components/Sections';
import BulkCompressor, { BULK_FAQ } from './pages/BulkCompressor';
import CompressImage, { COMPRESS_FAQ } from './pages/CompressImage';
import { About, CookiePolicy, NotFound, Privacy, Terms } from './pages/Company';
import {
  IMAGE_TO_JPG_FAQ,
  ImageToJpg,
  JPG_TO_WEBP_FAQ,
  JpgToWebp,
  PNG_TO_WEBP_FAQ,
  PngToWebp,
  WEBP_TO_JPG_FAQ,
  WebpToJpg,
} from './pages/Converters';
import Home, { HOME_FAQ } from './pages/Home';
import ImageResizer, { RESIZER_FAQ } from './pages/ImageResizer';
import type { HeadMeta } from './seo/head';
import { breadcrumbs, faqPage, webApp, website } from './seo/schema';

export interface RouteDef extends HeadMeta {
  component: ComponentType;
  /** Sitemap priority; omitted routes are left out of the sitemap. */
  priority?: number;
}

/** Adding a tool = one entry here + one entry in tools.ts (see README). */
function toolRoute(path: string, name: string, title: string, description: string, component: ComponentType, faq: FaqItem[]): RouteDef {
  return {
    path,
    title,
    description,
    component,
    priority: 0.9,
    jsonLd: [webApp(name, path, description), faqPage(faq), breadcrumbs(name, path)],
  };
}

export const ROUTES: RouteDef[] = [
  {
    path: '/',
    title: 'ImageKit — Compress, Resize & Convert Images Online Free',
    description:
      'Free image tools that run in your browser. Compress, resize and convert JPG, PNG, WebP and AVIF instantly — no registration, no uploads to a server.',
    component: Home,
    priority: 1,
    jsonLd: [website(), webApp('ImageKit', '/', 'Compress, resize and convert images directly in your browser.'), faqPage(HOME_FAQ)],
  },
  toolRoute(
    '/compress-image',
    'Image Compressor',
    'Compress Images Online Free — ImageKit',
    'Compress JPG, PNG, WebP and AVIF images online for free. Reduce image size without uploading files to a server.',
    CompressImage,
    COMPRESS_FAQ,
  ),
  toolRoute(
    '/image-resizer',
    'Image Resizer',
    'Resize Images Online — Free Image Resizer | ImageKit',
    'Resize images by pixels or percentage, keep the aspect ratio and export to JPG, PNG, WebP or AVIF. Free, private, runs in your browser.',
    ImageResizer,
    RESIZER_FAQ,
  ),
  toolRoute(
    '/jpg-to-webp',
    'JPG to WebP Converter',
    'JPG to WebP Converter — Free & Private | ImageKit',
    'Convert JPG to WebP online for free. Get 25–35% smaller images for faster websites. Files are converted in your browser, never uploaded.',
    JpgToWebp,
    JPG_TO_WEBP_FAQ,
  ),
  toolRoute(
    '/png-to-webp',
    'PNG to WebP Converter',
    'PNG to WebP Converter — Keep Transparency | ImageKit',
    'Convert PNG to WebP online and keep transparency. Much smaller files for screenshots and graphics, converted locally in your browser.',
    PngToWebp,
    PNG_TO_WEBP_FAQ,
  ),
  toolRoute(
    '/webp-to-jpg',
    'WebP to JPG Converter',
    'WebP to JPG Converter — Free Online | ImageKit',
    'Convert WebP images to JPG for free so they open in any app, form or printer. Fast, private conversion in your browser.',
    WebpToJpg,
    WEBP_TO_JPG_FAQ,
  ),
  toolRoute(
    '/image-to-jpg',
    'Image to JPG Converter',
    'Convert Images to JPG — PNG, WebP, AVIF to JPG | ImageKit',
    'Convert PNG, WebP, AVIF, GIF and BMP images to JPG online. Free, no sign-up, and your files never leave your device.',
    ImageToJpg,
    IMAGE_TO_JPG_FAQ,
  ),
  toolRoute(
    '/bulk-image-compressor',
    'Bulk Image Compressor',
    'Bulk Image Compressor — Compress Many Images at Once | ImageKit',
    'Compress dozens of JPG, PNG, WebP and AVIF images at once and download them as a ZIP. Free, private batch compression in your browser.',
    BulkCompressor,
    BULK_FAQ,
  ),
  {
    path: '/about',
    title: 'About — ImageKit',
    description: 'ImageKit builds fast, private image tools that process your files locally in the browser.',
    component: About,
    priority: 0.3,
  },
  {
    path: '/privacy',
    title: 'Privacy Policy — ImageKit',
    description: 'ImageKit processes images locally in your browser. We never upload, store or see your images.',
    component: Privacy,
    priority: 0.3,
  },
  {
    path: '/terms',
    title: 'Terms of Service — ImageKit',
    description: 'The terms for using ImageKit’s free browser-based image tools.',
    component: Terms,
    priority: 0.2,
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy — ImageKit',
    description: 'ImageKit sets no cookies. Learn what is stored locally in your browser.',
    component: CookiePolicy,
    priority: 0.2,
  },
];

export const NOT_FOUND: RouteDef = {
  path: '/404',
  title: 'Page not found — ImageKit',
  description: 'This page does not exist.',
  component: NotFound,
  noindex: true,
};

export function matchRoute(path: string): RouteDef {
  return ROUTES.find((r) => r.path === path) ?? NOT_FOUND;
}
