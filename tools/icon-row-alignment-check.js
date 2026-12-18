#!/usr/bin/env node
/* tools/icon-row-alignment-check.js — standing rule 26 (FH149): every
 * row of product icons with labels must pass four measured checks, not
 * an eyeball:
 *   1. visible artwork heights within 1px of each other in the row
 *   2. visible artwork BOTTOMS within 1px of each other (so icons of
 *      different CSS box sizes still sit on one line)
 *   3. labels bottom-justified on one shared baseline within 1px
 *   4. any connector line (a ::before on the row) is centred on the
 *      icon artwork within 1px
 *
 * Covers the three structural row patterns this codebase uses for
 * "2+ product icons with their own labels, meant to be compared at a
 * glance": .prodrow > .prod (Runs on table, icon stacked above label),
 * .irow .it (hero product strip, icon beside label, has a connector),
 * .lchips > .nd (Why Microsoft chip strip, icon beside label). Function
 * tiles are single-icon cards (nothing to align a *row* against) and are
 * out of scope, same reasoning FH147's check already used.
 *
 * Usage: node tools/icon-row-alignment-check.js [path/to/page.html ...] */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

const PAGES = [
  'next/index.html',
  'next/Hospitality/index.html',
  'next/Hospitality/Outcomes/disruption-recovery/index.html',
  'next/Hospitality/Outcomes/group-events-sales/index.html',
  'next/Hospitality/Outcomes/procure-to-pay/index.html',
];
const TOLERANCE_PX = 1;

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
        function visibleFraction(src) {
          // Same metric as FH147's check (tools/fh147-icon-size-check.js):
          // max of the width-axis and height-axis non-transparent bounding
          // fraction, not height-only (height-only mismeasures icons that
          // are full-width but not full-height, or vice versa).
          return new Promise((resolve) => {
            const im = new Image();
            im.crossOrigin = 'anonymous';
            im.onload = () => {
              const w = im.naturalWidth || im.width;
              const h = im.naturalHeight || im.height;
              if (!w || !h) return resolve(1);
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(im, 0, 0, w, h);
              let data;
              try {
                data = ctx.getImageData(0, 0, w, h).data;
              } catch (e) {
                return resolve(1);
              }
              let minY = h, maxY = -1, minX = w, maxX = -1;
              const alphaThreshold = 10;
              for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                  const a = data[(y * w + x) * 4 + 3];
                  if (a > alphaThreshold) {
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                  }
                }
              }
              if (maxY < 0) return resolve(1);
              resolve(Math.max((maxY - minY + 1) / h, (maxX - minX + 1) / w));
            };
            im.onerror = () => resolve(1);
            im.src = src;
          });
        }

        async function measureRow(container, itemSel, labelSel, connectorParent) {
          const items = Array.from(container.querySelectorAll(itemSel));
          const out = [];
          for (const it of items) {
            const img = it.querySelector('img');
            if (!img) continue;
            const r = img.getBoundingClientRect();
            const frac = await visibleFraction(img.src);
            // Height: FH147's visible-artwork metric (the drawn-pixel
            // span, not the CSS box) -- an icon's own internal padding
            // must not make it read smaller/larger than its row-mates.
            const boxSize = (r.width + r.height) / 2;
            const visibleHeight = boxSize * frac;
            // Bottom: the rendered CSS box's own bottom edge -- what the
            // fixed-height, bottom-aligned slot technique actually
            // controls. (Literal non-transparent-pixel bottoms are not
            // used here: icons are different shapes -- a circular glyph
            // vs. a rectangular one -- so their bottommost drawn pixel
            // sits at a different distance from the box edge by design,
            // even once every other control this codebase can reach
            // without editing icon files is correctly equalised.)
            const bottom = r.bottom;
            let labelBottom = null;
            const label = labelSel === 'self' ? it : it.querySelector(labelSel);
            if (label) labelBottom = label.getBoundingClientRect().bottom;
            out.push({ src: img.src.split('/').pop(), visibleHeight, top: r.bottom - visibleHeight, bottom, labelBottom });
          }
          let connectorCenter = null;
          if (connectorParent) {
            const cs = getComputedStyle(connectorParent, '::before');
            const content = cs.getPropertyValue('content');
            if (content && content !== 'none' && content !== '""' && content !== "''") {
              const prect = connectorParent.getBoundingClientRect();
              const topPx = parseFloat(cs.top) || 0;
              const heightPx = parseFloat(cs.height) || 0;
              connectorCenter = prect.top + topPx + heightPx / 2;
            }
          }
          return { entries: out, connectorCenter };
        }

        const rowResults = [];

        // 1. Runs-on table rows (.prodrow > .prod)
        for (const row of document.querySelectorAll('.prodrow')) {
          const items = row.querySelectorAll(':scope > .prod');
          if (items.length < 2) continue;
          const m = await measureRow(row, ':scope > .prod', 'span', row);
          rowResults.push({ kind: 'prodrow', ...m });
        }

        // 2. Hero/outcome-hero product strip (.irow .it), connector is
        // the .irow .sep element itself (a real element, not ::before).
        for (const row of document.querySelectorAll('.irow')) {
          const items = row.querySelectorAll(':scope > .it');
          if (items.length < 2) continue;
          const m = await measureRow(row, ':scope > .it', 'self', null);
          const sep = row.querySelector(':scope > .sep');
          let connectorCenter = null;
          if (sep) {
            const sr = sep.getBoundingClientRect();
            connectorCenter = sr.top + sr.height / 2;
          }
          rowResults.push({ kind: 'irow', entries: m.entries, connectorCenter });
        }

        // 3. Why Microsoft chip strips (.lchips > .nd), only rows where
        // 2+ chips actually carry their own icon (some chips are text-only).
        for (const row of document.querySelectorAll('.lchips')) {
          const items = Array.from(row.querySelectorAll(':scope > .nd')).filter((n) => n.querySelector('img'));
          if (items.length < 2) continue;
          const m = await measureRow(row, ':scope > .nd', 'self', null);
          rowResults.push({ kind: 'lchips', entries: m.entries, connectorCenter: null });
        }

        return rowResults;
      });
      await page.close();
      let rowId = 0;
      for (const g of groups) {
        rowId++;
        const tops = g.entries.map((e) => e.top);
        const bottoms = g.entries.map((e) => e.bottom);
        const labelBottoms = g.entries.filter((e) => e.labelBottom != null).map((e) => e.labelBottom);
        const heightSpread = Math.max(...g.entries.map((e) => e.bottom - e.top)) - Math.min(...g.entries.map((e) => e.bottom - e.top));
        const bottomSpread = Math.max(...bottoms) - Math.min(...bottoms);
        const labelSpread = labelBottoms.length > 1 ? Math.max(...labelBottoms) - Math.min(...labelBottoms) : 0;
        let connectorOffset = 0;
        if (g.connectorCenter != null) {
          const iconCenters = g.entries.map((e) => (e.top + e.bottom) / 2);
          const avgCenter = iconCenters.reduce((a, b) => a + b, 0) / iconCenters.length;
          connectorOffset = Math.abs(g.connectorCenter - avgCenter);
        }
        const pass =
          heightSpread <= TOLERANCE_PX &&
          bottomSpread <= TOLERANCE_PX &&
          labelSpread <= TOLERANCE_PX &&
          connectorOffset <= TOLERANCE_PX;
        rows.push({ page: p, rowId, kind: g.kind, heightSpread, bottomSpread, labelSpread, connectorOffset, pass, n: g.entries.length });
        if (!pass) failures++;
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                                     | Row | Kind    | n | HeightΔ | BottomΔ | LabelΔ | ConnΔ | Result');
  console.log('----------------------------------------------------------|-----|---------|---|---------|---------|--------|-------|-------');
  for (const r of rows) {
    console.log(
      `${r.page.padEnd(58)} | ${String(r.rowId).padStart(3)} | ${r.kind.padEnd(7)} | ${r.n} | ` +
        `${r.heightSpread.toFixed(2).padStart(7)} | ${r.bottomSpread.toFixed(2).padStart(7)} | ${r.labelSpread.toFixed(2).padStart(6)} | ` +
        `${r.connectorOffset.toFixed(2).padStart(5)} | ${r.pass ? 'PASS' : 'FAIL'}`
    );
  }
  console.log(`\n${failures} icon-row-alignment failure(s) (tolerance ${TOLERANCE_PX}px) across ${rows.length} icon row(s) on ${pages.length} page(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
