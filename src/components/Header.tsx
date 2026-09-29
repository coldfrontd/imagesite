import { useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '../router/router';
import { CONVERTERS, TOOLS, type ToolInfo } from '../tools';
import { ChevronDownIcon, MenuIcon, TOOL_ICONS, XIcon } from './Icons';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const navLink = (active: boolean) =>
  `rounded-md px-2.5 py-1.5 text-sm transition-colors ${active ? 'text-fg' : 'text-muted hover:text-fg'}`;

function Dropdown({ label, items }: { label: string; items: ToolInfo[] }) {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = items.some((i) => i.path === path);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      ref.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      className="relative"
      ref={ref}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        className={`${navLink(active)} inline-flex cursor-pointer items-center gap-1`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
        <ChevronDownIcon size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="card animate-in absolute top-full left-1/2 z-50 mt-2 w-76 -translate-x-1/2 p-1.5">
          <ul>
            {items.map((t) => {
              const Icon = TOOL_ICONS[t.icon];
              return (
                <li key={t.path}>
                  <Link
                    to={t.path}
                    className="flex gap-3 rounded-lg p-2.5 hover:bg-subtle"
                    aria-current={t.path === path ? 'page' : undefined}
                  >
                    <Icon size={16} className="mt-0.5 shrink-0 text-muted" />
                    <span>
                      <span className="block text-sm font-medium text-fg">{t.name}</span>
                      <span className="block text-xs leading-5 text-muted">{t.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { path } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [path]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const current = (p: string) => (p === path ? 'page' : undefined);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <a href="#main" className="sr-only-focusable btn btn-primary absolute top-2 left-2 z-50">
        Skip to content
      </a>
      <div className="container-page flex h-14 items-center justify-between gap-4">
        <Link to="/" aria-label="ImageKit home" className="rounded-md">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <Link to="/compress-image" className={navLink(path === '/compress-image')} aria-current={current('/compress-image')}>
            Compress
          </Link>
          <Link to="/image-resizer" className={navLink(path === '/image-resizer')} aria-current={current('/image-resizer')}>
            Resize
          </Link>
          <Dropdown label="Convert" items={CONVERTERS} />
          <Dropdown label="Tools" items={TOOLS} />
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            className="btn btn-ghost btn-icon md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <XIcon size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="animate-in border-t border-line bg-bg md:hidden">
          <ul className="container-page grid gap-0.5 py-3">
            {TOOLS.map((t) => {
              const Icon = TOOL_ICONS[t.icon];
              return (
                <li key={t.path}>
                  <Link
                    to={t.path}
                    className={`flex items-center gap-3 rounded-lg px-2 py-2.5 text-[15px] ${t.path === path ? 'bg-subtle text-fg' : 'text-muted'}`}
                    aria-current={current(t.path)}
                  >
                    <Icon size={17} />
                    {t.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
