# Bangalore Vibe — Light Precision Design System (`design.md`)

A comprehensive, mobile-first front-end design specification for building ultra-fast, flicker-free static websites hosted on **Cloudflare Pages**. This system replaces heavy CMS themes with pure HTML5, `@layer`-isolated CSS3, inline isometric SVGs, and lightweight vanilla JavaScript.

---

## 1. Core Architectural Principles

1. **Zero-Bloat Static Delivery**
   - No CSS/JS frameworks required.
   - Non-blocking Google Fonts via `<link rel="preload" as="style" onload="this.onload=null;this.rel='stylesheet'">`.
   - Inline SVG data-URI favicon to eliminate 404 requests.
   - `content-visibility: auto; contain-intrinsic-size: 1px 640px;` on below-the-fold sections.
2. **Strict CSS Cascade Isolation**
   - Always wrap stylesheets in explicit layers so future tools or embedded widgets never break the global shell:
     ```css
     @layer reset, tokens, base, layout, components, utilities;
     ```
3. **Flicker-Free Light Precision**
   - Solid `#FFFFFF` sticky navbar and floating bottom dock (avoid heavy `backdrop-filter` blur that causes scroll jank on mobile).
   - Static multi-layer ambient shadows instead of animated box-shadows.
   - Explicit `width`/`height` attributes and `aspect-ratio` on all SVGs and media for **CLS = 0**.
4. **Mobile-First & Touch-Safe**
   - Base styles target `375px` viewports first; enhance progressively at `560px`, `640px`, `680px`, `720px`, `820px`, `860px`, `980px`, and `1024px`.
   - Minimum `40px–48px` tap targets on all buttons, pills, tabs, and inputs.
   - Safe-area inset support (`env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`).
   - `overflow-x: clip` on `html, body` (never `100vw`).

---

## 2. Design Tokens (`:root`)

All colors, shadows, typography, and radii live inside `@layer tokens`.

### Surfaces
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F4F6FA` | Page background canvas |
| `--bg-surface` | `#FFFFFF` | Primary floating cards, navbar, dock, footer |
| `--bg-surface-2` | `#F7F9FC` | Recessed wells, form fields, FAQ cards, inspector boxes |
| `--bg-stage` | `#EDF1F6` | Isometric SVG stage & card cover backdrops |
| `--bg-track` | `rgba(15, 23, 42, 0.055)` | Pill switcher tracks, steppers, secondary chips |

### Focal Dark Slate (Hero Card & Live Receipt Ledger)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--slate` | `#0E1726` | Deep slate base |
| `--slate-2` | `#162236` | Upper gradient stop |
| `--slate-line` | `rgba(255, 255, 255, 0.11)` | Hairline dividers on dark surfaces |
| `--slate-ink` | `#F8FAFC` | Primary text on slate |
| `--slate-muted` | `#A6B4C8` | Secondary labels on slate |

### Ink & Brand Accents (WCAG AA+)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--ink` | `#0B1220` | Headings, primary buttons, strong values |
| `--ink-2` | `#334155` | Body copy |
| `--muted` | `#4E5F75` | Captions, breadcrumbs, metadata |
| `--accent` | `#0A7E68` | Primary brand teal-green (links, active states, sliders) |
| `--accent-h` | `#066150` | Hover state for primary accent |
| `--accent-s` | `rgba(10, 126, 104, 0.09)` | Soft tinted background |
| `--accent-b` | `rgba(10, 126, 104, 0.22)` | Soft accent border |
| `--copper` | `#C84B1A` | Secondary highlight (history, high-tier slabs, warnings) |
| `--copper-s` | `rgba(200, 75, 26, 0.09)` | Soft copper tint |
| `--copper-b` | `rgba(200, 75, 26, 0.20)` | Soft copper border |
| `--sky` | `#0369A1` | Tertiary accent (transit/civic badges) |
| `--sky-s` | `rgba(3, 105, 161, 0.085)` | Soft sky tint |
| `--sky-b` | `rgba(3, 105, 161, 0.20)` | Soft sky border |

