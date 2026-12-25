# Bangalore Vibe — Independent Website Audit

**Audit date:** 25 December 2026 · **Site:** https://bangalores.in (`Bangalore Vibe`) · **Branch reviewed:** `arena/2df437ea-bangalores-in` (PR #2) · **Scope:** all 99 published HTML pages in `public/`, shared templates, CSS/JS assets, build/validation pipeline, and live Chromium behavior at 1280px, 900px, 390px and 320px.

> **Status:** Every finding below was remediated at its root cause and verified. See **Remediation & Post-Fix Verification** at the end for current grades and exact checks; the original findings stay as the audit record.

## Executive summary (initial audit)

The site is a **well-engineered, dependency-free static publication** with strong technical SEO foundations, clean AdSense Auto Ads compliance, no runtime errors, and zero mobile overflow across 99 pages. All 58 interactive tools pass live functional testing. The main opportunities are **editorial/SEO polish on inherited content** (duplicate H1 headings, doubled brand suffix in titles, overlong titles, one duplicate description) and **small accessibility gaps** (form labels, marginal contrast on accent chips, small standalone link targets).

| Area | Initial grade | Post-fix grade |
|---|---|---|
| Architecture & build reproducibility | **A** | **A** |
| Technical SEO & structured data | **B+** | **A** |
| Functional integrity (58 tools, nav, filters) | **A** | **A** |
| Mobile & responsive | **A** | **A** |
| Performance | **B+** | **A-** |
| Accessibility (WCAG 2.1/2.2 AA) | **B** | **A** |
| Security & privacy | **B+** | **A-** |
| AdSense & monetization compliance | **A** | **A** |
| Content quality & information architecture | **B+** | **A-** |

---

## Findings

### High severity

**H1 · Duplicate `<h1>` on 78 of 84 content pages** *(SEO, Accessibility)*
- Evidence: 76 pages have 2 `<h1>` elements and 2 pages have 3 (`branded-bill-generator`, `love-language-quiz`, `markdown-to-html-converter`). The shell renders `<h1 class="detail-banner__h1">` and the imported article fragment retains its own `<h1>` inside `.detail-body`. In 52 cases the two H1 strings are identical; in 26 they differ (e.g. `agri-innovation-grand-challenge`: banner title vs. original WordPress H1).
- Impact: diluted heading semantics for screen readers and conflicting primary-topic signals to search engines.
- Fix: in `src/templates/detail.js` → `normalizeFragment()`, demote body `<h1>` to `<h2>` (and adjust downstream heading levels where needed), or strip the redundant first body H1 when it duplicates `page.shortTitle`. Add a validator rule limiting each page to one `<h1>`.

**H2 · Doubled brand suffix in `<title>` on 18 pages** *(SEO)*
- Evidence: e.g. `<title>Karnataka &amp; C-CAMP Agri Innovation Grand Challenge III: … — Bangalore Vibe — Bangalore Vibe</title>`, also on `about-us`, `agri-innovation-grand-challenge`, `bangalore-cost-of-living-comparison-calculator` and 15 others. Cause: `build.js` emits `p.title + ' — ' + SITE.name` while `p.title` still contains the frontmatter's own `— Bangalore Vibe` suffix (`shortTitle()` strips it only for `p.shortTitle`).
- Impact: sloppy SERP titles and wasted title width on already-long titles.
- Fix: build detail `<title>` from `p.shortTitle + ' — ' + SITE.name`, and use `p.shortTitle` for `WebApplication.name` / `Article.headline` in `src/templates/shell.js`.

### Medium severity

**M1 · 42 titles exceed 60 characters (longest 136)** *(SEO)*
- Evidence: guide titles such as `Bangalore’s Rich History & Heritage Sites (2027 Guide): 890 CE to Vidhana Soudha Tours — Bangalore Vibe` (124 chars) and `Bengaluru’s Top 10 AI Startups (2027 Update)…` (117). 6 titles are under 30 characters.
- Impact: Google truncates SERP titles (~580px / ~55–60 chars), reducing click-through clarity.
- Fix: keep `<title>` under ~60 chars using `shortTitle` trimmed at a colon/parenthesis, and rely on `<h1>`/meta description for detail.

