import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const { redirects } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const port = Number(process.env.NEXOS_PREVIEW_PORT || 4173);
const host = process.env.NEXOS_PREVIEW_HOST || '127.0.0.1';
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
http.createServer(async (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex');
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/contact') {
      res.writeHead(req.method === 'POST' ? 503 : 405, {'Content-Type':'application/json', 'Cache-Control':'no-store'});
      return res.end(JSON.stringify({ok:false,message:'Prévisualisation locale : aucun message n’est envoyé. Utilisez les tests de l’API avec transport simulé.'}));
    }
    const clean = url.pathname.replace(/\/index(?:\.html)?$/, '/').replace(/\.html$/, '').replace(/(.+)\/$/, '$1');
    const redirect = redirects.find(rule => !rule.has && rule.source === clean);
    if (redirect || clean !== url.pathname) {
      res.writeHead(redirect && !redirect.permanent ? 307 : 308, { Location: (redirect?.destination ?? clean) + url.search });
      return res.end();
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    if (!/^\/(?:assets\/[^/]+|secteurs\/[a-z-]+|ressources\/[a-z-]+|[a-z0-9.-]*)$/.test(url.pathname)) throw new Error('Not found');
    if (/\.(?:md|json|eml|py|mjs)$/.test(url.pathname) && !url.pathname.startsWith('/assets/')) throw new Error('Not found');
    let relative = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
    if (!path.extname(relative)) relative += '.html';
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) || relative.startsWith('.') || relative.startsWith('scripts/')) throw new Error('Not found');
    if (!(await stat(file)).isFile()) throw new Error('Not found');
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : await readFile(file));
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found'); }
}).listen(port, host, () => console.log(`NexosLocal preview: http://${host}:${port}`));
