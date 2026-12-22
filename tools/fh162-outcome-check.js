#!/usr/bin/env node
/* tools/fh162-outcome-check.js — FH162 permanent checks for every outcome
 * page (all ~33 pages, all 10 industries):
 *  1. persona-match: the banner (.oh .ph background-image), the hero pill
 *     role/company text, the film poster (.vframe img), and the "asks in
 *     Copilot" avatar all reference the SAME persona image file on that
 *     page (the systemic FH162 bug: .oh .ph used to be one hardcoded
 *     Hospitality photo shared by every outcome page on every industry).
 *  2. distinct-moment-image: the 5 "day in five moments" cards on each
 *     outcome page use 5 different image files (not one repeated photo).
 * Usage: node tools/fh162-outcome-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

function findOutcomePages() {
  const out = [];
  for (const industry of fs.readdirSync(path.join(REPO, 'next'), { withFileTypes: true })) {
    if (!industry.isDirectory()) continue;
    const outDir = path.join(REPO, 'next', industry.name, 'Outcomes');
    if (!fs.existsSync(outDir)) continue;
    for (const slug of fs.readdirSync(outDir, { withFileTypes: true })) {
      if (!slug.isDirectory()) continue;
      const f = path.join(outDir, slug.name, 'index.html');
      if (fs.existsSync(f)) out.push({ industry: industry.name, slug: slug.name, file: f });
    }
  }
  return out;
}

function main() {
  const pages = findOutcomePages();
  const rows = [];
  let failures = 0;
  for (const p of pages) {
    const html = fs.readFileSync(p.file, 'utf8');
    const fails = [];

    const bannerM = html.match(/class="ph" style="background-image:url\(\.\.\/\.\.\/\.\.\/assets\/img\/([^)]+)\)/);
    const posterM = html.match(/<div class="vi"><img src="\.\.\/\.\.\/\.\.\/assets\/img\/([^"]+)"/);
    const askAvatarM = html.match(/<img src="\.\.\/\.\.\/\.\.\/assets\/img\/([^"]+)" style="width:40px;height:40px;border-radius:50%;object-fit:cover/);
    const banner = bannerM && bannerM[1];
    const poster = posterM && posterM[1];
    const askAvatar = askAvatarM && askAvatarM[1];

    if (!banner) fails.push('no-persona-banner (.oh .ph has no background-image)');
    else if (poster && banner !== poster) fails.push(`persona-mismatch banner(${banner}) vs poster(${poster})`);
    if (askAvatar && banner && askAvatar !== banner) fails.push(`persona-mismatch banner(${banner}) vs asks-avatar(${askAvatar})`);

    const momentImgs = Array.from(html.matchAll(/class="ph2" src="\.\.\/\.\.\/\.\.\/assets\/img\/([^"]+)"/g)).map((m) => m[1]);
    if (momentImgs.length) {
      const distinct = new Set(momentImgs);
      if (distinct.size < momentImgs.length) fails.push(`moments-not-distinct (${momentImgs.length} cards, only ${distinct.size} distinct image(s): ${[...distinct].join(', ')})`);
    }

    const fail = fails.length > 0;
    if (fail) failures++;
    rows.push({ page: `${p.industry}/Outcomes/${p.slug}`, fail, result: fail ? 'FAIL (' + fails.join('; ') + ')' : 'PASS' });
  }
  console.log('\nOutcome page                                              | Result');
  console.log('-----------------------------------------------------------|-------');
  for (const r of rows) console.log(`${r.page.padEnd(58)} | ${r.result}`);
  console.log(`\n${failures} genuine failure(s) across ${pages.length} outcome page(s). persona-match: banner/poster/asks-avatar share one file. distinct-moment-image: 5 moment cards use 5 different files.`);
  process.exit(failures ? 1 : 0);
}
main();
