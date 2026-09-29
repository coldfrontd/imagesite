import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { NOT_FOUND, ROUTES, matchRoute } from './routes';
import { renderHead } from './seo/head';
import { SITE_URL } from './site';

/** Used only at build time by scripts/prerender.mjs. */
export function render(path: string) {
  const route = matchRoute(path);
  const html = renderToString(
    <StrictMode>
      <App path={path} />
    </StrictMode>,
  );
  return { html, head: renderHead(route) };
}

export const routes = ROUTES.map((r) => ({ path: r.path, priority: r.priority }));
export const notFoundPath = NOT_FOUND.path;
export const siteUrl = SITE_URL;
