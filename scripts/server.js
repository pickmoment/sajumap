import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const preview = process.argv.includes('--preview');
const root = new URL(preview ? '../dist/' : '../src/', import.meta.url);
const port = Number(process.env.PORT || (preview ? 4173 : 5173));
const types = {
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  html: 'text/html; charset=utf-8',
  webmanifest: 'application/manifest+json',
  svg: 'image/svg+xml',
  png: 'image/png',
  ico: 'image/x-icon',
};
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const name = pathname === '/' ? 'index.html' : pathname.slice(1);
    const ext = name.split('.').at(-1).toLowerCase();
    if (!/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.[a-z]+$/i.test(name) || !Object.hasOwn(types, ext))
      throw Error();
    const content = await readFile(new URL(name, root));
    res.writeHead(200, {
      'Content-Type': types[ext],
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});
server.once('error', (err) => {
  if (err.code !== 'EADDRINUSE' || process.env.PORT) throw err;
  server.listen(0, '127.0.0.1');
});
server.on('listening', () =>
  console.log((preview ? '미리보기' : '개발 서버') + ' http://127.0.0.1:' + server.address().port),
);
server.listen(port, '127.0.0.1');
