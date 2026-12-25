#!/usr/bin/env node
/* Zero-dependency static preview server for dist/ (or public/ with --publish). */
import http from 'node:http';
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = path.join(ROOT, process.argv.includes('--publish') ? 'public' : 'dist');
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};

http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end('Bad request'); return; }
  if (urlPath.includes('..')) { res.writeHead(403).end('Forbidden'); return; }
  // Honour Cloudflare _redirects locally for accurate preview
  const redirects = path.join(BASE, '_redirects');
  if (fs.existsSync(redirects)) {
    for (const line of fs.readFileSync(redirects, 'utf8').split('\n')) {
      const parts = line.trim().split(/\s+/);
      if (parts.length < 3) continue;
      const [from, to, code] = parts;
      const match = from.endsWith('*') ? urlPath.startsWith(from.slice(0, -1))
        : urlPath === from || urlPath === from + '/';
      if (match) {
        const dest = to.includes(':splat') ? to.replace(':splat', urlPath.slice(from.length - 1)) : to;
        res.writeHead(Number(code) || 301, { Location: dest }).end();
        return;
      }
    }
  }
  // Honour Cloudflare _headers locally so CSP/security policies can be verified in preview
  const headersFor = (p) => {
    const out = { 'Cache-Control': 'no-cache' };
    const file = path.join(BASE, '_headers');
    if (!fs.existsSync(file)) return out;
    let scope = '';
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const t = line.trim();
      if (!t) continue;
      if (!t.includes(':')) { scope = t.replace(/\/+$/, ''); continue; }
      const i = t.indexOf(':');
      const key = t.slice(0, i).trim(), val = t.slice(i + 1).trim();
      const matches = scope === '/*'
        || (scope.endsWith('/*') && p.startsWith(scope.slice(0, -1)))
        || (scope && p === scope)
        || (scope && p.startsWith(scope + '/'));
      if (matches) out[key] = val;
    }
    return out;
  };
  let file = path.join(BASE, urlPath);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  else if (!fs.existsSync(file) && !path.extname(file)) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    const notFound = path.join(BASE, '404.html');
    if (fs.existsSync(notFound)) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...headersFor('/404.html') });
      fs.createReadStream(notFound).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!doctype html><title>404</title><h1>404 — Not found</h1>');
    }
    return;
  }
  const accept = String(req.headers['accept-encoding'] || '');
  const encoding = /\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : '';
  const raw = fs.readFileSync(file);
  const body = encoding === 'br' ? zlib.brotliCompressSync(raw)
    : encoding === 'gzip' ? zlib.gzipSync(raw) : raw;
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
    ...headersFor(urlPath),
    ...(encoding ? { 'Content-Encoding': encoding, Vary: 'Accept-Encoding' } : {})
  });
  res.end(body);
}).listen(PORT, '0.0.0.0', () => console.log(`Serving ${path.relative(ROOT, BASE)}/ at http://0.0.0.0:${PORT}`));
