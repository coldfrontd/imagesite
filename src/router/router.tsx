import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';

/**
 * A ~60-line client router. The site has a handful of flat routes, so a full
 * router library would be dead weight. Every route is also prerendered to static
 * HTML at build time, so links work without JavaScript too.
 */

interface RouterValue {
  path: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterValue>({ path: '/', navigate: () => {} });

export function normalizePath(p: string): string {
  const clean = p.split(/[?#]/)[0] || '/';
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
}

export function RouterProvider({ initialPath, children }: { initialPath: string; children: ReactNode }) {
  const [path, setPath] = useState(() => normalizePath(initialPath));

  useEffect(() => {
    const onPop = () => setPath(normalizePath(location.pathname));
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, location.href);
    const next = normalizePath(url.pathname);
    if (url.href !== location.href) history.pushState(null, '', url.href);
    setPath(next);
    // Wait for the new page to render before scrolling.
    requestAnimationFrame(() => {
      const target = url.hash ? document.getElementById(url.hash.slice(1)) : null;
      if (target) target.scrollIntoView();
      else scrollTo(0, 0);
    });
  }, []);

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  return useContext(RouterContext);
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

export function Link({ to, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    />
  );
}
