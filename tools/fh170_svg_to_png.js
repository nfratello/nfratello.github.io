#!/usr/bin/env node
/* tools/fh170_svg_to_png.js -- renders an SVG file to PNG via Playwright
 * (cairosvg's native cairo lib isn't available on this Windows machine).
 * Usage: node tools/fh170_svg_to_png.js <in.svg> <out.png> <width> <height> */
'use strict';
const fs = require('fs');
const { launchBrowser } = require('./lib');

(async () => {
  const [inSvg, outPng, w, h] = process.argv.slice(2);
  const width = parseInt(w, 10), height = parseInt(h, 10);
  const svg = fs.readFileSync(inSvg, 'utf8');
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<html><body style="margin:0;background:#fff;width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center">${svg}</body></html>`);
  await page.evaluate((w2) => { const svgEl = document.querySelector('svg'); svgEl.setAttribute('width', w2); }, width);
  await page.waitForTimeout(200);
  await page.screenshot({ path: outPng });
  await browser.close();
  console.log(`Wrote ${outPng} (${width}x${height})`);
})();
