import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { normalizePath } from './routes';

/* `history` no site publicado; `hash` na prévia em arquivo único (definido no build). */
declare const __HASH_ROUTER__: boolean;
const hashMode = typeof __HASH_ROUTER__ !== 'undefined' && __HASH_ROUTER__;

const listeners = new Set<() => void>();
/** Quantas telas o cliente avançou dentro do app (sobrevive a recarregamentos). */
let depth: number = typeof window === 'undefined' ? 0 : window.history.state?.depth ?? 0;

const readPath = () => normalizePath(hashMode ? window.location.hash.slice(1) || '/' : window.location.pathname);

/** Converte um caminho interno no `href` real do link. */
export const toHref = (path: string) => (hashMode ? `#${path}` : path);

/**
 * Navega sem recarregar a página.
 * @param path destino interno, ex.: "/carrinho"
 * @param replace substitui a entrada atual (usado em redirecionamentos)
 */
export function navigate(path: string, replace = false): void {
  if (path === readPath()) return;
  if (!replace) depth += 1;
  try {
    window.history[replace ? 'replaceState' : 'pushState']({ depth }, '', toHref(path));
  } catch {
    window.location.hash = path; // quadros isolados (prévia) podem bloquear a History API
  }
  listeners.forEach((l) => l());
}

/** Botão "voltar": usa o histórico se o cliente navegou dentro do app, senão vai para `fallback`. */
export function goBack(fallback: string): void {
  if (depth > 0) window.history.back();
  else navigate(fallback, true);
}

function subscribe(notify: () => void) {
  const onPop = (event: PopStateEvent) => { depth = event.state?.depth ?? 0; notify(); };
  listeners.add(notify);
  window.addEventListener('popstate', onPop);
  return () => { listeners.delete(notify); window.removeEventListener('popstate', onPop); };
}

/** Caminho atual; `serverPath` é o usado na pré-renderização. */
export const usePath = (serverPath: string) => useSyncExternalStore(subscribe, readPath, () => serverPath);

/** Link interno: continua sendo um `<a>` de verdade (SEO, abrir em nova aba, leitores de tela). */
export function Link({ to, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };
  return <a {...props} href={toHref(to)} onClick={handle} />;
}
