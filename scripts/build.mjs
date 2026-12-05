/**
 * Build: empacota JS/CSS, pré-renderiza cada rota em HTML (SEO) e gera a prévia em arquivo único.
 * Variável opcional SITE_URL (ex.: https://meurestaurante.com.br) habilita canonical, Open Graph e sitemap.
 */
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const siteUrl = (process.env.SITE_URL ?? '').replace(/\/+$/, '');
const FONTS = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap';

rmSync('dist', { recursive: true, force: true });
rmSync('.build', { recursive: true, force: true });
mkdirSync('dist/assets', { recursive: true });
mkdirSync('preview', { recursive: true });
cpSync('public', 'dist', { recursive: true });

const common = { bundle: true, jsx: 'automatic', minify: true, legalComments: 'eof', logLevel: 'warning' };
const production = { 'process.env.NODE_ENV': '"production"' };

const bundle = async (options) => (await build({ ...common, ...options, write: false })).outputFiles[0].text;
const hashed = (name, ext, text) => {
  const file = `assets/${name}-${createHash('sha256').update(text).digest('hex').slice(0, 8)}.${ext}`;
  writeFileSync(`dist/${file}`, text);
  return `/${file}`;
};

const client = (hash) => bundle({ entryPoints: ['src/entry-client.tsx'], define: { ...production, __HASH_ROUTER__: String(hash) } });
const js = await client(false);
const css = await bundle({ entryPoints: ['src/styles/index.css'] });
const jsPath = hashed('app', 'js', js);
const cssPath = hashed('app', 'css', css);

await build({ ...common, minify: false, entryPoints: ['src/entry-server.tsx'], platform: 'node', format: 'esm',
  outfile: '.build/server.mjs', define: { ...production, __HASH_ROUTER__: 'false' },
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } });
const { render, staticPaths } = await import(pathToFileURL(join(root, '.build/server.mjs')).href);

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const csp = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";

function page(path) {
  const { html, meta } = render(path);
  const url = siteUrl && `${siteUrl}${path}`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${escape(meta.title)}</title>
<meta name="description" content="${escape(meta.description)}">
<meta name="robots" content="${meta.index ? 'index, follow' : 'noindex, nofollow'}">
<meta name="theme-color" content="#ffc412">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${escape(meta.title)}">
<meta property="og:description" content="${escape(meta.description)}">
${url && meta.index ? `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${siteUrl}/images/burger-720.webp">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${cssPath}">
<script type="module" src="${jsPath}"></script>
</head>
<body>
<div id="root" data-path="${path}">${html}</div>
<noscript><p style="text-align:center">Ative o JavaScript para fazer seu pedido.</p></noscript>
</body>
</html>
`;
}

for (const path of staticPaths) {
  mkdirSync(`dist${path}`, { recursive: true });
  writeFileSync(join('dist', path, 'index.html'), page(path));
}
writeFileSync('dist/404.html', page('/404'));

const indexable = staticPaths.filter((p) => render(p).meta.index);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`);
if (siteUrl) {
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `<url><loc>${siteUrl}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
}

/* Prévia em arquivo único: roteamento por "#" e imagens embutidas. */
const images = Object.fromEntries(readdirSync('public/images').filter((f) => f.endsWith('-400.webp'))
  .map((f) => [`/images/${f}`, `data:image/webp;base64,${readFileSync(`public/images/${f}`).toString('base64')}`]));
const script = `window.__INLINE_ASSETS__=${JSON.stringify(images)};\n${await client(true)}`.replace(/<\/script/gi, '<\\/script');
const fragment = `<title>Sabor &amp; Brasa</title>
<link rel="stylesheet" href="${FONTS}">
<style>${css}
html,body,#root,.page,.screen{height:100%}</style>
<div id="root"></div>
<script>${script}</script>
`;
writeFileSync('preview/artifact.html', fragment);
writeFileSync('preview/sabor-e-brasa-previa.html', `<!doctype html>\n<html lang="pt-BR">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head>\n<body>\n${fragment}</body>\n</html>\n`);

rmSync('.build', { recursive: true, force: true });
console.log(`OK: ${staticPaths.length} rotas + 404 | JS ${(js.length / 1024).toFixed(1)} kB | CSS ${(css.length / 1024).toFixed(1)} kB`);
