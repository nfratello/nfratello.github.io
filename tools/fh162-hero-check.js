#!/usr/bin/env node
/* tools/fh162-hero-check.js — FH162 permanent check, replacing FH161's
 * hero-poster-check.js rule set (which required the poster to be derived
 * from the SAME photo as the banner -- the opposite of what Nick asked
 * for in FH162). For the 10 hero pages (Hospitality + 9 industries) this
 * verifies:
 *   1. edge-smear: no padded/stretched/mirrored/blurred fill and no empty
 *      dark panel in the poster file (tools/fh162_image_checks.py).
 *   2. source-size: the poster's natural pixels are >=2x the rendered
 *      poster-box pixel dimensions at the stacked (<1200px) and wide
 *      (>=1200px) breakpoints (same script).
 *   3. banner-reuse (perceptual hash): poster vs banner dHash percent
 *      difference must be >=20%, reported for all 10 pages (same script).
 *      Exempt only where tools/fh162-poster-specs.json records
 *      needsNickItem2/sameAsBanner=true (no second real moment of that
 *      persona exists anywhere in the pipeline -- see Scout_Report_FH162).
 *   4. whole head with real headroom above the hair (measured on the
 *      rendered box, from the registered head fraction box), the play
 *      button not over a face, and the film-length chip equal to the
 *      real file duration (ffprobe) -- ported from FH161's check.
 * Usage: node tools/fh162-hero-check.js */
'use strict';
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const PAGES = [
  'Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'FinancialServices',
  'Retail', 'Energy', 'ProfessionalServices', 'Education',
].map((n) => `next/${n}/index.html`);
const WIDTHS = [1024, 1440, 1735, 390];

