# Bangalore Vibe

A static, dependency-free website for Bengaluru civic calculators, neighborhood guides and heritage stories, styled with the **Bangalore Vibe Light Precision** design system (`design.md`).

## Architecture

```
assets/css/   tokens.css → base.css → components.css   (strict @layer cascade)
assets/js/    site.js (shared UX) + search-index.js (generated)
src/config.js site name, nav, dock, tool groups, featured tool slugs, canonical origin
src/content/  one folder-free slug per page: <slug>.html + optional <slug>.css + <slug>.js
src/templates/ shell.js, cards.js, home.js, category.js, detail.js, author.js
scripts/      build.js (SSG), validate.js (checks), serve.js (preview)
public/       publishable output (deploy this directory)
dist/         safe preview output (`npm run build`)
```

**Single source of truth:** `src/content/` holds only page-specific markup, scoped CSS (`@layer components`) and app JS. Shared chrome, metadata, canonical/OG/Twitter tags, JSON-LD `@graph`, navigation, footer, dock and dialogs come from `src/templates/`. Nothing in `src/content/` repeats the design system CSS.

**Categories & navigation:** all 58 tools are organized into exactly **5 categories** (`bills-property`, `money`, `business`, `work-creative`, `health-fun` — defined in `SITE.toolGroups` in `src/config.js`). Each tool's `category:` matches one of them; the finer `group:` tag maps via `SITE.groupToCategory` during import. The `Tools` menu dropdown lists all 5 categories with every tool underneath, as does `/tools/`; the mobile menu uses expandable category lists. `/articles/` lists articles, `/archive/category-<id>/` is the canonical category archive, and "Related on Bangalore Vibe" suggests same-category tools first.

## Commands

```bash
npm run build            # generate dist/ (safe preview target)
npm run validate         # check links, IDs, anchors, JSON-LD, inline JS, nested <main>
npm run serve            # preview dist/ at http://localhost:4173
npm run build:publish    # generate publishable public/ after validation
npm run validate:publish # validate public/
```

No npm install is needed; the build, validator and server use only Node built-ins.

## Adding or updating a page

1. Create `src/content/<slug>.html` with the metadata header:
   ```html
   <!--
   title: Page Title
   description: One concise sentence for search and social cards.
   kind: tool|guide|page
   category: tools|history|civic|culture|lifestyle|about
   group: bills-tax|money|property|creative|fun|wellness|productivity|business  (required for tools)
   featured: false
   vendor: qrcode|html2canvas|jspdf   (optional, space-separated)
   -->
   ```
   followed by the page's body fragment (no `<html>`, `<head>`, `<body>`, `<header>` chrome or `<main id="main">`).
2. Put page-only CSS in `src/content/<slug>.css` — wrap static rules in `@layer components` and keep `@media`/`@supports` blocks **outside** the layer (browsers flatten media queries nested inside `@layer`, which would apply print-only rules on screen). Scope selectors to a page class/ID so they cannot alter the shared shell.
3. Put page-only JavaScript in `src/content/<slug>.js` (plain JS, runs after `site.js` and any `vendor:` libraries). Shared helpers: `window.bvEsc`, `window.bvCopyText`, `window.bvToast`.
4. **Bulk import:** if you have flat `<slug>.html` standalone embeds or `<slug>/index.html` tool folders (plain, zipped, or from a GitHub upload), run
   `node scripts/import-tools.js --zip path/to/tools.zip` (or `--dir path/to/tools`).
   The importer writes clean `src/content/<slug>.{html,css,js}` files, infers `group` via `SITE.toolGroupRules`, maps known CDN libraries (`qrcodejs`, `html2canvas`, `jspdf`) to the locally vendored copies in `assets/vendor/` via the `vendor:` frontmatter key, preserves `@media` conditions, strips shared chrome/duplicate footers, and skips existing slugs unless `--overwrite` is passed.
5. **New tools appear automatically** on the tool-first home catalog (with filter chips and live search) once `kind: tool` and `group:` are set. Optionally add the slug to `SITE.featuredSlugs` in `src/config.js` to promote it into the home Featured Tools bento; add a new group to `SITE.toolGroups` if needed.
5. Run `npm run check`, then `npm run build:publish && npm run validate:publish`.

The author has a standalone page at `/author/sivanandan-n/` (with `/author/bangalores-in/` kept as an alias pointing to the same canonical URL). Keep bio prose in `src/content/author__sivanandan-n.html` (`template: author`, `person: true`); edit profiles, expertise, career timeline and recommendations in `SITE.author*` in `src/config.js` — profiles also populate the page's `Person` JSON-LD `sameAs`.

