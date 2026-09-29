import { Link } from '../router/router';
import { TOOLS } from '../tools';
import { Logo } from './Logo';

const COMPANY = [
  { to: '/about', label: 'About' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
  { to: '/cookie-policy', label: 'Cookie Policy' },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-xs">
          <Link to="/" aria-label="ImageKit home" className="inline-block rounded-md">
            <Logo />
          </Link>
          <p className="mt-3 text-sm leading-6 text-muted">
            Free image tools that run entirely in your browser. Your files never leave your device.
          </p>
        </div>
        <nav aria-label="Tools">
          <h2 className="text-sm font-medium text-fg">Tools</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {TOOLS.map((t) => (
              <li key={t.path}>
                <Link to={t.path} className="text-muted hover:text-fg">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="text-sm font-medium text-fg">Company</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {COMPANY.map((c) => (
              <li key={c.to}>
                <Link to={c.to} className="text-muted hover:text-fg">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container-page flex flex-col gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} ImageKit. All processing happens on your device.</p>
        <p>No accounts. No uploads. No tracking cookies.</p>
      </div>
    </footer>
  );
}
