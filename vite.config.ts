import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Canonical origin used for canonical URLs, Open Graph and the sitemap.
// On Vercel the production domain is picked up automatically; set VITE_SITE_URL to override.
const siteUrl = (
  process.env.VITE_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4173')
).replace(/\/$/, '');

// Reuse the production security headers (including the CSP) for `vite preview`,
// so the local production build behaves like the deployed site.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const previewHeaders: Record<string, string> = Object.fromEntries(
  vercel.headers
    .find((h: { source: string }) => h.source === '/(.*)')
    .headers.map((h: { key: string; value: string }) => [h.key, h.value]),
);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: { __SITE_URL__: JSON.stringify(siteUrl) },
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@jsquash/avif', '@jsquash/webp'] },
  build: { target: 'es2022' },
  preview: { headers: previewHeaders },
});
