import { esc, adSlot } from './shell.js';
import { SITE } from '../config.js';
import { archiveCard, breadcrumb, categoryLabel, categoryHref } from './cards.js';

const clip = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…';

const TAG_RULES = [
  ['Civic Utility', /bescom|electricity|bbmp|property.?tax/i],
  ['Loans', /loan|emi|mortgage|prepayment/i],
  ['Real Estate', /property|rent.?vs\.?buy|roi/i],
  ['Budget', /cost.?of.?living|budget|financial.?goal|invest|sip/i],
  ['Payments', /upi|qr/i],
  ['Generator', /generator|builder|maker|converter|designer/i],
  ['SEO', /seo|schema|sitemap|checklist/i],
  ['Marketing', /marketing|adsense|b2b/i],
  ['Pricing', /pricing|breakeven|margin|roi|growth/i],
  ['Payroll', /ctc|overtime|pto|payroll/i],
  ['Career', /salary|resume|typing|timezone/i],
  ['Productivity', /pomodoro|habit|flashcard|timer/i],
  ['Design', /palette|color|signature|card/i],
  ['Fitness', /bmi|bmr|tdee|running|pace|sun/i],
  ['Wellness', /dosha|stress|sleep|anxiety/i],
  ['Game', /flames|daisy|numerology|quiz|meme/i]
];
const toolTag = p => {
  const text = p.shortTitle + ' ' + p.slug.replace(/-/g, ' ');
  return (TAG_RULES.find(([, re]) => re.test(text)) || [])[0] || categoryLabel(p.category);
};

/** Category-first tools directory: dark slate hub, search + category filter,
 *  responsive tool-card grid and native FAQ — all crawlable static HTML. */