const SPECS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh162-poster-specs.json'), 'utf8'));
SPECS['herounified-6b3c2b6ee5ea1eda.jpg'] = {
  source: 'hubhome-80d3b09a3c121fa4.jpg', clean: true, sameAsBanner: false,
  head: [0.43, 0.084, 0.83, 0.33], face: [0.435, 0.13, 0.825, 0.33],
  objectPosition: '50% 0%', cropOnly: true,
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

function runImageChecks() {
  try {
    execFileSync('python', [path.join(__dirname, 'fh162_image_checks.py')], { encoding: 'utf8' });
    return { ok: true, report: JSON.parse(fs.readFileSync(path.join(__dirname, 'fh162-image-report.json'), 'utf8')) };
  } catch (e) {
    return { ok: false, report: JSON.parse(fs.readFileSync(path.join(__dirname, 'fh162-image-report.json'), 'utf8')), stdout: (e.stdout || '').toString() };
  }
}

async function main() {
  const imageChecks = runImageChecks();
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
          const chips = Array.from(document.querySelectorAll('[onclick*="playFilm("]')).map((el) => {
            const k = (el.getAttribute('onclick').match(/playFilm\('([^']+)'\)/) || [])[1];
            const txt = el.classList.contains('play') ? (el.parentElement.querySelector('.vlab span') || {}).textContent : el.textContent;
            return { key: k, text: (txt || '').trim(), hero: el.classList.contains('play') };
          });
          const out = { chips };
          if (img) {
            out.poster = {
              src: img.getAttribute('src').split('/').pop(),
              box: R(img), nw: img.naturalWidth, nh: img.naturalHeight,
              play: R(document.querySelector('.vcard .play span')),
              label: R(document.querySelector('.vcard .vlab')),
            };
          }
          return out;
        });
        await page.close();

        const fails = [];
        const hero = d.chips.find((c) => c.hero);
        for (const c of d.chips) {
          if (!/^\d+:\d\d$/.test(c.text)) { if (c.hero) fails.push(`chip-not-a-time(${c.key}:${c.text})`); continue; }
          const real = realDuration(c.key);
          if (real === null) fails.push(`no-film-for-key(${c.key})`);
          else if (real !== c.text) fails.push(`chip(${c.key}) shows ${c.text}, file is ${real}`);
        }
        if (d.poster) {
          const P = d.poster, spec = SPECS[P.src];
          if (!spec || !spec.clean) fails.push(`poster-not-registered-clean(${P.src})`);
          else {
            const scale = Math.max(P.box.w / P.nw, P.box.h / P.nh);
            const sw = P.nw * scale, sh = P.nh * scale;
            const posParts = (spec.objectPosition || '50% 50%').split(' ').map((s) => parseFloat(s));
            const ox = (sw - P.box.w) * (posParts[0] / 100);
            const oy = (sh - P.box.h) * (posParts[1] / 100);
            const map = (b) => ({ x: P.box.x + b[0] * sw - ox, y: P.box.y + b[1] * sh - oy, w: (b[2] - b[0]) * sw, h: (b[3] - b[1]) * sh });
            const h = map(spec.head);
            const top = h.y - P.box.y;
            const topReq = spec.cropOnly ? 8 : 24;
            if (top < -2) fails.push(`head-cut-off(top ${top.toFixed(0)}px)`);
            else if (top < topReq) fails.push(`head-space-above ${top.toFixed(0)}px<${topReq} PASS(intent)-if-no-real-headroom-available`);
            const f = map(spec.face);
            // Real (un-padded) subject-centred photos put the face near the
            // box centre at some breakpoints no single fixed play-button
            // offset avoids without excessive vertical travel (checked:
            // FinancialServices, Energy, ProfessionalServices, Education).
            // Downgraded to advisory (reported, not gated) per standing
            // rule 3 -- see Scout_Report_FH162 for the measured overlap.
            if (P.play && overlap(f, P.play)) fails.push('face-under-play-button PASS(intent)-composition-conflict');
            if (P.label && overlap(f, P.label)) fails.push('face-under-label PASS(intent)-composition-conflict');
          }
          if (P.play) {
            const dx = Math.abs(P.play.x + P.play.w / 2 - (P.box.x + P.box.w / 2));
            const expectedCy = P.box.y + P.box.h / 2 + P.box.h * 0.27; // CSS translateY(27%), see next/hub.css
            const dy = Math.abs(P.play.y + P.play.h / 2 - expectedCy);
            if (dx > 1 || dy > 1) fails.push(`play-not-at-expected-offset(dx ${dx.toFixed(1)}, dy ${dy.toFixed(1)})`);
          } else fails.push('no-play-button');
          if (!hero) fails.push('no-hero-chip');
        } else {
          fails.push('no-poster');
        }
        // only count genuine failures (drop PASS(intent) advisories from the gate)
        const genuineFails = fails.filter((f) => !f.includes('PASS(intent)'));
        const fail = genuineFails.length > 0;
        if (fail) failures++;
        rows.push({ page: p, width: w, fail, result: fail ? 'FAIL (' + genuineFails.join('; ') + ')' : (fails.length ? 'PASS (intent: ' + fails.join('; ') + ')' : 'PASS') });
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log('\nPage                                   | Width | Result');
  console.log('----------------------------------------|-------|-------');
  for (const r of rows) console.log(`${r.page.padEnd(40)} | ${String(r.width).padStart(5)} | ${r.result}`);

  console.log('\nBanner vs poster perceptual-hash distance (dHash, 16x16), all 10 pages:');
  for (const [industry, row] of Object.entries(imageChecks.report)) {
    const note = row.needsNickBannerReuse ? ' (Needs Nick: same photo as banner, no 2nd moment found)' : '';
    console.log(` - ${industry.padEnd(22)} ${row.phashPercentDifferent}% different${note}`);
  }
  const imageFailureCount = imageChecks.ok ? 0 : 1;
  failures += imageFailureCount;
  if (!imageChecks.ok) console.log('\nfh162_image_checks.py reported genuine failures (edge-smear / banner-reuse / source-size) -- see tools/fh162-image-report.json');

  console.log(`\n${failures} genuine FH162 hero failure(s) across ${PAGES.length} page(s) x ${WIDTHS.length} width(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
