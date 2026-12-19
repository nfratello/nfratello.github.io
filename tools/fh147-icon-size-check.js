#!/usr/bin/env node
/* tools/fh147-icon-size-check.js — FH147, standing rule 25: product icons
 * must read as the same visible size wherever they sit side by side, even
 * though the icon files themselves have different amounts of internal
 * empty space (visible artwork as a share of the file's own box). This
 * check doesn't just compare each <img>'s CSS box size (that's what hid
 * the bug in the first place — every icon had the same 26x26 box, but
 * different actual drawn-pixel heights inside it); it measures each
 * icon's real, rendered VISIBLE ARTWORK height: it draws the image to an
 * offscreen canvas at its natural resolution, finds the bounding box of
 * non-transparent pixels, expresses that as a fraction of the image's own
 * natural height, then multiplies by the icon's actual rendered CSS
 * height on the page. Two icons with the same CSS box but different
 * internal padding will have different visible heights; this is what the
 * 1px tolerance is checked against.
 *
 * "A row of product icons" = the two structural patterns this codebase
 * uses for icons meant to be compared at a glance: a row of `.prod`
 * cells sharing one direct parent (the "Runs on" table), and a
 * `.lchips` strip of `.nd` chips where 2+ carry their own icon (the Why
 * Microsoft panel). Grouped by shared *direct* parent only (not an
 * ancestor walk), so unrelated single-icon cards that merely share a
 * distant grandparent (e.g. the Hub home page's six separate function
 * tiles) are never treated as one row.
 *
 * Usage: node tools/fh147-icon-size-check.js [path/to/page.html ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

function findPages() {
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
          // Only group icons that sit inside one of the two structural
          // patterns this codebase actually uses for "icons side by
          // side, compared at a glance": a row of .prod cells (the
          // "Runs on" table) sharing one direct flex-row parent, or a
          // .lchips strip of .nd chips (the Why Microsoft panel) where
          // 2+ chips carry their own icon. Grouping by shared direct
          // parent (not an ancestor walk) avoids false-grouping unrelated
          // single-icon cards that merely share a distant grandparent
          // (e.g. the six separate function tiles on the Hub home page).
          const rowSelectors = [
            { container: '*', item: ':scope > .prod' },
            { container: '.lchips', item: ':scope > .nd' },
          ];
          const rowMap = new Map();
          for (const { container, item } of rowSelectors) {
            document.querySelectorAll(container).forEach((parent) => {
              const items = Array.from(parent.querySelectorAll(item));
              const withIcon = items.map((it) => it.querySelector('img')).filter(Boolean);
              if (withIcon.length >= 2) rowMap.set(parent, withIcon);
            });
          }

          function visibleFraction(src) {
            // "Visible artwork as a share of each file's box (larger
            // side)" (FH147's own wording): compute the non-transparent
            // bounding box on BOTH axes and take whichever fraction
            // (width or height) is larger — an icon whose glyph is full
            // width but short (e.g. a wide horizontal mark) should still
            // count as close to 100%, matching how the FH147 prompt's
            // own 11 reference percentages were derived (verified against
            // all of them: Cowork 75%≈74.5%, Finance 87.5%, Agent 365/
            // Sales/Service/Supply Chain 100%, etc.).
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
                  return resolve(1); // tainted canvas (cross-origin) — assume full box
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
                if (maxY < 0) return resolve(1); // fully transparent image, shouldn't happen
                const hFrac = (maxY - minY + 1) / h;
                const wFrac = (maxX - minX + 1) / w;
                resolve(Math.max(hFrac, wFrac));
              };
              im.onerror = () => resolve(1);
              im.src = src;
            });
          }

          const out = [];
          let rowId = 0;
          for (const [, imgs] of rowMap) {
            rowId++;
            const entries = [];
            for (const img of imgs) {
              const r = img.getBoundingClientRect();
              const frac = await visibleFraction(img.src);
              // icon boxes here are always square (width === height), so
              // the rendered box's width works equally as the base size.
              const boxSize = (r.width + r.height) / 2;
              entries.push({
                src: img.src.split('/').pop(),
                renderedBox: boxSize,
                visibleSize: boxSize * frac,
              });
            }
            out.push({ rowId, entries });
          }
          return out;
        });
      await page.close();
      for (const g of groups) {
        const heights = g.entries.map((e) => e.visibleSize);
        const spread = Math.max(...heights) - Math.min(...heights);
        const pass = spread <= TOLERANCE_PX;
        rows.push({ page: p, rowId: g.rowId, entries: g.entries, spread, pass });
        if (!pass) failures++;
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                                     | Row | Icons (src: rendered->visible px)                                  | Spread | Result');
  console.log('----------------------------------------------------------|-----|----------------------------------------------------------------------|--------|-------');
  for (const r of rows) {
    const detail = r.entries.map((e) => `${e.src}:${e.renderedBox.toFixed(0)}->${e.visibleSize.toFixed(2)}`).join(', ');
    console.log(`${r.page.padEnd(58)} | ${String(r.rowId).padStart(3)} | ${detail.slice(0, 68).padEnd(68)} | ${r.spread.toFixed(2).padStart(6)} | ${r.pass ? 'PASS' : 'FAIL'}`);
  }
  console.log(`\n${failures} icon-size failure(s) (tolerance ${TOLERANCE_PX}px) across ${rows.length} icon row(s) on ${pages.length} page(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
