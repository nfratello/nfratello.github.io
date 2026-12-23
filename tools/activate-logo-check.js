#!/usr/bin/env node
/* tools/activate-logo-check.js — FH166 item 2: every customer card ("They
 * made the switch") and every peer tile ("Your peers, by industry") on
 * next/Activate/ must show a real logo image that actually loads (HTTP 200,
 * naturalWidth > 0). No tile may fall back to a typed name (.lgn). Blocking,
 * no allowlist, per the prompt's own "Done means".
 * Usage: node tools/activate-logo-check.js [--quiet] */
'use strict';
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

async function main() {
  const quiet = process.argv.includes('--quiet');
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const fails = [];
  let total = 0;
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
    await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
    const result = await page.evaluate(async () => {
      const cards = Array.from(document.querySelectorAll('#whoGrid .card.sw'));
      const tiles = Array.from(document.querySelectorAll('#on365 .lt'));
      const rows = [];
      for (const el of [...cards, ...tiles]) {
        const name = (el.getAttribute('title') || el.querySelector('b')?.textContent || el.querySelector('.kk')?.textContent || '').trim();
        const nameOnly = el.querySelector('.lgn');
        const img = el.querySelector('img');
        if (nameOnly && !img) { rows.push({ name: nameOnly.textContent.trim(), ok: false, reason: 'shows typed name only (.lgn), no logo image' }); continue; }
        if (!img) { rows.push({ name: name || '(unlabelled)', ok: false, reason: 'no <img> and no .lgn found in this tile' }); continue; }
        if (!img.complete || img.naturalWidth === 0) {
          await new Promise((r) => { img.onload = r; img.onerror = r; setTimeout(r, 4000); });
        }
        rows.push({ name: name || img.alt || '(unnamed)', ok: img.complete && img.naturalWidth > 0, reason: img.complete && img.naturalWidth > 0 ? '' : `image did not load (naturalWidth=${img.naturalWidth})`, src: img.currentSrc || img.src });
      }
      return rows;
    });
    for (const r of result) {
      total++;
      if (!r.ok) fails.push(`${r.name}: ${r.reason}`);
    }
    await page.close();
  } finally {
    await browser.close();
    server.close();
  }
  if (!quiet) {
    console.log(`=== activate-logo-check: ${total} customer cards + peer tiles checked on next/Activate/ ===`);
  }
  if (fails.length) {
    console.log(`${fails.length} tile(s) without a loading real logo (BLOCKING, no allowlist):`);
    for (const f of fails) console.log(' -', f);
  } else if (!quiet) {
    console.log(`PASS: all ${total} customer cards + peer tiles show a real logo image that loaded (HTTP 200, naturalWidth>0).`);
  }
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
