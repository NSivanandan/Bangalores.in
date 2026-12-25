import { esc, adSlot } from './shell.js';
import { SITE } from '../config.js';
import { archiveCard, breadcrumb, categoryLabel, categoryHref } from './cards.js';
import { ICON_BY_GROUP } from './home.js';

const clip = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…';

/** All tools in one semantic, crawlable, interactive grid — starts with the
 *  "All Tools by Category" heading, no numeric badges or counts. */
function toolsCatalog(catalog) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const groups = SITE.toolGroups.filter(g => g.id !== 'all');

  return `<div class="wrap tools-catalog-page">
    <header class="tools-catalog-head">
      <h1>All Tools by Category</h1>
      <p>Free Bengaluru calculators and live utilities. Choose a category or browse every tool below.</p>
    </header>

    <div class="tools-filter-bar" role="group" aria-label="Filter tools by category">
      <button type="button" class="filter-chip is-active" data-tool-cat="all" aria-pressed="true">All tools</button>
      ${groups.map(g => `<button type="button" class="filter-chip" data-tool-cat="${esc(g.id)}" aria-pressed="false">${esc(g.label)}</button>`).join('')}
    </div>

    ${adSlot('homeTop', { minHeight: 120, label: 'Advertisement' })}

    <div class="tools-catalog-body">
      ${groups.map(g => {
        const list = tools.filter(p => p.category === g.id);
        const icon = ICON_BY_GROUP[g.id] || ICON_BY_GROUP['bills-property'];
        return `<section class="cat-panel" data-cat="${esc(g.id)}" aria-labelledby="panel-${esc(g.id)}">
          <header class="cat-panel__head">
            <h2 id="panel-${esc(g.id)}">${esc(g.label)}</h2>
            <a href="${categoryHref(g.id)}" class="tile-link">Category page →</a>
          </header>
          <div class="tools-grid">
            ${list.map(p => `<article class="tool-card">
              <a href="/${p.slug}/" class="tool-card__link">
                <span class="tool-card__icon" aria-hidden="true">${icon}</span>
                <span class="tool-card__body">
                  <strong>${esc(p.shortTitle)}</strong>
                  <span>${esc(clip(p.description, 105))}</span>
                </span>
                <span class="tool-card__go" aria-hidden="true">→</span>
              </a>
            </article>`).join('')}
          </div>
        </section>`;
      }).join('')}
      <p class="empty-note" id="tools-filter-empty" hidden>No tools in that category.</p>
    </div>
  </div>`;
}

export function renderCategory({ kind, categoryId, catalog }) {
  if (kind === 'tools') return toolsCatalog(catalog);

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
