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
const descriptions = new Map();
const visibleLen = s => s.replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, 'X').length;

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
  const descMatch = html.match(/<meta name="description" content="([^"]*)"/i);
  if (!descMatch) err(`${rel}: missing description`);
  else {
    const d = descMatch[1];
    if (d.length > 160) err(`${rel}: meta description ${d.length} chars (>160)`);
    if (descriptions.has(d)) err(`${rel}: duplicate description with ${descriptions.get(d)}`);
    else descriptions.set(d, rel);
  }
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1];
  const tLen = visibleLen(title);
  if (tLen < 30 || tLen > 60) err(`${rel}: title visible length ${tLen} outside 30-60`);
  if (/Bangalore Vibe\s*—\s*Bangalore Vibe/i.test(title)) err(`${rel}: doubled brand suffix in title`);
  if (/<main\b[\s\S]*?<main\b/.test(html)) err(`${rel}: nested <main>`);

  // Heading hierarchy: exactly one H1, no skipped levels
  const h1s = [...markup.matchAll(/<h1\b/gi)];
  if (h1s.length !== 1) err(`${rel}: expected 1 <h1>, found ${h1s.length}`);
  let prevHeading = 0;
  for (const m of markup.matchAll(/<h([1-6])\b[^>]*>/gi)) {
    const lvl = +m[1];
    if (prevHeading && lvl > prevHeading + 1) {
      err(`${rel}: heading skip h${prevHeading}->h${lvl}`);
      break;
    }
    prevHeading = lvl;
  }

  // Accessibility: programmatic names for all form controls, no inline handlers
  const labelledIds = new Set([...markup.matchAll(/<label\b[^>]*\bfor="([^"]+)"/gi)].map(m => m[1]));
  for (const m of markup.matchAll(/<(input|textarea|select)\b([^>]*)>/gi)) {
    const [tag, el, attrs] = m;
    if (el.toLowerCase() === 'input' && /\btype="(?:hidden|submit|button|image|reset)"/i.test(attrs)) continue;
    if (/\baria-label=|\baria-labelledby=|\btitle=/i.test(attrs)) continue;
    const id = attrs.match(/\bid="([^"]+)"/i)?.[1];
    if (id && labelledIds.has(id)) continue;
    if (/\bid=/i.test(attrs) && !id) err(`${rel}: malformed id on ${tag}`);
    else if (!id || !labelledIds.has(id)) {
      // Implicit <label> wrapper is valid; check up to 600 chars of preceding markup.
      const preceding = markup.slice(Math.max(0, m.index - 600), m.index);
      const lastLabelOpen = preceding.lastIndexOf('<label');
      if (lastLabelOpen === -1 || /<\/label>/i.test(preceding.slice(lastLabelOpen))) {
        // placeholder already accepted above; require aria-label for remaining controls
        if (!/\baria-label=/i.test(attrs)) err(`${rel}: unlabelled ${tag}${id ? '#' + id : ''}`);
      }
    }
  }
  for (const m of markup.matchAll(/\son[a-z]+\s*=\s*["']/gi)) {
    err(`${rel}: inline event handler ${m[0].trim()}`);
    break;
  }

  // Footer: exactly 3 columns; Contact Us: only LinkedIn + WhatsApp, no other modes
  const footerGrid = markup.match(/<div class="footer-grid">([\s\S]*?)<\/div>\s*<div class="footer-bottom">/i);
  if (footerGrid) {
    const cols = (footerGrid[1].match(/^          <div>/gm) || []).length;
    if (cols !== 3) err(`${rel}: footer-grid has ${cols} columns (expected 3)`);
    const socials = footerGrid[1].match(/<div class="footer-socials"[^>]*>([\s\S]*?)<\/div>/i)?.[1] || '';
    if ((socials.match(/<a\b/g) || []).length !== SITE.authorProfiles.length)
      err(`${rel}: footer socials count differs from SITE.authorProfiles`);
  }
  if (rel === 'contact-us/index.html') {
    const body = markup.match(/<article class="detail-body">([\s\S]*)<\/article>/i)?.[1] || '';
    const links = [...body.matchAll(/<a\b[^>]*href="([^"]+)"/gi)].map(m => m[1]);
    if (links.length !== 2 || !links.includes(SITE.contactLinkedIn) || !links.includes(SITE.contactWhatsAppUrl))
      err(`contact-us: expected only LinkedIn (${SITE.contactLinkedIn}) and WhatsApp (${SITE.contactWhatsAppUrl}), found ${JSON.stringify(links)}`);
    if (/mailto:|<form\b/i.test(body)) err('contact-us: email/form contact mode not allowed');
  }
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
for (const h of ['X-Content-Type-Options', 'Referrer-Policy', 'Cache-Control',
  'Strict-Transport-Security', 'Permissions-Policy', 'X-Frame-Options', 'Content-Security-Policy']) {
  if (!headers.includes(h)) err(`_headers missing ${h}`);
}
if (!fs.existsSync(path.join(OUT, '404.html'))) err('missing branded 404.html');
if (sitemapUrls.some(u => /\/404\.html$/.test(u))) err('404.html must not appear in sitemap.xml');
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
/* Public payload hygiene: Cloudflare publishes ONLY public/ — ensure no
   source paths, internal docs/notes, hidden files or email contact routes leak. */
const publicFiles = [];
(function walkPub(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.name.startsWith('.')) err(`public payload contains hidden file/dir: ${path.relative(OUT, f)}`);
    if (e.isDirectory()) walkPub(f); else publicFiles.push(f);
  }
})(OUT);
const INTERNAL = /src\/content\/|scripts\/build\.js|docs\/(?:audit|design)\.md|THEME BODY INSERT|Integration: Standalone|Specification: Bangalore Vibe|arena\/[0-9a-f]{6,}|127\.0\.0\.1|localhost:4173/i;
const textExt = /\.(?:html|css|js|xml|txt)$|(?:^|\/)(?:_headers|_redirects|ads\.txt)$/i;
for (const f of publicFiles) {
  const rel = path.relative(OUT, f);
  if (/^\.(?:env|git|DS_Store)|(?:^|\/)\.env|\.map$|\.bak$|~$/.test(rel)) err(`internal/backup artifact in public/: ${rel}`);
  if (!textExt.test(rel)) continue;
  const body = fs.readFileSync(f, 'utf8');
  if (INTERNAL.test(body)) err(`${rel}: internal path/note exposed in public payload`);
  if (rel.endsWith('.html')) {
    const markupOnly = body.replace(/<script(?:\s[^>]*)?>[\s\S]*?<\/script>/gi, '')
      .replace(/<style(?:\s[^>]*)?>[\s\S]*?<\/style>/gi, '');
    if (/href="mailto:/i.test(markupOnly)) err(`${rel}: direct email contact link in public markup`);
    if (/<!--[\s\S]*?-->/.test(body)) err(`${rel}: HTML comment in public output (import/internal note)`);
  }
}
/* GSC-ready structured data, freshness and internal topical-link checks */
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
if (!lastmods.length) err('sitemap.xml has no <lastmod> values');
if (new Set(lastmods).size < 2) err('sitemap.xml lastmod is identical on every URL (not trustworthy freshness)');
for (const d of lastmods) if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > new Date().toISOString().slice(0, 10))
  err(`sitemap.xml invalid or future <lastmod>: ${d}`);
