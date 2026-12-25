import { esc, adSlot } from './shell.js';
import { breadcrumb, kindLabel, isoCover, categoryLabel, categoryHref } from './cards.js';
import { SITE } from '../config.js';

/** Convert extracted standalone content into a clean fragment for the shared shell. */
export function normalizeFragment(html) {
  return String(html)
    .replace(/<main\b([^>]*)>/gi, (_, attrs) => `<div${attrs.replace(/\s*id="main"/i, '')}>`)
    .replace(/<\/main>/gi, '</div>')
    .replace(/\bid="main"/gi, '')
    .replace(/<a[^>]*class="[^"]*bv-skip-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<noscript>\s*<\/noscript>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, m => m.includes('THEME BODY INSERT') ? '' : m)
    .trim();
}

export function renderDetail({ page, catalog }) {
  const isTool = page.kind === 'tool';
  const href = '/' + page.slug + '/';
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: isTool ? categoryLabel(page.category) : page.kind === 'page' ? 'About' : 'Articles',
      href: isTool ? categoryHref(page.category) : page.kind === 'page' ? '/about-us/' : '/articles/' },
    { label: page.shortTitle }
  ];
  /* Suggest same-category tools first (or same-category articles), then fill up
     to three with other items of the same kind so the grid never looks sparse. */
  const sameKind = catalog.filter(p => p.slug !== page.slug && p.kind === page.kind);
  const related = [
    ...sameKind.filter(p => p.category === page.category),
    ...sameKind.filter(p => p.category !== page.category)
  ].slice(0, 3);

  return `<div class="wrap bv-content-shell">
    <div class="bv-page-crumb">${breadcrumb(crumbs)}</div>
    <div class="detail-banner">
      <div class="detail-banner__copy">
        <span class="chip${isTool ? '' : ' chip--copper'}"><span class="status-dot" aria-hidden="true"></span><span>${esc(kindLabel(page))}</span></span>
        <h1 class="detail-banner__h1">${esc(page.shortTitle)}</h1>
        <p class="detail-banner__desc">${esc(page.description)}</p>
      </div>
      <div class="detail-banner__art" aria-hidden="true">${isoCover(isTool ? 'teal' : 'copper', page.slug.length)}</div>
    </div>
    ${adSlot('articleTop', { minHeight: 120, label: 'Advertisement' })}
    <article class="detail-body">
      ${normalizeFragment(page.bodyHtml)}
    </article>
    ${adSlot('articleMid', { minHeight: 250, label: 'Advertisement' })}
    ${related.length ? `<section class="section-gap" aria-labelledby="related-heading">
      <div class="section-label"><h2 id="related-heading" class="section-label__title"><span class="section-label__num">→</span>Related on ${SITE.name}</h2>
        <a href="${categoryHref(page.category)}" class="tile-link">More in ${esc(categoryLabel(page.category))} →</a></div>
      <div class="related-grid">
        ${related.map(p => `<a class="related-card" href="/${p.slug}/">
          <span class="chip${p.kind === 'tool' ? '' : ' chip--copper'}">${esc(kindLabel(p))}</span>
          <strong>${esc(p.shortTitle)}</strong>
          <span class="related-card__desc">${esc(p.description.slice(0, 110))}</span>
          <span class="tile-link">Open →</span>
        </a>`).join('')}
      </div>
    </section>` : ''}
  </div>`;
}
