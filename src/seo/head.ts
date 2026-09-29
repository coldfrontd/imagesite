import { OG_IMAGE, SITE_NAME, absoluteUrl } from '../site';

export interface HeadMeta {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  jsonLd?: object[];
}

type Tag =
  | { kind: 'meta'; key: 'name' | 'property'; id: string; content: string }
  | { kind: 'link'; rel: string; href: string };

function tags(m: HeadMeta): Tag[] {
  const url = absoluteUrl(m.path);
  const meta = (key: 'name' | 'property', id: string, content: string): Tag => ({ kind: 'meta', key, id, content });
  return [
    meta('name', 'description', m.description),
    meta('name', 'robots', m.noindex ? 'noindex, follow' : 'index, follow'),
    { kind: 'link', rel: 'canonical', href: url },
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', m.title),
    meta('property', 'og:description', m.description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', OG_IMAGE),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', m.title),
    meta('name', 'twitter:description', m.description),
    meta('name', 'twitter:image', OG_IMAGE),
  ];
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ld = (m: HeadMeta) => JSON.stringify(m.jsonLd ?? []).replace(/</g, '\u003c');

/** Server side: the <head> markup injected into each prerendered HTML file. */
export function renderHead(m: HeadMeta): string {
  const lines = [`<title>${esc(m.title)}</title>`];
  for (const t of tags(m)) {
    lines.push(
      t.kind === 'meta'
        ? `<meta ${t.key}="${t.id}" content="${esc(t.content)}" />`
        : `<link rel="${t.rel}" href="${esc(t.href)}" />`,
    );
  }
  if (m.jsonLd?.length) lines.push(`<script type="application/ld+json" id="ik-ld">${ld(m)}</script>`);
  return lines.join('\n    ');
}

/** Client side: keep the head in sync after in-app navigation. */
export function applyHead(m: HeadMeta): void {
  document.title = m.title;
  for (const t of tags(m)) {
    if (t.kind === 'meta') {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${t.key}="${t.id}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(t.key, t.id);
        document.head.appendChild(el);
      }
      el.content = t.content;
    } else {
      let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${t.rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.rel = t.rel;
        document.head.appendChild(el);
      }
      el.href = t.href;
    }
  }
  let script = document.getElementById('ik-ld');
  if (!m.jsonLd?.length) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = 'ik-ld';
    script.setAttribute('type', 'application/ld+json');
    document.head.appendChild(script);
  }
  script.textContent = ld(m);
}
