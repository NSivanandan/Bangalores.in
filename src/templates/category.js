import { esc, adSlot } from './shell.js';
import { SITE } from '../config.js';
import { archiveCard, breadcrumb } from './cards.js';

export function renderCategory({ kind, categoryId, catalog }) {
  const isTools = kind === 'tools';
  const isArchive = kind === 'archive';
  const valid = new Set(SITE.categories.map(c => c.id));
  const cat = valid.has(categoryId) ? categoryId : 'all';
  let items = catalog;
  if (isTools) items = catalog.filter(p => p.kind === 'tool');
  else if (kind === 'guides') items = catalog.filter(p => p.kind === 'guide');
  else if (cat !== 'all') items = catalog.filter(p => p.category === cat);

  const heading = isTools ? 'Tools & Calculators' : kind === 'guides' ? 'Guides & Stories' : 'Full Archive';
  const intro = isTools ? 'Live, dependency-free Bengaluru calculators — tariff slabs, tax, salaries, budgets and more.'
    : kind === 'guides' ? 'Neighborhood deep-dives, heritage walks, city history and practical guides to living in Bengaluru.'
    : 'Every calculator, guide and page on Bangalore Vibe in one filterable index.';
  const baseHref = '/' + kind + '/';

  const chips = isArchive ? `<div class="filter-chips" role="group" aria-label="Filter archive by topic">
    ${SITE.categories.map(c => `<a href="${c.id === 'all' ? baseHref : '/archive/category-' + c.id + '/'}"
      class="filter-chip${cat === c.id ? ' is-active' : ''}"${cat === c.id ? ' aria-current="true"' : ''}>${esc(c.label)}</a>`).join('')}
  </div>` : '';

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
