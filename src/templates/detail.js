import { esc, adSlot } from './shell.js';
import { breadcrumb, kindLabel, isoCover, categoryLabel, categoryHref } from './cards.js';
import { SITE } from '../config.js';

const decode = s => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&#8217;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));

const words = s => new Set(decode(String(s).replace(/<[^>]+>/g, ' '))
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').split(/\s+/).filter(w => w.length > 2));

/** Containment similarity, tolerant of punctuation/entity differences. */
function similar(a, b, threshold = 0.8) {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return false;
  let shared = 0;
  for (const w of A) if (B.has(w)) shared++;
  return shared / Math.min(A.size, B.size) >= threshold;
}

/** Normalize heading levels so the shell's banner stays the sole <h1> and
 *  no heading skips a level (WCAG 1.3.1 / SEO). `prev` starts at the banner h1. */
function normalizeHeadings(html, prev = 1) {
  const stack = [];
  return html.replace(/<(\/?)h([1-6])(\s[^>]*)?>/gi, (tag, closing, rawLevel, attrs = '') => {
    if (closing) return `</h${stack.pop() || rawLevel}>`;
    const requested = +rawLevel;
    const level = Math.min(6, Math.max(2, Math.min(requested === 1 ? 2 : requested, prev + 1)));
    prev = level;
    stack.push(level);
    return `<h${level}${attrs}>`;
  });
}

const textOf = html => decode(String(html).replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').trim();

const humanize = s => textOf(String(s).replace(/([a-z])([A-Z])/g, '$1 $2'))
  .replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/^./, c => c.toUpperCase());

/** Give every imported form control an accessible name (WCAG 1.3.1 / 3.3.2).
 *  Implicit <label> wrappers get an explicit aria-label from their title text;
 *  other controls inherit a name from placeholder, nearby label, id or class. */
function labelInputs(html) {
  const hasFor = new Set([...html.matchAll(/<label\b[^>]*\bfor="([^"]+)"/gi)].map(m => m[1]));
  const withAria = tag => /\baria-label=|\baria-labelledby=|\btitle=/i.test(tag);
  const inject = (tag, name) => name
    ? tag.replace(/^<(\w+)\b/i, (_, el) => `<${el} aria-label="${esc(name.slice(0, 140))}"`)
    : tag;

  // 1. Controls nested inside a <label> without a for= association.
  let out = html.replace(/<label\b[^>]*>([\s\S]*?)<\/label>/gi, (block, inner) => {
    if (!/<(?:input|textarea|select)\b/i.test(inner)) return block;
    const title = inner.match(/<span\b[^>]*class="[^"]*bv-leak-title[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const fallback = textOf(inner).replace(/\s*Saves.*$/i, '').replace(/\s*Reclaims.*$/i, '').trim();
    const name = (title ? textOf(title[1]) : '') || fallback;
    if (!name) return block;
    return block.replace(/<(input|textarea|select)\b[^>]*>/gi, tag =>
      withAria(tag) || /\bid=/i.test(tag) ? tag : inject(tag, name));
  });

  // 2. Any remaining controls lacking an accessible name (sliders, dynamic rows, selects).
  return out.replace(/<(input|textarea|select)\b([^>]*)>/gi, (tag, el, attrs) => {
    if (withAria(tag)) return tag;
    const id = attrs.match(/\bid="([^"]+)"/i)?.[1];
    if (id && hasFor.has(id)) return tag;
    if (/^input$/i.test(el) && /\btype="(?:hidden|submit|button|image|reset)"/i.test(attrs)) return tag;
    const placeholder = attrs.match(/\bplaceholder="([^"]*)"/i)?.[1];
    const cls = attrs.match(/\bclass="([^"]+)"/i)?.[1] || '';
    const fallback = (id && humanize(id))
      || cls.split(/\s+/).filter(c => !/^(?:bv-|form-|input|field|is-)/.test(c)).map(humanize).join(' ')
      || humanize(el);
    return inject(tag, placeholder || fallback);
  });
}

