#!/usr/bin/env node
/**
 * Import new standalone tool pages into src/content/ so they automatically appear
 * on the home catalog, /tools/, /archive/, search (⌘K) and sitemap.xml.
 *
 * Accepts either <slug>.html flat fragments (as uploaded to GitHub) or
 * <slug>/index.html folders, plain or inside a zip.
 *
 *   node scripts/import-tools.js --dir /path/to/tools
 *   node scripts/import-tools.js --zip /path/to/tools.zip
 *   node scripts/import-tools.js --dir ... --out /tmp/preview --overwrite
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/config.js';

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

const escMeta = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, ' ').trim();
const stripTags = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const decode = s => String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function inferGroup(slug, title) {
  const text = slug.replace(/[-_]/g, ' ') + ' ' + title;
  for (const [group, re] of SITE.toolGroupRules) if (re.test(text)) return group;
  return 'money';
}

/** Flatten @layer wrappers, keeping @media/@supports blocks OUTSIDE @layer
 *  (browsers flatten @media nested inside @layer, which would apply print-only
 *  rules on screen). */
function flattenCss(css) {
  const base = [], conditional = [];
  function parse(text, target) {
    let i = 0;
    while (i < text.length) {
      let j = i;
      while (j < text.length && text[j] !== '{') j++;
      if (j >= text.length) break;
      const pre = text.slice(i, j).replace(/\/\*[\s\S]*?\*\//g, '').trim();
      let d = 1, k = j + 1;
      while (k < text.length && d > 0) {
        if (text[k] === '{') d++; else if (text[k] === '}') d--;
        k++;
      }
      const body = text.slice(j + 1, k - 1).trim();
      i = k;
      if (!pre || (pre.startsWith('@layer ') && pre.endsWith(';')) || pre.startsWith('@import') || pre.startsWith('@charset')) continue;
      if (/^@(?:keyframes|font-face)/.test(pre)) continue;
      if (/^@(?:media|supports|container)\b/.test(pre)) {
        const inner = [];
        parse(body, inner); // unwrap @layer inside condition, keep the condition intact
        if (inner.length) conditional.push(pre + ' {\n' + inner.join('\n') + '\n}');
      } else if (pre.startsWith('@')) {
        parse(body, target); // unwrap @layer wrappers
      } else {
        target.push(pre + ' {' + body + '}');
      }
    }
  }
  parse(css, base);
  const uniqBase = [...new Set(base)], uniqCond = [...new Set(conditional)];
  return (uniqBase.length ? `@layer components {\n${uniqBase.join('\n')}\n}\n` : '') + uniqCond.join('\n');
}

function importFile(slug, htmlFile, extra = []) {
  const key = slug.replace(/\.html$/i, '').replace(/[^a-z0-9_-]/gi, '-').toLowerCase();
  if (!OVERWRITE && fs.existsSync(path.join(OUT, key + '.html'))) return 'skip';
  let html = fs.readFileSync(htmlFile, 'utf8');
  const titleTag = (html.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1];
  const h1 = (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1];
  const title = escMeta(decode(stripTags(titleTag || h1 || key)).replace(/\s*[-–—|]\s*Bangalore Vibe\s*$/i, ''));
  const heroPara = (html.match(/<p[^>]*class="[^"]*(?:bv-hero|intro|lead)[^"]*"[^>]*>([\s\S]*?)<\/p>/i)
    || html.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [, ''])[1];
  const description = escMeta(decode(stripTags(heroPara)).slice(0, 158));

  const styles = [...(html.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) || []).map(m => m.replace(/^<style[^>]*>/i, '').replace(/<\/style>$/i, '')),
    ...extra.filter(f => f.endsWith('.css')).map(f => fs.readFileSync(f, 'utf8'))];
  const jsBlocks = [];
  const vendor = new Set();
  html = html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs, code) => {
    if (/application\/ld\+json|application\/json/.test(attrs)) return '';
    // Map known CDN libraries onto locally vendored copies (no third-party runtime requests)
    if (/cdnjs\.cloudflare\.com\/ajax\/libs\/qrcodejs/i.test(attrs)) vendor.add('qrcode');
    if (/cdnjs\.cloudflare\.com\/ajax\/libs\/html2canvas/i.test(attrs)) vendor.add('html2canvas');
    if (/cdnjs\.cloudflare\.com\/ajax\/libs\/jspdf/i.test(attrs)) vendor.add('jspdf');
    const t = code.trim();
    if (!t) return '';
    if (/window\.bvCopyText\s*=\s*function/.test(t)) return '';
    if (t.startsWith('{') && t.includes('"@context"')) {
      try { JSON.parse(t); return ''; } catch {}
    }
    jsBlocks.push(t);
    return '';
  });
  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
             .replace(/<link\b[^>]*rel="(?:preconnect|preload|stylesheet)"[^>]*>/gi, '')
             .replace(/<noscript>\s*<\/noscript>/gi, '')
             .replace(/<header\b[^>]*class="[^"]*(?:bv-site-header|site-header|masthead)[^"]*"[^>]*>[\s\S]*?<\/header>/gi, '')
             .replace(/<footer\b[^>]*class="[^"]*(?:site-footer|bv-site-footer|bv-foot)[^"]*"[^>]*>[\s\S]*?<\/footer>/gi, '')
             .replace(/<div\b[^>]*class="[^"]*nav-wrap[^"]*"[^>]*>[\s\S]*?<main/i, '<main')
             .replace(/<a[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '')
             .replace(/<main\b([^>]*)>/gi, (_, a) => `<div${a.replace(/\s*id="main"/i, '')}>`)
             .replace(/<\/main>/gi, '</div>')
             .replace(/\s*id="main"/gi, '')
             .replace(/class="main-area bv-page-main"/g, 'class="imported-tool-root"')
             .trim();

  const group = inferGroup(key, title);
  const category = SITE.groupToCategory[group] || 'money';
  const fm = `<!--\ntitle: ${title}\ndescription: ${description}\nkind: tool\ncategory: ${category}\ngroup: ${group}\nfeatured: false${vendor.size ? '\nvendor: ' + [...vendor].join(' ') : ''}\n-->\n`;
  fs.writeFileSync(path.join(OUT, key + '.html'), fm + html + '\n', 'utf8');

  const css = styles.map(flattenCss).filter(Boolean).join('\n');
  if (css) fs.writeFileSync(path.join(OUT, key + '.css'), css, 'utf8');
  const js = [...jsBlocks, ...extra.filter(f => f.endsWith('.js')).map(f => fs.readFileSync(f, 'utf8').trim())].filter(Boolean)
    .join('\n')
    .replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/jspdf\/[^"']*jspdf\.umd\.min\.js/g, SITE.vendorLibs.jspdf);
  if (js) fs.writeFileSync(path.join(OUT, key + '.js'), js + '\n', 'utf8');
  return 'ok';
}

let imported = 0, skipped = 0;
function walk(dir, depth = 0) {
  if (depth > 4) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (fs.existsSync(path.join(full, 'index.html'))) {
        const res = importFile(e.name, path.join(full, 'index.html'),
          fs.readdirSync(full).map(f => path.join(full, f)));
        res === 'ok' ? imported++ : skipped++;
      } else walk(full, depth + 1);
    } else if (e.name.endsWith('.html')) {
      const res = importFile(e.name, full);
      res === 'ok' ? imported++ : skipped++;
    }
  }
}
walk(inputDir);
console.log(`Imported ${imported} tool(s) into ${path.relative(ROOT, OUT) || OUT} (${skipped} existing skipped).`);
if (imported) console.log('Next: npm run check && npm run build:publish && npm run validate:publish');
