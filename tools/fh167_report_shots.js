// tools/fh167_report_shots.js — FH167 report assets: screenshot all 10 live
// hero pages at 1735px (full hero section) and 390px, cache-busted, then
// build FH167_heroes_1735.jpg / FH167_heroes_390.jpg (10 heroes, 2x5 grid,
// right-half crop matching the mockup's own "All 10 side by side" page) and
// a side-by-side of each live hero next to its mockup page.
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const PAGES = [
  ['Hospitality', 'Hospitality'],
  ['Manufacturing', 'Manufacturing'],
  ['HighTech', 'High Tech'],
  ['Telecom', 'Telecom'],
  ['Health', 'Health'],
  ['FinancialServices', 'Financial Services'],
  ['Retail', 'Retail'],
  ['Energy', 'Energy'],
  ['ProfessionalServices', 'Professional Services'],
  ['Education', 'Education'],
];

async function main() {
  const outDir = process.argv[2] || path.join(REPO_ROOT, 'tools', 'fh167_shots');
  fs.mkdirSync(outDir, { recursive: true });
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const cb = Date.now();
  for (const [slug] of PAGES) {
    for (const w of [1735, 390]) {
      const page = await browser.newPage({ viewport: { width: w, height: w === 1735 ? 620 : 1550 } });
      await page.goto(`http://127.0.0.1:${port}/next/${slug}/index.html?cb=${cb}`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(150);
      const clipH = w === 1735 ? await page.evaluate(() => document.querySelector('.hd').getBoundingClientRect().bottom) : 1550;
      await page.screenshot({ path: path.join(outDir, `${slug}_${w}.png`), clip: { x: 0, y: 0, width: w, height: Math.min(clipH, w === 1735 ? 620 : 1550) } });
      await page.close();
      console.log(`shot ${slug} @ ${w}px`);
    }
  }
  await browser.close();
  server.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
