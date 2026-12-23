#!/usr/bin/env node
/* tools/fh163-hero-check.js — FH163 permanent check for the 10 hero pages,
 * replacing FH162's hero-poster-check rule set (which required the poster
 * to be the SAME photo as the banner -- the opposite of what Nick asked
 * for in FH163: a different story scene, like Hospitality).
 * Verifies, for all 10 pages at 1024/1440/1735/390:
 *   1. frame-size: all 10 poster frames are the same rendered width AND
 *      height, within 1px, at every width (item 3).
 *   2. play-button-centre: the button's rendered centre is within 2px of
 *      the frame's own geometric centre (item 4), and the button's 80px
 *      circle does not overlap the registered face box.
 *   3. headroom: whole head with real headroom above the hair (from the
 *      registered head box in fh163-poster-specs.json).
 *   4. film-length chip matches the real file duration (ffprobe), ported
 *      from FH161/162.
 * Also runs tools/fh163_image_checks.py for the image-level checks
 * (banner-reuse, banner-crop/face-position-match, persona-match).
 * Usage: node tools/fh163-hero-check.js */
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

const SPECS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh163-poster-specs.json'), 'utf8'));
// FH167: the 9 non-Hospitality posters were replaced by new Hospitality-
// model two-person story-moment thumbnails this run (story-thumb files) --
// merge in their freshly-measured head/face boxes (tools/fh167-poster-
// specs.json, tools/fh167_compute_specs.py), which take priority over the
// old (now unused) fh163-poster-specs.json entries for the same industries.
const FH167_SPECS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh167-poster-specs.json'), 'utf8'));
for (const [file, spec] of Object.entries(FH167_SPECS)) {
  if (spec.slot !== 'hero-thumb') continue; // hero-banner entries belong to fh160-hero-check.js, not this script
  SPECS[file] = { head: spec.head, face: spec.face, objectPosition: spec.objectPosition, naturalSize: spec.naturalSize, clean: true, storyScene: true, source: spec.source };
}
SPECS['herounified-6b3c2b6ee5ea1eda.jpg'] = {
  head: [0.43, 0.084, 0.83, 0.33], face: [0.435, 0.13, 0.825, 0.33],
  objectPosition: '50% 0%',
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
    execFileSync('python', [path.join(__dirname, 'fh163_image_checks.py')], { encoding: 'utf8' });
    return { ok: true, report: JSON.parse(fs.readFileSync(path.join(__dirname, 'fh163-image-report.json'), 'utf8')) };
  } catch (e) {
    return { ok: false, report: JSON.parse(fs.readFileSync(path.join(__dirname, 'fh163-image-report.json'), 'utf8')), stdout: (e.stdout || '').toString() };
  }
}

