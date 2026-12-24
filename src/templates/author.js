import { SITE } from '../config.js';
import { esc } from './shell.js';
import { archiveCard, breadcrumb, shortTitle } from './cards.js';

const ICONS = {
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1"></circle>',
  youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>',
  website: '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>'
};

const icon = id => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ICONS.website}</svg>`;

export function renderAuthor({ page, catalog }) {
  const bioHtml = (page.bodyHtml || '')
    .replace(/<main\b([^>]*)>/gi, (_, a) => `<div${a.replace(/\s*id="main"/i, '')}>`)
    .replace(/<\/main>/gi, '</div>')
    .replace(/\bid="main"/gi, '')
    .trim();

  const tools = catalog.filter(p => p.kind === 'tool');
  const guides = catalog.filter(p => p.kind === 'guide');
  const selected = [
    ...SITE.featuredSlugs.slice(0, 3).map(s => tools.find(t => t.slug === s)).filter(Boolean),
    ...['architectural-marvels-and-royal-mysteries-the-untold-story-of-bangalore-palace',
        'bangalores-rich-history-and-heritage-sites',
        'bangalore-metro-hits-profitability-the-journey-from-red-to-black']
      .map(s => guides.find(g => g.slug === s)).filter(Boolean)
  ];

  return `<div class="wrap">
    <div class="bv-page-crumb">${breadcrumb([{ label: 'Home', href: '/' }, { label: 'About', href: '/about-us/' }, { label: SITE.author }])}</div>

    <!-- Author hero -->
    <div class="author-hero">
      <div class="author-avatar"><img src="/assets/img/author-sivanandan.svg" alt="${SITE.author} monogram" width="96" height="96"></div>
      <div class="author-hero__copy">
        <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>Author &amp; Creator</span></span>
        <h1 class="hero-h1" style="margin-top:0.7rem; font-size:clamp(2rem,4.5vw,3rem);">${esc(SITE.author)}</h1>
        <p class="hero-sub" style="margin-top:0.5rem;">${esc(SITE.authorRole)} · ${esc(SITE.authorLocation)}</p>
        <div class="author-social-row" aria-label="Social profiles">
          ${SITE.authorProfiles.slice(0, 4).map(p => `<a class="author-social-pill" href="${p.url}" target="_blank" rel="noopener noreferrer">${icon(p.id)}<span>${esc(p.label)}</span></a>`).join('')}
        </div>
      </div>
      <div class="author-hero__art" aria-hidden="true">
        <span class="mono" style="font-size:0.72rem;color:var(--muted);">BUILT IN BENGALURU</span>
        <strong style="font-family:var(--f-display);font-size:1.3rem;letter-spacing:-0.03em;">Local data.<br>Zero bloat.</strong>
      </div>
    </div>

    <!-- About the author -->
    <section class="section-gap" aria-labelledby="author-about-heading">
      <div class="section-label"><h2 id="author-about-heading" class="section-label__title"><span class="section-label__num">01</span>About ${esc(SITE.author)}</h2>
        <a href="/about-us/" class="tile-link">About the site →</a></div>
      <div class="split-article">
        <div class="author-bio">${bioHtml}</div>
        <aside class="faq-card" style="padding:1.35rem;">
          <span class="chip chip--copper">Editorial principles</span>
          <h3 style="font-size:1.15rem; margin-top:0.85rem;">How this site is built</h3>
          <ul class="author-pillars">
            <li><strong>Statutory accuracy</strong><span>Tariffs, tax slabs and formulas checked against official rules and verified mathematics.</span></li>
            <li><strong>Private by default</strong><span>Calculators run entirely in your browser — no tracking scripts, no server-side input storage.</span></li>
            <li><strong>Static speed</strong><span>Semantic HTML, layered CSS and vanilla JS for sub-second loads on any device.</span></li>
          </ul>
          <div class="btn-row" style="margin-top:1rem;"><a href="/contact-us/" class="btn btn-glass btn--compact">Get in touch →</a></div>
        </aside>
      </div>
    </section>

    <!-- Social profiles -->
    <section class="section-gap" aria-labelledby="author-social-heading">
      <div class="section-label"><h2 id="author-social-heading" class="section-label__title"><span class="section-label__num">02</span>Social Profiles</h2>
        <span class="mono" style="font-size:var(--fs-xs);color:var(--muted);">Find us elsewhere</span></div>
      <div class="author-profile-grid">
        ${SITE.authorProfiles.map(p => `<a class="author-profile-card" href="${p.url}" target="_blank" rel="noopener noreferrer">
          <span class="tile-icon ${p.id === 'linkedin' || p.id === 'website' ? 'tile-icon--sky' : p.id === 'facebook' || p.id === 'instagram' ? 'tile-icon--copper' : ''}">${icon(p.id)}</span>
          <span class="author-profile-card__body"><strong>${esc(p.label)}</strong><span class="mono">${esc(p.handle)}</span></span>
          <span class="tile-arrow" aria-hidden="true">↗</span>
        </a>`).join('')}
      </div>
    </section>

    <!-- Selected work -->
    <section class="section-gap" aria-labelledby="author-work-heading">
      <div class="section-label"><h2 id="author-work-heading" class="section-label__title"><span class="section-label__num">03</span>Selected Work</h2>
        <a href="/archive/" class="tile-link">Full archive →</a></div>
      <div class="archive-grid">${selected.map((p, i) => archiveCard(p, i)).join('')}</div>
    </section>
  </div>`;
}
