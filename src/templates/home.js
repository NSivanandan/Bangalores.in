import { SITE } from '../config.js';
import { esc, adSlot } from './shell.js';
import { archiveCard, shortTitle, isoCover } from './cards.js';

const GROUP_LABEL = id => (SITE.toolGroups.find(g => g.id === id) || {}).label || 'Tool';
const BOLT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"></path></svg>';
const ICON_BY_GROUP = {
  'bills-tax': BOLT,
  money: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>',
  property: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"></path><path d="M5 10v10h14V10"></path></svg>',
  creative: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 0 0 18"></path></svg>',
  fun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"></path></svg>',
  wellness: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="2 12 6 12 9 5 13 19 16 12 22 12"></polyline></svg>',
  productivity: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>',
  business: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="2"></rect><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>'
};
const TONE_BY_GROUP = { 'bills-tax': 'teal', money: 'sky', property: 'slate', creative: 'copper', fun: 'copper', wellness: 'teal', productivity: 'sky', business: 'slate' };
const ICON_CLASS = { 'bills-tax': '', money: 'tile-icon--sky', property: 'tile-icon--neutral', creative: 'tile-icon--copper', fun: 'tile-icon--copper', wellness: '', productivity: 'tile-icon--sky', business: 'tile-icon--neutral' };

/** Data-driven featured bento: add slugs to SITE.featuredSlugs to promote new tools. */
function featuredTile(tool, index) {
  const span = index === 0 ? 'span-7' : index === 1 ? 'span-5' : 'span-4';
  const href = '/' + tool.slug + '/';
  const tone = TONE_BY_GROUP[tool.group] || 'teal';
  return `<article class="bento-tile ${span}"><div>
    <div class="tile-top">
      <div class="tile-icon ${ICON_CLASS[tool.group] || ''}">${ICON_BY_GROUP[tool.group] || ICON_BY_GROUP['bills-tax']}</div>
      <span class="chip${tone === 'copper' ? ' chip--copper' : tone === 'sky' ? ' chip--sky' : ' chip--neutral'}">${esc(GROUP_LABEL(tool.group))}</span>
    </div>
    <h3 class="tile-heading"><a href="${href}" class="stretched" style="color:inherit;">${esc(shortTitle(tool.title))}</a></h3>
    <p class="tile-copy">${esc(tool.description)}</p>
  </div><div class="row-end">
    <span class="mono" style="font-size:0.72rem;color:var(--muted);">${index === 0 ? 'MOST USED' : 'LIVE TOOL'}</span>
    <a href="${href}" class="tile-link">Open tool →</a>
  </div></article>`;
}

/** Filterable, searchable catalog — scales automatically as tools are added to src/content/. */
function toolCatalog(tools) {
  const groups = SITE.toolGroups.filter(g => g.id === 'all' || tools.some(t => t.group === g.id));
  return `<section class="section-gap" id="tool-catalog" aria-labelledby="catalog-heading">
    <div class="section-label">
      <h2 id="catalog-heading" class="section-label__title"><span class="section-label__num">02</span>All Tools</h2>
      <div class="row-end" style="gap:0.85rem;">
        <span class="mono" id="tool-count" aria-live="polite">${tools.length} tools</span>
        <a href="/tools/" class="tile-link">Tool categories →</a>
      </div>
    </div>
    <div class="tool-catalog">
      <div class="archive-bar">
        <div class="filter-chips" role="group" aria-label="Filter tools by category">
          ${groups.map((g, i) => `<button type="button" class="filter-chip${i === 0 ? ' is-active' : ''}"
            data-tool-filter="${esc(g.id)}" aria-pressed="${i === 0}">${esc(g.label)}</button>`).join('')}
        </div>
        <div class="archive-bar-right">
          <label class="tool-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input id="tool-search" type="search" placeholder="Find a tool…" aria-label="Filter tools by name">
          </label>
          <div class="view-seg" role="group" aria-label="Layout view">
            <button type="button" class="vs-btn" data-archive-view="grid" aria-pressed="true">▦ Grid</button>
            <button type="button" class="vs-btn" data-archive-view="list" aria-pressed="false">☰ List</button>
          </div>
        </div>
      </div>
      <div class="archive-grid" id="tool-grid">
        ${tools.map((p, i) => `<div data-group="${esc(p.group)}" data-search="${esc((p.shortTitle + ' ' + p.description + ' ' + GROUP_LABEL(p.group)).toLowerCase())}">${archiveCard(p, i)}</div>`).join('')}
      </div>
      <p class="empty-note" id="tool-empty" hidden>No tools match that filter. Try another group or search term.</p>
    </div>
  </section>`;
}

