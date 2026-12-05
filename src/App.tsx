import { useEffect, useRef } from 'react';
import { Toast } from './components/Toast';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { MenuPage } from './pages/MenuPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductPage } from './pages/ProductPage';
import { SendPage } from './pages/SendPage';
import { WelcomePage } from './pages/WelcomePage';
import { usePath } from './router/router';
import { matchRoute, pageMeta, type Route } from './router/routes';

function renderPage(route: Route) {
  switch (route.page) {
    case 'welcome': return <WelcomePage />;
    case 'menu': return <MenuPage />;
    case 'product': return <ProductPage slug={route.slug} />;
    case 'cart': return <CartPage />;
    case 'checkout': return <CheckoutPage />;
    case 'send': return <SendPage />;
    default: return <NotFoundPage />;
  }
}

const setMeta = (name: string, content: string) =>
  document.querySelector(`meta[name="${name}"]`)?.setAttribute('content', content);

/**
 * Raiz do app: escolhe a tela pela URL, atualiza título/metadados e move o foco
 * para o conteúdo novo a cada navegação (necessário para teclado e leitores de tela).
 */
export function App({ serverPath = '/' }: { serverPath?: string }) {
  const path = usePath(serverPath);
  const route = matchRoute(path);
  const previous = useRef(path);

  useEffect(() => {
    const meta = pageMeta(route);
    document.title = meta.title;
    setMeta('description', meta.description);
    setMeta('robots', meta.index ? 'index, follow' : 'noindex, nofollow');
    if (previous.current !== path) {
      previous.current = path;
      document.getElementById('conteudo')?.focus({ preventScroll: true });
    }
  }, [path]);

  return (
    <>
      <div key={path} className="page">{renderPage(route)}</div>
      <Toast />
    </>
  );
}
