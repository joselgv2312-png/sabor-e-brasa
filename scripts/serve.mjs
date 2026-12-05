/** Servidor local para conferir a pasta dist/ (não é para produção). */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT ?? 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.txt': 'text/plain', '.xml': 'application/xml' };

createServer(async (req, res) => {
  let status = 200;
  let file = join(dist, normalize(new URL(req.url, 'http://x').pathname));
  try {
    if (!file.startsWith(dist)) throw new Error('fora da pasta');
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    await stat(file);
  } catch {
    status = 404;
    file = join(dist, '404.html');
  }
  res.writeHead(status, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
  res.end(await readFile(file));
}).listen(port, () => console.log(`http://localhost:${port}`));
