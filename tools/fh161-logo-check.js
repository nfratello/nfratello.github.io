#!/usr/bin/env node
/* tools/fh161-logo-check.js — RETIRED by FH170 (no longer run from
 * check-all.js, kept only for history). Enforced an "identical width or
 * height within a size class" rule that FH170 replaced with true
 * per-logo optical-weight sizing (sqrt(visible-ink area) matched across
 * ALL logos, not just within a class) -- see tools/logo-weight-check.js
 * and Scout_Report_FH170.md. This file's own rules are now the opposite
 * of correct (its safe-box height cap of 44.8px is smaller than FH170's
 * intentional 52px cap, and its "0px spread within a class" assertion is
 * contradicted by design), so do not re-add it to check-all.js.
 *
 * FH161 permanent check + measurement report for the
 * customer logo wall and the Activate switch cards (next/Activate/index.html).
 * Rendered with Playwright at 1024, 1440 and 390 px, for every logo tile:
 *   1. safe box: the visible artwork is at most 70% of the tile width and 56%
 *      of the tile height (nothing touches or crosses it) and sits inside the tile;
 *   2. size class from the artwork's real aspect ratio (measured here from the
 *      PNG's own pixels, independent of the page build): wide > 3:1, medium
 *      1.5:1 to 3:1, square or crest < 1.5:1, and the tile uses that class's rule;
 *   3. within a class, the controlled dimension matches within 4 px: wide
 *      marks share one width, medium marks one height (about 34 px), square
 *      marks one height (about 44 px).
 * The report (printed in full by check-all.js) gives min and max visible
 * artwork width and height per class at 1024 px.
 * Usage: node tools/fh161-logo-check.js [--quiet] */
'use strict';
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const WIDTHS = [1024, 1440, 390];
const TOL = 4;

async function measure(page) {
  return page.evaluate(async () => {
    document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; });
    const tiles = Array.from(document.querySelectorAll('.lt')).filter((t) => t.querySelector('.lg'));
    await Promise.all(tiles.map((t) => { const i = t.querySelector('img'); return i.complete ? 0 : new Promise((r) => { i.onload = r; i.onerror = r; }); }));
    // visible-artwork bounding box of the PNG itself (pixels that differ from the corner on a white flatten), as a fraction of the file
    function artBox(img) {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height;
      const bg = [d[0], d[1], d[2]];
      const ring = 5;
      let x0 = w, y0 = h, x1 = 0, y1 = 0, ix0 = w, iy0 = h, ix1 = 0, iy1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = (y * w + x) * 4;
        if (Math.abs(d[p] - bg[0]) + Math.abs(d[p + 1] - bg[1]) + Math.abs(d[p + 2] - bg[2]) > 24 * 3 / 3 * 1) {
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x >= ring && x < w - ring && y >= ring && y < h - ring) { if (x < ix0) ix0 = x; if (x > ix1) ix1 = x; if (y < iy0) iy0 = y; if (y > iy1) iy1 = y; }
        }
      }
      // same hairline-edge handling as the page build: ignore the outer 5px ring when the artwork touches it
      const yb = (y0 < ring || y1 > h - 1 - ring) ? [iy0, iy1] : [y0, y1];
      const xb = (ix0 - x0 <= ring && x1 - ix1 <= ring) ? [x0, x1] : [ix0, ix1];
      return { w: xb[1] - xb[0] + 1, h: yb[1] - yb[0] + 1 };
    }
    return tiles.map((t) => {
      const tr = t.getBoundingClientRect(), lg = t.querySelector('.lg'), lr = lg.getBoundingClientRect(), img = t.querySelector('img');
      const a = artBox(img);
      return { name: (img.getAttribute('alt') || '').replace(/ logo$/, ''), cls: lg.className.replace('lg lg-', ''),
        aspect: a.w / a.h, tile: { w: tr.width, h: tr.height, x: tr.x, y: tr.y }, art: { w: lr.width, h: lr.height, x: lr.x, y: lr.y } };
    });
  });
}

