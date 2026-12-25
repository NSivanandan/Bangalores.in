import { esc, adSlot } from './shell.js';
import { SITE } from '../config.js';
import { archiveCard, breadcrumb, categoryLabel, categoryHref, shortTitle } from './cards.js';
import { heroStage, featuredTile, ICON_BY_GROUP } from './home.js';

const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
const clip = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…';

/** Home-page visual language applied to the Tools directory: split hero,
 *  featured bento, then all 58 rich tool cards grouped under 5 categories. */
function toolsHomeStyle(catalog) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const groups = SITE.toolGroups.filter(g => g.id !== 'all');
  const featured = SITE.featuredSlugs
    .map(slug => tools.find(p => p.slug === slug))
    .filter(Boolean)
    .slice(0, 8);
  const lead = featured[0] || tools[0];
  const quickLinks = featured.slice(0, 4);
  const countOf = id => tools.filter(p => p.category === id).length;

  return `<div class="wrap">
    <div class="bv-page-crumb">${breadcrumb([{ label: 'Home', href: '/' }, { label: 'Tools' }])}</div>
    <div class="split-hero">
      <div>
        <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>${groups.length} Categories · ${tools.length} Live Tools</span></span>
        <h1 class="hero-h1">${esc(SITE.tagline)}</h1>
        <p class="hero-sub">Every Bengaluru calculator and live utility, organized into five categories. Instant, private and free on any device.</p>
        <div class="btn-row">
          ${lead ? `<a href="/${lead.slug}/" class="btn btn-primary"><span>Launch ${esc(shortTitle(lead.title).replace(/ Calculator.*$/i, ' Calculator'))}</span>${ARROW}</a>` : ''}
          <a href="#tools-by-category" class="btn btn-glass">Browse all ${tools.length} tools</a>
        </div>
        <div class="hero-stats" aria-label="Tool directory highlights">
          <div><div class="hs-val">${tools.length}</div><div class="hs-lbl">Live tools</div></div>
          <div><div class="hs-val">${groups.length}</div><div class="hs-lbl">Categories</div></div>
          <div><div class="hs-val">₹0</div><div class="hs-lbl">Signup needed</div></div>
        </div>
      </div>
      ${heroStage(tools.length)}
    </div>

    <div class="trust-strip" aria-label="Popular tools">
      <span class="trust-dot"></span>
      ${quickLinks.map(p => `<a class="trust-link" href="/${p.slug}/">${esc(shortTitle(p.title))}</a><span class="trust-dot"></span>`).join('')}
    </div>

    ${adSlot('homeTop', { minHeight: 120, label: 'Advertisement' })}

    <section class="section-gap" aria-labelledby="tools-featured-heading">
      <div class="section-label">
        <h2 id="tools-featured-heading" class="section-label__title"><span class="section-label__num">01</span>Featured Tools</h2>
        <a href="#tools-by-category" class="tile-link">See all ${tools.length} →</a>
      </div>
      <div class="bento-grid">${featured.map(featuredTile).join('')}</div>
    </section>

    ${adSlot('homeMid', { minHeight: 250, label: 'Advertisement' })}

    <section class="section-gap catalog-section" id="tools-by-category" aria-labelledby="tools-cat-heading">
      <div class="section-label">
        <h2 id="tools-cat-heading" class="section-label__title"><span class="section-label__num">02</span>All Tools by Category</h2>
        <span class="mono">${tools.length} tools · ${groups.length} categories</span>
      </div>
      <div class="catalog-layout">
        <nav class="catalog-rail" aria-label="Jump to tool category">
          ${groups.map((g, i) => `<a href="#cat-${esc(g.id)}" class="rail-link" data-rail="${esc(g.id)}">
            <span class="mono rail-num">0${i + 1}</span>
            <span class="rail-label">${esc(g.label)}</span>
            <span class="mono rail-count">${countOf(g.id)}</span>
          </a>`).join('')}
          <div class="rail-foot mono">FREE · INSTANT · PRIVATE</div>
        </nav>
        <div class="catalog-panels">
          ${groups.map((g, i) => {
            const list = tools.filter(p => p.category === g.id);
            const icon = ICON_BY_GROUP[g.id] || ICON_BY_GROUP['bills-property'];
            return `<section class="catalog-panel" id="cat-${esc(g.id)}" data-cat="${esc(g.id)}" aria-labelledby="panel-${esc(g.id)}">
              <header class="panel-head">
                <div class="panel-head__top">
                  <span class="mono panel-idx">0${i + 1} / 0${groups.length}</span>
                  <a href="${categoryHref(g.id)}" class="tile-link">Category page →</a>
                </div>
                <h3 id="panel-${esc(g.id)}">${esc(g.label)}<span class="mono panel-count">${list.length} ${list.length === 1 ? 'tool' : 'tools'}</span></h3>
                ${g.blurb ? `<p>${esc(g.blurb)}</p>` : ''}
              </header>
              <div class="panel-grid">
                ${list.map((p, j) => `<a href="/${p.slug}/" class="tool-tile${j === 0 ? ' tool-tile--lead' : ''}">
                  <span class="tool-tile__icon" aria-hidden="true">${icon}</span>
                  <span class="tool-tile__body">
                    <strong>${esc(p.shortTitle)}</strong>
                    <span>${esc(clip(p.description, j === 0 ? 150 : 95))}</span>
                  </span>
                  <span class="tool-tile__go" aria-hidden="true">→</span>
                </a>`).join('')}
              </div>
            </section>`;
          }).join('')}
        </div>
      </div>
    </section>
  </div>`;
}