function toolsCatalog(catalog) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const groups = SITE.toolGroups.filter(g => g.id !== 'all');

  return `<div class="wrap tools-catalog-page">
    <header class="tools-catalog-head">
      <h1>All Tools by Category</h1>
      <p>Free Bengaluru calculators and live utilities. Pick a category below or search across every tool.</p>
    </header>

    <nav class="bv-panel bv-hub" id="bv-category-hub" aria-label="Browse tools by category">
      <div class="bv-hub-top">
        <div>
          <span class="bv-kicker">Start by category</span>
          <h2>Curated Tool Hubs for Bengaluru</h2>
          <p>Select a category to jump straight to the calculators, generators, and estimators you need.</p>
        </div>
        <div class="bv-hub-meta"><span class="bv-hub-pill">100% Client-Side</span></div>
      </div>
      <div class="bv-hub-grid">
        ${groups.map(g => `<a class="bv-hub-card" href="#cat-${esc(g.id)}" data-jump-cat="${esc(g.id)}">
          <div>
            <h3>${esc(g.label)}</h3>
            <p>${esc(g.blurb)}</p>
          </div>
          <span class="bv-hub-go">Browse ${esc(g.label)} →</span>
        </a>`).join('')}
      </div>
    </nav>

    <section class="bv-filter-bar" aria-label="Search and filter tools">
      <div class="bv-search-wrap">
        <span class="bv-search-ico" aria-hidden="true">⌕</span>
        <input id="bvToolSearch" class="bv-input" type="search"
          placeholder="Search tools across all categories (BESCOM, BBMP, EMI, UPI QR, salary, schema)…"
          aria-label="Search tools across all categories">
      </div>
      <div class="bv-presets" role="group" aria-label="Filter tools by category">
        <button type="button" class="bv-chip is-active" data-tool-cat="all" aria-pressed="true">All tools</button>
        ${groups.map(g => `<button type="button" class="bv-chip" data-tool-cat="${esc(g.id)}" aria-pressed="false">${esc(g.label)}</button>`).join('')}
      </div>
    </section>

    ${adSlot('homeTop', { minHeight: 120, label: 'Advertisement' })}

    <div class="tools-catalog-body">
      ${groups.map(g => {
        const list = tools.filter(p => p.category === g.id);
        return `<section class="bv-cat-section" data-cat="${esc(g.id)}" id="cat-${esc(g.id)}" aria-labelledby="panel-${esc(g.id)}">
          <div class="bv-cat-head">
            <div class="bv-cat-title-wrap">
              <h2 id="panel-${esc(g.id)}">${esc(g.label)}</h2>
              <p class="bv-cat-desc">${esc(g.blurb)}</p>
            </div>
            <div class="bv-cat-actions">
              <a href="${categoryHref(g.id)}" class="tile-link">Category page →</a>
              <a href="#bv-category-hub" class="bv-top-link" data-hub-link>↑ Categories</a>
            </div>
          </div>
          <div class="bv-grid-3">
            ${list.map(p => `<article class="bv-tool-card" data-cat="${esc(g.id)}"
              data-keywords="${esc((p.shortTitle + ' ' + p.description + ' ' + categoryLabel(p.category) + ' ' + p.group).toLowerCase())}">
              <div>
                <span class="bv-tool-tag">${esc(toolTag(p))}</span>
                <h3><a href="/${p.slug}/" class="stretched">${esc(p.shortTitle)}</a></h3>
                <p class="bv-tool-desc">${esc(clip(p.description, 120))}</p>
              </div>
              <div class="bv-tool-cta">Open tool <span>→</span></div>
            </article>`).join('')}
          </div>
        </section>`;
      }).join('')}

      <div class="bv-empty bv-hide" id="bvEmptyState" role="status">
        <h3>No matching tools found</h3>
        <p>Try another search term or reset the category filter.</p>
        <button type="button" class="bv-btn bv-btn-primary" id="bvResetBtn">Show all categories</button>
      </div>
    </div>

    <section class="bv-card bv-faq-card" aria-labelledby="h-tools-faq">
      <div class="bv-card-h">
        <div>
          <span class="bv-kicker">About this directory</span>
          <h2 id="h-tools-faq">Frequently Asked Questions</h2>
        </div>
      </div>
      <div class="bv-faq-list">
        <details class="bv-faq-item">
          <summary>Are all Bangalore Vibe tools free to use without creating an account?</summary>
          <p>Yes. Every calculator, generator, checklist, and quiz across every category is free with no sign-up or paywall required.</p>
        </details>
        <details class="bv-faq-item">
          <summary>Do these calculators store my financial, salary, or resume data?</summary>
          <p>No. All Bangalore Vibe tools are privacy-first and run locally in your browser using client-side JavaScript — your inputs never leave your device.</p>
        </details>
        <details class="bv-faq-item">
          <summary>Which tools are customized specifically for Bengaluru residents?</summary>
          <p>Our Bills &amp; Property, Money &amp; Career, and Work &amp; Creative hubs include Bengaluru-calibrated utilities such as the BESCOM Electricity Bill Calculator, BBMP Property Tax Calculator, Bangalore Cost of Living Comparison, Home Loan EMI Calculator, and Bangalore IT Job Salary Estimator.</p>
        </details>
      </div>
    </section>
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
  const hub = isArchive && SITE.toolHubContent?.[cat] ? SITE.toolHubContent[cat] : null;
  const catalogBySlug = new Map(catalog.map(p => [p.slug, p]));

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
    ${hub ? `<section class="bv-hub-editorial" aria-labelledby="hub-editorial-head">
      <div class="bv-hub-editorial__copy">
        <h2 id="hub-editorial-head">About ${esc(heading)} tools</h2>
        <p>${esc(hub.intro)}</p>
      </div>
      <div class="bv-hub-editorial__start">
        <h3>Start here</h3>
        <ul>${hub.featured.map(slug => {
          const p = catalogBySlug.get(slug);
          return p ? `<li><a href="/${p.slug}/">${esc(p.shortTitle)} <span aria-hidden="true">→</span></a></li>` : '';
        }).join('')}</ul>
      </div>
      <div class="bv-hub-editorial__faq">
        <h3>Frequently asked questions</h3>
        ${hub.faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
      </div>
    </section>` : ''}
    ${adSlot('homeTop', { minHeight: 120, label: 'Advertisement' })}
    ${chips}
    <div class="archive-grid" style="margin-top:1.5rem;">
      ${items.map((p, i) => archiveCard(p, i)).join('')}
    </div>
    ${items.length === 0 ? '<p class="empty-note">No entries found in this category.</p>' : ''}
  </div>`;
}
