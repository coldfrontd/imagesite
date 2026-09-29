import { useEffect } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { matchRoute } from './routes';
import { RouterProvider, useRouter } from './router/router';
import { applyHead } from './seo/head';

function Page() {
  const { path } = useRouter();
  const route = matchRoute(path);
  const Component = route.component;

  useEffect(() => applyHead(route), [route]);

  // key: remount on navigation so each tool starts with a clean queue.
  return (
    <main id="main" className="flex-1" key={route.path}>
      <Component />
    </main>
  );
}

export function App({ path }: { path: string }) {
  return (
    <RouterProvider initialPath={path}>
      <div className="flex min-h-dvh flex-col">
        <Header />
        <Page />
        <Footer />
      </div>
    </RouterProvider>
  );
}
