#!/usr/bin/env node
// FH99: Build a single-file "Day in the life" experience from day-engine template
// parts + an industry's data files. Mirrors source/README.md's assembly approach
// but adds OG meta injection and master-icon-library swapping so every future
// industry Day page (FH100+) only needs new data, not new build logic.
//
// Usage: node tools/build-day.mjs <industry-dir> <meta.json>
//   <industry-dir>  e.g. Intelligent_Business_Process_Hub/Hospitality/Day
//                   must contain day-data.js
//   <meta.json>     { "title":..., "ogTitle":..., "ogDescription":...,
//                      "ogImage":..., "canonical":..., "iconSwap": {...} }
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const engineDir = path.join(root, 'Intelligent_Business_Process_Hub', 'day-engine');
const iconsManifestPath = path.join(root, 'icons', 'icons.json');

const [, , industryDirArg, metaPathArg] = process.argv;
if (!industryDirArg || !metaPathArg) {
  console.error('Usage: node tools/build-day.mjs <industry-dir> <meta.json>');
  process.exit(1);
}
const industryDir = path.join(root, industryDirArg);
const meta = JSON.parse(fs.readFileSync(path.join(root, metaPathArg), 'utf8'));

const shell = fs.readFileSync(path.join(engineDir, 'day-shell.html'), 'utf8');
const alCss = fs.readFileSync(path.join(engineDir, 'al.css'), 'utf8');
const d365Css = fs.readFileSync(path.join(engineDir, 'd365shell.css'), 'utf8');
const alJs = fs.readFileSync(path.join(engineDir, 'al.js'), 'utf8');
let dataJs = fs.readFileSync(path.join(industryDir, 'day-data.js'), 'utf8');

// --- Icon swap: replace BANK['i-key'] data URIs with the master icon library file
// of the same product (FH98's icons/icons.json), base64-re-encoded as a data URI.
// Any key with no master-library match is left untouched and reported.
const iconsManifest = JSON.parse(fs.readFileSync(iconsManifestPath, 'utf8'));
function masterDataUri(file) {
  const bytes = fs.readFileSync(path.join(root, file));
  const ext = path.extname(file).slice(1).toLowerCase();
  const mime = ext === 'svg' ? 'image/svg+xml' : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
  return `data:${mime};base64,${bytes.toString('base64')}`;
}
const swapped = [];
const missing = [];
for (const [key, product] of Object.entries(meta.iconSwap || {})) {
  const entry = iconsManifest.icons.find((i) => i.product === product);
  if (!entry) {
    missing.push({ key, product });
    continue;
  }
  const uri = masterDataUri(entry.file);
  const re = new RegExp(`(["']${key}["']\\s*:\\s*)["']data:image\\/[a-z+]+;base64,[A-Za-z0-9+/=]+["']`);
  if (!re.test(dataJs)) {
    missing.push({ key, product, reason: 'key not found in day-data.js' });
    continue;
  }
  dataJs = dataJs.replace(re, (m, p1) => `${p1}${JSON.stringify(uri)}`);
  swapped.push({ key, product, file: entry.file });
}

// --- OG / meta tags
const ogMeta = [
  `<meta property="og:title" content="${escapeAttr(meta.ogTitle)}">`,
  `<meta property="og:description" content="${escapeAttr(meta.ogDescription)}">`,
  `<meta property="og:image" content="${escapeAttr(meta.ogImage)}">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:url" content="${escapeAttr(meta.canonical)}">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<link rel="canonical" href="${escapeAttr(meta.canonical)}">`,
].join('\n');

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

let out = shell
  .replace('<!--OG_META-->', ogMeta + '\n')
  .replace('OG_TITLE', escapeAttr(meta.title))
  .replace('/*AL_CSS*/', d365Css + '\n' + alCss)
  .replace('/*AL_JS*/', alJs)
  .replace('/*DATA_JS*/', dataJs);

const outPath = path.join(industryDir, 'index.html');
fs.writeFileSync(outPath, out);

console.log(`Built ${path.relative(root, outPath)} (${(out.length / 1024 / 1024).toFixed(2)} MB)`);
console.log(`Icon swaps applied: ${swapped.length}`);
swapped.forEach((s) => console.log(`  swapped ${s.key} -> ${s.product} (${s.file})`));
if (missing.length) {
  console.log(`Needs Nick (no master-library match): ${missing.length}`);
  missing.forEach((m) => console.log(`  ${m.key} -> ${m.product}${m.reason ? ' [' + m.reason + ']' : ''}`));
}