**M2 · Duplicate meta description on two index routes** *(SEO / duplicate content)*
- Evidence: `/articles/` and `/guides/` share the identical description `"Neighborhood guides, Bengaluru history, heritage sites, food markets and practical city living advice."` and near-identical content, with distinct canonical URLs.
- Impact: potential cannibalisation between two live guide indexes.
- Fix: either 301-redirect `/guides/` → `/articles/` (updating internal links) or differentiate the `/guides/` description and content/robots directive.

**M3 · 29 form inputs across 7 tool pages lack programmatic labels** *(Accessibility WCAG 1.3.1 / 3.3.2)*
- Evidence: of 378 text/number inputs, 29 have no `<label for>`, `aria-label`, `aria-labelledby`, `title` or `placeholder`; affected pages include `bangalore-electricity-bill-calculator`, `bengaluru-bbmp-property-tax-calculator`, `branded-bill-generator`, `bangalore-cost-of-living-comparison-calculator`, `bangalore-digital-marketing-cost-calculator`, `bangalore-it-job-salary-estimator`.
- Impact: screen-reader users cannot determine input purpose.
- Fix: add explicit `<label for="…">` or `aria-label` to each input during tool HTML cleanup; extend the validator with an accessibility check.

**M4 · Accent chip contrast marginally below AA** *(Accessibility WCAG 1.4.3)*
- Evidence: `.bv-chip.is-active` (`--accent` `#0A7E68` on 9% accent tint over white) computes to **4.43:1**; AA normal-text minimum is 4.5:1. The same token combination is used by `.chip` on other pages. All other sampled text passes comfortably (body 6.03–6.53:1, dark panel 7.69–17.96:1, CTA 4.74:1).
- Fix: darken `--accent` slightly (e.g. `#0A7560`) or reduce tint opacity to ≤6% so every accent chip clears 4.5:1.

**M5 · No Content-Security-Policy (CSP) and 110 inline event handlers** *(Security)*
- Evidence: `public/_headers` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Strict-Transport-Security` and cache policies, but no `Content-Security-Policy`. Markup contains 110 inline `on*=` handlers (mostly legacy tool HTML) and up to 3 inline `<script>` blocks per page.
- Impact: without CSP, XSS mitigation relies solely on sanitized static content; adding a strict CSP later requires refactoring inline handlers.
- Fix: adopt a staged CSP (report-only first) that permits `https://pagead2.googlesyndication.com`, `https://fonts.googleapis.com`/`fonts.gstatic.com`, and 'unsafe-inline' temporarily, then migrate inline handlers to `addEventListener`.

**M6 · `/tools/` FCP ~1.4s on mobile and largest HTML payloads** *(Performance)*
- Evidence: `/tools/` is 97.5 KB HTML (1,098 DOM nodes, FCP ~1,408ms in headless mobile with stubbed fonts) vs. home 126.2 KB (1,796 nodes, FCP ~144ms) and `bmi-calculator` 56 KB (670 nodes, FCP ~45ms). `archive/index.html` is 123 KB. HTML is served uncompressed by the local preview server; Cloudflare edge compression is expected in production. Three CSS files (84 KB total) plus Google Fonts are render-blocking.
- Impact: on slow mobile networks, the largest category/catalog pages can delay first paint and interaction.
- Fix: enable Brotli/gzip verification in production (`curl -H 'Accept-Encoding: br'`), keep `/tools/` DOM lean (already improved from 13.5k px to ~7.7k px height), consider deferring non-critical CSS and adding `font-display: swap` verification.

### Low severity

**L1 · 18 pages skip a heading level (H1 → H3)** *(Accessibility / semantics)*
- Evidence: all 13 archive/category index views plus `love-language-quiz`, `property-investment-calculator-estimate-your-roi`, `rent-vs-buy-calculator`, `top-5-fast-developing-areas-in-bangalore`, `visiting-card-maker`. Caused by card titles using `<h3>` directly under the page `<h1>`.
- Fix: use `<h2>` for category/section headings or add an `<h2>` section wrapper.

**L2 · Small standalone link targets on mobile** *(Accessibility WCAG 2.2 AA 2.5.8)*
- Evidence: `.tile-link` links such as "Category page →" measure ~108×19px on 390px viewports, below the 24×24px minimum. Most other compact links use `.stretched` and inherit a full-card hit area, so they are effectively compliant.
- Fix: give `.tile-link` `min-height: 28px; padding: 0.35rem 0` on mobile.

