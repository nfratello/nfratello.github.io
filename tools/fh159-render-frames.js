#!/usr/bin/env node
/* tools/fh159-render-frames.js — renders every .html in a directory to a
 * same-named 1920x1080 .png (used by fh159_hightech_hero_film.py).
 * Usage: node tools/fh159-render-frames.js <dir> */
'use strict';
const fs = require('fs');
const path = require('path');
const { launchBrowser } = require('./lib');

(async () => {
  const dir = path.resolve(process.argv[2]);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.html'))) {
    await page.goto('file:///' + path.join(dir, f).replace(/\\/g, '/'));
    await page.evaluate(() => document.fonts.ready);
    // FH161: wait for every image to decode before the screenshot (a large photo could still be loading on the first frame)
    await page.evaluate(() => Promise.all(Array.from(document.images).map((i) => (i.decode ? i.decode().catch(() => {}) : null))));
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(dir, f.replace(/\.html$/, '.png')) });
  }
  await browser.close();
  console.log('rendered');
})();
