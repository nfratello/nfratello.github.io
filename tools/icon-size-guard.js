#!/usr/bin/env node
/* tools/icon-size-guard.js — FH153: a hard ceiling so a product icon can
 * never again render at its raw natural size (the Why Microsoft Copilot
 * icon rendered at 512x512 because it relied on a CSS class that was
 * only ever defined for a different container). For every <img> inside
 * a known product-icon container (.mv .mi, .prod, .irow .bx, .nd,
 * .pc, .orb .core) on every next/ page, at 360/1024/1440/2560px:
 *   - fails if the icon renders larger than 64px in either direction
 *   - fails if the icon renders larger than its immediate parent box
 *     (an icon spilling out of its own tile/chip/slot)
 *
 * Usage: node tools/icon-size-guard.js [path/to/page.html ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

const WIDTHS = [360, 1024, 1440, 2560];
const MAX_PX = 64;
const SELECTOR = '.mv .mi img, .prod img, .irow .bx img, .nd img, .pc img, .orb .core img';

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

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : findPages();
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  try {
    for (const p of pages) {
      for (const width of WIDTHS) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        const found = await page.evaluate((sel) => {
          return Array.from(document.querySelectorAll(sel)).map((img) => {
            const r = img.getBoundingClientRect();
            const parent = img.parentElement;
            const pr = parent ? parent.getBoundingClientRect() : null;
            return {
              src: img.src.split('/').pop(),
              w: r.width,
              h: r.height,
              parentW: pr ? pr.width : null,
              parentH: pr ? pr.height : null,
            };
          });
        }, SELECTOR);
        await page.close();
        for (const f of found) {
          const overMax = f.w > MAX_PX || f.h > MAX_PX;
          const overParent = (f.parentW != null && f.w > f.parentW + 0.5) || (f.parentH != null && f.h > f.parentH + 0.5);
          const pass = !overMax && !overParent;
          if (!pass) failures++;
          rows.push({ page: p, width, src: f.src, w: f.w, h: f.h, parentW: f.parentW, parentH: f.parentH, pass, overMax, overParent });
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  const fails = rows.filter((r) => !r.pass);
  console.log('\nPage                                                     | Width | Icon                              | Size (w x h)   | Parent (w x h) | Result');
  console.log('----------------------------------------------------------|-------|-----------------------------------|----------------|----------------|-------');
  for (const r of fails.length ? fails : rows.slice(0, 20)) {
    const sz = `${r.w.toFixed(0)}x${r.h.toFixed(0)}`;
    const psz = r.parentW != null ? `${r.parentW.toFixed(0)}x${r.parentH.toFixed(0)}` : 'n/a';
    console.log(`${r.page.padEnd(58)} | ${String(r.width).padStart(5)} | ${r.src.slice(0, 35).padEnd(35)} | ${sz.padEnd(14)} | ${psz.padEnd(14)} | ${r.pass ? 'PASS' : 'FAIL' + (r.overMax ? ' (>64px)' : '') + (r.overParent ? ' (>parent)' : '')}`);
  }
  console.log(`\n${failures} icon-size-guard failure(s) across ${rows.length} icon measurement(s) (${pages.length} page(s) x ${WIDTHS.length} width(s)).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