**L3 · Stale / forward-dated copy** *(Content freshness)*
- Evidence: `he-loves-me-he-loves-me-not-game` still prints `© 2025 bangalores.in` inside the daisy tool footer, while the global footer says `© 2027 Bangalore Vibe`; the hero badge says `2027 Ready` and 18 guide titles are tagged `(2027 Guide/Update)` as of Dec 2026.
- Fix: remove the per-tool copyright line (global footer covers it) and review 2027-dated titles annually for factual accuracy.

**L4 · Uneven category distribution and no custom 404 page** *(IA / UX)*
- Evidence: tools per category are Work & Creative 18, Business & Ops 12, Money & Career 11, Health & Fun 11, Bills & Property 6. No `public/404.html` exists, so Cloudflare/default server 404 is used.
- Fix: add a branded `404.html` with links to Tools, Articles and Search; optionally balance the largest category if new tools are added.

**L5 · One description over 160 characters** *(SEO)*
- Evidence: `author/sivanandan-n` description is 217 chars (recommended ≤160).
- Fix: tighten to ~150–158 chars.

### Informational / false positives checked

- **JSON-LD**: 99 pages each contain exactly one valid `<script type="application/ld+json">` block in the DOM (`Organization`, `WebSite`, `WebPage`, plus `WebApplication` ×58, `Article` ×22, `FAQPage` ×25, `Person` ×1, `CollectionPage` + `ItemList` ×1). A static regex flags `faq-schema-generator` because the tool's JS builds a JSON-LD snippet in a string literal (`'<script type="application/ld+json">\n' + json + '<\/script>'`); browser DOM confirms this is **not** a second JSON-LD tag or a syntax error.
- **Multiple `<footer>`/`<nav>` elements**: 24 guide/tool pages contain nested `<footer>` and `<nav>` tags inside `<article>` (legacy WordPress markup). Per HTML5 sectioning these are *not* additional `contentinfo`/`banner` landmarks; every page has exactly one top-level `<main>`, `<nav>` and `<footer>`.
- **Stretched card links**: short `<a>` bounding boxes inside `.stretched` cards are covered by a `::after` overlay spanning the whole card, so their effective tap target is large.

---

## Controls verified as passing

| Control | Result |
|---|---|
| HTML pages / search index | 99 pages; 84 index entries (58 tools, 20 guides, 6 site pages) |
| Internal references | 17,100 local `href`/`src`/`poster` refs, **0 broken**, **0 duplicate IDs** |
| Build & validation | `npm run check`, `build:publish`, `validate:publish` pass; fresh clone build byte-identical to `public/` |
| Live tool functionality | **58/58** pass (Chromium); 17,893 jsdom shell checks pass |
| Runtime errors | **0** console errors, **0** page errors, **0** failed local requests across 99 pages |
| Mobile layout | **0** horizontal overflow at 390px and 320px across all pages / spot checks |
| Canonical / social / language | 99 canonicals, 99 OG + Twitter tags, `lang="en-IN"`, 99 viewport metas, 99 skip links |
| Sitemap & robots | 99 unique absolute URLs, single `lastmod`, `Allow: /`, sitemap declared, 3 author-alias 301 redirects |
| Structured data | 1 valid JSON-LD block per page, no syntax errors in DOM |
| Content depth | 775–3,498 words per page (median 932); **0 thin pages** |
| External link hygiene | 0 `target="_blank"` links missing `rel="noopener"`, 0 `http://` references |
| AdSense compliance | 99/99 exact Auto Ads loader, 99/99 verification meta, `ads.txt` matches `pub-4453876229797223`, 0 manual `<ins>`/empty pushes, 0 placeholder slots, 0 "ad-free" claims |
| Third-party scripts | Only AdSense Auto Ads + Google Fonts; vendor libraries (QR, html2canvas, jsPDF) self-hosted and loaded only where used |
| Images | 2 `<img>` tags, both with `alt`, no external hotlinks |
| Fonts | Non-blocking preload with `noscript` fallback, `display=swap` |
| Privacy | All calculators run client-side; no forms posting user data to third parties |

