#!/usr/bin/env node
/* Zero-dependency static preview server for dist/ (or public/ with --publish). */
import http from 'node:http';
import fs from 'node:fs';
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
  let file = path.join(BASE, urlPath);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  else if (!fs.existsSync(file) && !path.extname(file)) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><title>404</title><h1>404 — Not found</h1>');
    return;
  }
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '0.0.0.0', () => console.log(`Serving ${path.relative(ROOT, BASE)}/ at http://0.0.0.0:${PORT}`));
