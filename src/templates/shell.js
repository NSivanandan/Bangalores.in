import { SITE } from '../config.js';

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Optional manual AdSense unit: renders only when a real slot ID is configured
 *  (Auto Ads alone needs no manual <ins> units). Reserved height prevents CLS. */
export function adSlot(name, { minHeight = 120, label = 'Advertisement' } = {}) {
  const slotId = SITE.ads.slots[name] || '';
  if (!SITE.ads.enabled || !SITE.ads.client || !/^\d{6,}$/.test(slotId) || /^0+$/.test(slotId)) return '';
  return `<aside class="ad-slot" aria-label="${esc(label)}" data-ad-slot="${esc(name)}" style="min-height:${minHeight}px">
    <ins class="adsbygoogle" style="display:block" data-ad-client="${esc(SITE.ads.client)}"
      data-ad-slot="${esc(slotId)}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  </aside>`;
}

export const BRAND_SVG = (size = 26) => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" aria-hidden="true">
  <rect width="28" height="28" rx="8" fill="#0E1726"></rect>
  <polygon points="14,5 22,10 14,15 6,10" fill="#2DD4BF"></polygon>
  <polygon points="6,10 14,15 14,23 6,18" fill="#0D9488"></polygon>
  <polygon points="22,10 14,15 14,23 22,18" fill="#FB923C"></polygon>
</svg>`;

const FAVICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230E1726'/%3E%3Cpolygon points='16,5 25,11 16,17 7,11' fill='%232DD4BF'/%3E%3Cpolygon points='7,11 16,17 16,27 7,21' fill='%230D9488'/%3E%3Cpolygon points='25,11 16,17 16,27 25,21' fill='%23F97316'/%3E%3C/svg%3E`;

const DOCK_ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"></path><path d="M5 10v10h14V10"></path>',
  categories: '<rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect>',
  guide: '<path d="M12 2 2 7l10 5 10-5-10-5Z"></path><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
  about: '<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>'
};