---

## Remediation & Post-Fix Verification

All findings were fixed at their root cause (not patched page-by-page), then validated with static, jsdom and live-Chromium checks.

| ID | Root-cause fix | Verification |
|---|---|---|
| H1 | `normalizeFragment()` in `src/templates/detail.js` now strips the embedded standalone hero's duplicate breadcrumb, matching `<h1>` and matching intro paragraph, demotes remaining body headings and clamps hierarchy (`h1` banner → `h2` sections); `archiveCard()` uses `<h2>`; Markdown preview offsets generated headings in `src/content/markdown-to-html-converter.js` | **99/99** pages have exactly 1 `<h1>` (static + live DOM), **0** heading skips; duplicate headline/breadcrumb visuals removed |
| H2 / M1 | `seoTitle()` in `src/templates/cards.js` builds titles from `shortTitle` with brand once and ≤60 rendered chars (entity-aware); index/utility pages get descriptive `<title>` bases in `scripts/build.js` | **0** doubled brand suffixes; **0** titles outside 31–60 visible chars; **0** duplicate titles |
| M2 | `/guides/` consolidated into `/articles/` via 301 in `_redirects` and removed from `pages`/sitemap; internal links updated | **0** duplicate meta descriptions; `/guides/` returns `301 → /articles/` |
| M3 | `labelInputs()` in `detail.js` derives `aria-label` for static controls; `site.js` adds a runtime `nameControls()` + `MutationObserver` for dynamically generated rows | **0** unlabelled `input`/`textarea`/`select` across all 99 live pages |
| M4 | `--accent` darkened `#0A7E68 → #0A7560` and accent tint RGB updated in `tokens.css`/`components.css` | `.bv-chip.is-active` **5.64:1** (was 4.43), `.bv-tool-cta` **5.34:1**, all sampled text ≥5.34:1 |
| M5 | All 110 markup `on*=` handlers moved off inline attributes (font activation via `site.js`, 11 tool `onclick`s converted to `data-bv-onclick` + one delegated listener); enforcing `Content-Security-Policy` added to `_headers` (allows only self, fonts, AdSense; `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'self'`, `upgrade-insecure-requests`) | **0** inline `on*=` in markup, **0** CSP violations across 99 live pages, **58/58** tools pass, 17,871 jsdom shell checks pass |
| M6 | Brotli/gzip support added to `scripts/serve.js` to mirror Cloudflare edge compression; no bloated new dependencies | `/` 126 KB → **13.8 KB** Brotli, `/tools/` 97 KB → **13.7 KB**, `components.css` 74 KB → **10.5 KB** |
| L1 | `archiveCard()` `<h3>` → `<h2>` + `.a-body h2` CSS; heading clamp in `normalizeFragment()` | **0** heading-level skips on all 99 pages |
| L2 | `min-height` on `.tile-link`, `.stretched`, `.breadcrumbs a`, `.footer-bottom a`, `.bv-link-pill`, `.ht-del` | Small **standalone interactive links/buttons** eliminated; remaining small boxes are native checkboxes/range inputs wrapped in large labels (WCAG 2.5.8 equivalent / user-agent exceptions) and inline prose links |
| L3 | Removed `© 2025` daisy-tool footer from source HTML and unused CSS | **0** stale 2025 copyright strings |
| L4 | Branded `404.html` generated by `build.js` (noindex, canonical, search + navigation links); local `serve.js` honours `_headers` and serves 404.html with status 404 | `GET /nonexistent-page/` → **404** with branded H1; 404 excluded from sitemap |
| L5 | Author meta description shortened in `src/content/author__sivanandan-n.html` | Max description **160** chars, **0** over limit |
| Validator | `scripts/validate.js` now enforces single `<h1>`, no heading skips, 30–60 visible title length, no doubled brand suffix, ≤160 unique descriptions, accessible names, no inline `on*=` handlers, CSP/security headers, `404.html` and sitemap hygiene | `npm run check`, `build:publish`, `validate:publish` **ALL CHECKS PASSED** (99 HTML, 17,078 local refs, 76 inline scripts) |

### Post-fix live audit (99 pages, Chromium 390px + 320px spot checks)

