import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { normalizePath } from './router/routes';

const root = document.getElementById('root')!;
/* `data-path` indica o caminho pré-renderizado (a página 404 serve para qualquer URL desconhecida). */
if (root.hasChildNodes()) hydrateRoot(root, <App serverPath={root.dataset.path ?? normalizePath(location.pathname)} />);
else createRoot(root).render(<App />);
