import type { ReactNode } from 'react';
import { AdSlot } from '../components/AdSlot';
import { LockIcon } from '../components/Icons';
import { Faq, type FaqItem } from '../components/Sections';
import { Link } from '../router/router';
import { TOOLS } from '../tools';

interface Props {
  path: string;
  h1: string;
  intro: ReactNode;
  tool: ReactNode;
  content: ReactNode;
  faq?: FaqItem[];
}

/** Hero → tool → explanatory content with related tools. Every tool route uses this. */
export function ToolPage({ path, h1, intro, tool, content, faq }: Props) {
  return (
    <div className="container-page">
      <section className="mx-auto max-w-3xl pt-12 pb-8 text-center sm:pt-16 sm:pb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-[2.6rem] sm:leading-[1.1]">{h1}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-pretty text-muted sm:text-lg">{intro}</p>
        <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted">
          <LockIcon size={13} /> Runs in your browser — files are never uploaded
        </p>
      </section>

      <div className="mx-auto max-w-5xl">{tool}</div>
      <AdSlot position="tool-bottom" />

      <div className="mt-24 grid gap-14 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="prose-ik">{content}</article>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-sm font-medium text-fg">More tools</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {TOOLS.filter((t) => t.path !== path).map((t) => (
              <li key={t.path}>
                <Link to={t.path} className="block rounded-md py-1 text-muted hover:text-fg">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
          <AdSlot position="sidebar" />
        </aside>
      </div>

      {faq && (
        <section className="mt-20 max-w-3xl" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="h2 mb-6">
            Frequently asked questions
          </h2>
          <Faq items={faq} />
        </section>
      )}
    </div>
  );
}
