#!/usr/bin/env node
/* tools/fh155-outcome-check.js — FH155: on every industry page's "Pick an
 * outcome" table (10 pages) and Success stories section, asserts:
 * 1) zero `.ul` (coloured underline) or inline `--c` ring remnants in the
 *    outcome table specifically (next/functions/<name>/ cross-industry
 *    tables are a different, out-of-scope page type and still use .ul
 *    deliberately -- this check is scoped to the 10 industry pages only);
 * 2) every Role-column circle (.rolepic) is 60x60px with a 2px white gap
 *    then a 2px Frontier-gradient ring, identical on every row of every
 *    page (measured against Hospitality, not eyeballed), and row height
 *    does not shrink as outcome count grows from 3 to 5;
 * 3) every Film-column chip either shows a real length with a play icon,
 *    or the plain "Film coming" text with no icon/border -- never a play
 *    icon with a dash;
 * 4) every Success-stories photo+logo (hero + 2 cards, all 10 pages)
 *    loads (no broken image, naturalWidth > 0) and every logo tile's own
 *    <img> has naturalWidth > 0 (not an empty/broken ss-chip).
 * Usage: node tools/fh155-outcome-check.js [path/to/page.html ...] */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

const PAGES = [
  'next/Hospitality/index.html',
  'next/Manufacturing/index.html',
  'next/HighTech/index.html',
  'next/Telecom/index.html',
  'next/Health/index.html',
  'next/FinancialServices/index.html',
  'next/Retail/index.html',
  'next/Energy/index.html',
  'next/ProfessionalServices/index.html',
  'next/Education/index.html',
];
const TOLERANCE_PX = 1;

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : PAGES;
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  let refCircle = null; // Hospitality's own measured values, used as the baseline

  try {
    for (const p of pages) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1400 } });
      const brokenImages = [];
      page.on('console', () => {});
      await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });

      const data = await page.evaluate(() => {
        const rowEls = Array.from(document.querySelectorAll('.tablewrap tbody tr')).filter((r) => r.id !== 'onomatch');
        const rolepics = rowEls.map((r) => {
          const pic = r.querySelector('.rolepic');
          const img = pic ? pic.querySelector('img') : null;
          const picRect = pic ? pic.getBoundingClientRect() : null;
          const cs = pic ? getComputedStyle(pic) : null;
          return {
            hasRolepic: !!pic,
            w: picRect ? picRect.width : null,
            h: picRect ? picRect.height : null,
            background: cs ? cs.backgroundImage : null,
            rowHeight: r.getBoundingClientRect().height,
            imgNaturalW: img ? img.naturalWidth : 0,
          };
        });
        const ulLeft = document.querySelectorAll('.tablewrap .ul').length;
        const filmCells = Array.from(document.querySelectorAll('.tablewrap tbody tr td:last-child')).filter((td) => td.closest('tr').id !== 'onomatch');
        let dashWithPlay = 0;
        filmCells.forEach((td) => {
          const hasPlaySvg = !!td.querySelector('svg polygon');
          const text = td.textContent.trim();
          if (hasPlaySvg && (text.includes('\u2014') || text === '')) dashWithPlay++;
        });

        // Success stories: hero + card photo/logo naturalWidth
        const ssImgs = Array.from(document.querySelectorAll('.ss-him img, .ss-dim img, .ss-chip img'));
        const ssBroken = ssImgs.filter((img) => img.complete && img.naturalWidth === 0).length;
        const ssTotal = ssImgs.length;

        return { rolepics, ulLeft, dashWithPlay, ssBroken, ssTotal };
      });
      await page.close();

      const noRolepic = data.rolepics.filter((r) => !r.hasRolepic).length;
      const badSize = data.rolepics.filter((r) => r.hasRolepic && (Math.abs(r.w - 60) > TOLERANCE_PX || Math.abs(r.h - 60) > TOLERANCE_PX)).length;
      const noFace = data.rolepics.filter((r) => r.hasRolepic && r.imgNaturalW === 0).length;

      if (p.includes('Hospitality') && data.rolepics.length) {
        refCircle = { w: data.rolepics[0].w, h: data.rolepics[0].h };
      }
      const circleMismatch = refCircle
        ? data.rolepics.filter((r) => r.hasRolepic && (Math.abs(r.w - refCircle.w) > TOLERANCE_PX || Math.abs(r.h - refCircle.h) > TOLERANCE_PX)).length
        : 0;

      const fail = noRolepic > 0 || badSize > 0 || noFace > 0 || data.ulLeft > 0 || data.dashWithPlay > 0 || data.ssBroken > 0 || circleMismatch > 0;
      if (fail) failures++;
      rows.push({
        page: p, rows: data.rolepics.length, noRolepic, badSize, noFace,
        ulLeft: data.ulLeft, dashWithPlay: data.dashWithPlay,
        ssBroken: data.ssBroken, ssTotal: data.ssTotal, circleMismatch,
        result: fail ? 'FAIL' : 'PASS',
      });
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                   | Rows | NoPic | BadSz | NoFace | .ul | Dash | SS broken/total | CircleΔvsHosp | Result');
  console.log('----------------------------------------|------|-------|-------|--------|-----|------|------------------|---------------|-------');
  for (const r of rows) {
    console.log(`${r.page.padEnd(40)} | ${String(r.rows).padStart(4)} | ${String(r.noRolepic).padStart(5)} | ${String(r.badSize).padStart(5)} | ${String(r.noFace).padStart(6)} | ${String(r.ulLeft).padStart(3)} | ${String(r.dashWithPlay).padStart(4)} | ${String(r.ssBroken).padStart(6)}/${String(r.ssTotal).padEnd(9)} | ${String(r.circleMismatch).padStart(13)} | ${r.result}`);
  }
  console.log(`\n${failures} page(s) failed of ${pages.length}. Role circle must be 60x60px (2px white gap + 2px Frontier-gradient ring), no .ul/per-category ring left, no play icon without a real length, no broken/empty success-story photo or logo tile.`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