export function renderHome(catalog) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const featured = SITE.featuredSlugs
    .map(slug => tools.find(p => p.slug === slug))
    .filter(Boolean)
    .slice(0, 9);
  const lead = featured[0] || tools[0];
  const quickLinks = featured.slice(0, 4);

  return `<div class="wrap">
    <!-- Tool-first hero -->
    <div class="split-hero">
      <div>
        <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>Fast · Free · Bengaluru Tools</span></span>
        <h1 class="hero-h1">${esc(SITE.tagline)}</h1>
        <p class="hero-sub">${esc(SITE.heroSub)}</p>
        <div class="btn-row">
          ${lead ? `<a href="/${lead.slug}/" class="btn btn-primary"><span>Launch ${esc(shortTitle(lead.title).replace(/ Calculator.*$/i, ' Calculator'))}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>` : ''}
          <a href="#tool-catalog" class="btn btn-glass">Browse all ${tools.length} tools</a>
        </div>
        <div class="hero-stats" aria-label="Platform highlights">
          <div><div class="hs-val">${tools.length}</div><div class="hs-lbl">Live tools</div></div>
          <div><div class="hs-val">100%</div><div class="hs-lbl">Free to use</div></div>
          <div><div class="hs-val">₹0</div><div class="hs-lbl">Signup needed</div></div>
        </div>
      </div>
      <div class="hero-stage">
        <div class="hero-back-plate" aria-hidden="true"></div>
        <div class="float-sat sat-1"><div class="sat-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
          <div><div class="sat-meta">Gruha Jyoti</div><div>≤ 200 u Free</div></div></div>
        <div class="float-sat sat-2"><div class="sat-icon sat-icon--copper"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg></div>
          <div><div class="sat-meta">Civic Engine</div><div class="mono">${tools.length} Tools</div></div></div>
        <div class="float-sat sat-3"><div class="sat-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg></div>
          <div><div class="sat-meta">Bengaluru</div><div class="mono" id="hero-ist">IST</div></div></div>
        <div class="hero-main-card">
          <div class="hc-top"><span class="mono">BANGALORE VIBE / TOOLS</span><span class="chip chip--slate">2027 Ready</span></div>
          <h2>Calculated for the way Bengaluru actually lives.</h2>
          <p>From BESCOM tariff slabs and BBMP Unit Area Value to cost-of-living parity and property ROI — every tool is instant, readable and free.</p>
          <div class="hc-legend"><span class="hc-swatch"></span><span>Civic utilities</span><span class="hc-swatch hc-swatch--c"></span><span>Money &amp; lifestyle</span></div>
        </div>
      </div>
    </div>

    <!-- Popular tool quick links -->
    <div class="trust-strip" aria-label="Popular tools">
      <span class="trust-dot"></span>
      ${quickLinks.map(p => `<a class="trust-link" href="/${p.slug}/">${esc(shortTitle(p.title))}</a><span class="trust-dot"></span>`).join('')}
    </div>

    ${adSlot('homeTop', { minHeight: 120, label: 'Advertisement' })}

    <!-- 01 Featured tools -->
    <section class="section-gap" aria-labelledby="featured-heading">
      <div class="section-label">
        <h2 id="featured-heading" class="section-label__title"><span class="section-label__num">01</span>Featured Tools</h2>
        <a href="#tool-catalog" class="tile-link">See all ${tools.length} →</a>
      </div>
      <div class="bento-grid">${featured.map(featuredTile).join('')}</div>
    </section>

    ${adSlot('homeMid', { minHeight: 250, label: 'Advertisement' })}

    ${toolCatalog(tools)}

    <!-- Growth / scaling CTA -->
    <section class="section-gap" aria-labelledby="more-tools-heading">
      <div class="bento-tile bento-tile--dispatch"><div>
        <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>More tools on the way</span></span>
        <h2 id="more-tools-heading" class="tile-heading">We keep building for Bengaluru.</h2>
        <p class="tile-copy">New calculators and live utilities are added regularly. Have a civic math problem or a tool idea you would like to see here? Tell us what would help.</p>
        <div class="btn-row" style="margin-top:1.15rem;">
          <a href="/contact-us/" class="btn btn-glass btn--compact">Suggest a tool →</a>
          <a href="/articles/" class="btn btn-glass btn--compact">Articles</a>
        </div>
      </div><div class="detail-banner__art" aria-hidden="true">${isoCover('teal', 1)}</div></div>
    </section>
  </div>`;
}
