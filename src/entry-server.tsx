import { renderToString } from 'react-dom/server';
import { App } from './App';
import { matchRoute, pageMeta, staticPaths } from './router/routes';

/** Usado só pelo build para gerar o HTML estático de cada rota. */
export const render = (path: string) => ({
  html: renderToString(<App serverPath={path} />),
  meta: pageMeta(matchRoute(path)),
});
export { staticPaths };
