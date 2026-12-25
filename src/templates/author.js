import { SITE } from '../config.js';
import { esc, adSlot, profileIcon } from './shell.js';
import { breadcrumb } from './cards.js';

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
            ${SITE.authorProfiles.slice(0, 6).map(p => `<a class="author-social-btn" href="${p.url}" target="_blank" rel="noopener noreferrer" title="${esc(p.label)} — ${esc(p.handle)}" aria-label="${esc(p.label)}: ${esc(p.handle)}">${profileIcon(p.id)}</a>`).join('')}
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
          <span class="tile-icon ${tone(p.id)}">${profileIcon(p.id)}</span>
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