### Borders, Status & Elevation
| Token | Value |
| :--- | :--- |
| `--line` | `rgba(15, 23, 42, 0.08)` |
| `--line-s` | `rgba(15, 23, 42, 0.14)` |
| `--scrim` | `rgba(11, 18, 32, 0.42)` |
| `--ok-bg` / `--ok-line` / `--ok-ink` / `--ok-dark` | `rgba(16, 185, 129, 0.12)` / `rgba(16, 185, 129, 0.34)` / `#047857` / `#34D399` |
| `--err-bg` / `--err-line` / `--err-ink` | `rgba(220, 38, 38, 0.07)` / `rgba(220, 38, 38, 0.26)` / `#B91C1C` |
| `--sh-xs` | `0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 10px -4px rgba(15, 23, 42, 0.05)` |
| `--sh-card` | `0 1px 2px rgba(15, 23, 42, 0.03), 0 10px 26px -10px rgba(15, 23, 42, 0.075), 0 24px 48px -24px rgba(15, 23, 42, 0.06)` |
| `--sh-lift` | `0 6px 14px -4px rgba(15, 23, 42, 0.07), 0 20px 44px -14px rgba(15, 23, 42, 0.12)` |
| `--sh-dock` | `0 12px 34px -8px rgba(15, 23, 42, 0.14), 0 3px 10px -2px rgba(15, 23, 42, 0.06)` |
| `--sh-slate` | `0 26px 60px -18px rgba(11, 18, 32, 0.34), 0 8px 20px -6px rgba(11, 18, 32, 0.18)` |

### Isometric 4-Tone Palette
Use consistent directional lighting across all inline SVG illustrations: **Top** (lightest), **Left** (mid-tone), **Right** (darkest shadow).
- **Neutral:** `--iso-top: #FFFFFF`, `--iso-left: #E2E8F0`, `--iso-right: #CBD5E1`, `--iso-stroke: rgba(15, 23, 42, 0.22)`
- **Teal (Emerald):** `--iso-e1: #2DD4BF`, `--iso-e2: #0D9488`, `--iso-e3: #0B554E`
- **Copper:** `--iso-c1: #FB923C`, `--iso-c2: #EA580C`, `--iso-c3: #9A3412`
- **Slate:** `--iso-s1: #334155`, `--iso-s2: #1E293B`, `--iso-s3: #0F172A`
- **Glass:** `--iso-glass: rgba(255, 255, 255, 0.56)`, `--iso-gside: rgba(13, 148, 136, 0.13)`

---

## 3. Typography & Radii

