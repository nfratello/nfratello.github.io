#!/usr/bin/env node
/* tools/fh169_debug_eytile.js -- one-off debug helper (FH169) to inspect
 * the EY featured tile's box geometry at a given width, used while fixing
 * the fh161-logo-check.js "outside the tile" measurement.
 * Usage: node tools/fh169_debug_eytile.js [width] */
'use strict';
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

(async () => {
  const width = parseInt(process.argv[2] || '1024', 10);
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width, height: 1200 } });
  await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load' });
  const r = await page.evaluate(() => {
    const t = document.querySelector('.lt.ey-feature');
    if (!t) return 'NOT FOUND';
    const tr = t.getBoundingClientRect();
    const lg = t.querySelector('.lg');
    const lr = lg.getBoundingClientRect();
    const eyw = t.querySelector('.eyw').getBoundingClientRect();
    const eyt = t.querySelector('.eyt').getBoundingClientRect();
    return { tile: tr, lg: lr, eyw, eyt };
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
  server.close();
})();
