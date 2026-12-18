#!/usr/bin/env node
/* tools/fh144-hero-wide-check.js — FH144: asserts every Hub page hero that
 * uses the .hero/.phwrap/.in layout keeps its text column aligned to the
 * page's shared column (not centred mid-screen over the photo), its
 * headline clear of the photo, its Copilot · Cowork pane (where present)
 * fully over the photo, and no page-level horizontal scroll, at seven
 * widths: 1280, 1366, 1440, 1536, 1680, 1920, 2560. FH143 only checked
 * 1366/1440/1536, so the wide-screen break (bug first seen at ~1870px)
 * was never caught — this is the check that would have caught it.
 * Usage: node tools/fh144-hero-wide-check.js [path/to/page.html ...] */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

// Every landing page whose hero uses the shared .hero/.phwrap/.in layout
// (found by grepping the repo for ".phwrap" — FH144 scope note: Outcomes
// detail pages also use this hero and are not included here; this check
// is scoped to landing-page heroes per the FH144 prompt).
const PAGES = [
  'Intelligent_Business_Process_Hub/index.html',
  'Intelligent_Business_Process_Hub/Hospitality/index.html',
  'Intelligent_Business_Process_Hub/AEC/index.html',
  'Intelligent_Business_Process_Hub/Education/index.html',
  'Intelligent_Business_Process_Hub/Energy/index.html',
  'Intelligent_Business_Process_Hub/FinancialServices/index.html',
  'Intelligent_Business_Process_Hub/Government/index.html',
  'Intelligent_Business_Process_Hub/Health/index.html',
  'Intelligent_Business_Process_Hub/HighTech/index.html',
  'Intelligent_Business_Process_Hub/LegalServices/index.html',
  'Intelligent_Business_Process_Hub/Manufacturing/index.html',
  'Intelligent_Business_Process_Hub/Mobility/index.html',
  'Intelligent_Business_Process_Hub/ProfessionalServices/index.html',
  'Intelligent_Business_Process_Hub/Retail/index.html',
  'Intelligent_Business_Process_Hub/Telecom/index.html',
];
const WIDTHS = [1280, 1366, 1440, 1536, 1680, 1920, 2560];
const TOLERANCE_PX = 1.5; // sub-pixel layout rounding
const SCROLL_TOLERANCE_PX = 15; // matches tools/overlap-check.js's own threshold

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : PAGES;
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  try {
    for (const p of pages) {
      for (const w of WIDTHS) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        const data = await page.evaluate(() => {
          // FH144: compute the column's own left edge from the page's own
          // --page-max/--page-pad tokens (outer-margin + page-pad) rather
          // than reading a sibling element's bounding box — a sibling's
          // rect.left is its padding-box outer edge, not where its content
          // (and therefore the hero text) actually starts, which is 28px
          // off and produced false failures on every untouched page.
          const rootStyle = getComputedStyle(document.documentElement);
          const pageMax = parseFloat(rootStyle.getPropertyValue('--page-max')) || 1240;
          const pagePad = parseFloat(rootStyle.getPropertyValue('--page-pad')) || 28;
          const outerMargin = Math.max(0, (window.innerWidth - pageMax) / 2);
          const columnLeft = outerMargin + pagePad;
          const h1 = document.querySelector('.hero h1, #hero h1');
          const h1Rect = h1 ? h1.getBoundingClientRect() : null;
          const phwrap = document.querySelector('.hero .phwrap');
          const phwrapRect = phwrap ? phwrap.getBoundingClientRect() : null;
          const pane = document.querySelector('.hero .cwpane');
          const paneRect = pane ? pane.getBoundingClientRect() : null;
          const scrollW = document.documentElement.scrollWidth;
          const viewW = window.innerWidth;
          return {
            columnLeft,
            h1Left: h1Rect ? h1Rect.left : null,
            h1Right: h1Rect ? h1Rect.right : null,
            photoLeft: phwrapRect ? phwrapRect.left : null,
            photoRight: phwrapRect ? phwrapRect.right : null,
            paneLeft: paneRect ? paneRect.left : null,
            paneRight: paneRect ? paneRect.right : null,
            paneTop: paneRect ? paneRect.top : null,
            paneBottom: paneRect ? paneRect.bottom : null,
            hasPane: !!pane,
            scrollW,
            viewW,
          };
        });
        await page.close();

        const columnPass = data.columnLeft != null && data.h1Left != null
          ? Math.abs(data.h1Left - data.columnLeft) <= TOLERANCE_PX : null;
        const clearPass = data.h1Right != null && data.photoLeft != null
          ? data.h1Right <= data.photoLeft + TOLERANCE_PX : null;
        const panePass = data.hasPane
          ? (data.paneLeft >= data.photoLeft - TOLERANCE_PX && data.paneRight <= data.photoRight + TOLERANCE_PX)
          : null;
        const scrollPass = data.scrollW <= data.viewW + SCROLL_TOLERANCE_PX;

        const checksThisRow = [columnPass, clearPass, panePass, scrollPass].filter((v) => v !== null);
        const rowFails = checksThisRow.some((v) => v === false);
        if (rowFails) failures++;

        rows.push({
          page: p, width: w,
          columnGap: data.columnLeft != null && data.h1Left != null ? Math.round(data.h1Left - data.columnLeft) : null,
          headroom: data.h1Right != null && data.photoLeft != null ? Math.round(data.photoLeft - data.h1Right) : null,
          hasPane: data.hasPane, panePass,
          scrollW: data.scrollW, viewW: data.viewW, scrollPass,
          columnPass, clearPass,
        });
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                                          | Width | ColumnΔ | Headroom | Pane  | ScrollW | Result');
  console.log('----------------------------------------------------------------|-------|---------|----------|-------|---------|-------');
  for (const r of rows) {
    const fail = r.columnPass === false || r.clearPass === false || r.panePass === false || !r.scrollPass;
    const paneCell = r.hasPane ? (r.panePass ? 'PASS' : 'FAIL') : 'n/a';
    console.log(`${r.page.padEnd(62)} | ${String(r.width).padStart(5)} | ${String(r.columnGap).padStart(7)} | ${String(r.headroom).padStart(8)} | ${paneCell.padEnd(5)} | ${String(r.scrollW).padStart(7)} | ${fail ? 'FAIL' : 'PASS'}`);
  }
  console.log(`\n${failures} hero-wide-screen failure(s) across ${pages.length} page(s) x ${WIDTHS.length} width(s). ColumnΔ must be 0 (headline left edge = column left edge); Headroom must be >=0 (headline clear of photo).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