const PROFILE_ICONS = {
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1"></circle>',
  youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>',
  website: '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>',
  slideshare: '<rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="8" y1="9" x2="16" y2="9"></line><line x1="8" y1="13" x2="13" y2="13"></line>',
  quora: '<path d="M21 11.5a8.5 8.5 0 1 1-4.2-7.35"></path><path d="M21 3v8.5h-8.5"></path><circle cx="12" cy="12" r="1"></circle>',
  pinterest: '<circle cx="12" cy="12" r="10"></circle><path d="M9.5 19.5 12 10"></path><path d="M9 10a4 4 0 0 1 7.5 2c0 2.2-1.5 3.8-3.2 3.8-1 0-1.7-.7-1.5-1.7"></path>'
};
export const profileIcon = id => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PROFILE_ICONS[id] || PROFILE_ICONS.website}</svg>`;

const categoryHref = id => `/archive/category-${id}/`;
const TOOL_CAT_IDS = new Set(SITE.toolGroups.filter(g => g.id !== 'all').map(g => g.id));
const ARTICLE_CAT_IDS = new Set(SITE.categories.filter(c => c.id !== 'all' && !TOOL_CAT_IDS.has(c.id)).map(c => c.id));
const navCategories = menu => menu === 'tools'
  ? SITE.toolGroups.filter(g => g.id !== 'all').map(g => ({ id: g.id, label: g.label }))
  : SITE.categories.filter(c => ARTICLE_CAT_IDS.has(c.id));

function graphJsonLd(page, href) {
  const full = SITE.canonicalOrigin + href;
  const image = SITE.canonicalOrigin + '/assets/img/og-bangalore-vibe.jpg';
  const today = new Date().toISOString().slice(0, 10);
  const graph = [
    { '@type': 'Organization', '@id': `${SITE.canonicalOrigin}/#organization`, name: SITE.name, url: SITE.canonicalOrigin,
      parentOrganization: { '@type': 'Organization', name: SITE.org, url: 'https://shaynly.com' } },
    { '@type': 'WebSite', '@id': `${SITE.canonicalOrigin}/#website`, url: SITE.canonicalOrigin, name: SITE.name,
      inLanguage: SITE.inLanguage, publisher: { '@id': `${SITE.canonicalOrigin}/#organization` },
      potentialAction: { '@type': 'SearchAction', target: {
        '@type': 'EntryPoint', urlTemplate: `${SITE.canonicalOrigin}/?q={search_term_string}`
      }, 'query-input': 'required name=search_term_string' } },
    { '@type': 'WebPage', '@id': `${full}#webpage`, url: full, name: page.title,
      description: page.description, inLanguage: SITE.inLanguage,
      ...(page.updated ? { dateModified: page.updated } : {}),
      isPartOf: { '@id': `${SITE.canonicalOrigin}/#website` } }
  ];
  if (Array.isArray(page.breadcrumbs) && page.breadcrumbs.length > 1) {
    graph[2].breadcrumb = { '@id': `${full}#breadcrumb` };
    graph.push({
      '@type': 'BreadcrumbList', '@id': `${full}#breadcrumb`,
      itemListElement: page.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem', position: i + 1, name: b.label,
        item: SITE.canonicalOrigin + (b.href || href)
      }))
    });
  }
  if (page.kind === 'tool') {
    graph.push({ '@type': 'WebApplication', '@id': `${full}#app`, name: page.title, url: full,
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'All',
      isAccessibleForFree: true, browserRequirements: 'Requires JavaScript; works on modern browsers',
      featureList: ['Instant client-side results', 'No sign-up or account required', 'Free to use', 'Mobile-friendly'],
      ...(page.updated ? { dateModified: page.updated } : {}),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, description: page.description });
  } else if (page.kind === 'guide' && page.isToolHub) {
    graph.push({ '@type': 'CollectionPage', '@id': `${full}#collection`, name: page.title,
      description: page.description, url: full, isPartOf: { '@id': `${SITE.canonicalOrigin}/#website` } });
    const hubTools = catalog.filter(p => p.kind === 'tool' && p.category === page.href.split('category-')[1]?.replace(/\/$/, ''));
    if (hubTools.length) graph.push({
      '@type': 'ItemList', '@id': `${full}#itemlist`, name: page.title, numberOfItems: hubTools.length,
      itemListElement: hubTools.map((p, i) => ({
        '@type': 'ListItem', position: i + 1, name: p.shortTitle,
        url: `${SITE.canonicalOrigin}/${p.slug}/`
      }))
    });
  } else if (page.isArticle) {
    graph.push({ '@type': 'Article', '@id': `${full}#article`, headline: page.title,
      description: page.description, image: [image],
      datePublished: page.published || page.updated || today,
      ...(page.updated ? { dateModified: page.updated } : {}),
      author: { '@type': 'Person', name: SITE.author, url: SITE.canonicalOrigin + SITE.authorCanonical },
      publisher: { '@id': `${SITE.canonicalOrigin}/#organization` }, mainEntityOfPage: `${full}#webpage` });
  }
  if (page.person) {
    graph.push({
      '@type': 'Person', '@id': `${SITE.canonicalOrigin}${SITE.authorCanonical}#person`,
      name: SITE.author, url: SITE.canonicalOrigin + SITE.authorCanonical,
      jobTitle: SITE.authorRole, description: page.description,
      worksFor: { '@id': `${SITE.canonicalOrigin}/#organization` },
      sameAs: SITE.authorProfiles.map(p => p.url),
      image: `${SITE.canonicalOrigin}/assets/img/author-sivanandan.svg`
    });
  }
  if (Array.isArray(page.itemList) && page.itemList.length) {
    graph.push({
      '@type': 'CollectionPage', '@id': `${full}#collection`, url: full,
      name: page.title, description: page.description, inLanguage: SITE.inLanguage,
      mainEntity: { '@id': `${full}#itemlist` }
    });
    graph.push({
      '@type': 'ItemList', '@id': `${full}#itemlist`,
      name: `${SITE.name} Tools & Calculators`, numberOfItems: page.itemList.length,
      itemListElement: page.itemList.map((item, i) => ({
        '@type': 'ListItem', position: i + 1, name: item.name, url: item.url
      }))
    });
  }
  if (Array.isArray(page.faqs) && page.faqs.length) {
    graph.push({
      '@type': 'FAQPage', '@id': `${full}#faq`,
      mainEntity: page.faqs.map((faq, i) => ({
        '@type': 'Question', name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
        '@id': `${full}#faq-${i + 1}`
      }))
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function navDropdown(n, catalog) {
  const cats = navCategories(n.menu);
  if (n.menu === 'tools') {
    const tools = catalog.filter(p => p.kind === 'tool');
    return `<div class="nav-dropdown nav-dropdown--mega" id="nav-drop-tools" role="menu" aria-label="Tool categories and tools">
      <a href="${n.href}" class="nav-drop-all" role="menuitem">Browse all ${tools.length} tools by category →</a>
      <div class="mega-grid">
        ${cats.map(c => {
          const list = tools.filter(t => t.category === c.id);
          return `<div class="mega-col">
            <a href="${categoryHref(c.id)}" class="mega-head" role="menuitem">${esc(c.label)} <span>${list.length}</span></a>
            <ul>${list.map(t => `<li><a href="/${t.slug}/" role="menuitem" title="${esc(t.shortTitle)}">${esc(t.shortTitle)}</a></li>`).join('')}</ul>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }
  return `<div class="nav-dropdown" id="nav-drop-${esc(n.menu)}" role="menu" aria-label="${esc(n.label)}">
    <a href="${n.href}" class="nav-drop-all" role="menuitem">Browse all articles →</a>
    <div class="nav-drop-grid">
      ${cats.map(c => `<a href="${categoryHref(c.id)}" class="nav-drop-link" role="menuitem">${esc(c.label)}</a>`).join('')}
    </div>
  </div>`;
}

export function navbar(activeHref, catalog = []) {
  const catMatch = activeHref.match(/^\/archive\/category-([a-z0-9-]+)\/$/);
  const activeCat = catMatch ? catMatch[1] : '';
  const isActive = n => {
    if (n.href === activeHref) return true;
    if (n.href === '/') return false;
    if (activeHref.startsWith(n.href)) return true;
    if (n.menu === 'tools' && TOOL_CAT_IDS.has(activeCat)) return true;
    if (n.menu === 'articles' && ARTICLE_CAT_IDS.has(activeCat)) return true;
    return false;
  };
  return `<div class="nav-wrap" id="top">
    <header class="nav-capsule">
      <a href="/" class="brand" aria-label="${SITE.name} home">${BRAND_SVG()}<span>${SITE.name}</span></a>
      <nav class="nav-pills" id="top-nav-pills" aria-label="Primary navigation">
        <span class="sliding-pill" id="nav-indicator" aria-hidden="true"></span>
        ${SITE.nav.map(n => `<div class="nav-item">
          <a href="${n.href}" class="nav-pill"${isActive(n) ? ' aria-current="page"' : ''}${n.menu ? ' aria-haspopup="true" aria-expanded="false" aria-controls="nav-drop-' + esc(n.menu) + '"' : ''}>${esc(n.label)}${n.menu ? '<svg class="nav-caret" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>' : ''}</a>
          ${n.menu ? navDropdown(n, catalog) : ''}
        </div>`).join('')}
      </nav>
      <div class="nav-actions">
        <button type="button" class="icon-pill" id="open-cmd" aria-label="Search tools and guides">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <span class="search-lbl">Search</span><kbd class="kbd">⌘K</kbd>
        </button>
        <button type="button" class="icon-pill mobile-menu-trigger" id="open-menu" aria-label="Open navigation menu">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="16" x2="20" y2="16"></line></svg>
        </button>
      </div>
      <span class="scroll-progress" id="scroll-progress" aria-hidden="true"></span>
    </header>
  </div>`;
}

function footer(activeHref) {
  const isActive = href => href === activeHref || (href !== '/' && activeHref.startsWith(href));
  const toolCategories = SITE.toolGroups.filter(g => g.id !== 'all');
  const importantPages = [
    { label: 'About us', href: '/about-us/' },
    { label: 'Author', href: SITE.authorCanonical },
    { label: 'Services', href: '/services/' },
    { label: 'Contact us', href: '/contact-us/' },
    { label: 'Privacy policy', href: '/privacy-policy/' },
    { label: 'Terms and conditions', href: '/terms-conditions/' }
  ];
  return `<footer class="site-footer">
    <div class="wrap">
      <div class="footer-card">
        <div class="footer-grid">
          <div>
            <a href="/" class="brand">${BRAND_SVG(24)}<span>${SITE.name}</span></a>
            <p style="font-size:var(--fs-sm); max-width:34ch; margin:0.65rem 0 0;">Sharp, light-theme civic utilities and city guides for Bengaluru.</p>
            <div class="footer-head" style="margin-top:1.35rem;">Connect</div>
            <div class="footer-socials" role="group" aria-label="Social media profiles">
              ${SITE.authorProfiles.map(p => `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" title="${esc(p.label)} — ${esc(p.handle)}" aria-label="${esc(p.label)}: ${esc(p.handle)}">${profileIcon(p.id)}</a>`).join('')}
            </div>
          </div>
          <div>
            <div class="footer-head">Explore</div>
            <ul class="footer-links">
              ${toolCategories.map(c => `<li><a href="${categoryHref(c.id)}"${isActive(categoryHref(c.id)) ? ' aria-current="page"' : ''}>${esc(c.label)}</a></li>`).join('')}
            </ul>
          </div>
          <div>
            <div class="footer-head">More</div>
            <ul class="footer-links">
              ${importantPages.map(n => `<li><a href="${n.href}"${isActive(n.href) ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('')}
              <li><a href="#top">Back to top ↑</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2027 ${SITE.name} · Part of <a href="https://shaynly.com/" rel="noopener">${SITE.org}</a></span>
        </div>
      </div>
    </div>
  </footer>`;
}

function dock(activeHref) {
  const isActive = href => href === activeHref || (href !== '/' && activeHref.startsWith(href));
  return `<div class="dock-wrap" role="region" aria-label="Quick navigation">
    <div class="floating-dock" id="bottom-dock" role="tablist" aria-label="Section switcher">
      <span class="dock-indicator" id="dock-indicator" aria-hidden="true"></span>
      ${SITE.dock.map(d => `<a class="dock-btn" role="tab" href="${d.href}"${isActive(d.href) ? ' aria-selected="true"' : ' aria-selected="false"'}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DOCK_ICONS[d.icon]}</svg>
        <span>${esc(d.label)}</span></a>`).join('')}
    </div>
  </div>`;
}

function dialogs(catalog = []) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const toolSections = navCategories('tools').map(c => {
    const list = tools.filter(t => t.category === c.id);
    return `<details class="sheet-cat">
      <summary>${esc(c.label)} <span class="mono">${list.length} tools</span></summary>
      <ul>${list.map(t => `<li><a href="/${t.slug}/">${esc(t.shortTitle)}</a></li>`).join('')}</ul>
    </details>`;
  }).join('');
  return `<div id="toast" class="toast" role="status" aria-live="polite"></div>
<dialog id="cmd-dialog" class="cmd-dialog" aria-label="Quick search">
  <form method="dialog">
    <div class="field"><label class="field-label" for="cmd-input">Search tools &amp; guides (Esc to close)</label>
      <input id="cmd-input" class="field-ctrl" type="search" placeholder="BESCOM, Heritage, Metro, Tax…" autocomplete="off"></div>
    <ul id="cmd-list" class="cmd-list"></ul>
    <div class="row-end"><button type="button" class="btn btn-glass btn--compact" id="close-cmd">Close</button></div>
  </form>
</dialog>
<dialog id="menu-dialog" class="sheet-dialog" aria-label="Navigation menu">
  <div class="row-between"><strong style="font-family:var(--f-display); font-size:1.1rem;">Navigate</strong>
    <button type="button" class="icon-pill" id="close-menu" aria-label="Close menu">✕</button></div>
  ${SITE.nav.map(n => n.menu === 'tools' ? `<div class="sheet-group">
    <a href="${n.href}" class="sheet-link"><span>${esc(n.label)}</span><span>→</span></a>
    <div class="sheet-cats">${toolSections}</div>
  </div>` : n.menu ? `<div class="sheet-group">
    <a href="${n.href}" class="sheet-link"><span>${esc(n.label)}</span><span>→</span></a>
    <div class="sheet-subgrid" aria-label="${esc(n.label)} list">
      ${navCategories(n.menu).map(c => `<a href="${categoryHref(c.id)}" class="sheet-sub">${esc(c.label)}</a>`).join('')}
    </div>
  </div>` : `<ul class="sheet-nav"><li><a href="${n.href}" class="sheet-link"><span>${esc(n.label)}</span><span>→</span></a></li></ul>`).join('')}
  <ul class="sheet-nav"><li><a href="/archive/" class="sheet-link"><span>Full archive</span><span>→</span></a></li></ul>
</dialog>`;
}

export function documentShell({ page, href, bodyHtml, pageCss = '', pageJs = '', vendor = [], catalog = [] }) {
  const canonical = SITE.canonicalOrigin + href;
  const metaTitle = esc(page.seoTitle || page.title || SITE.name);
  const title = esc(page.title || SITE.name);
  const desc = esc(page.description || SITE.description);
  return `<!DOCTYPE html>
<html lang="${SITE.inLanguage}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#F4F6FA">
  <title>${metaTitle}</title>
  <meta name="description" content="${desc}">
  <meta name="robots" content="${esc(page.robots || 'index, follow, max-image-preview:large')}">
  <meta name="author" content="${SITE.author}">
  ${SITE.verification.google ? `<meta name="google-site-verification" content="${esc(SITE.verification.google)}">` : ''}
  ${SITE.verification.bing ? `<meta name="msvalidate.01" content="${esc(SITE.verification.bing)}">` : ''}
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="${metaTitle}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE.canonicalOrigin}/assets/img/og-bangalore-vibe.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Bangalore Vibe — isometric Bengaluru civic and heritage illustration">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${metaTitle}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${SITE.canonicalOrigin}/assets/img/og-bangalore-vibe.jpg">
  <meta name="twitter:image:alt" content="Bangalore Vibe — isometric Bengaluru civic and heritage illustration">
  <link rel="icon" type="image/svg+xml" href="${FAVICON}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" data-font-preload href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap"></noscript>
  <link rel="stylesheet" href="/assets/css/tokens.css">
  <link rel="stylesheet" href="/assets/css/base.css">
  <link rel="stylesheet" href="/assets/css/components.css">
  <script type="application/ld+json">${graphJsonLd(page, href)}</script>
  <style>/* Page-scoped overrides: unlayered so they win cleanly over the layered design system */
.bv-page-main{padding-top:1.5rem;padding-bottom:2rem}
.bv-page-main>.bv-page-crumb{margin-bottom:1rem}
.bv-page-main .bv-content-shell{max-width:1080px;margin:0 auto}
@media(max-width:980px){.bv-page-main{padding-top:1rem}}
</style>
${pageCss ? `<style>\n${pageCss}\n</style>` : ''}
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  ${navbar(href, catalog)}
  <main id="main" class="main-area bv-page-main">
    ${bodyHtml}
  </main>
  ${footer(href)}
  ${dock(href)}
  ${dialogs(catalog)}
  <script src="/assets/js/search-index.js"></script>
  <script src="/assets/js/site.js"></script>
  ${SITE.ads.enabled && SITE.ads.client ? `<script src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(SITE.ads.client)}"
     crossorigin="anonymous" async></script>
  ${bodyHtml.includes('<ins class="adsbygoogle"') ? '<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>' : ''}` : ''}
${vendor.map(k => SITE.vendorLibs[k] ? `<script src="${esc(SITE.vendorLibs[k])}"></script>` : '').filter(Boolean).join('\n')}${pageJs ? `\n<script>\n${pageJs}\n</script>` : ''}
</body>
</html>
`;
}
