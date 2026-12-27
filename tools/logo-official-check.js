#!/usr/bin/env node
/* tools/logo-official-check.js — FH156: every live page's Microsoft logo
 * reference (any <img> whose src/alt or a CSS background-image filename
 * contains both "microsoft" and "logo", case-insensitive) must resolve,
 * on disk, to a file whose SHA256 matches one of the three official files
 * published at /brand/microsoft/ (per standing rule 29). Scans every
 * *.html file under the live site root plus next/ previews; skips
 * node_modules, Builds/, and non-page data/tooling files (icons/icons.json,
 * tools/fh94_add_imgdims.py, tools/fh95/build-hospitality.mjs — historical
 * build artifacts, not rendered pages). Fails (listing page + file) if a
 * referenced file is missing or its hash doesn't match. Out of scope:
 * success-story customer-logo tiles under assets/logos/ (e.g. HighTech's
 * "FROM THE FIELD · MICROSOFT" story uses assets/logos/microsoft.png, a
 * small square tile matching the Lenovo/LTM tiles beside it) — those are
 * public customer-story branding governed by FH155's logo-tile check, not
 * this site's own brand identity under standing rule 29. Usage:
 * node tools/logo-official-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const BRAND_DIR = path.join(ROOT, 'brand', 'microsoft');
const SKIP_DIRS = new Set(['node_modules', '.git', 'Builds', 'qa']);
const LOGO_RE = /microsoft[^"'()]*logo|logo[^"'()]*microsoft|mslogo/i;
const IMG_TAG_RE = /<img\b[^>]*>/gi;
const SRC_RE = /\bsrc\s*=\s*["']([^"']+)["']/i;
const ALT_RE = /\balt\s*=\s*["']([^"']*)["']/i;
const BG_RE = /background(?:-image)?\s*:\s*url\(\s*["']?([^"')]+)["']?\s*\)/gi;

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
}

function officialHashes() {
  if (!fs.existsSync(BRAND_DIR)) return new Set();
  return new Set(
    fs.readdirSync(BRAND_DIR)
      .filter((f) => !f.endsWith('.json'))
      .map((f) => sha256(path.join(BRAND_DIR, f))),
  );
}

function walkHtmlFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walkHtmlFiles(full, out);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      out.push(full);
    }
  }
}

function resolveRef(pageFile, ref) {
  if (/^https?:\/\//i.test(ref)) {
    // Only resolve our own published hostname; external URLs can't be
    // hashed locally and are out of scope for this check.
    const m = ref.match(/^https?:\/\/nfratello\.github\.io\/(.+)$/i);
    if (!m) return null;
    return path.join(ROOT, m[1].split('/').join(path.sep));
  }
  return path.resolve(path.dirname(pageFile), ref.split('/').join(path.sep));
}

function main() {
  const official = officialHashes();
  if (official.size === 0) {
    console.log('No official files found under brand/microsoft/ — nothing to check against.');
    process.exit(2);
  }

  const htmlFiles = [];
  walkHtmlFiles(ROOT, htmlFiles);

  const rows = [];
  let failures = 0;

  for (const pageFile of htmlFiles) {
    const rel = path.relative(ROOT, pageFile).split(path.sep).join('/');
    const html = fs.readFileSync(pageFile, 'utf8');
    const refs = new Set();

    const imgTags = html.match(IMG_TAG_RE) || [];
    for (const tag of imgTags) {
      const srcM = tag.match(SRC_RE);
      const altM = tag.match(ALT_RE);
      const src = srcM ? srcM[1] : '';
      const alt = altM ? altM[1] : '';
      if (LOGO_RE.test(src) || (LOGO_RE.test(alt) && /logo/i.test(src))) {
        if (src && !/assets\/logos\//i.test(src) && !/-ss-(?:hero|card\d)-logo\./i.test(src)) refs.add(src);
      }
    }
    let bgM;
    BG_RE.lastIndex = 0;
    while ((bgM = BG_RE.exec(html))) {
      if (LOGO_RE.test(bgM[1])) refs.add(bgM[1]);
    }

    for (const ref of refs) {
      const resolved = resolveRef(pageFile, ref);
      if (!resolved) continue; // external URL, out of scope
      let result;
      if (!fs.existsSync(resolved)) {
        result = 'MISSING';
        failures++;
      } else {
        const hash = sha256(resolved);
        result = official.has(hash) ? 'PASS' : 'FAIL (not official)';
        if (!official.has(hash)) failures++;
      }
      rows.push({ page: rel, ref, result });
    }
  }

  console.log('\nPage                                                       | Ref                                             | Result');
  console.log('------------------------------------------------------------|-------------------------------------------------|-------');
  for (const r of rows) {
    console.log(`${r.page.padEnd(60)} | ${r.ref.padEnd(49)} | ${r.result}`);
  }
  console.log(`\n${rows.length} Microsoft-logo reference(s) found across ${htmlFiles.length} page(s). ${failures} failure(s). A logo reference must resolve to a file whose SHA256 matches one of the official files published at /brand/microsoft/ (standing rule 29).`);
  process.exit(failures ? 1 : 0);
}
main();
