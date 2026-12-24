import { SITE } from '../config.js';
import { esc, BRAND_SVG } from './shell.js';
import { archiveCard, shortTitle, isoCover } from './cards.js';

export function renderHome(catalog) {
  const tools = catalog.filter(p => p.kind === 'tool');
  const guides = catalog.filter(p => p.kind === 'guide');
  const featured = SITE.featuredSlugs.map(slug => catalog.find(p => p.slug === slug)).filter(Boolean);
  const pick = slug => catalog.find(p => p.slug === slug);
  const elec = pick('bangalore-electricity-bill-calculator') || tools[0];
  const heritage = pick('architectural-marvels-and-royal-mysteries-the-untold-story-of-bangalore-palace') || guides[0];
  const cost = pick('bangalore-cost-of-living-comparison-calculator') || tools[1];
  const tax = pick('bengaluru-bbmp-property-tax-calculator') || tools[2];

  return `<div class="wrap">
    <!-- Hero -->
    <div class="split-hero">
      <div>
        <span class="chip"><span class="status-dot" aria-hidden="true"></span><span>Fast · Free · Built for Bengaluru</span></span>
        <h1 class="hero-h1">Sharp civic tools, <span class="grad-text">built to float.</span></h1>
        <p class="hero-sub">${esc(SITE.heroSub)}</p>
        <div class="btn-row">
          <a href="/${elec.slug}/" class="btn btn-primary"><span>Launch Bill Calculator</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>
          <a href="/tools/" class="btn btn-glass">Browse All Tools</a>
        </div>
        <div class="hero-stats" aria-label="Platform highlights">
          <div><div class="hs-val">${tools.length}</div><div class="hs-lbl">Live calculators</div></div>
          <div><div class="hs-val">${guides.length}</div><div class="hs-lbl">City guides</div></div>
          <div><div class="hs-val">100%</div><div class="hs-lbl">Free &amp; ad-free</div></div>
        </div>
      </div>
      <div class="hero-stage">
        <div class="hero-back-plate" aria-hidden="true"></div>
        <div class="float-sat sat-1"><div class="sat-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
          <div><div class="sat-meta">Gruha Jyoti</div><div>≤ 200 u Free</div></div></div>
        <div class="float-sat sat-2"><div class="sat-icon sat-icon--copper"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg></div>
          <div><div class="sat-meta">Civic Engine</div><div class="mono">${catalog.length} Pages</div></div></div>
        <div class="float-sat sat-3"><div class="sat-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg></div>
          <div><div class="sat-meta">Bengaluru</div><div class="mono" id="hero-ist">IST</div></div></div>
        <div class="hero-main-card">
          <div class="hc-top"><span class="mono">BANGALORE VIBE / LIVE</span><span class="chip chip--slate">Light Precision</span></div>
          <h2>Built for the way Bengaluru actually lives.</h2>
          <p>From BESCOM tariff slabs and BBMP Unit Area Value to five-layer heritage guides — every tool is instant, readable, and free.</p>
          <div class="hc-legend"><span class="hc-swatch"></span><span>Teal · Civic utilities</span><span class="hc-swatch hc-swatch--c"></span><span>Copper · Heritage</span></div>
        </div>
      </div>
    </div>

    <!-- Trust strip -->
    <div class="trust-strip" aria-label="Topics">
      <span class="trust-dot"></span><a class="trust-link" href="/tools/">BESCOM &amp; Gruha Jyoti</a>
      <span class="trust-dot"></span><a class="trust-link" href="/${tax ? tax.slug + '/' : 'tools/'}">BBMP Property Tax</a>
      <span class="trust-dot"></span><a class="trust-link" href="/${cost ? cost.slug + '/' : 'tools/'}">Cost of Living</a>
      <span class="trust-dot"></span><a class="trust-link" href="/guides/">Heritage &amp; Neighborhoods</a>
    </div>

    <!-- Featured Bento -->
    <section class="section-gap" aria-labelledby="featured-heading">
      <div class="section-label">
        <h2 id="featured-heading" class="section-label__title"><span class="section-label__num">01</span>Featured Modules</h2>
        <a href="/archive/" class="tile-link">View all →</a>
      </div>
      <div class="bento-grid">
        <article class="bento-tile span-7"><div>
          <div class="tile-top"><span class="chip">Interactive Utility</span><span class="mono" style="font-size:0.78rem;color:var(--muted);">BESCOM LT-2(a)</span></div>
          <h3 class="tile-heading"><a href="/${elec.slug}/" class="stretched" style="color:inherit;">${esc(shortTitle(elec.title))}</a></h3>
          <p class="tile-copy">Progressive slab breakdown, Gruha Jyoti 200-unit check, appliance audit, and roommate bill splitter — live in your browser.</p>
        </div><div>
          <div class="row-baseline"><span class="mono" style="font-size:clamp(1.6rem,3vw,2.1rem);font-weight:700;letter-spacing:-0.035em;">₹0 – ₹7,000</span><span class="chip chip--copper">2027 Tariff</span></div>
          <div class="mini-bars" aria-hidden="true"><span class="mb-item"><span class="mb-fill" style="width:36%"></span></span><span class="mb-item"><span class="mb-fill mb-fill--copper" style="width:64%"></span></span><span class="mb-item"><span class="mb-fill mb-fill--slate" style="width:24%"></span></span></div>
          <div class="row-end"><a href="/${elec.slug}/" class="btn btn-glass btn--compact">Open calculator →</a></div>
        </div></article>

        ${heritage ? `<article class="bento-tile span-5"><div>
          <div class="tile-top"><div class="tile-icon tile-icon--copper"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5Z"></path><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg></div><span class="tile-arrow" aria-hidden="true">↗</span></div>
          <h3 class="tile-heading"><a href="/${heritage.slug}/" class="stretched" style="color:inherit;">${esc(shortTitle(heritage.title))}</a></h3>
          <p class="tile-copy">${esc(heritage.description.slice(0, 120))}</p>
        </div><div class="mini-strata-stack" aria-hidden="true">
          <div class="ms-layer"><span>Vidhana Soudha</span><span class="mono" style="color:var(--copper);">1956</span></div>
          <div class="ms-layer"><span>Bangalore Palace</span><span class="mono" style="color:var(--accent);">1887</span></div>
          <div class="ms-layer"><span>Kempe Gowda Fort</span><span class="mono" style="color:var(--muted);">1537</span></div>
        </div></article>` : ''}

        ${[cost, tax].filter(Boolean).map((p, i) => `<article class="bento-tile span-4"><div>
          <div class="tile-top"><div class="tile-icon ${i ? 'tile-icon--sky' : ''}">${i ? '◈' : '⚖'}</div><span class="tile-arrow" aria-hidden="true">↗</span></div>
          <h3 class="tile-heading"><a href="/${p.slug}/" class="stretched" style="color:inherit;">${esc(shortTitle(p.title))}</a></h3>
          <p class="tile-copy">${esc(p.description.slice(0, 110))}</p>
        </div><div class="row-end"><a href="/${p.slug}/" class="tile-link">Explore →</a></div></article>`).join('')}
      </div>
    </section>

    <!-- All tools -->
    <section class="section-gap" aria-labelledby="tools-heading">
      <div class="section-label"><h2 id="tools-heading" class="section-label__title"><span class="section-label__num">02</span>Free Calculators &amp; Tools</h2>
        <a href="/tools/" class="tile-link">All ${tools.length} →</a></div>
      <div class="archive-grid">${tools.map((p, i) => archiveCard(p, i)).join('')}</div>
    </section>

    <!-- Guides -->
    <section class="section-gap" aria-labelledby="guides-heading">
      <div class="section-label"><h2 id="guides-heading" class="section-label__title"><span class="section-label__num">03</span>Bengaluru Guides</h2>
        <a href="/guides/" class="tile-link">All ${guides.length} →</a></div>
      <div class="archive-grid">${guides.slice(0, 9).map((p, i) => archiveCard(p, i + 3)).join('')}</div>
      <div class="row-end" style="margin-top:1.25rem;"><a href="/guides/" class="btn btn-glass">Browse all ${guides.length} guides →</a></div>
    </section>
  </div>`;
}
