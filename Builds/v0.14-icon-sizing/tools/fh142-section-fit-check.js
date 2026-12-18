#!/usr/bin/env node
/* tools/fh142-section-fit-check.js — FH142: asserts every top-level section
 * on the Hospitality landing page fits inside the visible area (viewport
 * height minus the sticky header) at three common laptop sizes, so a
 * visitor sees each section whole without extra scrolling once it is in
 * view. Advisory on #outcomes/#night/#stories/#products at the tightest
 * size (1366x657) only (content-heavy sections still being trimmed); hard
 * failure at the two larger sizes and for every other section everywhere.
 * Usage: node tools/fh142-section-fit-check.js [path/to/page.html ...] */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

const PAGES = ['Intelligent_Business_Process_Hub/Hospitality/index.html'];
const SIZES = [
  { w: 1366, h: 657, label: '1366x657 (14in laptop)' },
  { w: 1536, h: 730, label: '1536x730 (15in laptop @125%)' },
  { w: 1440, h: 790, label: '1440x790 (13in laptop)' },
];
// At the tightest size only, these content-heavy sections are allowed to
// still be over budget while they are trimmed further (tracked, not hidden).
const ADVISORY_AT_TIGHTEST = new Set(['outcomes', 'night', 'products', 'stories']);

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : PAGES;
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  let hardFailures = 0;
  try {
    for (const p of pages) {
      for (const sz of SIZES) {
        const page = await browser.newPage({ viewport: { width: sz.w, height: sz.h } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        const data = await page.evaluate(() => {
          const header = document.querySelector('header.gh');
          const headerH = header ? header.getBoundingClientRect().height : 0;
          const sections = Array.from(document.querySelectorAll('main section[id]')).map((s) => ({
            id: s.id,
            height: s.getBoundingClientRect().height,
          }));
          return { headerH, sections };
        });
        await page.close();
        const budget = sz.h - data.headerH;
        for (const s of data.sections) {
          const over = s.height - budget;
          const fits = over <= 0.5;
          rows.push({ page: p, size: sz.label, id: s.id, height: Math.round(s.height), budget: Math.round(budget), fits, over: Math.round(over) });
          if (!fits) {
            const isTightest = sz.w === 1366 && sz.h === 657;
            if (!(isTightest && ADVISORY_AT_TIGHTEST.has(s.id))) hardFailures++;
          }
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                             | Size                        | Section     | Height | Budget | Fit');
  console.log('--------------------------------------------------|------------------------------|--------------|--------|--------|----');
  for (const r of rows) {
    const isTightest = r.size.startsWith('1366');
    const advisory = isTightest && ADVISORY_AT_TIGHTEST.has(r.id) && !r.fits;
    const mark = r.fits ? 'FIT' : (advisory ? `OVER ${r.over}px (advisory)` : `OVER ${r.over}px`);
    console.log(`${r.page.padEnd(50)} | ${r.size.padEnd(28)} | #${r.id.padEnd(11)} | ${String(r.height).padStart(6)} | ${String(r.budget).padStart(6)} | ${mark}`);
  }
  console.log(`\n${hardFailures} hard section-fit failure(s) (excludes the tightest-size advisory sections while they are still being trimmed).`);
  process.exit(hardFailures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