if (!fs.existsSync(path.join(OUT, 'llms.txt'))) err('missing llms.txt (AI answer-engine index)');
let faqPages = 0, breadcrumbPages = 0, articlePages = 0;
const linkCountByPage = new Map();
for (const f of files) {
  const rel = path.relative(OUT, f);
  const html = fs.readFileSync(f, 'utf8');
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!ld) { err(`${rel}: missing JSON-LD graph`); continue; }
  let graph;
  try { graph = JSON.parse(ld[1])['@graph'] || []; }
  catch (e) { err(`${rel}: invalid JSON-LD (${e.message})`); continue; }
  const types = graph.map(x => x['@type']);
  if (types.includes('FAQPage')) faqPages++;
  if (types.includes('BreadcrumbList')) breadcrumbPages++;
  const article = graph.find(x => x['@type'] === 'Article');
  if (article) {
    articlePages++;
    if (!article.datePublished || !article.image || !article.author || !article.publisher)
      err(`${rel}: Article schema missing datePublished/image/author/publisher`);
  }
  const crumb = graph.find(x => x['@type'] === 'BreadcrumbList');
  if (crumb && crumb.itemListElement.length < 2) err(`${rel}: incomplete BreadcrumbList`);
  const linked = new Set([...html.matchAll(/href="\/([a-z0-9-]+)\/"/g)].map(m => m[1]));
  linkCountByPage.set(rel, linked);
}
if (faqPages < 30) err(`only ${faqPages} FAQPage pages (expected >= 30: 25 tools + 5 category hubs)`);
if (breadcrumbPages < 84) err(`only ${breadcrumbPages} BreadcrumbList pages (expected >= 84 detail pages)`);
if (articlePages < 20) err(`only ${articlePages} Article pages (expected >= 20 city guides)`);
const homeLd = JSON.parse(fs.readFileSync(path.join(OUT, 'index.html'), 'utf8')
  .match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const websiteNode = homeLd['@graph'].find(x => x['@type'] === 'WebSite');
if (!websiteNode?.potentialAction?.target?.urlTemplate?.includes('{search_term_string}'))
  err('WebSite > SearchAction missing or invalid (sitelinks searchbox)');
/* Every tool must link to at least one city guide and every guide to at least one tool */
for (const [rel, linked] of linkCountByPage) {
  const parts = rel.split('/');
  if (parts.length !== 2 || parts[1] !== 'index.html') continue;
  const isTool = fs.existsSync(path.join(ROOT, 'src/content', parts[0] + '.html')) &&
    /^kind: tool$/m.test(fs.readFileSync(path.join(ROOT, 'src/content', parts[0] + '.html'), 'utf8'));
  const isGuide = fs.existsSync(path.join(ROOT, 'src/content', parts[0] + '.html')) &&
    /^kind: guide$/m.test(fs.readFileSync(path.join(ROOT, 'src/content', parts[0] + '.html'), 'utf8'));
  if (isTool && ![...linked].some(s => /guide|bangalore|bengaluru|indiranagar|hebbal|domlur|btm|history|heritage|metro|salary|palace|marketing|food|market|night|art|star|area/i.test(s)))
    err(`${rel}: tool has no contextual city-guide cross-link`);
  if (isGuide && ![...linked].some(s => /calculator|generator|builder|estimator|maker|planner|checklist|converter|analyzer|tracker|test|timer/i.test(s)))
    err(`${rel}: guide has no contextual calculator/tool link`);
}
/* Source-tree hygiene: every scoped content CSS/JS must have a matching HTML fragment */
for (const f of fs.readdirSync(path.join(ROOT, 'src/content'))) {
  if (!/\.(?:css|js)$/.test(f)) continue;
  if (!fs.existsSync(path.join(ROOT, 'src/content', f.replace(/\.(?:css|js)$/, '.html'))))
    err(`src/content/${f}: orphan scoped asset with no matching .html fragment`);
}

console.log(`Checked ${files.length} HTML files, ${linkCount} local refs, ${scriptCount} inline scripts.`);
console.log(errors === 0 ? 'ALL CHECKS PASSED' : `${errors} FAILURES`);
process.exit(errors ? 1 : 0);