const classOf = (a) => (a > 3 ? 'w' : a >= 1.5 ? 'm' : 's');
const NAME = { w: 'wide wordmark', m: 'medium', s: 'square / crest' };

async function main() {
  const quiet = process.argv.includes('--quiet');
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const fails = [];
  let report = [];
  try {
    for (const w of WIDTHS) {
      const page = await browser.newPage({ viewport: { width: w, height: 900 } });
      await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
      const rows = await measure(page);
      const byClass = { w: [], m: [], s: [] };
      for (const r of rows) {
        const want = classOf(r.aspect);
        if (r.cls !== want) fails.push(`${w}px ${r.name}: aspect ${r.aspect.toFixed(2)} is ${NAME[want]} but tile uses ${NAME[r.cls] || r.cls}`);
        if (r.art.w > r.tile.w * 0.70 + 1 || r.art.h > r.tile.h * 0.56 + 1) fails.push(`${w}px ${r.name}: ${r.art.w.toFixed(1)}x${r.art.h.toFixed(1)} crosses the safe box (${(r.tile.w * 0.7).toFixed(1)}x${(r.tile.h * 0.56).toFixed(1)})`);
        if (r.art.x < r.tile.x || r.art.y < r.tile.y || r.art.x + r.art.w > r.tile.x + r.tile.w + 0.5 || r.art.y + r.art.h > r.tile.y + r.tile.h + 0.5) fails.push(`${w}px ${r.name}: outside the tile`);
        byClass[want].push(r);
      }
      for (const k of ['w', 'm', 's']) {
        const L = byClass[k]; if (!L.length) continue;
        const ws = L.map((r) => r.art.w), hs = L.map((r) => r.art.h);
        const ctl = k === 'w' ? ws : hs;
        const spread = Math.max(...ctl) - Math.min(...ctl);
        if (spread > TOL) fails.push(`${w}px ${NAME[k]}: ${k === 'w' ? 'width' : 'height'} spread ${spread.toFixed(1)}px > ${TOL}px`);
        if (w === 1024) report.push({ k, n: L.length, wmin: Math.min(...ws), wmax: Math.max(...ws), hmin: Math.min(...hs), hmax: Math.max(...hs), tile: L[0].tile });
      }
      if (w === 1024) report.rows = rows.length;
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  const f = (v) => v.toFixed(1).padStart(6);
  const lines = [];
  if (!quiet) {
    lines.push('Logo measurement at 1024 px (visible artwork, rendered px). Tile ' + report[0].tile.w.toFixed(0) + ' x ' + report[0].tile.h.toFixed(0) + ', safe box 70% x 56% = ' + (report[0].tile.w * 0.7).toFixed(1) + ' x ' + (report[0].tile.h * 0.56).toFixed(1));
    lines.push('Class            | Logos | Width min..max | Height min..max | Controlled spread');
    for (const r of report) {
      const spread = r.k === 'w' ? r.wmax - r.wmin : r.hmax - r.hmin;
      lines.push(`${NAME[r.k].padEnd(16)} | ${String(r.n).padStart(5)} | ${f(r.wmin)} ..${f(r.wmax)} | ${f(r.hmin)} ..${f(r.hmax)} | ${spread.toFixed(1)}px (${r.k === 'w' ? 'width' : 'height'}, limit ${TOL}px)`);
    }
  }
  const summary = report.map((r) => `${NAME[r.k]} x${r.n}: w ${r.wmin.toFixed(0)}-${r.wmax.toFixed(0)}px, h ${r.hmin.toFixed(0)}-${r.hmax.toFixed(0)}px`).join(' | ');
  lines.push(fails.length ? `${fails.length} logo sizing failure(s):\n  ` + fails.slice(0, 40).join('\n  ') : `PASS: ${report.reduce((a, r) => a + r.n, 0)} logo tiles at 1024/1440/390, all inside the safe box. At 1024: ${summary}`);
  console.log(lines.join('\n'));
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
