#!/usr/bin/env node
/* tools/fh161_shots.js — hero/logo-wall screenshots for FH161 before/after.
 * Usage: node tools/fh161_shots.js <tag> <outdir> [width] [pageNames...] */
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const ALL = ['Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'FinancialServices', 'Retail', 'Energy', 'ProfessionalServices', 'Education', 'Salesforce', 'Activate'];

async function main() {
  const [tag, outdir, w, ...names] = process.argv.slice(2);
  const width = parseInt(w || '1024', 10);
  const list = names.length ? names : ALL;
  fs.mkdirSync(outdir, { recursive: true });
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  try {
    for (const n of list) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(`http://127.0.0.1:${port}/next/${n}/index.html`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(300);
      const hd = await page.$('.hd');
      const file = path.join(outdir, `FH161_${tag}_${n}_${width}.png`);
      if (n === 'Salesforce' || n === 'Activate') await page.screenshot({ path: file, clip: { x: 0, y: 0, width, height: n === 'Salesforce' ? 1300 : 1000 } });
      else if (hd) await hd.screenshot({ path: file });
      else await page.screenshot({ path: file });
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
