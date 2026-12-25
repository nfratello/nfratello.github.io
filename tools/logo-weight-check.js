#!/usr/bin/env node
/* tools/logo-weight-check.js -- FH170 item 1d: blocking check that every
 * Activate-page logo (peer-wall + "They made the switch" cards) carries
 * the same optical VISUAL WEIGHT, measured as sqrt(w*h) of the logo's own
 * box -- the box is deliberately sized (tools/fh170_logo_resize.py) so the
 * VISIBLE INK exactly fills it (not the file's full canvas, which is what
 * made the old per-class fh161-logo-check.js measurement meaningless: see
 * tools/fh169_logo_audit.py's discovery that drove this rebuild). Compares
 * the live rendered box against each logo's own expected value from
 * tools/fh170-logo-sizes.json (the sqrt(70px) target, capped at max width
 * 170px / max height 52px -- or 64px for marks taller than wide / near-
 * square, ratio<=1.1, FH171 item 3 -- and uniformly shrunk when a cap is
 * hit, so a genuinely-capped square/crest mark is correctly expected to
 * be smaller than a wordmark, not flagged), at +/-12% tolerance.
 * Usage: node tools/logo-weight-check.js [--quiet] */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const WIDTHS = [1024, 1735];
const TOLERANCE = 0.12;

async function measure(page) {
  return page.evaluate(async () => {
    document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; });
    const tiles = Array.from(document.querySelectorAll('.lt')).filter((t) => t.querySelector('.lg'));
    await Promise.all(tiles.map((t) => {
      const i = t.querySelector('img');
      return i.complete ? 0 : new Promise((r) => { i.onload = r; i.onerror = r; setTimeout(r, 4000); });
    }));
    return tiles.map((t) => {
      const lg = t.querySelector('.lg'), lr = lg.getBoundingClientRect(), img = t.querySelector('img');
      return {
        file: (img.getAttribute('src') || '').split('/').pop(),
        name: (img.getAttribute('alt') || '').replace(/ logo$/, ''),
        boxW: lr.width, boxH: lr.height,
        sqrtArea: Math.sqrt(lr.width * lr.height),
        loaded: img.complete && img.naturalWidth > 0,
      };
    });
  });
}

async function main() {
  const quiet = process.argv.includes('--quiet');
  const sizes = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh170-logo-sizes.json'), 'utf8'));
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const fails = [];
  let total = 0;
  try {
    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: 1200 } });
      await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
      const rows = await measure(page);
      for (const r of rows) {
        total++;
        if (!r.loaded) { fails.push(`${width}px ${r.name} (${r.file}): image did not load`); continue; }
        const expected = sizes[r.file];
        if (!expected) { fails.push(`${width}px ${r.name} (${r.file}): no entry in fh170-logo-sizes.json`); continue; }
        const target = expected.expected_sqrt_area;
        const diff = Math.abs(r.sqrtArea - target) / target;
        if (diff > TOLERANCE) {
          fails.push(`${width}px ${r.name} (${r.file}): box sqrt-area ${r.sqrtArea.toFixed(1)}px, expected ${target.toFixed(1)}px (${(diff * 100).toFixed(0)}% off, limit 12%)`);
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (!quiet) console.log(`=== logo-weight-check: ${total} logo measurements across ${WIDTHS.length} widths ===`);
  if (fails.length) {
    console.log(`${fails.length} failure(s):`);
    for (const f of fails) console.log(' -', f);
  } else if (!quiet) {
    console.log('PASS: every logo box is within 12% of its own expected optical-weight target at 1024 and 1735.');
  }
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
