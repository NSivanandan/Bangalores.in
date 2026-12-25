import { esc, adSlot } from './shell.js';
import { SITE } from '../config.js';
import { archiveCard, breadcrumb, categoryLabel, categoryHref } from './cards.js';

/** Premium, scannable directory: dark slate index + 5 numbered category sections. */
function toolDirectory(catalog) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const groups = SITE.toolGroups.filter(g => g.id !== 'all');
  const countOf = id => tools.filter(p => p.category === id).length;

  return `<div class="dir-hero">
    <div class="dir-hero__copy">
      <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>${tools.length} Live Tools</span></span>
      <h1 class="hero-h1 dir-hero__h1">Every Bengaluru tool, one clean directory.</h1>
      <p class="dir-hero__sub">Free calculators and live utilities, grouped into five categories so you reach the right answer in seconds — no sign-up, no clutter.</p>
      <div class="dir-hero__meta mono"><span>05 CATEGORIES</span><span class="dir-sep"></span><span>INSTANT</span><span class="dir-sep"></span><span>PRIVATE</span></div>
    </div>
    <aside class="dir-hero__card" aria-label="Jump to a tool category">
      <div class="dir-hero__card-top mono"><span>DIRECTORY INDEX</span><span>BANGALORE VIBE</span></div>
      <ul>
        ${groups.map((g, i) => `<li><a href="#cat-${esc(g.id)}">
          <span class="mono">0${i + 1}</span><span>${esc(g.label)}</span><span class="mono">${countOf(g.id)}</span>
        </a></li>`).join('')}
      </ul>
    </aside>
  </div>
  <div class="tool-directory">
    ${groups.map((g, i) => {
      const list = tools.filter(p => p.category === g.id);
      return `<section class="dir-section" id="cat-${esc(g.id)}" data-cat="${esc(g.id)}" aria-labelledby="dir-${esc(g.id)}">
        <div class="dir-head">
          <div class="dir-head__title">
            <span class="dir-index mono">0${i + 1}</span>
            <h2 id="dir-${esc(g.id)}">${esc(g.label)}</h2>
            <span class="dir-count mono">${list.length} ${list.length === 1 ? 'tool' : 'tools'}</span>
          </div>
          <a href="${categoryHref(g.id)}" class="tile-link">Category page →</a>
        </div>
        ${g.blurb ? `<p class="dir-blurb">${esc(g.blurb)}</p>` : ''}
        <ul class="dir-list">
          ${list.map(p => `<li><a href="/${p.slug}/">
            <strong>${esc(p.shortTitle)}</strong>
            <span class="dir-arrow" aria-hidden="true">→</span>
            <span class="dir-desc">${esc(p.description.slice(0, 110))}</span>
          </a></li>`).join('')}
        </ul>
      </section>`;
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

  const body = isTools ? toolDirectory(catalog) : `<div class="cat-head">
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
    </div>`;

  return `<div class="wrap">
    <div class="bv-page-crumb">${breadcrumb([{ label: 'Home', href: '/' }, { label: heading }])}</div>
    ${body}
    ${items.length === 0 ? '<p class="empty-note">No entries found in this category.</p>' : ''}
  </div>`;
}
