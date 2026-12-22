#!/usr/bin/env node
/* tools/fh159-hero-capture.js — FH159: screenshots each industry page's hero
 * (.hd) at 1440px into <outdir>/<Industry>.png, for the side-by-side sheet
 * (tools/fh159_hero_sheet.py). Usage: node tools/fh159-hero-capture.js <outdir> [Industry ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const ALL = ['Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'FinancialServices', 'Retail', 'Energy', 'ProfessionalServices', 'Education'];

(async () => {
  const out = path.resolve(process.argv[2]);
  const list = process.argv.slice(3).length ? process.argv.slice(3) : ALL;
  fs.mkdirSync(out, { recursive: true });
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  try {
    for (const ind of list) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(`http://127.0.0.1:${port}/next/${ind}/index.html`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(300);
      await page.locator('.hd').first().screenshot({ path: path.join(out, ind + '.png') });
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log('captured', list.length);
})();
