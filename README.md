# ImageKit

**Compress, resize and convert images instantly — in the browser.**

ImageKit is a fast, privacy-first image toolkit. Every image is decoded, resized and encoded on the user's own device;
there is no upload endpoint and no backend. Supports JPG, PNG, WebP and AVIF (plus GIF/BMP input).

Stack: React 19 · TypeScript · Vite · Tailwind CSS v4 · Web Workers · WebAssembly.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command             | What it does                                                                     |
| ------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`       | Dev server with HMR (pages render client-side only).                             |
| `npm run typecheck` | TypeScript check.                                                                |
| `npm run build`     | Typecheck → client build → SSR build → prerender every route into `dist/`.       |
| `npm run preview`   | Serves `dist/` locally with the same security headers (CSP) as production.       |

Requires Node 20+.

## Deployment (Vercel)

1. Push this repository to GitHub.
2. In Vercel, **Add New → Project**, import the repo. `vercel.json` already sets the framework (Vite), build command
   (`npm run build`) and output directory (`dist`).
3. Deploy. Canonical URLs, Open Graph URLs, `sitemap.xml` and `robots.txt` automatically use the project's production
   domain (`VERCEL_PROJECT_PRODUCTION_URL`).
4. When you add a custom domain, set the environment variable **`VITE_SITE_URL=https://your-domain.com`** in
   Project → Settings → Environment Variables and redeploy, so canonical URLs point at the custom domain.
5. Submit `https://your-domain.com/sitemap.xml` in Google Search Console.

`vercel.json` also enables clean URLs (`/compress-image` serves `compress-image.html`), long-term caching for hashed
assets, and a strict **Content-Security-Policy** with `connect-src 'self'` — the browser itself would block any attempt to
send data to a third-party host. Update the CSP when you add analytics or ads.

## Architecture

```
src/
  main.tsx              Client entry — hydrates the prerendered HTML
  entry-server.tsx      Build-time render used by scripts/prerender.mjs
  App.tsx               Layout + current route
  routes.tsx            Route table: path, component, title, description, JSON-LD
  tools.ts              Tool list used by the nav, footer and tool grid
  site.ts               Site name / URL / contact
  router/router.tsx     Tiny pushState router (no dependency)
  seo/head.ts           <head> tags: rendered on the server, synced on navigation
  seo/schema.ts         schema.org helpers (WebApplication, FAQPage, BreadcrumbList)
  lib/image/
    core.ts             The pipeline: sniff → decode → resize → encode → target-size search
    worker.ts           Web Worker wrapper around core.ts
    processor.ts        Worker pool, queue, cancellation, timeouts, main-thread fallback
    canvas.ts           OffscreenCanvas/HTMLCanvas helpers, multi-step downscaling
    formats.ts          Magic-byte detection, MIME/extension maps, quality presets
    types.ts            Settings, results, error codes
  lib/analytics.ts      Privacy-safe analytics abstraction (no provider by default)
  lib/download.ts       Single-file download and client-side ZIP (fflate)
  lib/errors.ts         Human-readable error messages
  tool/
    useImageQueue.ts    State for a batch: add/remove, re-process on settings change, stats
    Workspace.tsx       Dropzone, paste, page-wide drop, results list, totals, ZIP
    Compressor.tsx      Compression settings (mode, format, max width, target size)
    Resizer.tsx         Resize settings (pixels/percentage, aspect ratio, presets)
    ImageRow.tsx, PreviewDialog.tsx, Dropzone.tsx, controls.tsx
  pages/                Home, tool pages (with SEO content), company/legal pages
  components/           Header, Footer, sections, icons, AdSlot, theme toggle
scripts/prerender.mjs   Writes one static HTML file per route + sitemap.xml + robots.txt
```

### Rendering & SEO

Every route is **prerendered to static HTML at build time** with its own `<title>`, meta description, canonical URL,
Open Graph/Twitter tags and JSON-LD (WebApplication, FAQPage, BreadcrumbList). Search engines get full content without
running JavaScript; React then hydrates the page and in-app navigation updates the head client-side. There is no
server runtime — `dist/` is plain static files.