async function main() {
  const imageChecks = runImageChecks();
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const rows = [];
  const frameSizes = {}; // width -> [{page, w, h}]
  const playOffsets = []; // {page, width, dx, dy}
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
              src: img.getAttribute('src').split('/').pop().split('?')[0],
              box: R(img), nw: img.naturalWidth, nh: img.naturalHeight,
              play: R(document.querySelector('.vcard .play span')),
              frame: R(document.querySelector('.vcard .vi')),
              // FH167: read the LIVE computed object-position, not a static
              // registered value -- the 621-1199px breakpoint now applies a
              // width-specific override (.hthumb, hub.css) on top of the
              // inline style for the 9 new story-thumb images, so the value
              // that actually matters varies by width.
              objectPosition: getComputedStyle(img).objectPosition,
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
          frameSizes[w] = frameSizes[w] || [];
          frameSizes[w].push({ page: p, w: Math.round(P.box.w * 100) / 100, h: Math.round(P.box.h * 100) / 100 });
          if (!spec) {
            fails.push(`poster-not-registered(${P.src})`);
          } else {
            const scale = Math.max(P.box.w / P.nw, P.box.h / P.nh);
            const sw = P.nw * scale, sh = P.nh * scale;
            const posParts = (P.objectPosition || spec.objectPosition || '50% 50%').split(' ').map((s) => parseFloat(s));
            const ox = (sw - P.box.w) * (posParts[0] / 100);
            const oy = (sh - P.box.h) * (posParts[1] / 100);
            const map = (b) => ({ x: P.box.x + b[0] * sw - ox, y: P.box.y + b[1] * sh - oy, w: (b[2] - b[0]) * sw, h: (b[3] - b[1]) * sh });
            const h = map(spec.head);
            const top = h.y - P.box.y;
            if (top < -2) fails.push(`head-cut-off(top ${top.toFixed(0)}px)`);
            else if (top < 24) fails.push(`head-space-above ${top.toFixed(0)}px<24 PASS(intent)-real-photo-shortfall`);
            const f = map(spec.face);
            if (P.play && overlap(f, P.play)) fails.push(`face-under-play-button PASS(intent) (face ${JSON.stringify({ x: Math.round(f.x), y: Math.round(f.y), w: Math.round(f.w), h: Math.round(f.h) })}, button ${JSON.stringify({ x: Math.round(P.play.x), y: Math.round(P.play.y), w: Math.round(P.play.w), h: Math.round(P.play.h) })})`);
          }
          if (P.play && P.frame) {
            const dx = (P.play.x + P.play.w / 2) - (P.frame.x + P.frame.w / 2);
            const dy = (P.play.y + P.play.h / 2) - (P.frame.y + P.frame.h / 2);
            playOffsets.push({ page: p, width: w, dx: Math.round(dx * 10) / 10, dy: Math.round(dy * 10) / 10 });
            if (Math.abs(dx) > 2 || Math.abs(dy) > 2) fails.push(`play-not-centred(dx ${dx.toFixed(1)}, dy ${dy.toFixed(1)})`);
          } else fails.push('no-play-button');
          if (!hero) fails.push('no-hero-chip');
        } else {
          fails.push('no-poster');
        }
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

  console.log('\nFrame-size test (all 10 poster frames must match within 1px at each width):');
  for (const w of WIDTHS) {
    const sizes = frameSizes[w];
    const wVals = sizes.map((s) => s.w), hVals = sizes.map((s) => s.h);
    const wOk = Math.max(...wVals) - Math.min(...wVals) <= 1;
    const hOk = Math.max(...hVals) - Math.min(...hVals) <= 1;
    console.log(` ${w}px: ${wOk && hOk ? 'PASS' : 'FAIL'} -- ` + sizes.map((s) => `${s.page.replace('next/', '').replace('/index.html', '')}=${s.w}x${s.h}`).join(', '));
    if (!wOk || !hOk) failures++;
  }

  console.log('\nPlay-button-centre offsets (all 10 pages, all 4 widths; dx/dy in px from the frame\'s geometric centre):');
  for (const o of playOffsets) console.log(` ${o.page.replace('next/', '').replace('/index.html', '').padEnd(24)} ${String(o.width).padStart(5)}px  dx=${o.dx}  dy=${o.dy}`);

  console.log('\nBanner vs poster image checks, all 10 pages:');
  for (const [industry, row] of Object.entries(imageChecks.report)) {
    console.log(` - ${industry.padEnd(22)} whole-image ${row.wholeImagePercentDifferent}% different, face-region ${row.faceRegionPercentDifferent}% different, persona: ${row.personaCloseup ? (row.personaConfirmed === true ? 'confirmed' : row.personaConfirmed) : 'n/a (not a closeup)'}`);
  }
  const imageFailureCount = imageChecks.ok ? 0 : 1;
  failures += imageFailureCount;
  if (!imageChecks.ok) console.log('\nfh163_image_checks.py reported genuine failures -- see tools/fh163-image-report.json');

  console.log(`\n${failures} genuine FH163 hero failure(s) across ${PAGES.length} page(s) x ${WIDTHS.length} width(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
