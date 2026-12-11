// Testler için küçük statik sunucu (yalnızca geliştirme)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const kok = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
export function sunucu(port = 0, alt = '') {
  const k = alt ? join(kok, alt) : kok;
  return new Promise(ok => {
    const s = createServer(async (req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = normalize(join(k, p));
      if (!f.startsWith(k) || /\/(data|node_modules|test)\//.test(f.slice(k.length))) { res.writeHead(403); return res.end(); }
      try { const b = await readFile(f); res.writeHead(200, { 'content-type': TUR[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(b); }
      catch { res.writeHead(404); res.end(); }
    }).listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, kapat: () => s.close() }));
  });
}
