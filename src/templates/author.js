import { SITE } from '../config.js';
import { esc } from './shell.js';
import { archiveCard, breadcrumb } from './cards.js';

const ICONS = {
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1"></circle>',
  youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>',
  website: '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>'
};
const icon = id => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ICONS.website}</svg>`;
const tone = id => id === 'linkedin' || id === 'website' ? 'tile-icon--sky'
  : id === 'facebook' || id === 'instagram' ? 'tile-icon--copper' : '';

export function renderAuthor({ page, catalog }) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const guides = catalog.filter(p => p.kind === 'guide');
  const bioHtml = String(page.bodyHtml || '')
    .replace(/<main\b([^>]*)>/gi, (_, a) => `<div${a.replace(/\s*id="main"/i, '')}>`)
    .replace(/<\/main>/gi, '</div>')
    .replace(/\bid="main"/gi, '')
    .trim();

  const selected = [
    ...SITE.featuredSlugs.slice(0, 3).map(s => tools.find(t => t.slug === s)).filter(Boolean),
    ...['architectural-marvels-and-royal-mysteries-the-untold-story-of-bangalore-palace',
        'bangalores-rich-history-and-heritage-sites',
        'bangalore-metro-hits-profitability-the-journey-from-red-to-black']
      .map(s => guides.find(g => g.slug === s)).filter(Boolean)
  ];

  return `<div class="wrap author-page">
    <div class="bv-page-crumb">${breadcrumb([{ label: 'Home', href: '/' }, { label: 'About', href: '/about-us/' }, { label: SITE.author }])}</div>

    <!-- Author hero — inline identity + aligned slate ledger -->
    <div class="author-hero">
      <div class="author-hero__main">
        <div class="author-identity">
          <div class="author-avatar"><img src="/assets/img/author-sivanandan.svg" alt="${SITE.author} monogram" width="88" height="88"></div>
          <div class="author-identity__text">
            <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>Author &amp; Creator</span></span>
            <h1 class="author-name">${esc(SITE.author)}</h1>
            <p class="author-role">${esc(SITE.authorRole)} <span aria-hidden="true">·</span> ${esc(SITE.authorLocation)}</p>
          </div>
        </div>
        <div class="author-connect">
          <span class="author-connect__label">Connect</span>
          <div class="author-social-row" aria-label="Social profile shortcuts">
            ${SITE.authorProfiles.map(p => `<a class="author-social-btn" href="${p.url}" target="_blank" rel="noopener noreferrer" title="${esc(p.label)} — ${esc(p.handle)}" aria-label="${esc(p.label)}: ${esc(p.handle)}">${icon(p.id)}</a>`).join('')}
          </div>
        </div>
      </div>
      <aside class="author-ledger" aria-label="Author metrics">
        <div class="author-ledger__top"><span class="mono">BANGALORE VIBE / PROFILE</span><span class="chip chip--slate">Bengaluru</span></div>
        <div class="author-ledger__metrics">
          <div><strong class="mono">${tools.length}</strong><span>Free tools</span></div>
          <div><strong class="mono">${guides.length}</strong><span>City guides</span></div>
          <div><strong class="mono">100%</strong><span>Ad-free &amp; private</span></div>
        </div>
        <div class="author-ledger__foot"><span>Local data · Zero bloat</span><span aria-hidden="true">↗</span></div>
      </aside>
    </div>

    <!-- About the author — inline editorial column aligned with right principles rail -->
    <section class="author-section" aria-labelledby="author-about-heading">
      <div class="author-section__head">
        <h2 id="author-about-heading" class="author-section__title"><span class="mono">01</span>About ${esc(SITE.author)}</h2>
        <a href="/about-us/" class="tile-link">About the site →</a>
      </div>
      <div class="author-layout">
        <div class="author-bio">${bioHtml}</div>
        <aside class="author-principles">
          <span class="chip chip--copper">Editorial principles</span>
          <h3>How this site is built</h3>
          <ul class="author-pillars">
            <li><strong>Statutory accuracy</strong><span>Tariffs, tax slabs and formulas checked against official rules and verified mathematics.</span></li>
            <li><strong>Private by default</strong><span>Calculators run entirely in your browser — no tracking scripts, no server-side input storage.</span></li>
            <li><strong>Static speed</strong><span>Semantic HTML, layered CSS and vanilla JS for sub-second loads on any device.</span></li>
          </ul>
          <a href="/contact-us/" class="btn btn-glass btn--compact" style="margin-top:1.25rem;">Get in touch →</a>
        </aside>
      </div>
    </section>

    <!-- Social profiles — uniform aligned cards -->
    <section class="author-section" aria-labelledby="author-social-heading">
      <div class="author-section__head">
        <h2 id="author-social-heading" class="author-section__title"><span class="mono">02</span>Social Profiles</h2>
        <span class="mono author-section__meta">Elsewhere online</span>
      </div>
      <div class="author-profile-grid">
        ${SITE.authorProfiles.map(p => `<a class="author-profile-card" href="${p.url}" target="_blank" rel="noopener noreferrer">
          <span class="tile-icon ${tone(p.id)}">${icon(p.id)}</span>
          <span class="author-profile-card__body"><strong>${esc(p.label)}</strong><span class="mono">${esc(p.handle)}</span></span>
          <span class="tile-arrow" aria-hidden="true">↗</span>
        </a>`).join('')}
      </div>
    </section>

    <!-- Selected work -->
    <section class="author-section" aria-labelledby="author-work-heading">
      <div class="author-section__head">
        <h2 id="author-work-heading" class="author-section__title"><span class="mono">03</span>Selected Work</h2>
        <a href="/archive/" class="tile-link">Full archive →</a>
      </div>
      <div class="archive-grid author-work-grid">${selected.map((p, i) => archiveCard(p, i)).join('')}</div>
    </section>
  </div>`;
}
