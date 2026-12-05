import { restaurant } from '../config/restaurant';
import { findProduct, products } from '../data/menu';

export type Route =
  | { page: 'welcome' | 'menu' | 'cart' | 'checkout' | 'send' | 'notFound' }
  | { page: 'product'; slug: string };

export interface PageMeta { title: string; description: string; index: boolean }

const fixed: Record<string, Exclude<Route, { page: 'product' }>['page']> = {
  '/': 'welcome', '/cardapio': 'menu', '/carrinho': 'cart', '/finalizar': 'checkout', '/enviar': 'send',
};

/** Remove barra final e parâmetros para comparar caminhos. */
export const normalizePath = (path: string): string => path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';

/**
 * Traduz um caminho de URL na tela correspondente.
 * Usada pelo App (navegador) e pela pré-renderização.
 */
export function matchRoute(path: string): Route {
  const p = normalizePath(path);
  if (Object.hasOwn(fixed, p)) return { page: fixed[p] };
  const slug = /^\/produto\/([a-z0-9-]+)$/.exec(p)?.[1];
  return slug && findProduct(slug) ? { page: 'product', slug } : { page: 'notFound' };
}

/** Título, descrição e indexação de cada tela. Telas do pedido não devem aparecer em buscadores. */
export function pageMeta(route: Route): PageMeta {
  const { name } = restaurant;
  switch (route.page) {
    case 'welcome': return { title: `${name} | Peça pelo WhatsApp`, description: `${restaurant.tagline}. Monte seu pedido no ${name} e envie pelo WhatsApp.`, index: true };
    case 'menu': return { title: `Cardápio | ${name}`, description: `Lanches, pizzas, porções e bebidas do ${name}, com preços e pedido pelo WhatsApp.`, index: true };
    case 'product': {
      const product = findProduct(route.slug)!;
      return { title: `${product.name} | ${name}`, description: product.description, index: true };
    }
    case 'cart': return { title: `Seu carrinho | ${name}`, description: 'Revise os itens do seu pedido.', index: false };
    case 'checkout': return { title: `Finalizar pedido | ${name}`, description: 'Informe entrega e pagamento.', index: false };
    case 'send': return { title: `Enviar pedido | ${name}`, description: 'Envie seu pedido pelo WhatsApp.', index: false };
    default: return { title: `Página não encontrada | ${name}`, description: 'O endereço acessado não existe.', index: false };
  }
}

/** Caminhos gerados como HTML estático no build. */
export const staticPaths: string[] = [...Object.keys(fixed), ...products.map((p) => `/produto/${p.slug}`)];