## How image processing works

1. **Detection.** The first bytes of the file are checked (magic numbers), so a mislabelled file is still identified
   and HEIC/unsupported files get a clear message.
2. **Decoding.** `createImageBitmap()` decodes the image natively, applying EXIF orientation. If the browser can't
   decode AVIF, a WASM AVIF decoder is loaded as a fallback.
3. **Resizing.** Drawn onto an `OffscreenCanvas` using successive halving + high-quality smoothing, which avoids the
   aliasing of a single large downscale. Output is capped to the browser's canvas limit (≈16.7 MP on iOS).
4. **Encoding.**
   - **JPG** — the browser's native encoder.
   - **WebP** — native where supported; Safari (which can't encode WebP) falls back to libwebp via WASM (`@jsquash/webp`).
   - **AVIF** — libavif via WASM (`@jsquash/avif`), loaded only when AVIF is selected.
   - **PNG** — `upng-js`: lossless deflate for "Max quality", palette quantisation (256/128 colours) for smaller modes.
5. **Target size.** Binary search over quality for the highest quality at or under the target; if even minimum quality
   is too large, dimensions are reduced step by step. PNG steps through palette sizes.
6. **Never worse.** If the output is the same format and dimensions but not smaller, the original bytes are returned.

All of this runs in a **pool of Web Workers** (1–3 depending on cores/memory), so the UI never blocks. Settings changes
are debounced and stale jobs are cancelled. Each job has a timeout, crashed workers are replaced, and if the browser
lacks OffscreenCanvas/module workers everything falls back to the main thread. Errors map to human-readable messages
(`lib/errors.ts`) — raw exceptions are never shown.

**Privacy:** the only network requests the app makes are for its own static assets (JS, CSS, fonts, WASM). Image data
never leaves the tab. You can verify this in DevTools → Network while compressing.

## Adding a new tool page

1. **Build the tool UI.** Most tools can reuse `<Compressor>` with props (e.g. `lockedFormat="avif"`), or `<Workspace>`
   with a custom settings panel like `Resizer.tsx`. New processing options go in `ProcessSettings` (`lib/image/types.ts`)
   and `core.ts`.
2. **Create the page** in `src/pages/` using `<ToolPage path h1 intro tool content faq />`. Write genuinely useful
   content for the page's search intent and export its FAQ array.
3. **Register the route** in `src/routes.tsx` with `toolRoute(path, name, title, description, Component, faq)` — this
   adds unique metadata, JSON-LD and a sitemap entry.
4. **Add it to `src/tools.ts`** so it appears in the header, footer, tool grid and "More tools" sidebar.
5. `npm run build` — the page is prerendered automatically.

## Analytics

`src/lib/analytics.ts` exposes `analytics.track(event, props)`. Events: `compression_completed`, `image_downloaded`,
`format_converted`, `zip_downloaded`, `images_added`, `processing_failed`, with anonymous props only (tool, formats,
coarse size bucket, percentage rounded to 5%). No provider is connected: events are logged in dev and dropped in
production. To connect one (Plausible, Umami, PostHog…), call `analytics.setProvider({ track })` in `main.tsx`, add its
host to the CSP, and update the Privacy and Cookie pages.

## Monetisation hooks

`<AdSlot position="tool-bottom" />` and `<AdSlot position="sidebar" />` are already placed on tool pages and render
nothing while `ADS_ENABLED` is `false` (`src/components/AdSlot.tsx`). When enabling ads: reserve a fixed height per
slot to avoid layout shift, keep them out of the upload/results area, add a consent banner where required, and extend
the CSP.

## Before launch

- Replace `CONTACT_EMAIL` in `src/site.ts` and review the legal pages in `src/pages/Company.tsx`.
- Set `VITE_SITE_URL` once the domain is final.
- Check the name: "ImageKit" is also used by an existing image-CDN company (imagekit.io).