/** Convert extracted standalone content into a clean fragment for the shared shell.
 *  Imported WordPress/embed pages carry their own H1, hero copy and breadcrumb;
 *  deduplicate those against the shared banner so each page has one clear H1
 *  and no repeated headline/description, while keeping badges and tool UI intact. */
export function normalizeFragment(html, { shortTitle = '', description = '' } = {}) {
  let out = String(html)
    .replace(/<main\b([^>]*)>/gi, (_, attrs) => `<div${attrs.replace(/\s*id="main"/i, '')}>`)
    .replace(/<\/main>/gi, '</div>')
    .replace(/\bid="main"/gi, '')
    .replace(/<a[^>]*class="[^"]*bv-skip-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<nav\b[^>]*aria-label="Breadcrumb"[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<noscript>\s*<\/noscript>/gi, '')
    // Remove all imported HTML comments (internal import/spec notes, editor markers)
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  // Drop only the leading H1 (and its immediately adjacent duplicate intro paragraph)
  // when it repeats the shared banner title / description. Unique article H1s are kept
  // as subheadings by normalizeHeadings() rather than discarded.
  if (shortTitle) {
    const firstH1 = out.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i);
    if (firstH1 && similar(firstH1[0], shortTitle, 0.8)) {
      let after = out.slice(firstH1.index + firstH1[0].length);
      let dropDesc = '';
      if (description) {
        const nextP = after.match(/^\s*<p\b[^>]*>[\s\S]*?<\/p>/i);
        if (nextP && similar(nextP[0], description, 0.7)) dropDesc = nextP[0];
      }
      out = out.slice(0, firstH1.index) + after.slice(dropDesc.length);
    }
  }
  // Move legacy inline onclick handlers to data attributes; site.js binds them
  // via one delegated listener so no inline event-handler CSP allowance is needed.
  out = out.replace(/\sonclick="([^"]*)"/gi, ' data-bv-onclick="$1"');
  return labelInputs(normalizeHeadings(out)).trim();
}

