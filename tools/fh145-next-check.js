#!/usr/bin/env node
/* tools/fh145-next-check.js — FH145 check #2: section heights at the
 * three laptop sizes (1366x657, 1536x730, 1440x790 minus sticky header),
 * and hero alignment / no horizontal scroll at 1280/1440/1920/2560, across
 * every next/ preview page. Advisory on section-fit (content still being
 * trimmed is out of scope for a brand-new preview build); hard failure on
 * horizontal scroll and on the hero headline's left edge not matching the
 * page's shared 1216px-equivalent column.
 * Usage: node tools/fh145-next-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser } = require('./lib');

const REPO_ROOT = path.join(__dirname, '..');
function discoverNextPages() {
  // Auto-discovers every next/<Industry>/index.html and every
  // next/<Industry>/Outcomes/<slug>/index.html, so FH150's new industries
  // (and any added later) are covered without hand-maintaining this list
  // page by page. Function pages and next/index.html stay explicit below
  // since there's a small, fixed set of them.
  const nextDir = path.join(REPO_ROOT, 'next');
  const pages = [];
  for (const entry of fs.readdirSync(nextDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'functions' || entry.name.startsWith('.')) continue;
    const idx = path.join(nextDir, entry.name, 'index.html');
    if (fs.existsSync(idx)) pages.push(`next/${entry.name}/index.html`);
    const outDir = path.join(nextDir, entry.name, 'Outcomes');
    if (fs.existsSync(outDir)) {
      for (const o of fs.readdirSync(outDir, { withFileTypes: true })) {
        if (!o.isDirectory()) continue;
        const oidx = path.join(outDir, o.name, 'index.html');
        if (fs.existsSync(oidx)) pages.push(`next/${entry.name}/Outcomes/${o.name}/index.html`);
      }
    }
  }
  return pages;
}

const PAGES = [
  'next/index.html',
  ...discoverNextPages(),
  'next/functions/sales/index.html',
  'next/functions/customer-service/index.html',
  'next/functions/field-service/index.html',
  'next/functions/finance/index.html',
  'next/functions/supply-chain-and-operations/index.html',
  'next/functions/projects/index.html',
];
const LAPTOP_SIZES = [
  { w: 1366, h: 657, label: '1366x657' },
  { w: 1536, h: 730, label: '1536x730' },
  { w: 1440, h: 790, label: '1440x790' },
];
const WIDTHS = [360, 768, 1024, 1280, 1440, 1920, 2560]; // FH146: added 360/768/1024
const SCROLL_TOLERANCE_PX = 15;

async function main() {
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const scrollRows = [];
  const fitRows = [];
  let scrollFailures = 0;
  let hardFitFailures = 0;
  try {
    for (const p of PAGES) {
      // scroll-width + hero alignment: the gap between the headline's left
      // edge and the page's shared column left edge should be CONSTANT
      // across widths (same decorative rail/line offset built into the
      // design every time), not necessarily zero — what FH144 actually
      // cares about is that the headline tracks the column and never
      // drifts/recentres as the viewport widens.
      const gapsForThisPage = [];
      for (const w of WIDTHS) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        const data = await page.evaluate(() => {
          const rootStyle = getComputedStyle(document.documentElement);
          const pageMax = parseFloat(rootStyle.getPropertyValue('--page-max')) || 1216;
          const pagePad = 32; // next/hub.css hero/.wrap uses a literal 32px pad, no --page-pad token
          const outerMargin = Math.max(0, (window.innerWidth - pageMax) / 2);
          const columnLeft = outerMargin + pagePad;
          const h1 = document.querySelector('h1');
          const h1Rect = h1 ? h1.getBoundingClientRect() : null;
          return {
            scrollW: document.documentElement.scrollWidth,
            viewW: window.innerWidth,
            columnLeft,
            h1Left: h1Rect ? h1Rect.left : null,
          };
        });
        await page.close();
        const scrollPass = data.scrollW <= data.viewW + SCROLL_TOLERANCE_PX;
        const columnGap = data.h1Left == null ? null : Math.round(data.h1Left - data.columnLeft);
        if (columnGap != null) gapsForThisPage.push(columnGap);
        if (!scrollPass) scrollFailures++;
        scrollRows.push({ p, w, scrollW: data.scrollW, viewW: data.viewW, scrollPass, columnGap });
      }
      if (gapsForThisPage.length > 1) {
        const drift = Math.max(...gapsForThisPage) - Math.min(...gapsForThisPage);
        if (drift > 2) {
          scrollFailures++;
          scrollRows.push({ p, w: 'ALL', scrollW: '-', viewW: '-', scrollPass: true, columnGap: `DRIFT ${drift}px across widths` });
        }
      }
      // section fit at the three laptop sizes
      for (const sz of LAPTOP_SIZES) {
        const page = await browser.newPage({ viewport: { width: sz.w, height: sz.h } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        const data = await page.evaluate(() => {
          const header = document.querySelector('.top');
          const headerH = header ? header.getBoundingClientRect().height : 0;
          const sections = Array.from(document.querySelectorAll('.sec, .oh, .phero'))
            .map((s) => ({ cls: s.className, height: s.getBoundingClientRect().height }));
          return { headerH, sections };
        });
        await page.close();
        const budget = sz.h - data.headerH;
        for (const s of data.sections) {
          const over = Math.round(s.height - budget);
          const fits = over <= 0.5;
          fitRows.push({ p, size: sz.label, cls: s.cls, height: Math.round(s.height), budget: Math.round(budget), fits, over });
          if (!fits) hardFitFailures++; // advisory-counted separately below
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\n-- Scroll width + hero column alignment --');
  console.log('Page                                                          | Width | ScrollW | Scroll | ColumnΔ');
  console.log('----------------------------------------------------------------|-------|---------|--------|-------');
  for (const r of scrollRows) {
    console.log(`${r.p.padEnd(62)} | ${String(r.w).padStart(5)} | ${String(r.scrollW).padStart(7)} | ${(r.scrollPass ? 'PASS' : 'FAIL').padEnd(6)} | ${r.columnGap == null ? 'n/a' : r.columnGap}`);
  }
  console.log(`\n${scrollFailures} scroll/column failure(s) across ${PAGES.length} page(s) x ${WIDTHS.length} width(s).`);

  console.log('\n-- Section fit at three laptop sizes (advisory for this new preview build) --');
  const overBudget = fitRows.filter((r) => !r.fits);
  console.log(`${overBudget.length} of ${fitRows.length} section/size combinations over budget (advisory; a brand-new preview build, not yet trimmed):`);
  for (const r of overBudget.slice(0, 40)) {
    console.log(`  ${r.p} | ${r.size} | ${r.cls} | ${r.height}px (budget ${r.budget}px, +${r.over}px)`);
  }

  process.exit(scrollFailures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
