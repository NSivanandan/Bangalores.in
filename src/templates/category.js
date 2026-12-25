import { esc, adSlot } from './shell.js';
import { SITE } from '../config.js';
import { archiveCard, breadcrumb, categoryLabel, categoryHref } from './cards.js';

function categoryTiles(catalog) {
  const groups = SITE.toolGroups.filter(g => g.id !== 'all');
  return `<div class="cat-tiles" aria-label="Browse tools by category">
    ${groups.map(g => {
      const count = catalog.filter(p => p.kind === 'tool' && p.category === g.id).length;
      return `<a class="cat-tile" href="${categoryHref(g.id)}">
        <span class="mono cat-tile__count">${count} ${count === 1 ? 'tool' : 'tools'}</span>
        <strong>${esc(g.label)}</strong>
        <span class="cat-tile__blurb">${esc(g.blurb || '')}</span>
        <span class="tile-link">Browse category →</span>
      </a>`;
    }).join('')}
  </div>`;
}

export function renderCategory({ kind, categoryId, catalog }) {
  const isTools = kind === 'tools';
  const isArticles = kind === 'articles' || kind === 'guides';
  const isArchive = kind === 'archive';
  const valid = new Set(SITE.categories.map(c => c.id));
  const cat = valid.has(categoryId) ? categoryId : 'all';
  let items = catalog;
  if (isTools) items = catalog.filter(p => p.kind === 'tool');
  else if (isArticles) items = catalog.filter(p => p.kind === 'guide');
  else if (cat !== 'all') items = catalog.filter(p => p.category === cat);

  const heading = isTools ? 'Tools' : isArticles ? 'Articles' : cat !== 'all' ? categoryLabel(cat) : 'Full Archive';
  const intro = isTools
    ? `All ${items.length} free Bengaluru calculators and live utilities, organized into ${SITE.toolGroups.length - 1} categories.`
    : isArticles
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

  const groupedTools = isTools ? `<div class="cat-sections">
    ${SITE.toolGroups.filter(g => g.id !== 'all').map(g => {
      const list = items.filter(p => p.category === g.id);
      return `<section class="cat-section" aria-labelledby="cat-${esc(g.id)}">
        <div class="section-label">
          <h2 id="cat-${esc(g.id)}" class="section-label__title"><span class="section-label__num">${list.length}</span>${esc(g.label)}</h2>
          <a href="${categoryHref(g.id)}" class="tile-link">Browse category →</a>
        </div>
        <div class="archive-grid">${list.map((p, i) => archiveCard(p, i)).join('')}</div>
      </section>`;
    }).join('')}
  </div>` : `<div class="archive-grid" style="margin-top:1.5rem;">
      ${items.map((p, i) => archiveCard(p, i)).join('')}
    </div>`;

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
    ${isTools ? categoryTiles(catalog) : ''}
    ${chips}
    ${groupedTools}
    ${items.length === 0 ? '<p class="empty-note">No entries found in this category.</p>' : ''}
  </div>`;
}
