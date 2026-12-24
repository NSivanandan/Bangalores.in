#!/usr/bin/env node
/* Structural + link + JS-syntax validator for the generated static site. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, process.argv.includes('--publish') ? 'public' : 'dist');
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) files.push(f);
  }
})(OUT);

const resolveLocal = (fromRel, raw) => {
  const u = raw.trim();
  if (!u || /^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(u)) return null;
  const clean = u.split(/[?#]/)[0];
  if (!clean) return null;
  if (clean.startsWith('/')) return path.join(OUT, clean);
  return path.resolve(path.dirname(fromRel), clean);
};

let errors = 0;
const err = (msg) => { errors++; console.log('FAIL', msg); };
let linkCount = 0, scriptCount = 0;

for (const f of files) {
  const rel = path.relative(OUT, f);
  const html = fs.readFileSync(f, 'utf8');
  // Duplicate IDs
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) err(`${rel}: duplicate id="${id}"`);
    seen.add(id);
  }
  // Internal href / src / poster in markup only (ignore JS/JSON-LD/CSS text)
  const markup = html.replace(/<script(?:\s[^>]*)?>[\s\S]*?<\/script>/g, '')
                     .replace(/<style(?:\s[^>]*)?>[\s\S]*?<\/style>/g, '');
  for (const m of markup.matchAll(/\b(?:href|src|poster)="([^"]*)"/g)) {
    const target = resolveLocal(f, m[1]);
    if (!target) continue;
    linkCount++;
    if (!fs.existsSync(target) && !(target.endsWith('/') && fs.existsSync(path.join(target, 'index.html'))))
      err(`${rel}: missing ref "${m[1]}" -> ${path.relative(OUT, target)}`);
  }
  // Anchor targets on same page
  for (const m of markup.matchAll(/href="#([^"]+)"/g)) {
    if (m[1] && !seen.has(m[1])) err(`${rel}: broken in-page anchor #${m[1]}`);
  }
  // Inline JS syntax
  for (const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (/application\/ld\+json|application\/json|importmap/.test(m[0].slice(0, 120))) {
      try { JSON.parse(m[1]); } catch (e) { err(`${rel}: invalid JSON-LD: ${e.message}`); }
      continue;
    }
    if (!m[1].trim()) continue;
    scriptCount++;
    try { new vm.Script(m[1], { filename: rel }); }
    catch (e) { err(`${rel}: script syntax: ${e.message.split('\n')[0]}`); }
  }
  // Canonical + basic SEO
  if (!/<link rel="canonical"/.test(html)) err(`${rel}: missing canonical`);
  if (!/<meta name="description"/.test(html)) err(`${rel}: missing description`);
  if (/<main\b[\s\S]*?<main\b/.test(html)) err(`${rel}: nested <main>`);
}
// AdSense / Cloudflare / SEO artifacts
const sitemap = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (sitemapUrls.length < 50) err(`sitemap.xml has only ${sitemapUrls.length} URLs`);
for (const u of sitemapUrls) {
  if (!/^https:\/\//.test(u)) err(`sitemap: non-absolute URL ${u}`);
}
const robots = fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8');
if (!robots.includes('Sitemap:') || !robots.includes('Allow: /')) err('robots.txt missing Allow or Sitemap');
const headers = fs.readFileSync(path.join(OUT, '_headers'), 'utf8');
if (!headers.includes('/assets/*') || !/\/assets\/\*\n\s+Cache-Control: public, max-age=3600, must-revalidate/.test(headers))
  err('_headers missing revalidated /assets/* cache policy');
for (const h of ['X-Content-Type-Options', 'Referrer-Policy', 'Cache-Control']) {
  if (!headers.includes(h)) err(`_headers missing ${h}`);
}
if (!fs.existsSync(path.join(OUT, '_redirects'))) err('missing _redirects');
// AdSense copy compliance: no "ad-free" claims while monetization is planned
for (const f of files) {
  if (/ad[- ]free|no ad scripts|no trackers/i.test(fs.readFileSync(f, 'utf8')))
    err(`${path.relative(OUT, f)}: contradicts AdSense monetization (ad-free / no ads claim)`);
}
// AdSense + Search Console verification when configured
const countOf = (s, needle) => s.split(needle).length - 1;
if (SITE.verification.google) {
  const meta = `<meta name="google-site-verification" content="${SITE.verification.google}">`;
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    if (countOf(html, meta) !== 1) err(`${path.relative(OUT, f)}: expected exactly 1 google-site-verification meta`);
  }
}
if (SITE.ads.enabled && SITE.ads.client) {
  const tag = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.ads.client}`;
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    if (countOf(html, tag) !== 1) err(`${path.relative(OUT, f)}: expected exactly 1 AdSense Auto Ads script`);
    if (!html.includes('crossorigin="anonymous" async')) err(`${path.relative(OUT, f)}: AdSense loader missing crossorigin/async`);
    const manualUnits = countOf(html, '<ins class="adsbygoogle"');
    if (countOf(html, '(adsbygoogle = window.adsbygoogle || []).push(') > 0 && manualUnits === 0)
      err(`${path.relative(OUT, f)}: adsbygoogle.push() emitted with no manual <ins> units`);
  }
}
// No placeholder manual slot IDs anywhere in generated markup
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  if (/data-ad-slot="0{4,}"/.test(html)) err(`${path.relative(OUT, f)}: placeholder data-ad-slot ID`);
}
if (SITE.ads.publisherId) {
  const adsTxt = path.join(OUT, 'ads.txt');
  if (!fs.existsSync(adsTxt)) err('missing ads.txt for configured publisherId');
  else if (!fs.readFileSync(adsTxt, 'utf8').includes(`google.com, ${SITE.ads.publisherId}, DIRECT, f08c47fec0942fa0`))
    err('ads.txt does not match SITE.ads.publisherId');
}
// Script order: site.js and vendor libs must load before inline page scripts (globals like bvEsc, QRCode, html2canvas)
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const siteIdx = html.indexOf('/assets/js/site.js');
  if (siteIdx === -1) continue;
  const tag = html.slice(Math.max(0, siteIdx - 30), siteIdx + 40);
  if (/defer/.test(tag)) err(`${path.relative(OUT, f)}: site.js deferred before inline page scripts`);
  const vendorIdx = html.indexOf('/assets/vendor/');
  const inlineIdx = html.lastIndexOf('<script>');
  if (vendorIdx !== -1 && inlineIdx !== -1 && vendorIdx > inlineIdx)
    err(`${path.relative(OUT, f)}: vendor library loaded after inline page script`);
}
// Vendored third-party libs used by standalone tools
for (const lib of ['qrcode.min.js', 'html2canvas.min.js', 'jspdf.umd.min.js']) {
  if (!fs.existsSync(path.join(OUT, 'assets/vendor', lib))) err(`missing vendor library assets/vendor/${lib}`);
}

// Shared assets syntax
for (const js of fs.readdirSync(path.join(OUT, 'assets/js')).filter(f => f.endsWith('.js'))) {
  try { new vm.Script(fs.readFileSync(path.join(OUT, 'assets/js', js), 'utf8'), { filename: js }); }
  catch (e) { err(`assets/js/${js}: ${e.message.split('\n')[0]}`); }
}
console.log(`Checked ${files.length} HTML files, ${linkCount} local refs, ${scriptCount} inline scripts.`);
console.log(errors === 0 ? 'ALL CHECKS PASSED' : `${errors} FAILURES`);
process.exit(errors ? 1 : 0);
