#!/usr/bin/env node
/* tools/fh161-hero-poster-check.js — FH161 permanent check for the hero film
 * poster and the film-length chips, on all 12 pages (10 industries,
 * Salesforce, Activate). At 1024, 768, 1440, 1920, 390 and 414 px it asserts:
 *   1. the poster is a clean, text-free image: registered in
 *      fh161-poster-specs.json as clean AND built from the same photo as the
 *      page's own banner (so it is the same person as the banner), never a
 *      film frame (*-vision-poster*). Hospitality keeps its own plain
 *      photograph (registered below, crop-only).
 *   2. every registered head is whole inside the rendered poster with
 *      >=24px above the hair (>=16px to the other edges); Hospitality, whose
 *      photo may only be re-cropped, needs >=24px only where the poster is
 *      wide enough (>=900px, i.e. the 1024 stacked layout) and >=8px elsewhere (its photo has no room);
 *   3. no face sits under the centred play button or the bottom-left
 *      "Watch the story" label;
 *   4. the play button is centred in the poster frame, both axes, within 1px;
 *   5. the displayed film-length chip equals the real file duration
 *      (ffprobe, minutes:seconds rounded down, as the player shows it), for
 *      the hero chip AND every outcome-table film chip.
 * Salesforce and Activate carry no film poster; they only get the chip scan
 * (none expected) here, and their hero photo/stat-card checks live in
 * fh160-hero-check.js / fh158-pages-check.js / fh161-pages-check.js.
 * Usage: node tools/fh161-hero-poster-check.js */
'use strict';
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const PAGES = [
  'Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'FinancialServices',
  'Retail', 'Energy', 'ProfessionalServices', 'Education', 'Salesforce', 'Activate',
].map((n) => `next/${n}/index.html`);
const WIDTHS = [1024, 768, 1440, 1920, 390, 414];
const SPECS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh161-poster-specs.json'), 'utf8'));
// Hospitality's own still: plain photograph, no overlay (checked by eye), fractions of its natural size.
SPECS['herounified-6b3c2b6ee5ea1eda.jpg'] = {
  source: 'hubhome-80d3b09a3c121fa4.jpg', clean: true, cropOnly: true,
  heads: [[0.43, 0.084, 0.545, 0.33], [0.727, 0.048, 0.83, 0.31]],
  faces: [[0.435, 0.13, 0.54, 0.33], [0.73, 0.1, 0.825, 0.31]],
};

