#!/usr/bin/env node
/* tools/fh161_logo_shots.js — logo wall / switch-card screenshots for FH161 before/after.
 * Usage: node tools/fh161_logo_shots.js <tag> <outdir> [width] */
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

(async () => {
  const [tag, outdir, w] = process.argv.slice(2);
  const width = parseInt(w || '1024', 10);
  fs.mkdirSync(outdir, { recursive: true });
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForTimeout(1500);
  for (const [id, name] of [['#whoGrid', 'switch-cards'], ['#on365', 'logo-wall']]) {
    const el = await page.$(id);
    await el.screenshot({ path: path.join(outdir, `FH161_${tag}_${name}_${width}.png`) });
  }
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(2); });
