import type { ReactNode } from 'react';
import { Link } from '../router/router';
import { TOOLS, type ToolInfo } from '../tools';
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  GiftIcon,
  LockIcon,
  ShieldIcon,
  TOOL_ICONS,
  UserOffIcon,
  ZapIcon,
} from './Icons';

export function SectionHeading({ eyebrow, title, intro, id }: { eyebrow?: string; title: string; intro?: ReactNode; id?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 id={id} className="h2">
        {title}
      </h2>
      {intro && <p className="mt-3 text-[15px] leading-7 text-muted">{intro}</p>}
    </div>
  );
}

export function ToolGrid({ tools = TOOLS, exclude }: { tools?: ToolInfo[]; exclude?: string }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tools
        .filter((t) => t.path !== exclude)
        .map((t) => {
          const Icon = TOOL_ICONS[t.icon];
          return (
            <li key={t.path}>
              <Link to={t.path} className="card group flex h-full items-start gap-4 p-5 transition-colors hover:border-line-strong">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-subtle text-fg">
                  <Icon size={17} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 font-medium text-fg">
                    {t.name}
                    <ArrowRightIcon
                      size={14}
                      className="-translate-x-1 text-muted opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{t.description}</span>
                </span>
              </Link>
            </li>
          );
        })}
    </ul>
  );
}

const FEATURES = [
  { icon: ZapIcon, title: 'Fast', text: 'Images are processed in parallel background threads, so even big batches stay responsive.' },
  { icon: ShieldIcon, title: 'Private', text: 'Compression happens on your device. Your images are never uploaded to a server.' },
  { icon: GiftIcon, title: 'Free', text: 'Every tool is free to use, with no watermarks and no daily limits.' },
  { icon: UserOffIcon, title: 'No registration', text: 'No account, no email, no sign-up wall. Open the page and drop your images.' },
];

export function Features() {
  return (
    <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map(({ icon: Icon, title, text }) => (
        <li key={title} className="bg-surface p-6">
          <Icon size={18} className="text-accent" />
          <h3 className="mt-4 font-medium text-fg">{title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}

const FLOW = ['Your image', 'Your browser', 'ImageKit processing', 'Compressed image'];

const PRIVACY_POINTS = [
  'No uploads: there is no server endpoint that receives images.',
  'No copies kept: results live in memory and are gone when you close the tab.',
  'Verifiable: open your browser’s network tab while compressing — no image data is sent.',
];

export function PrivacySection() {
  return (
    <div className="card grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
      <div>
        <p className="eyebrow mb-3">Privacy</p>
        <h2 className="h2">Your images stay private</h2>
        <p className="mt-4 text-[15px] leading-7 text-muted">
          ImageKit processes images directly in your browser. Your files are not uploaded to our servers — decoding,
          resizing and encoding all run on your own device, using the browser’s built-in image APIs and WebAssembly
          encoders.
        </p>
        <ul className="mt-6 space-y-2.5 text-sm text-muted">
          {PRIVACY_POINTS.map((t) => (
            <li key={t} className="flex gap-2.5">
              <LockIcon size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <ol className="mx-auto flex w-full max-w-xs flex-col items-center" aria-label="How your image is processed">
          {FLOW.map((step, i) => (
            <li key={step} className="flex w-full flex-col items-center">
              <span
                className={`w-full rounded-xl border px-4 py-3 text-center text-sm font-medium text-fg ${
                  i === 1 || i === 2 ? 'border-accent/40 bg-accent-soft' : 'border-line bg-subtle'
                }`}
              >
                {step}
              </span>
              {i < FLOW.length - 1 && <ArrowDownIcon size={16} className="my-1.5 text-faint" />}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-center text-xs text-muted">The highlighted steps run on your device.</p>
      </div>
    </div>
  );
}

export interface FaqItem {
  q: string;
  a: string;
}

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 text-left font-medium text-fg [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDownIcon size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="max-w-3xl pb-5 text-[15px] leading-7 text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

const FORMATS = [
  { name: 'JPG', text: 'Best for photos. Works everywhere.' },
  { name: 'PNG', text: 'Lossless, supports transparency.' },
  { name: 'WebP', text: 'Around 25–35% smaller than JPG.' },
  { name: 'AVIF', text: 'Smallest files, modern browsers.' },
];

export function FormatStrip() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Supported formats">
      {FORMATS.map((f) => (
        <li key={f.name} className="rounded-xl border border-line p-4">
          <p className="font-mono text-sm font-medium text-fg">{f.name}</p>
          <p className="mt-1 text-xs leading-5 text-muted">{f.text}</p>
        </li>
      ))}
    </ul>
  );
}
