// Renders every route to static HTML so each page ships with its own title,
// meta description, canonical URL, Open Graph tags, JSON-LD and full content.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const ssrDir = resolve(root, 'dist-ssr');

const { render, routes, notFoundPath, siteUrl } = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href);
const template = readFileSync(resolve(dist, 'index.html'), 'utf8');

function page(path) {
  const { html, head } = render(path);
  return template.replace('<!--app-head-->', head).replace('<!--app-html-->', html);
}

function write(file, content) {
  const target = resolve(dist, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

for (const { path } of routes) {
  // "/compress-image" → compress-image.html, served at the clean URL by Vercel (cleanUrls) and vite preview.
  write(path === '/' ? 'index.html' : `${path.slice(1)}.html`, page(path));
}
write('404.html', page(notFoundPath));

const today = new Date().toISOString().slice(0, 10);
const urls = routes
  .filter((r) => r.priority !== undefined)
  .map(
    (r) =>
      `  <url>\n    <loc>${siteUrl}${r.path === '/' ? '/' : r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.priority.toFixed(1)}</priority>\n  </url>`,
  )
  .join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

rmSync(ssrDir, { recursive: true, force: true });
console.log(`Prerendered ${routes.length + 1} pages for ${siteUrl}`);
