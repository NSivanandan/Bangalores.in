#!/usr/bin/env node
/**
 * Import new standalone tool pages into src/content/ so they automatically appear
 * on the home catalog, /tools/, /archive/, search (⌘K) and sitemap.xml.
 *
 *   node scripts/import-tools.js --dir /path/to/tools
 *   node scripts/import-tools.js --zip /path/to/tools.zip
 *   node scripts/import-tools.js --dir ... --out /tmp/preview --overwrite
 *
 * Expects <slug>/index.html folders (optionally with local .css/.js files).
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (flag, fallback = '') => {
  const i = process.argv.indexOf(flag);
  return i !== -1 ? (process.argv[i + 1] || '') : fallback;
};
const has = flag => process.argv.includes(flag);

const inputDir = (() => {
  const zip = arg('--zip');
  if (zip) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bv-tools-'));
    execFileSync('unzip', ['-q', '-o', zip, '-d', tmp]);
    return tmp;
  }
  const dir = arg('--dir');
  if (!dir) {
    console.error('Pass --dir <folder> or --zip <archive>');
    process.exit(1);
  }
  return path.resolve(dir);
})();
const OUT = arg('--out', path.join(ROOT, 'src/content'));
const OVERWRITE = has('--overwrite');
fs.mkdirSync(OUT, { recursive: true });

const escMeta = s => String(s || '').replace(/&/g, '&amp;').replace(/>/g, '&gt;').replace(/\n/g, ' ').trim();
const stripTags = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function inferGroup(slug, title) {
  const s = (slug + ' ' + title).toLowerCase();
  if (/electric|bescom|bill|tax|bbmp|gst|invoice|subsidy|water/.test(s)) return 'bills-tax';
  if (/property|rent|roi|real.?estate|home.?loan|emi|mortgage/.test(s)) return 'property';
  if (/color|colour|palette|card|design|logo|qr|gradient|font|poster/.test(s)) return 'creative';
  if (/love|flames|quiz|numerology|game|daisy|petal|compatibility/.test(s)) return 'fun';
  return 'money';
}

const GLOBAL_CSS = /\.nav-capsule|\.floating-dock|\.bv-site-header|\.site-footer|:root\s*\{|--ast-global-color|\.wp-block|\.jp-relatedposts/;
function cleanCss(css) {
  // Keep only page-scoped tool CSS; drop WP/theme/global sheets
  if (!css || GLOBAL_CSS.test(css.slice(0, 4000))) return '';
  const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '').trim();
  return cssNoComments ? `@layer components {\n${cssNoComments}\n}\n` : '';
}

let imported = 0, skipped = 0;
function walk(dir, depth = 0) {
  if (depth > 4) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (fs.existsSync(path.join(full, 'index.html'))) importPage(e.name, full);
      else walk(full, depth + 1);
    }
  }
}

function importPage(slug, dir) {
  const key = slug.replace(/[^a-z0-9_-]/gi, '-').toLowerCase();
  const htmlFile = path.join(dir, 'index.html');
  if (!OVERWRITE && fs.existsSync(path.join(OUT, key + '.html'))) { skipped++; return; }
  let html = fs.readFileSync(htmlFile, 'utf8');
  const title = escMeta((html.match(/<title>([\s\S]*?)<\/title>/i) || [,''])[1].replace(/\s*[-–—|]\s*Bangalore Vibe\s*$/i, ''));
  const description = escMeta((html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) || [,''])[1]
    || stripTags((html.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [,''])[1]).slice(0, 155));
  const bodyStart = html.indexOf('<body');
  if (bodyStart !== -1) html = html.slice(html.indexOf('>', bodyStart) + 1);
  html = html.slice(0, html.lastIndexOf('</body>'));
  html = html.replace(/<div\b[^>]*class="[^"]*nav-wrap[^"]*"[^>]*>[\s\S]*?<\/div>\s*(?=<main|<footer|<!--|$)/i, '')
             .replace(/<footer\b[^>]*class="[^"]*(?:site-footer|bv-site-footer)[^"]*"[^>]*>[\s\S]*?<\/footer>/gi, '')
             .replace(/<div\b[^>]*class="[^"]*dock-wrap[^"]*"[^>]*>[\s\S]*?<\/div>\s*(?=<|<!--|$)/i, '')
             .replace(/<header\b[^>]*class="[^"]*(?:bv-site-header|site-header|masthead)[^"]*"[^>]*>[\s\S]*?<\/header>/gi, '')
             .replace(/<div\b[^>]*class="[^"]*footer-card[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
             .replace(/<a[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '')
             .replace(/<dialog\b[^>]*>[\s\S]*?<\/dialog>/gi, '')
             .replace(/<div\b[^>]*id="toast"[^>]*>[\s\S]*?<\/div>/gi, '')
             .replace(/<!--\s*#masthead\s*-->/g, '')
             .replace(/class="main-area bv-page-main"/g, 'class="imported-tool-root"')
             .replace(/<main\b([^>]*)>/gi, (_, a) => `<div${a.replace(/\s*id="main"/i, '')}>`)
             .replace(/<\/main>/gi, '</div>')
             .replace(/\s*id="main"/gi, '');
  const scripts = [];
  html = html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, (full, attrs, code) => {
    if (/application\/ld\+json|application\/json/.test(attrs)) return '';
    const t = code.trim();
    if (!t) return '';
    if (t.startsWith('{') && t.includes('"@context"')) {
      try { JSON.parse(t); return ''; } catch {}
    }
    if (/window\.bvCopyText\s*=\s*function/.test(t)) return '';
    scripts.push(t);
    return '';
  });
  html = html.replace(/<noscript>\s*<\/noscript>/gi, '').trim();

  const fm = `<!--\ntitle: ${title}\ndescription: ${description}\nkind: tool\ncategory: tools\ngroup: ${inferGroup(slug, title)}\nfeatured: false\n-->\n`;
  fs.writeFileSync(path.join(OUT, key + '.html'), fm + html + '\n', 'utf8');

  // Local CSS
  const cssFiles = fs.readdirSync(dir).filter(f => f.endsWith('.css'));
  const css = cssFiles.map(f => cleanCss(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(Boolean).join('\n');
  if (css) fs.writeFileSync(path.join(OUT, key + '.css'), css, 'utf8');

  // Local JS
  const jsFiles = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  const js = [...scripts, ...jsFiles.map(f => fs.readFileSync(path.join(dir, f), 'utf8'))].filter(Boolean).join('\n');
  if (js) fs.writeFileSync(path.join(OUT, key + '.js'), js + '\n', 'utf8');
  imported++;
}

walk(inputDir);
console.log(`Imported ${imported} tool(s) into ${path.relative(ROOT, OUT) || OUT} (${skipped} existing skipped).`);
if (imported) console.log('Next: npm run check && npm run build:publish && npm run validate:publish');
