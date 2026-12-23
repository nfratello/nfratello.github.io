#!/usr/bin/env node
/* tools/fh166_report_shots.js — FH166 report deliverables:
 * FH166_activate_logos_<w>.png = full "They made the switch" (#who) +
 * full "Your peers, by industry" (#on365) sections, stacked, at 1024 and
 * 1440px, so every real logo tile (incl. the EY featured tile) is visible.
 * Usage: node tools/fh166_report_shots.js <outdir> */
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

(async () => {
  const [outdir] = process.argv.slice(2);
  fs.mkdirSync(outdir, { recursive: true });
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  for (const width of [1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
    await page.waitForTimeout(1500);
    // Clip from the top of #who (switch cards) through the bottom of
    // #on365 (peer wall, incl. EY tile) without touching the live DOM, so
    // the inline page script keeps running normally.
    const box = await page.evaluate(() => {
      const who = document.getElementById('who');
      const wall = document.getElementById('on365');
      const r1 = who.getBoundingClientRect();
      const r2 = wall.getBoundingClientRect();
      return { top: r1.top + window.scrollY, bottom: r2.bottom + window.scrollY, width: Math.max(r1.width, r2.width) };
    });
    // Playwright clip screenshots are bound by the current viewport (a
    // clip extending past the viewport's bottom edge is silently clamped
    // there, even though the document itself scrolls further) -- so the
    // viewport must be at least as tall as the clip's bottom edge in page
    // coordinates, not just the clip's own height.
    await page.setViewportSize({ width, height: Math.min(Math.ceil(box.bottom) + 20, 32000) });
    await page.waitForTimeout(300);
    const box2 = await page.evaluate(() => {
      const who = document.getElementById('who');
      const wall = document.getElementById('on365');
      const r1 = who.getBoundingClientRect();
      const r2 = wall.getBoundingClientRect();
      return { top: r1.top + window.scrollY, bottom: r2.bottom + window.scrollY, width: Math.max(r1.width, r2.width) };
    });
    await page.screenshot({
      path: path.join(outdir, `FH166_activate_logos_${width}.png`),
      clip: { x: 0, y: box2.top, width, height: Math.ceil(box2.bottom - box2.top) },
    });
    await page.close();
  }
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(2); });