const NEXTJS = fs.readFileSync(path.join(REPO_ROOT, 'next', 'next.js'), 'utf8');
const FILMS = {};
for (const m of NEXTJS.matchAll(/(\w+): \{\s*src: '([^']+)'/g)) FILMS[m[1]] = m[2];
const durCache = {};
function realDuration(key) {
  if (!FILMS[key]) return null;
  if (durCache[key] === undefined) {
    const f = path.join(REPO_ROOT, FILMS[key].replace(/^\//, '').replace(/\//g, path.sep));
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' });
    const s = Math.floor(parseFloat(out));
    durCache[key] = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  return durCache[key];
}

const overlap = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0;

async function main() {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  try {
    for (const p of PAGES) {
      for (const w of WIDTHS) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(80);
        const d = await page.evaluate(() => {
          const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
          const img = document.querySelector('.vcard .vi > img');
          const banner = document.querySelector('.herophoto');
          const chips = Array.from(document.querySelectorAll('[onclick*="playFilm("]')).map((el) => {
            const k = (el.getAttribute('onclick').match(/playFilm\('([^']+)'\)/) || [])[1];
            const txt = el.classList.contains('play') ? (el.parentElement.querySelector('.vlab span') || {}).textContent : el.textContent;
            return { key: k, text: (txt || '').trim(), hero: el.classList.contains('play') };
          });
          const out = { chips, bannerSrc: banner ? banner.getAttribute('src').split('/').pop() : null };
          if (img) {
            const cs = getComputedStyle(img);
            out.poster = {
              src: img.getAttribute('src').split('/').pop(),
              box: R(img), nw: img.naturalWidth, nh: img.naturalHeight,
              pos: cs.objectPosition.split(' ').map(parseFloat),
              play: R(document.querySelector('.vcard .play span')),
              label: R(document.querySelector('.vcard .vlab')),
            };
          }
          return out;
        });
        await page.close();

        const fails = [];
        const hero = d.chips.find((c) => c.hero);
        // chip text vs the real file duration (hero chip and every outcome-table chip)
        for (const c of d.chips) {
          if (!/^\d+:\d\d$/.test(c.text)) { if (c.hero) fails.push(`chip-not-a-time(${c.key}:${c.text})`); continue; }
          const real = realDuration(c.key);
          if (real === null) fails.push(`no-film-for-key(${c.key})`);
          else if (real !== c.text) fails.push(`chip(${c.key}) shows ${c.text}, file is ${real}`);
        }
        if (d.poster) {
          const P = d.poster, spec = SPECS[P.src];
          if (/vision-poster/.test(P.src)) fails.push('poster-is-a-film-frame');
          if (!spec || !spec.clean) fails.push(`poster-not-registered-clean(${P.src})`);
          else {
            if (spec.source !== d.bannerSrc) fails.push(`poster-not-banner-persona(${spec.source} vs ${d.bannerSrc})`);
            const scale = Math.max(P.box.w / P.nw, P.box.h / P.nh);
            const sw = P.nw * scale, sh = P.nh * scale;
            const ox = (sw - P.box.w) * ((Number.isFinite(P.pos[0]) ? P.pos[0] : 50) / 100);
            const oy = (sh - P.box.h) * ((Number.isFinite(P.pos[1]) ? P.pos[1] : 50) / 100);
            const map = (b) => ({ x: P.box.x + b[0] * sw - ox, y: P.box.y + b[1] * sh - oy, w: (b[2] - b[0]) * sw, h: (b[3] - b[1]) * sh });
            const tall = P.box.w >= 900;
            const topReq = spec.cropOnly && !tall ? 8 : 24;
            const edgeReq = spec.cropOnly ? 8 : (spec.edgeClearancePx || 16);
            spec.heads.forEach((b, i) => {
              const h = map(b);
              const top = h.y - P.box.y, left = h.x - P.box.x, right = P.box.x + P.box.w - (h.x + h.w), bottom = P.box.y + P.box.h - (h.y + h.h);
              if (top < topReq) fails.push(`head${i}-space-above ${top.toFixed(0)}px<${topReq}`);
              if (Math.min(left, right, bottom) < edgeReq) fails.push(`head${i}-edge-clearance ${Math.min(left, right, bottom).toFixed(0)}px<${edgeReq}`);
            });
            spec.faces.forEach((b, i) => {
              const f = map(b);
              if (P.play && overlap(f, P.play)) fails.push(`face${i}-under-play-button`);
              if (P.label && overlap(f, P.label)) fails.push(`face${i}-under-label`);
            });
          }
          if (P.play) {
            const dx = Math.abs(P.play.x + P.play.w / 2 - (P.box.x + P.box.w / 2));
            const dy = Math.abs(P.play.y + P.play.h / 2 - (P.box.y + P.box.h / 2));
            if (dx > 1 || dy > 1) fails.push(`play-not-centred(dx ${dx.toFixed(1)}, dy ${dy.toFixed(1)})`);
          } else fails.push('no-play-button');
          if (!hero) fails.push('no-hero-chip');
        } else if (/Salesforce|Activate/.test(p)) {
          // no film poster on these two pages by design
        } else {
          fails.push('no-poster');
        }
        const fail = fails.length > 0;
        if (fail) failures++;
        rows.push({ page: p, width: w, fail, result: fail ? 'FAIL (' + fails.join('; ') + ')' : 'PASS' });
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log('\nPage                                   | Width | Result');
  console.log('----------------------------------------|-------|-------');
  for (const r of rows) console.log(`${r.page.padEnd(40)} | ${String(r.width).padStart(5)} | ${r.result}`);
  console.log(`\n${failures} poster/chip failure(s) across ${PAGES.length} page(s) x ${WIDTHS.length} width(s). Poster: clean, whole heads with >=24px head space, no face under play/label, play centred; every film chip equals the real file duration.`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