/** Topic-aware contextual links between tools and city guides (topical clusters). */
const TOPIC_LINKS = [
  { re: /bescom|electricity|gruha.?jyoti|units|bill|tariff/i,
    guides: ['what-is-a-sufficient-salary-in-bangalore', 'discovering-hebbal-why-its-bangalores-top-neighborhood-for-working-professionals'],
    tools: ['bangalore-electricity-bill-calculator', 'bangalore-cost-of-living-comparison-calculator'] },
  { re: /bbmp|property.?tax|municipal|assessment/i,
    guides: ['top-5-fast-developing-areas-in-bangalore', 'btm-layout-the-vibrant-hub-of-south-bangalore'],
    tools: ['bengaluru-bbmp-property-tax-calculator', 'property-investment-calculator-estimate-your-roi'] },
  { re: /loan|emi|mortgage|prepayment|down.?payment/i,
    guides: ['top-5-fast-developing-areas-in-bangalore', 'what-is-a-sufficient-salary-in-bangalore'],
    tools: ['bangalore-home-loan-emi-calculator', 'loan-prepayment-calculator', 'rent-vs-buy-calculator'] },
  { re: /rent|cost.?of.?living|neighbourhood|neighborhood|indiranagar|whitefield|btm|electronic.?city|hebbal|domlur|koramangala/i,
    guides: ['discovering-hebbal-why-its-bangalores-top-neighborhood-for-working-professionals', 'domlur-the-rising-tech-hub-of-bangalore-is-it-the-new-silicon-valley', 'btm-layout-the-vibrant-hub-of-south-bangalore'],
    tools: ['bangalore-cost-of-living-comparison-calculator', 'rent-vs-buy-calculator'] },
  { re: /salary|ctc|job|career|resume|payroll|package|sufficient/i,
    guides: ['what-is-a-sufficient-salary-in-bangalore', 'bengaluru-top-10-ai-startups-in-2025'],
    tools: ['bangalore-it-job-salary-estimator', 'bangalore-it-resume-builder', 'employee-ctc-cost-estimator'] },
  { re: /metro|commute|transit|traffic|travel|route/i,
    guides: ['bangalore-metro-hits-profitability-the-journey-from-red-to-black', 'btm-layout-the-vibrant-hub-of-south-bangalore'],
    tools: ['bangalore-cost-of-living-comparison-calculator', 'timezone-overlap-finder'] },
  { re: /heritage|history|palace|fort|lalbagh|tipu|inscription|temple/i,
    guides: ['bangalores-rich-history-and-heritage-sites', 'architectural-marvels-and-royal-mysteries-the-untold-story-of-bangalore-palace'],
    tools: ['running-pace-calculator', 'bangalore-cost-of-living-comparison-calculator'] },
  { re: /marketing|seo|adsense|startup|business|agency|budget|growth|roi/i,
    guides: ['top-10-digital-marketing-agencies-in-bangalore-india', 'bengaluru-top-10-ai-startups-in-2025'],
    tools: ['marketing-roi-analyzer', 'b2b-marketing-budget-calculator', 'adsense-revenue-calculator'] },
  { re: /food|market|night|restaurant|culture|ragi/i,
    guides: ['beyond-daylight-dive-into-bangalores-thriving-nighttime-food-markets', 'discover-bengalurus-best-kept-secret-ragi-kana-market-turning-seven'],
    tools: ['bangalore-cost-of-living-comparison-calculator', 'visiting-card-maker'] },
  { re: /fitness|bmi|bmr|health|sleep|stress|running|sun|dosha|wellness/i,
    guides: ['discover-karnataka-bengaluru-a-journey-through-indias-garden-city', 'experience-divinity-in-the-wilderness-of-male-mahadeshwara-hills-mm-hills'],
    tools: ['bmi-calculator', 'bmr-tdee-calculator', 'stress-level-calculator'] }
];
const DEFAULT_CROSS = {
  'bills-property': { guide: ['bangalores-rich-history-and-heritage-sites'], tool: ['bangalore-electricity-bill-calculator'] },
  money: { guide: ['what-is-a-sufficient-salary-in-bangalore'], tool: ['bangalore-cost-of-living-comparison-calculator'] },
  business: { guide: ['top-10-digital-marketing-agencies-in-bangalore-india'], tool: ['marketing-roi-analyzer'] },
  'work-creative': { guide: ['bengaluru-top-10-ai-startups-in-2025'], tool: ['bangalore-it-resume-builder'] },
  'health-fun': { guide: ['discover-karnataka-bengaluru-a-journey-through-indias-garden-city'], tool: ['bmi-calculator'] },
  history: { tool: ['bangalore-cost-of-living-comparison-calculator', 'bmi-calculator'] },
  civic: { tool: ['bangalore-electricity-bill-calculator', 'bengaluru-bbmp-property-tax-calculator'] },
  culture: { tool: ['bangalore-cost-of-living-comparison-calculator', 'visiting-card-maker'] },
  lifestyle: { tool: ['bangalore-cost-of-living-comparison-calculator', 'rent-vs-buy-calculator'] },
  about: { tool: ['bangalore-electricity-bill-calculator', 'bangalore-it-job-salary-estimator'] }
};

function contextualLinks(page, catalog) {
  const bySlug = new Map(catalog.map(p => [p.slug, p]));
  const want = page.kind === 'tool' ? 'guide' : 'tool';
  const text = `${page.slug} ${page.shortTitle} ${page.description} ${categoryLabel(page.category)}`.toLowerCase();
  const wanted = [];
  for (const rule of TOPIC_LINKS) if (rule.re.test(text)) wanted.push(...rule[want + 's']);
  wanted.push(...(DEFAULT_CROSS[page.category]?.[want] || []));
  const out = [];
  for (const slug of wanted) {
    const p = bySlug.get(slug);
    if (p && p.slug !== page.slug && p.kind === want && !out.some(x => x.slug === slug)) out.push(p);
    if (out.length === 2) break;
  }
  return out;
}