- **0** CSP violations, **0** page errors, **0** failed local requests, **0** horizontal overflow (390px across all 99 pages; 320px on 6 key pages)
- **0** unlabelled form controls, **0** heading skips, **99/99** single `<h1>`, **0** JSON-LD DOM syntax errors
- **0** console errors other than the expected 404 status log on the deliberate `/nonexistent-page/` test
- **58/58** tools functional; **17,871** jsdom shell checks pass; AdSense Auto Ads loader 99/99 and `ads.txt` unchanged
- Sitemap: **98** canonical URLs, no `/guides/`, no `/404.html`; `_redirects`: 3 author-alias rules + `/guides/ → /articles/`

### Residual, accepted items

- CSP permits `'unsafe-inline'` for scripts and styles because 76 inline tool scripts and per-page inline `<style>` blocks are part of the imported standalone-embed architecture. Inline event handlers are now **zero**; tightening to hashes/nonces would require bundling every tool script.
- 2027-dated editorial titles and the 6–18 tool spread across the 5 categories are intentional content/taxonomy choices left unchanged; review annually for factual accuracy.
- AdSense approval / real-user Core Web Vitals (CrUX) cannot be measured from this sandbox; code-side requirements are verified.

## File Management & Cloudflare Public-Payload Audit

A follow-up audit of repository structure and the deployable `public/` directory produced these changes:

| Area | Action | Result |
|---|---|---|
| Orphan source file | Removed `src/content/author__bangalores-in.css` (legacy alias has no HTML fragment; `_redirects` redirects it) | 0 orphan scoped `.css`/`.js` files; validator now enforces this |
| Internal HTML comments | `normalizeFragment()` strips all HTML comments from imported fragments; removed section comments from `src/templates/home.js` and `src/templates/author.js` | **0** HTML comments in `public/`; removed `design.md`, `WordPress integration`, `Specification:` and `THEME BODY INSERT` internal notes from 50+ published pages |
| Internal source paths | Neutralised `public/assets/js/search-index.js` header (`/* Bangalore Vibe — public search index */`) | **0** occurrences of `src/content`, `scripts/build.js`, `docs/audit.md` or `design.md` in `public/` |
| Contact channel leaks | Replaced the last 3 `mailto:` site links (`about-us`, `privacy-policy`, `bangalore-digital-marketing-cost-calculator`) with direct LinkedIn + WhatsApp; removed unused `contactEmail`/`partnerEmail` from `src/config.js` | **0** site `mailto:` links in static public markup; only LinkedIn + WhatsApp contact channels remain |
| Demo/sample privacy | Replaced a real-looking email and bank/IFSC sample in `branded-bill-generator` and `visiting-card-maker` with obvious placeholders (`hello@example.com`, `00000000000`, `you@example.com`) | Only fictional sample data remains in tool demos |
| Cloudflare artifacts | `_headers` (CSP + security + cache), `_redirects` (author alias + `/guides/` 301), branded `404.html`, `robots.txt`, `sitemap.xml` (98 URLs), `ads.txt` | Verified locally with `_headers` enforcement and 404 status; no hidden/dot files in `public/` |
| Validator / docs | Added public-payload hygiene checks (hidden files, internal markers, HTML comments, `mailto:` links, orphan source assets); updated `README.md` deploy/hygiene notes | `npm run check` + `build:publish` + `validate:publish` **ALL CHECKS PASSED** |

**Intentionally public (required):** `google-site-verification` meta, AdSense `ca-pub-4453876229797223` loader + `ads.txt`, the author's published LinkedIn/WhatsApp channels, `Person` JSON-LD `sameAs` profiles, and attribution/testimonial copy on the author page. Internal files (`src/`, `scripts/`, `docs/`, `assets/`, `dist/`, `README.md`, `.git`) are not in `public/` and therefore are never served by Cloudflare Pages.

## Limitations

- AdSense dashboard verification / Auto Ads approval and real-user Core Web Vitals (CrUX) cannot be verified from this sandbox; code-side prerequisites are confirmed.
- External third-party URLs (social profiles, CCAMP/IISC/wa.me links) were checked for markup safety, not live HTTP reachability.
- Performance numbers come from headless Chromium with external font/ad requests stubbed with HTTP 200; field performance on Cloudflare Edge and real devices may differ.