The search dialog (`⌘K` / `Ctrl+K`) and `assets/js/search-index.js` are generated automatically from `src/content/` metadata.

## Customizing the theme

- Colors, shadows, type scale and radii: `assets/css/tokens.css` (`@layer tokens`)
- Reset, base typography, layout: `assets/css/base.css`
- Shared components: `assets/css/components.css`
- Nav, dock, tool categories, article categories, featured tools, author social profiles, direct LinkedIn/WhatsApp contacts, canonical origin: `src/config.js`
- Design specification and accessibility/SEO checklist: `docs/design.md`
- Full website audit and remediation log: `docs/audit.md`

## Deploy

Deploy `public/` to any static host (Cloudflare Pages, Netlify, GitHub Pages). All routes are directories with `index.html`; `/archive/?cat=<id>` also has a static alias at `/archive/category-<id>/index.html`. Only `public/` is published — `src/`, `scripts/`, `docs/`, `assets/`, `dist/` and this README stay in the repository and are never served.

## Cloudflare Pages & Google AdSense

- **Deploy:** connect this repository to Cloudflare Pages with build command `npm run build:publish` and output directory `public`. No Node packages need to be installed during the build.
- **Cloudflare-generated files:** `scripts/build.js` emits `_headers` (CSP + security headers + short revalidated caching for HTML and `/assets/*` — assets are not content-hashed, so `immutable` would serve stale JS/CSS after future deploys), `_redirects` (301s from legacy `/author/bangalores-in/*` to `/author/sivanandan-n/` and `/guides/` to `/articles/`), a branded `404.html` (noindex, excluded from sitemap), `robots.txt`, `sitemap.xml`, `llms.txt` (machine-readable tool/guide index for AI answer engines) and `ads.txt`. Enable **Auto Minify (HTML/CSS/JS)** and **Brotli** in the Cloudflare dashboard for smaller transfers.
- **Search & freshness (GSC-ready):** Sitemap `<lastmod>` comes from each fragment's `updated:` frontmatter or its latest git commit date (never a single build-wide date). YMYL/tariff/tax/fare/salary pages carry `updated:` plus official `sources:` in frontmatter, which renders a visible "Last verified … Data sources …" note and feeds `Article`/`WebApplication` dates. JSON-LD includes `Organization`, `WebSite > SearchAction` (`/?q=` opens the quick-search dialog), `WebPage`, `BreadcrumbList`, `CollectionPage`/`ItemList`, `WebApplication`, `Article` and `FAQPage` (25 tool pages + 5 category hubs). The 5 tool-category hubs carry unique local copy, "Start here" flagship links and native `<details>` FAQs. `scripts/validate.js` enforces lastmod diversity, schema coverage/dates, `SearchAction`, `llms.txt` and tool↔guide contextual cross-links.
- **Public payload hygiene:** `npm run validate` enforces that `public/` contains no hidden/dot files, no HTML comments, no internal source/doc paths (`src/`, `scripts/`, `docs/`), no local development URLs, no direct `mailto:` site-contact links and no orphan scoped content assets. The only public contact channels are the direct LinkedIn profile and WhatsApp `+919894446685`. Google Search Console verification meta and `ads.txt` are intentionally public requirements; any addresses in tool demos are fictional sample data.
- **AdSense setup (all in `src/config.js`):**
  1. `canonicalOrigin` is set to `https://bangalores.in` and `verification.google` holds the Search Console token — the build emits `<meta name="google-site-verification">` on every page.
  2. `ads.publisherId` is `pub-4453876229797223` — the build emits `ads.txt` automatically (`google.com, pub-4453876229797223, DIRECT, f08c47fec0942fa0`).
  3. **Auto Ads are enabled:** `ads.enabled: true` and `ads.client: ca-pub-4453876229797223` add the exact Google Auto Ads loader (`adsbygoogle.js?client=...`, `crossorigin="anonymous" async`) to every page. `ads.slots.*` are intentionally empty so no invalid manual `<ins>` units are emitted; fill them with approved numeric slot IDs later if you want manual CLS-safe reserved placements alongside or instead of Auto Ads. Set `ads.enabled: false` to turn all ad tags off temporarily.
- **Compliance:** `privacy-policy.html` discloses Google AdSense / DoubleClick DART cookies and opt-out links; site copy avoids "ad-free" claims; all pages have canonical/OG/Twitter metadata, valid JSON-LD and no broken links. Keep ad placements non-intrusive and respect AdSense's unit-density and above-the-fold policies.