export function detailBreadcrumbs(page) {
  const isTool = page.kind === 'tool';
  return [
    { label: 'Home', href: '/' },
    { label: isTool ? categoryLabel(page.category) : page.kind === 'page' ? 'About' : 'Articles',
      href: isTool ? categoryHref(page.category) : page.kind === 'page' ? '/about-us/' : '/articles/' },
    { label: page.shortTitle }
  ];
}

export function renderDetail({ page, catalog }) {
  const isTool = page.kind === 'tool';
  const crumbs = detailBreadcrumbs(page);
  /* Suggest same-category tools first (or same-category articles), then fill up
     to three with other items of the same kind so the grid never looks sparse. */
  const sameKind = catalog.filter(p => p.slug !== page.slug && p.kind === page.kind);
  const related = [
    ...sameKind.filter(p => p.category === page.category),
    ...sameKind.filter(p => p.category !== page.category)
  ].slice(0, 3);
  const cross = page.kind === 'tool' || page.kind === 'guide' ? contextualLinks(page, catalog) : [];
  const updatedLabel = page.updated
    ? new Date(page.updated + 'T00:00:00Z').toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    : '';
  const sources = Array.isArray(page.sources) ? page.sources : [];
  const verifiedNote = (updatedLabel || sources.length) ? `<p class="bv-verified">
      <span class="status-dot" aria-hidden="true"></span>
      ${updatedLabel ? `Last verified: <time datetime="${esc(page.updated)}">${esc(updatedLabel)}</time>` : ''}
      ${sources.length ? `${updatedLabel ? ' · ' : ''}Data sources: ${sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} <span aria-hidden="true">↗</span></a>`).join(', ')}` : ''}
    </p>` : '';

  return `<div class="wrap bv-content-shell">
    <div class="bv-page-crumb">${breadcrumb(crumbs)}</div>
    <div class="detail-banner">
      <div class="detail-banner__copy">
        <span class="chip${isTool ? '' : ' chip--copper'}"><span class="status-dot" aria-hidden="true"></span><span>${esc(kindLabel(page))}</span></span>
        <h1 class="detail-banner__h1">${esc(page.shortTitle)}</h1>
        <p class="detail-banner__desc">${esc(page.description)}</p>
        ${verifiedNote}
      </div>
      <div class="detail-banner__art" aria-hidden="true">${isoCover(isTool ? 'teal' : 'copper', page.slug.length)}</div>
    </div>
    ${adSlot('articleTop', { minHeight: 120, label: 'Advertisement' })}
    <article class="detail-body">
      ${normalizeFragment(page.bodyHtml, { shortTitle: page.shortTitle, description: page.description })}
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
    ${cross.length ? `<section class="section-gap" aria-labelledby="cross-heading">
      <div class="section-label"><h2 id="cross-heading" class="section-label__title"><span class="section-label__num">→</span>${isTool ? 'Go deeper: Bengaluru guides' : 'Calculate it on ' + SITE.name}</h2>
        <a href="${isTool ? '/articles/' : '/tools/'}" class="tile-link">${isTool ? 'All city guides' : 'All tools'} →</a></div>
      <div class="related-grid">
        ${cross.map(p => `<a class="related-card" href="/${p.slug}/">
          <span class="chip${p.kind === 'tool' ? '' : ' chip--copper'}">${esc(kindLabel(p))}</span>
          <strong>${esc(p.shortTitle)}</strong>
          <span class="related-card__desc">${esc(p.description.slice(0, 110))}</span>
          <span class="tile-link">${p.kind === 'tool' ? 'Open tool' : 'Read guide'} →</span>
        </a>`).join('')}
      </div>
    </section>` : ''}
  </div>`;
}