### Font Stack
- **Display (`--f-display`):** `'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (weights `700`, `800`; tight tracking `-0.036em` to `-0.044em`; `line-height: 1.02–1.07`)
- **Body (`--f-sans`):** `'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (weights `400`, `500`, `600`; `line-height: 1.62`)
- **Mono (`--f-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace` (always pair with `font-variant-numeric: tabular-nums` for live totals, prices, timestamps, and indices)

### Fluid Scale
- `--fs-hero`: `clamp(2.3rem, 5.5vw, 4.25rem)`
- `--fs-3xl`: `clamp(1.95rem, 4.2vw, 3rem)`
- `--fs-2xl`: `clamp(1.45rem, 2.6vw, 2rem)`
- `--fs-xl`: `1.3rem`
- `--fs-lg`: `1.125rem`
- `--fs-base`: `1rem`
- `--fs-sm`: `0.9rem`
- `--fs-xs`: `0.8125rem`
- `--fs-micro`: `0.72rem`

### Concentric Border Radii
- `--r-lg`: `24px` (outer floating cards, ledger card, footer card, dialogs)
- `--r-md`: `20px` (bento tiles, archive cards, isometric stage, TOC box)
- `--r-sm`: `14px` (form field wells, toolbar rows, segmented tab containers, FAQ cards)
- `--r-xs`: `10px` (nested inputs, callout pills, active segment indicators)
- `--r-pill`: `999px` (navbar capsule, bottom dock, primary/glass buttons, filter pills, chips)

---

## 4. Background Canvas & Depth Atmosphere

Apply layered radial washes directly to `body` (non-fixed for smooth mobile scrolling), plus a masked architectural hairline grid fading cleanly below the hero:

```css
body {
  background-color: var(--bg-canvas);
  background-image:
    radial-gradient(62% 520px at 10% 0%, rgba(13, 148, 136, 0.11) 0%, transparent 72%),
    radial-gradient(56% 480px at 92% 0%, rgba(234, 88, 12, 0.08) 0%, transparent 74%),
    radial-gradient(50% 420px at 50% 240px, rgba(14, 165, 233, 0.07) 0%, transparent 78%);
  background-repeat: no-repeat;
}

body::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 620px;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(15, 23, 42, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(15, 23, 42, 0.04) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse 74% 72% at 50% 18%, #000 10%, transparent 78%);
}
```

---

## 5. Core UI Components & Patterns

1. **Sticky Pill Navbar (`.nav-capsule`)**
   - Max-width `1060px`, centered, `border-radius: 999px`, solid `#FFFFFF`.
   - Houses Brand + isometric emblem, sliding pill navigation indicator (`.sliding-pill` synced via `ResizeObserver`), `Tools` (5 categories + all tool links) and `Articles` dropdowns, `Search (⌘K)` trigger, and mobile drawer trigger.
   - Bottom-edge `2px` scroll progress bar (`transform: scaleX(...)`).
2. **Floating Bottom Dock (`.floating-dock`)**
   - Fixed at `bottom: max(12px, env(safe-area-inset-bottom))` for one-thumb mobile switching (`Home`, `Tools`, `Articles`, `About`).
   - Animated dark pill indicator (`.dock-indicator`) slides smoothly under the active tab.
3. **Hero Stack (`.hero-stage`)**
   - Rotated back plate (`rotate(-3.5deg)`) behind the primary dark slate card (`.hero-main-card`) with a subtle gradient border (`background-clip: padding-box, border-box`).
   - Three solid-white floating satellite badges (`.float-sat`) positioned with zero overlap on mobile viewports (`375px`).
4. **12-Column Bento Grid (`.bento-grid`)**
   - Responsive spans: `.span-7`, `.span-5`, `.span-4`, `.span-12` on desktop (`>=1024px`), 2 columns on tablet (`>=680px`), 1 column on mobile.
   - Stretched link pattern (`.stretched::after`) makes entire tiles clickable while preserving accessible headings.
5. **Interactive Isometric Stage (`.iso-stage`)**
   - Subtle dotted blueprint stage hosting clickable/keyboard-focusable SVG assemblies (`tabindex="0"`, `role="button"`).
   - Paired with an **Explode slider**, **Assemble/Disassemble** button, scrollable part pill rail (`.pill-rail`), and a live **Inspector box** (`.inspector-box`).
6. **Dark Slate Receipt Ledger (`.ledger-card`)**
   - High-contrast `#0E1726` focal panel displaying tabular live totals, status callout pill, itemized rows, proportional `scaleX()` bars, **Copy breakdown**, and **Reset** actions.
   - On mobile (`<980px`), display a compact `.mob-live-bar` above controls with an anchor jump to `#ledger-box`.
7. **Native `<dialog>` Modals & `<details>` Accordions**
   - Command Search (`⌘K` / `Ctrl+K`) and Mobile Menu use native `<dialog>` with `showModal()`.
   - FAQs use native `<details>` / `<summary>` with a rotating `+` indicator—zero JavaScript required.

---

## 6. Five-Template Static Site Structure

| Template | Layout Pattern | Key Elements |
| :--- | :--- | :--- |
| `index.html` (`home`) | Split Hero + 12-col Bento | Hero card cluster, stats row, topic trust strip, live mini calculator tile, weekly dispatch form |
| `tool.html` (`tool`) | Studio Split | Exploded isometric anatomy stage, segmented mode tabs (`Bill` / `Appliances` / `Splitter`), dark slate ledger, FAQ stack |
| `article.html` (`article`) | Editorial Split (`1fr 260px`) | 4-layer strata cutaway, timeline cards, native FAQs, sticky desktop TOC with `IntersectionObserver` scroll-spy |
| `category.html` (`category`) | Filterable Grid / List | Topic filter pills, live count badge, Grid/List segmented toggle, isometric mini-cover cards |
| `page.html` (`page`) | 3-Col Metrics + 2-Col Split | Core architecture highlights, mission statement, validated inline contact form |

---

## 7. Motion, Accessibility & SEO Checklist

- **Motion:** Use `cubic-bezier(0.22, 1, 0.36, 1)` (`150ms–220ms`) and animate only `transform` and `opacity`. Always include `@media (prefers-reduced-motion: reduce)` resetting durations to `0.01ms`.
- **Keyboard & Focus:** Skip link at top of `<body>`, visible `2px solid var(--accent)` focus rings, arrow-key navigation on all `role="tablist"` groups, and `Enter`/`Space` support on SVG interactive parts.
- **SEO & Metadata:** Include `<link rel="canonical">`, Open Graph, Twitter `summary_large_image`, and a single `<script type="application/ld+json">` `@graph` containing `Organization`, `WebSite`, `WebApplication`, and `FAQPage` schemas.