export function renderCategory({ kind, categoryId, catalog }) {
  if (kind === 'tools') return toolsHomeStyle(catalog);

  const isArticles = kind === 'articles' || kind === 'guides';
  const isArchive = kind === 'archive';
  const valid = new Set(SITE.categories.map(c => c.id));
  const cat = valid.has(categoryId) ? categoryId : 'all';
  let items = catalog;
  if (isArticles) items = catalog.filter(p => p.kind === 'guide');
  else if (cat !== 'all') items = catalog.filter(p => p.category === cat);

  const heading = isArticles ? 'Articles' : cat !== 'all' ? categoryLabel(cat) : 'Full Archive';
  const intro = isArticles
    ? 'Neighborhood deep-dives, heritage walks, city history and practical guides to living in Bengaluru.'
    : cat !== 'all'
      ? `Browse every tool and article filed under ${categoryLabel(cat)} on ${SITE.name}.`
      : 'Every calculator, article and page on Bangalore Vibe in one filterable index.';
  const baseHref = '/' + (kind === 'guides' ? 'guides' : kind === 'archive' ? 'archive' : kind) + '/';

  const articleCategories = SITE.categories.filter(c => c.id !== 'all' && !SITE.toolGroups.some(g => g.id === c.id));
  const chips = isArchive
    ? `<div class="filter-chips" role="group" aria-label="Filter archive by category">
    ${SITE.categories.map(c => `<a href="${c.id === 'all' ? baseHref : categoryHref(c.id)}"
      class="filter-chip${cat === c.id ? ' is-active' : ''}"${cat === c.id ? ' aria-current="true"' : ''}>${esc(c.label)}</a>`).join('')}
  </div>`
    : isArticles
      ? `<div class="filter-chips" role="group" aria-label="Filter articles by category">
    <a href="${baseHref}" class="filter-chip is-active" aria-current="true">All articles</a>
    ${articleCategories.filter(c => c.id !== 'about').map(c => `<a href="${categoryHref(c.id)}" class="filter-chip">${esc(c.label)}</a>`).join('')}
  </div>`
      : '';

  return `<div class="wrap">
    <div class="bv-page-crumb">${breadcrumb([{ label: 'Home', href: '/' }, { label: heading }])}</div>
    <div class="cat-head">
      <div class="archive-bar">
        <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>${items.length} ${items.length === 1 ? 'Entry' : 'Entries'}</span></span>
        <div class="archive-bar-right">
          <div class="view-seg" role="group" aria-label="Layout view">
            <button type="button" class="vs-btn" data-archive-view="grid" aria-pressed="true">▦ Grid</button>
            <button type="button" class="vs-btn" data-archive-view="list" aria-pressed="false">☰ List</button>
          </div>
        </div>
      </div>
      <h1 class="hero-h1" style="font-size:clamp(2rem,5vw,3.1rem); margin:0.85rem 0 0.5rem;">${esc(heading)}</h1>
      <p class="hero-sub" style="margin:0; max-width:60ch;">${esc(intro)}</p>
    </div>
    ${adSlot('homeTop', { minHeight: 120, label: 'Advertisement' })}
    ${chips}
    <div class="archive-grid" style="margin-top:1.5rem;">
      ${items.map((p, i) => archiveCard(p, i)).join('')}
    </div>
    ${items.length === 0 ? '<p class="empty-note">No entries found in this category.</p>' : ''}
  </div>`;
}
