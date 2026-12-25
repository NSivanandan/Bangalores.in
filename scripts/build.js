#!/usr/bin/env node
/**
 * Static site generator.
 *
 *   node scripts/build.js            # build into dist/ (safe preview target)
 *   node scripts/build.js --publish   # build directly into public/ after validation
 *
 * Sources: src/content/{slug}.{html,css,js}, src/config.js, src/templates/*, assets/css/*
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { documentShell } from '../src/templates/shell.js';
import { renderHome } from '../src/templates/home.js';
import { renderCategory } from '../src/templates/category.js';
import { renderDetail, detailBreadcrumbs } from '../src/templates/detail.js';
import { renderAuthor } from '../src/templates/author.js';
import { shortTitle, seoTitle, categoryLabel } from '../src/templates/cards.js';
import { SITE } from '../src/config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'src/content');
const PUBLISH = process.argv.includes('--publish');
const OUT = path.join(ROOT, PUBLISH ? 'public' : 'dist');

function readMeta(html) {
  const meta = {};
  const m = html.match(/^<!--([\s\S]*?)-->/);
  if (m) for (const line of m[1].trim().split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return meta;
}

function decodeEntities(s) {
  return String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#8217;/g, '’');
}

/** Most recent git commit date per content fragment, for truthful per-page lastmod. */
function gitLastmod() {
  const map = {};
  try {
    const out = execFileSync('git', ['log', '--name-only', '--pretty=format:%cs'], { encoding: 'utf8', cwd: ROOT });
    let date = '';
    for (const line of out.split('\n')) {
      const t = line.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(t)) date = t;
      else if (t.startsWith('src/content/')) {
        const key = path.basename(t, '.html');
        if (key && date) {
          /* Walking newest -> oldest: first hit is lastmod, last hit is first commit. */
          if (!map[key]) map[key] = { lastmod: date, firstmod: date };
          else map[key].firstmod = date;
        }
      }
    }
  } catch { /* git unavailable — fall back to build date */ }
  return map;
}

function loadCatalog() {
  const lastmods = gitLastmod();
  return fs.readdirSync(CONTENT).filter(f => f.endsWith('.html')).sort().map(file => {
    const key = file.slice(0, -5);
    const slug = key.replace(/__/g, '/');
    const raw = fs.readFileSync(path.join(CONTENT, file), 'utf8');
    const meta = readMeta(raw);
    const bodyHtml = raw.slice(raw.indexOf('-->') + 3);
    const title = decodeEntities(meta.title || shortTitle(slug));
    const updated = /^\d{4}-\d{2}-\d{2}$/.test(meta.updated || '') ? meta.updated : '';
    const sources = (meta.sources || '').split(/,\s*/).filter(Boolean).map(entry => {
      const i = entry.indexOf('|');
      const url = i > 0 ? entry.slice(i + 1).trim() : entry.trim();
      const label = i > 0 ? decodeEntities(entry.slice(0, i).trim()) : new URL(url).hostname.replace(/^www\./, '');
      return { label, url };
    }).filter(s => /^https:\/\//.test(s.url));
    return {
      key, slug, title, shortTitle: shortTitle(title),
      description: decodeEntities(meta.description || SITE.description),
      kind: meta.kind || 'guide', category: meta.category || 'lifestyle', group: meta.group || 'tools',
      featured: meta.featured === 'true', template: meta.template || '', isPerson: meta.person === 'true', bodyHtml,
      vendor: (meta.vendor || '').split(/[,\s]+/).filter(Boolean),
      updated, sources,
      lastmod: updated || lastmods[key]?.lastmod || '',
      published: lastmods[key]?.firstmod || updated || '',
      pageCss: fs.existsSync(path.join(CONTENT, key + '.css')) ? fs.readFileSync(path.join(CONTENT, key + '.css'), 'utf8') : '',
      pageJs: fs.existsSync(path.join(CONTENT, key + '.js')) ? fs.readFileSync(path.join(CONTENT, key + '.js'), 'utf8') : ''
    };
  });
}

/** Extract native <details> FAQ pairs for FAQPage structured data. */
function extractFaqs(html) {
  const out = [];
  const strip = t => decodeEntities(String(t)
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  for (const m of html.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/gi)) {
    const q = m[2].match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
    if (!q) continue;
    const answer = strip(m[2].slice(q[0].length));
    const question = strip(q[1])
      .replace(/^\d+[.)]\s*/, '')
      .replace(/[+\-–−]\s*$/, '')
      .trim();
    if (question && answer && answer.length >= 10) {
      out.push({ q: question, a: answer.slice(0, 1200) });
    }
  }
  return out.slice(0, 30);
}

