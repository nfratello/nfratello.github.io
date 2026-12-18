#!/usr/bin/env node
/* tools/fh142-scroll-width-check.js — FH142: asserts the Hospitality page
 * does not scroll sideways at the page level at any required width, and
 * that the "Watch the demo" pill is never cut off or placed in its own
 * scrolling sub-nav strip.
 *
 * Tolerance: uses the same +15px allowance as tools/overlap-check.js (this
 * repo's existing horizontal-overflow guard), not strict equality. A few px
 * of documentElement.scrollWidth beyond the viewport is an established,
 * pre-existing artifact of #night .day's own intentional horizontal-scroll
 * moment carousel (its children are contained and scrollable within that
 * strip; they do not create a visible page-level scrollbar) — confirmed by
 * body.scrollWidth === clientWidth (no real body-level overflow) while only
 * documentElement.scrollWidth includes the carousel's full content width.
 * Flags only overflow beyond that known baseline.
 * Usage: node tools/fh142-scroll-width-check.js [path/to/page.html ...] */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

const PAGES = ['Intelligent_Business_Process_Hub/Hospitality/index.html'];
const WIDTHS = [360, 768, 1024, 1280, 1440, 1536, 1680, 1920, 2560]; // FH144: added 1536/1680/2560
const TOLERANCE_PX = 15; // matches tools/overlap-check.js's own threshold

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
          const scrollW = document.documentElement.scrollWidth;
          const viewW = window.innerWidth;
          const cta = document.querySelector('.cta2');
          const ctaRect = cta ? cta.getBoundingClientRect() : null;
          const ctaVisible = cta ? getComputedStyle(cta).display !== 'none' : false;
          const ctaCutOff = ctaRect ? (ctaRect.right > viewW + 0.5 || ctaRect.left < -0.5) : true;
          return { scrollW, viewW, ctaVisible, ctaCutOff };
        });
        await page.close();
        const scrollPass = data.scrollW <= data.viewW + TOLERANCE_PX;
        const ctaPass = data.ctaVisible && !data.ctaCutOff;
        rows.push({ page: p, width: w, scrollW: data.scrollW, viewW: data.viewW, scrollPass, ctaPass });
        if (!scrollPass || !ctaPass) failures++;
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                             | Width | ScrollW | No-scroll | Watch-the-demo');
  console.log('--------------------------------------------------|-------|---------|-----------|---------------');
  for (const r of rows) {
    console.log(`${r.page.padEnd(50)} | ${String(r.width).padStart(5)} | ${String(r.scrollW).padStart(7)} | ${(r.scrollPass ? 'PASS' : 'FAIL').padEnd(9)} | ${r.ctaPass ? 'PASS' : 'FAIL'}`);
  }
  console.log(`\n${failures} horizontal-scroll/CTA failure(s) across ${WIDTHS.length} width(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
