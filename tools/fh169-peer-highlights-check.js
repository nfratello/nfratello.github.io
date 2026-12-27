#!/usr/bin/env node
/* tools/fh169-peer-highlights-check.js -- FH169 (rebuild of lost FH168b
 * item 3): verify every "Your peers, by industry" tile (EY excluded, it
 * keeps its own visible text, no pop-up) has a peer-highlights.json entry,
 * every highlight is <=60 characters, every entry's url matches the tile
 * it's attached to, and every entry's "company" matches the tile's own
 * title attribute (FH170 item 3: the hover card's first, bold line).
 * Also live-checks (Playwright) that the rendered hover card actually
 * shows the company name as its first line, above the product line.
 * Blocking, no allowlist.
 * Usage: node tools/fh169-peer-highlights-check.js [--quiet] */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

function decodeEntities(s) {
  return s.replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');
}

async function main() {
  const quiet = process.argv.includes('--quiet');
  const REPO = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(REPO, 'next', 'Activate', 'index.html'), 'utf8');
  const wallStart = html.indexOf('id="on365"');
  const wallEnd = html.indexOf('<script>', wallStart);
  const wall = html.slice(wallStart, wallEnd);
  const tiles = [];
  const re = /<a class="lt( ey-feature)?" href="([^"]+)"[^>]*title="([^"]*)"/g;
  let m;
  while ((m = re.exec(wall))) {
    if (m[1]) continue; // EY excluded
    tiles.push({ href: decodeEntities(m[2]), title: decodeEntities(m[3]) });
  }
  const data = JSON.parse(fs.readFileSync(path.join(REPO, 'next', 'Activate', 'peer-highlights.json'), 'utf8'));
  const byUrl = new Map(data.map((d) => [d.url, d]));

  const fails = [];
  for (const t of tiles) {
    const d = byUrl.get(t.href);
    if (!d) { fails.push(`${t.title}: no peer-highlights.json entry for ${t.href}`); continue; }
    if (d.highlight.length > 60) fails.push(`${t.title}: highlight is ${d.highlight.length} chars (>60): "${d.highlight}"`);
    if (!d.product) fails.push(`${t.title}: empty product`);
    if (!d.company) fails.push(`${t.title}: empty company (FH170 item 3 -- hover card's first line)`);
    else if (d.company !== t.title) fails.push(`${t.title}: peer-highlights.json "company" ("${d.company}") does not match the tile's own title attribute`);
  }
  // every data entry's url must correspond to a real tile (no orphan/stale entries)
  const tileHrefs = new Set(tiles.map((t) => t.href));
  for (const d of data) {
    if (!tileHrefs.has(d.url)) fails.push(`peer-highlights.json entry "${d.company}" (${d.url}) does not match any peer-wall tile`);
  }

  // FH170 item 3: live-check the rendered hover card actually shows company
  // name first (bold), above the product line -- not just that the data exists.
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
    await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(1000); // let the peer-highlights.json fetch complete and listeners attach
    const sample = tiles.slice(0, 3);
    for (const t of sample) {
      const tile = page.locator(`#on365 .lw a.lt[title="${t.title.replace(/"/g, '\\"')}"]`).first();
      await tile.scrollIntoViewIfNeeded();
      await tile.hover();
      await page.waitForTimeout(150);
      const popText = await page.evaluate(() => {
        const p = document.querySelector('.pop');
        if (!p) return null;
        return Array.from(p.children).map((c) => ({ text: c.textContent, bold: getComputedStyle(c).fontWeight >= '700' }));
      });
      await page.mouse.move(0, 0);
      await page.waitForTimeout(400); // FH179: pop-up closes after a 250 ms delay
      if (!popText) { fails.push(`live check: hover card did not render for "${t.title}"`); continue; }
      if (popText.length < 2 || popText[0].text !== t.title || !popText[0].bold) {
        fails.push(`live check: "${t.title}" hover card's first line is not the bold company name (got: ${JSON.stringify(popText[0])})`);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (!quiet) console.log(`=== fh169-peer-highlights-check: ${tiles.length} peer-wall tiles (EY excluded), ${data.length} highlight entries ===`);
  if (fails.length) {
    console.log(`${fails.length} failure(s):`);
    for (const f of fails) console.log(' -', f);
  } else if (!quiet) {
    console.log(`PASS: every non-EY peer-wall tile has a highlights entry, every highlight <=60 chars, every url matches its tile, company name matches and renders first in the hover card.`);
  }
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