function emit(relPath, html) {
  const full = path.join(OUT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
}

const catalog = loadCatalog();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// Static assets
fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true });
// Search index (generated from catalog so it never drifts from pages)
const indexEntries = catalog.map(p => ({
  title: p.shortTitle, desc: p.description, slug: p.slug, kind: p.kind,
  category: p.category, categoryLabel: categoryLabel(p.category)
}));
fs.writeFileSync(path.join(OUT, 'assets/js/search-index.js'),
  '/* Bangalore Vibe — public search index */\nwindow.BV_SEARCH_INDEX = ' + JSON.stringify(indexEntries) + ';\n', 'utf8');

const toolsDirectoryHtml = renderCategory({ kind: 'tools', categoryId: 'all', catalog });

const pages = [
  { href: '/', title: 'Bengaluru Calculators, Guides & City Tools — ' + SITE.name,
    description: SITE.description, kind: 'home', html: renderHome(catalog) },
  { href: '/tools/', title: 'Bengaluru Calculators & Online Tools — ' + SITE.name,
    description: 'Free browser-based calculators, generators, estimators and quizzes organized by category for Bengaluru residents, startups, creators and professionals.',
    kind: 'collection', html: toolsDirectoryHtml,
    faqs: extractFaqs(toolsDirectoryHtml),
    itemList: catalog.filter(p => p.kind === 'tool').map(p => ({
      name: p.shortTitle, url: `${SITE.canonicalOrigin}/${p.slug}/`
    })) },
  { href: '/articles/', title: 'Articles & City Guides — ' + SITE.name,
    description: 'Neighborhood guides, Bengaluru history, heritage sites, food markets and practical city living advice.',
    kind: 'guide', html: renderCategory({ kind: 'articles', categoryId: 'all', catalog }),
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Articles' }] },
  { href: '/archive/', title: 'Full Archive — ' + SITE.name,
    description: 'Browse every Bengaluru calculator, guide and page on Bangalore Vibe in one filterable archive.',
    kind: 'collection', html: renderCategory({ kind: 'archive', categoryId: 'all', catalog }) },
  ...SITE.categories.filter(c => c.id !== 'all').map(c => {
    const html = renderCategory({ kind: 'archive', categoryId: c.id, catalog });
    const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Full Archive', href: '/archive/' }, { label: c.label }];
    return {
      href: '/archive/category-' + c.id + '/',
      title: c.label + ' — ' + SITE.name,
      description: SITE.toolHubContent?.[c.id]
        ? `${c.label} calculators and tools for Bengaluru — ${c.blurb}`
        : `Browse ${c.label.toLowerCase()} articles and tools about Bengaluru on ${SITE.name}.`,
      kind: 'collection', html, faqs: extractFaqs(html), breadcrumbs,
      isToolHub: SITE.toolGroups.some(g => g.id === c.id)
    };
  })
];

/* Descriptive <title> bases for short index/utility pages (H1 stays unchanged). */
const SEO_TITLE_BASE = {
  '/archive/': 'Full Archive of Calculators & Guides',
  '/archive/category-about/': 'About Bengaluru — Tools & Guides',
  '/archive/category-history/': 'History of Bengaluru — Tools & Guides',
  '/archive/category-civic/': 'Civic Bengaluru — Tools & Guides',
  '/archive/category-culture/': 'Bengaluru Culture — Tools & Guides',
  '/archive/category-lifestyle/': 'Bengaluru Lifestyle — Tools & Guides',
  '/archive/category-bills-property/': 'Bills & Property — Bengaluru Tools',
  '/archive/category-money/': 'Money & Career — Bengaluru Tools',
  '/archive/category-business/': 'Business & Ops — Bengaluru Tools',
  '/archive/category-work-creative/': 'Work & Creative — Bengaluru Tools',
  '/archive/category-health-fun/': 'Health & Fun — Bengaluru Tools',
  '/about-us/': 'About Us — Bengaluru Tools & City Guides',
  '/contact-us/': 'Contact Us — Bangalore Vibe Support',
  '/services/': 'Services — Bengaluru Tools & City Guides'
};

for (const p of pages) {
  const rel = p.href === '/' ? 'index.html' : p.href.replace(/^\//, '') + 'index.html';
  emit(rel, documentShell({ page: { ...p, seoTitle: seoTitle(SEO_TITLE_BASE[p.href] || p.title) },
    href: p.href, bodyHtml: p.html, catalog }));
}

for (const p of catalog) {
  const href = p.isPerson ? SITE.authorCanonical : '/' + p.slug + '/';
  const bodyHtml = p.template === 'author' ? renderAuthor({ page: p, catalog }) : renderDetail({ page: p, catalog });
  const title = p.title === p.shortTitle ? p.shortTitle + ' — ' + SITE.name : p.title;
  const doc = documentShell({
    page: { title, seoTitle: seoTitle(SEO_TITLE_BASE[href] || p.shortTitle),
            description: p.description, kind: p.kind, updated: p.updated, sources: p.sources,
            isArticle: p.kind === 'guide', published: p.published,
            breadcrumbs: p.template === 'author' ? [{ label: 'Home', href: '/' }, { label: 'Author' }] : detailBreadcrumbs(p),
            faqs: [...extractFaqs(p.bodyHtml), ...extractFaqs(bodyHtml)], person: p.isPerson },
    href, bodyHtml, pageCss: p.pageCss, pageJs: p.pageJs, vendor: p.vendor, catalog
  });
  emit(`${p.slug}/index.html`, doc);
}

/* Branded 404 page (not listed in sitemap) */
const notFoundBody = `<div class="wrap bv-content-shell" style="padding:3rem 0 4rem">
  <div class="detail-banner" style="text-align:center; max-width:680px; margin:0 auto;">
    <span class="chip chip--copper"><span class="status-dot" aria-hidden="true"></span><span>404 · Page not found</span></span>
    <h1 class="detail-banner__h1">That page moved or doesn’t exist</h1>
    <p class="detail-banner__desc">Try one of the destinations below, or press <kbd class="kbd">⌘K</kbd> / <kbd class="kbd">Ctrl K</kbd> to search every tool and guide on ${SITE.name}.</p>
    <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.65rem; margin-top:1.25rem;">
      <a href="/" class="btn btn-primary">Go to home</a>
      <a href="/tools/" class="btn btn-glass">Browse all tools</a>
      <a href="/articles/" class="btn btn-glass">Read city guides</a>
      <a href="/archive/" class="btn btn-glass">Full archive</a>
    </div>
  </div>
</div>`;
emit('404.html', documentShell({
  page: { title: 'Page Not Found — ' + SITE.name, description: 'The requested page could not be found on Bangalore Vibe. Browse Bengaluru calculators, city guides or the full archive instead.',
          robots: 'noindex, follow', kind: 'page' },
  href: '/404.html', bodyHtml: notFoundBody, catalog
}));

/* Cloudflare Pages / SEO / monetization artifacts */
const origin = SITE.canonicalOrigin;
const today = new Date().toISOString().slice(0, 10);
const urlSet = new Map([
  [origin + '/', today], [origin + '/tools/', today], [origin + '/articles/', today], [origin + '/archive/', today],
  ...SITE.categories.filter(c => c.id !== 'all').map(c => [`${origin}/archive/category-${c.id}/`, today]),
  ...catalog.map(p => [origin + (p.isPerson ? SITE.authorCanonical : '/' + p.slug + '/'), p.lastmod || today])
]);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [...urlSet].sort(([a], [b]) => a.localeCompare(b)).map(([u, date]) =>
    `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${date}</lastmod></url>`).join('\n') +
  '\n</urlset>\n', 'utf8');

/* Machine-readable index for AI answer engines (AEO / GEO) */
const llms = [
  `# ${SITE.name}`,
  '',
  `> ${SITE.description}`,
  '',
  `Free, client-side Bengaluru calculators, city guides and tools. All content at ${origin}.`,
  '',
  '## Tools by category',
  ''
];
for (const g of SITE.toolGroups.filter(x => x.id !== 'all')) {
  llms.push(`### ${g.label}`, '');
  for (const p of catalog.filter(x => x.kind === 'tool' && x.category === g.id))
    llms.push(`- [${p.shortTitle}](${origin}/${p.slug}/): ${p.description}`);
  llms.push('');
}
llms.push('## City guides', '');
for (const p of catalog.filter(x => x.kind === 'guide'))
  llms.push(`- [${p.shortTitle}](${origin}/${p.slug}/): ${p.description}`);
llms.push('', '## Key pages', '',
  `- [All Tools by Category](${origin}/tools/): ${SITE.toolGroups.filter(x => x.id !== 'all').map(x => x.label).join(', ')}`,
  `- [Articles & City Guides](${origin}/articles/)`,
  `- [About ${SITE.name}](${origin}/about-us/)`,
  `- [Author: ${SITE.author}](${origin}${SITE.authorCanonical})`,
  `- [Contact Us](${origin}/contact-us/): LinkedIn ${SITE.contactLinkedIn}, WhatsApp ${SITE.contactWhatsApp}`,
  '');
fs.writeFileSync(path.join(OUT, 'llms.txt'), llms.join('\n'), 'utf8');

fs.writeFileSync(path.join(OUT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, 'utf8');

fs.writeFileSync(path.join(OUT, '_headers'),
  `/*\n` +
  `  X-Content-Type-Options: nosniff\n` +
  `  Referrer-Policy: strict-origin-when-cross-origin\n` +
  `  X-Frame-Options: SAMEORIGIN\n` +
  `  Permissions-Policy: camera=(), microphone=(), geolocation=()\n` +
  `  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload\n` +
  `  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://securepubads.g.doubleclick.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net; connect-src 'self' https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net; frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://pagead2.googlesyndication.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests\n` +
  `  Cache-Control: public, max-age=0, must-revalidate\n\n` +
  `/assets/*\n` +
  `  Cache-Control: public, max-age=3600, must-revalidate\n`, 'utf8');

fs.writeFileSync(path.join(OUT, '_redirects'),
  `${SITE.authorAlias} ${SITE.authorCanonical} 301\n` +
  `${SITE.authorAlias.replace(/\/$/, '')} ${SITE.authorCanonical} 301\n` +
  `${SITE.authorAlias}* ${SITE.authorCanonical} 301\n` +
  `/guides/ /articles/ 301\n`, 'utf8');

if (SITE.ads.publisherId) {
  fs.writeFileSync(path.join(OUT, 'ads.txt'),
    `google.com, ${SITE.ads.publisherId}, DIRECT, f08c47fec0942fa0\n`, 'utf8');
}

console.log(`Built ${pages.length} index/category views + ${catalog.length} content pages + Cloudflare/SEO files into ${path.relative(ROOT, OUT) || '.'}/`);
