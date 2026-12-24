import { SITE } from '../config.js';
import { esc, adSlot } from './shell.js';
import { breadcrumb } from './cards.js';

const ICONS = {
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
const icon = id => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ICONS.website}</svg>`;
const tone = id => id === 'linkedin' || id === 'website' ? 'tile-icon--sky'
  : ['facebook', 'instagram', 'pinterest'].includes(id) ? 'tile-icon--copper' : '';

const sectionHead = (num, title, right = '') => `<div class="author-section__head">
  <h2 class="author-section__title"><span class="mono">${num}</span> ${esc(title)}</h2>
  ${right}
</div>`;

export function renderAuthor({ page, catalog }) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const guides = catalog.filter(p => p.kind === 'guide');
  const bioHtml = String(page.bodyHtml || '')
    .replace(/<main\b([^>]*)>/gi, (_, a) => `<div${a.replace(/\s*id="main"/i, '')}>`)
    .replace(/<\/main>/gi, '</div>')
    .replace(/\bid="main"/gi, '')
    .trim();

  return `<div class="wrap author-page">
    <div class="bv-page-crumb">${breadcrumb([{ label: 'Home', href: '/' }, { label: 'About', href: '/about-us/' }, { label: SITE.author }])}</div>

    <!-- Standalone author hero -->
    <header class="author-hero">
      <div class="author-hero__main">
        <div class="author-identity">
          <div class="author-avatar"><img src="/assets/img/author-sivanandan.svg" alt="${SITE.author} monogram" width="88" height="88"></div>
          <div class="author-identity__text">
            <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>Author · Founder · Strategist</span></span>
            <h1 class="author-name">${esc(SITE.author)}</h1>
            <p class="author-role">${esc(SITE.authorRole)} <span aria-hidden="true">·</span> ${esc(SITE.authorLocation)}</p>
          </div>
        </div>
        <div class="author-connect">
          <span class="author-connect__label">Connect</span>
          <div class="author-social-row" aria-label="Social profile shortcuts">
            ${SITE.authorProfiles.slice(0, 6).map(p => `<a class="author-social-btn" href="${p.url}" target="_blank" rel="noopener noreferrer" title="${esc(p.label)} — ${esc(p.handle)}" aria-label="${esc(p.label)}: ${esc(p.handle)}">${icon(p.id)}</a>`).join('')}
          </div>
        </div>
      </div>
      <aside class="author-ledger" aria-label="Author at a glance">
        <div class="author-ledger__top"><span class="mono">BANGALORE VIBE / AUTHOR</span><span class="chip chip--slate">Bengaluru</span></div>
        <div class="author-ledger__metrics">
          <div><strong class="mono">2018</strong><span>Shaynly founded</span></div>
          <div><strong class="mono">20K+</strong><span>LinkedIn followers</span></div>
          <div><strong class="mono">${tools.length}</strong><span>Free live tools</span></div>
          <div><strong class="mono">${guides.length}</strong><span>City guides</span></div>
        </div>
        <div class="author-ledger__foot"><span>Local data · Zero bloat</span><span aria-hidden="true">↗</span></div>
      </aside>
    </header>

    <!-- Bio + aligned principles rail -->
    <section class="author-section" aria-labelledby="author-about-heading">
      ${sectionHead('01', `About ${SITE.author}`, '<a href="/about-us/" class="tile-link">About the site →</a>').replace('<h2 class="author-section__title">', '<h2 id="author-about-heading" class="author-section__title">')}
      <div class="author-layout">
        <div class="author-bio">${bioHtml}</div>
        <aside class="author-principles">
          <span class="chip chip--copper">Editorial principles</span>
          <h3>How this site is built</h3>
          <ul class="author-pillars">
            <li><strong>Statutory accuracy</strong><span>Tariffs, tax slabs and formulas checked against official rules and verified mathematics.</span></li>
            <li><strong>Private by default</strong><span>Calculators run entirely in your browser — no server-side input storage of your answers.</span></li>
            <li><strong>Static speed</strong><span>Semantic HTML, layered CSS and vanilla JS for sub-second loads on any device.</span></li>
          </ul>
          <a href="/contact-us/" class="btn btn-glass btn--compact" style="margin-top:1.25rem;">Work with us →</a>
          ${adSlot('sidebar', { minHeight: 250, label: 'Advertisement' })}
        </aside>
      </div>
    </section>

    <!-- Expertise -->
    <section class="author-section" aria-labelledby="author-expertise-heading">
      ${sectionHead('02', 'Expertise & Focus', '<span class="mono author-section__meta">What he works on</span>').replace('<h2 class="author-section__title">', '<h2 id="author-expertise-heading" class="author-section__title">')}
      <div class="author-expertise-row">${SITE.authorExpertise.map(t => `<span class="author-expertise-chip">${esc(t)}</span>`).join('')}</div>
    </section>

    <!-- Experience & Education -->
    <section class="author-section" aria-labelledby="author-career-heading">
      ${sectionHead('03', 'Experience & Education', '<span class="mono author-section__meta">Career snapshot</span>').replace('<h2 class="author-section__title">', '<h2 id="author-career-heading" class="author-section__title">')}
      <div class="author-layout">
        <ol class="author-timeline">
          ${SITE.authorTimeline.map(item => `<li class="author-timeline__item">
            <span class="mono author-timeline__year">${esc(item.year)}</span>
            <div><h3>${esc(item.role)} <span aria-hidden="true">·</span> ${esc(item.org)}</h3><p>${esc(item.detail)}</p></div>
          </li>`).join('')}
        </ol>
        <aside class="author-education">
          <span class="chip chip--sky">Education</span>
          ${SITE.authorEducation.map(e => `<div class="author-education__item">
            <span class="mono">${esc(e.year)}</span><strong>${esc(e.title)}</strong><span>${esc(e.org)}</span>
          </div>`).join('')}
        </aside>
      </div>
    </section>

    <!-- Verified social profiles -->
    <section class="author-section" aria-labelledby="author-social-heading">
      ${sectionHead('04', 'Social Profiles', '<span class="mono author-section__meta">Verified public profiles</span>').replace('<h2 class="author-section__title">', '<h2 id="author-social-heading" class="author-section__title">')}
      <div class="author-profile-grid">
        ${SITE.authorProfiles.map(p => `<a class="author-profile-card" href="${p.url}" target="_blank" rel="noopener noreferrer">
          <span class="tile-icon ${tone(p.id)}">${icon(p.id)}</span>
          <span class="author-profile-card__body"><strong>${esc(p.label)}</strong><span class="mono">${esc(p.handle)}</span></span>
          <span class="tile-arrow" aria-hidden="true">↗</span>
        </a>`).join('')}
      </div>
    </section>

    <!-- Recommendations -->
    <section class="author-section" aria-labelledby="author-quotes-heading">
      ${sectionHead('05', 'What People Say', '<span class="mono author-section__meta">LinkedIn recommendations</span>').replace('<h2 class="author-section__title">', '<h2 id="author-quotes-heading" class="author-section__title">')}
      <div class="author-quote-grid">
        ${SITE.authorRecommendations.map(r => `<figure class="author-quote-card">
          <blockquote>“${esc(r.quote)}”</blockquote>
          <figcaption><strong>${esc(r.name)}</strong><span>${esc(r.role)}</span></figcaption>
        </figure>`).join('')}
      </div>
    </section>

    <!-- Selected projects & contact -->
    <section class="author-section" aria-labelledby="author-projects-heading">
      ${sectionHead('06', 'Projects & Work', '<a href="/archive/" class="tile-link">Full archive →</a>').replace('<h2 class="author-section__title">', '<h2 id="author-projects-heading" class="author-section__title">')}
      <div class="author-project-grid">
        <a class="author-project-card" href="https://shaynly.com" target="_blank" rel="noopener noreferrer"><span class="chip chip--sky">Consultancy</span><strong>Shaynly</strong><span>AI-driven brand marketing, SEO &amp; 100+ free business utilities.</span><span class="tile-link">Visit shaynly.com →</span></a>
        <a class="author-project-card" href="/"><span class="chip">Bengaluru</span><strong>Bangalore Vibe</strong><span>Free civic calculators and researched city guides for Bengaluru.</span><span class="tile-link">Explore tools →</span></a>
        <a class="author-project-card" href="/contact-us/"><span class="chip chip--copper">Collaborate</span><strong>Work with Sivanandan</strong><span>Strategy, brand systems, AI workflows or a new calculator idea.</span><span class="tile-link">Start a conversation →</span></a>
      </div>
    </section>
  </div>`;
}
