#!/usr/bin/env node
/* tools/fh154-hero-overlap-check.js — FH154: on every industry hero (the
 * Hospitality-derived next/<Industry>/ pages), asserts the floating film
 * card (.vcard) never visually intersects the product strip (.irow), the
 * hero buttons ("Pick an outcome" / "Try the demo"), or the headline, at
 * any width from 360 to 2560. Root cause this exists to catch: the hero's
 * 3-column grid held a fixed 420px card column all the way down to 900px,
 * so the text column's own .irow (width:max-content, no wrap) ran out of
 * room and visually overflowed UNDER the card between ~901px and ~1180px
 * on every industry -- invisible to any per-page spot check, only caught
 * by sweeping every width. Pages with no film card (State/Local &
 * Education has none) are skipped, not failed.
 * Usage: node tools/fh154-hero-overlap-check.js [path/to/page.html ...] */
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
const WIDTHS = [360, 768, 901, 1000, 1024, 1100, 1180, 1200, 1250, 1366, 1440, 1536, 1920, 2560];
const SCROLL_TOLERANCE_PX = 15; // matches tools/overlap-check.js's own threshold

function rectsOverlap(a, b) {
  if (!a || !b) return false;
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return ox > 0 && oy > 0;
}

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
          function rect(sel) {
            const el = document.querySelector(sel);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, w: r.width, h: r.height };
          }
          const buttons = document.querySelectorAll('.hdgrid .chip');
          let btnBox = null;
          if (buttons.length) {
            let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
            buttons.forEach((b) => {
              const r = b.getBoundingClientRect();
              minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
              maxX = Math.max(maxX, r.x + r.width); maxY = Math.max(maxY, r.y + r.height);
            });
            btnBox = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
          }
          return {
            vcard: rect('.vcard'),
            irow: rect('.hdgrid .irow'),
            headline: rect('.hdgrid h1'),
            buttons: btnBox,
            scrollW: document.documentElement.scrollWidth,
            viewW: window.innerWidth,
          };
        });
        await page.close();

        if (!data.vcard) {
          // no film card on this page (e.g. Education) -- nothing to check
          rows.push({ page: p, width: w, result: 'n/a (no film card)', fail: false });
          continue;
        }
        const irowFail = rectsOverlap(data.vcard, data.irow);
        const btnFail = rectsOverlap(data.vcard, data.buttons);
        const headlineFail = rectsOverlap(data.vcard, data.headline);
        const scrollFail = data.scrollW > data.viewW + SCROLL_TOLERANCE_PX;
        const fail = irowFail || btnFail || headlineFail;
        if (fail) failures++;
        rows.push({
          page: p, width: w,
          result: fail ? `FAIL (irow:${irowFail} btn:${btnFail} headline:${headlineFail})` : 'PASS',
          fail, scrollFail,
        });
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                   | Width | Result');
  console.log('----------------------------------------|-------|-------');
  for (const r of rows) {
    console.log(`${r.page.padEnd(40)} | ${String(r.width).padStart(5)} | ${r.result}`);
  }
  console.log(`\n${failures} hero film-card overlap failure(s) across ${pages.length} page(s) x ${WIDTHS.length} width(s). The film card must never intersect the product strip, headline, or buttons.`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
