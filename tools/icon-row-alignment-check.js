#!/usr/bin/env node
/* tools/icon-row-alignment-check.js — standing rule 26 (FH149), tightened
 * by FH153 items 6/7: every row of product icons with labels must pass
 * five measured checks, not an eyeball:
 *   1. visible artwork heights within 1px of each other in the row
 *   2. visible artwork BOTTOMS within 1px of each other -- measured on
 *      the actual rendered, alpha-scanned pixels (not the CSS box edge:
 *      two icons can share one box-bottom slot and still have different
 *      amounts of internal transparent padding under the drawn glyph;
 *      FH153 found and fixed exactly that gap with per-icon translateY
 *      offsets measured into icons.json -- this check verifies the
 *      result on real pixels, not by trusting the fix)
 *   3. labels bottom-justified on one shared baseline within 1px
 *   4. every connector segment in the row (a real .pconn/.sep element,
 *      never a ::before hidden behind an icon) is centred on the icon
 *      artwork within 1px
 *   5. every connector segment keeps at least 6px of clear horizontal
 *      space from every icon's visible artwork bounding box -- a
 *      connector that touches or runs behind an icon fails, even if its
 *      vertical centring (#4) is otherwise correct
 *
 * Covers the three structural row patterns this codebase uses for
 * "2+ product icons with their own labels, meant to be compared at a
 * glance": .prodrow > .prod (Runs on table, icon stacked above label,
 * connector = .pconn), .irow .it (hero product strip, icon beside
 * label, connector = .sep), .lchips > .nd (Why Microsoft chip strip,
 * icon beside label, no connector). Function tiles are single-icon
 * cards (nothing to align a *row* against) and are out of scope, same
 * reasoning FH147's check already used.
 *
 * Usage: node tools/icon-row-alignment-check.js [path/to/page.html ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

function findPages() {
  // Walks every next/ page (not a hand-maintained list), so FH150's new
  // industries and outcome pages are covered automatically -- same
  // discovery icon-size-guard.js (FH153) already uses.
  const dir = path.join(REPO_ROOT, 'next');
  const out = [];
  (function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) out.push(path.relative(REPO_ROOT, full).replace(/\\/g, '/'));
    }
  })(dir);
  return out;
}
const PAGES = findPages();
const TOLERANCE_PX = 1;
const CONNECTOR_CLEARANCE_PX = 6;

function rangeGap(aStart, aEnd, bStart, bEnd) {
  if (aEnd <= bStart) return bStart - aEnd;
  if (bEnd <= aStart) return aStart - bEnd;
  return 0; // overlapping
}

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : PAGES;
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  try {
    for (const p of pages) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
      const groups = await page.evaluate(async () => {
        // Renders the image at its ACTUAL on-page size (post-CSS, post-
        // transform width/height -- getBoundingClientRect already
        // reflects any translateY/scale) into an offscreen canvas sized
        // to match, then alpha-scans that canvas. Returns the visible
        // artwork's bounding box in page coordinates.
        function visibleBoxPx(img) {
          return new Promise((resolve) => {
            const r = img.getBoundingClientRect();
            const w = Math.max(1, Math.round(r.width));
            const h = Math.max(1, Math.round(r.height));
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            try { ctx.drawImage(img, 0, 0, w, h); } catch (e) { return resolve(null); }
            let data;
            try { data = ctx.getImageData(0, 0, w, h).data; } catch (e) { return resolve(null); }
            let minY = h, maxY = -1, minX = w, maxX = -1;
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 10) {
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                }
              }
            }
            if (maxY < 0) return resolve(null);
            // r already includes any CSS transform (translateY etc.),
            // so adding the box-relative offsets gives true page-space
            // visible-artwork edges. "size" is FH147's own metric (max
            // of the two axis spans, not height-only) -- a wide/short
            // horizontal glyph must not register as "smaller" just
            // because its own drawn height is less than its width.
            resolve({
              left: r.left + minX,
              right: r.left + maxX + 1,
              top: r.top + minY,
              bottom: r.top + maxY + 1,
              size: Math.max(maxX - minX + 1, maxY - minY + 1),
            });
          });
        }

        function rangeGap(aStart, aEnd, bStart, bEnd) {
          if (aEnd <= bStart) return bStart - aEnd;
          if (bEnd <= aStart) return aStart - bEnd;
          return 0; // overlapping
        }

        async function measureRow(itemEls, labelSel) {
          const out = [];
          for (const it of itemEls) {
            const img = it.querySelector('img');
            if (!img) continue;
            const vb = await visibleBoxPx(img);
            if (!vb) continue;
            let labelBottom = null;
            const label = labelSel === 'self' ? it : it.querySelector(labelSel);
            if (label) labelBottom = label.getBoundingClientRect().bottom;
            out.push({ src: img.src.split('/').pop(), ...vb, labelBottom });
          }
          return out;
        }

        const rowResults = [];

        // 1. Runs-on table rows (.prodrow > .prod), connector = .pconn
        for (const row of document.querySelectorAll('.prodrow')) {
          const items = Array.from(row.querySelectorAll(':scope > .prod'));
          if (items.length < 2) continue;
          const entries = await measureRow(items, 'span');
          const conns = Array.from(row.querySelectorAll(':scope > .pconn')).map((c) => c.getBoundingClientRect());
          rowResults.push({ kind: 'prodrow', entries, conns });
        }

        // 2. Hero/outcome-hero product strip (.irow .it), connector = .sep
        for (const row of document.querySelectorAll('.irow')) {
          const items = Array.from(row.querySelectorAll(':scope > .it'));
          if (items.length < 2) continue;
          const entries = await measureRow(items, 'self');
          const conns = Array.from(row.querySelectorAll(':scope > .sep')).map((c) => c.getBoundingClientRect());
          rowResults.push({ kind: 'irow', entries, conns });
        }

        // 3. Why Microsoft chip strips (.lchips > .nd) -- no connector
        for (const row of document.querySelectorAll('.lchips')) {
          const items = Array.from(row.querySelectorAll(':scope > .nd')).filter((n) => n.querySelector('img'));
          if (items.length < 2) continue;
          const entries = await measureRow(items, 'self');
          rowResults.push({ kind: 'lchips', entries, conns: [] });
        }

        return rowResults.map((g) => ({
          kind: g.kind,
          entries: g.entries,
          conns: g.conns.map((c) => ({ left: c.left, right: c.right, top: c.top, bottom: c.bottom })),
        }));
      });
      await page.close();
      let rowId = 0;
      for (const g of groups) {
        rowId++;
        if (!g.entries.length) continue;
        const heights = g.entries.map((e) => e.size);
        const bottoms = g.entries.map((e) => e.bottom);
        const labelBottoms = g.entries.filter((e) => e.labelBottom != null).map((e) => e.labelBottom);
        const heightSpread = Math.max(...heights) - Math.min(...heights);
        const bottomSpread = Math.max(...bottoms) - Math.min(...bottoms);
        const labelSpread = labelBottoms.length > 1 ? Math.max(...labelBottoms) - Math.min(...labelBottoms) : 0;

        let connectorOffset = 0;
        let minClearance = Infinity;
        if (g.conns.length) {
          const iconCenters = g.entries.map((e) => (e.top + e.bottom) / 2);
          const avgCenter = iconCenters.reduce((a, b) => a + b, 0) / iconCenters.length;
          for (const c of g.conns) {
            const cCenter = (c.top + c.bottom) / 2;
            connectorOffset = Math.max(connectorOffset, Math.abs(cCenter - avgCenter));
            for (const e of g.entries) {
              const gap = rangeGap(c.left, c.right, e.left, e.right);
              if (gap < minClearance) minClearance = gap;
            }
          }
        }

        const clearanceOk = g.conns.length === 0 || minClearance >= CONNECTOR_CLEARANCE_PX;
        const pass = heightSpread <= TOLERANCE_PX && bottomSpread <= TOLERANCE_PX && labelSpread <= TOLERANCE_PX && connectorOffset <= TOLERANCE_PX && clearanceOk;
        rows.push({ page: p, rowId, kind: g.kind, heightSpread, bottomSpread, labelSpread, connectorOffset, minClearance, pass, n: g.entries.length });
        if (!pass) failures++;
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                                     | Row | Kind    | n | HeightΔ | BottomΔ | LabelΔ | ConnΔ | ClearPx | Result');
  console.log('----------------------------------------------------------|-----|---------|---|---------|---------|--------|-------|---------|-------');
  for (const r of rows) {
    const clear = r.minClearance === Infinity ? '  n/a' : r.minClearance.toFixed(1).padStart(5);
    console.log(
      `${r.page.padEnd(58)} | ${String(r.rowId).padStart(3)} | ${r.kind.padEnd(7)} | ${r.n} | ` +
        `${r.heightSpread.toFixed(2).padStart(7)} | ${r.bottomSpread.toFixed(2).padStart(7)} | ${r.labelSpread.toFixed(2).padStart(6)} | ` +
        `${r.connectorOffset.toFixed(2).padStart(5)} | ${clear}   | ${r.pass ? 'PASS' : 'FAIL'}`
    );
  }
  console.log(`\n${failures} icon-row-alignment failure(s) (tolerance ${TOLERANCE_PX}px, connector clearance >= ${CONNECTOR_CLEARANCE_PX}px) across ${rows.length} icon row(s) on ${pages.length} page(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
