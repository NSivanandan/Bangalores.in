import { esc } from './shell.js';
import { SITE } from '../config.js';

/** Isometric 4-tone inline SVG cover (design.md §2). */
export function isoCover(tone = 'teal', variant = 0) {
  const palettes = {
    teal:   ['var(--iso-e1)', 'var(--iso-e2)', 'var(--iso-e3)'],
    copper: ['var(--iso-c1)', 'var(--iso-c2)', 'var(--iso-c3)'],
    slate:  ['var(--iso-s1)', 'var(--iso-s2)', 'var(--iso-s3)'],
    sky:    ['#7DD3FC', '#0284C7', '#075985']
  };
  const [top, left, right] = palettes[tone] || palettes.teal;
  const y = variant % 2 === 0 ? 24 : 32;
  return `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true">
    <polygon points="110,${y} 166,${y + 32} 110,${y + 64} 54,${y + 32}" fill="${top}" stroke="var(--iso-stroke)"></polygon>
    <polygon points="54,${y + 32} 110,${y + 64} 110,${y + 90} 54,${y + 58}" fill="${left}"></polygon>
    <polygon points="166,${y + 32} 110,${y + 64} 110,${y + 90} 166,${y + 58}" fill="${right}"></polygon>
    <polygon points="110,${y + 14} 138,${y + 30} 110,${y + 46} 82,${y + 30}" fill="#0E1726" opacity="0.85"></polygon>
  </svg>`;
}

const TONE_BY_CAT = {
  'bills-tax': 'teal', money: 'sky', property: 'slate', creative: 'copper',
  fun: 'copper', wellness: 'teal', productivity: 'sky', business: 'slate',
  history: 'copper', civic: 'sky', culture: 'copper', lifestyle: 'slate', about: 'teal'
};
const LABEL_BY_CAT = Object.fromEntries(SITE.categories.map(c => [c.id, c.label]));
export const categoryLabel = id => LABEL_BY_CAT[id] || id;
export const categoryHref = id => `/archive/category-${id}/`;
export const kindLabel = p => (p.kind === 'tool' ? categoryLabel(p.category) : LABEL_BY_CAT[p.category] || (p.kind === 'page' ? 'About' : 'Guide'));

/** Reusable archive card (design.md §5 / §6 category template). */
export function archiveCard(page, index = 0) {
  const tone = TONE_BY_CAT[page.category] || 'teal';
  const href = '/' + page.slug + '/';
  return `<article class="a-card" data-cat="${esc(page.category)}">
    <div class="a-cover"${tone === 'copper' ? ' data-glow="copper"' : ''}>
      <span class="a-open-chip">Open →</span>
      ${isoCover(tone, index)}
    </div>
    <div class="a-body"><div>
      <span class="chip${tone === 'copper' ? ' chip--copper' : tone === 'sky' ? ' chip--sky' : ''}">${esc(kindLabel(page))}</span>
      <h3><a href="${href}" class="stretched">${esc(shortTitle(page.title))}</a></h3>
      <p>${esc(page.description)}</p>
    </div>
    <div class="a-foot"><span class="mono">${page.kind === 'tool' ? 'Interactive' : 'Article'}</span><span>${esc(categoryLabel(page.category))}</span></div></div>
  </article>`;
}

export function shortTitle(title) {
  return title.replace(/\s+[-—–|]\s+Bangalore Vibe\s*$/i, '')
    .replace(/\s+[-—–|]\s+Bangalores\.in\s*$/i, '').trim();
}

export function breadcrumb(items) {
  return `<nav aria-label="Breadcrumb"><ol class="breadcrumbs">${items.map((it, i) =>
    `<li${i === items.length - 1 ? ' aria-current="page"' : ''}>${it.href ? `<a href="${it.href}">${esc(it.label)}</a>` : esc(it.label)}</li>`
  ).join('')}</ol></nav>`;
}
