#!/usr/bin/env node
/* tools/fh169-peer-highlights-check.js -- FH169 (rebuild of lost FH168b
 * item 3): verify every "Your peers, by industry" tile (EY excluded, it
 * keeps its own visible text, no pop-up) has a peer-highlights.json entry,
 * every highlight is <=60 characters, and every entry's url matches the
 * tile it's attached to. Blocking, no allowlist.
 * Usage: node tools/fh169-peer-highlights-check.js [--quiet] */
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..');

function main() {
  const quiet = process.argv.includes('--quiet');
  const html = fs.readFileSync(path.join(REPO, 'next', 'Activate', 'index.html'), 'utf8');
  const wallStart = html.indexOf('id="on365"');
  const wallEnd = html.indexOf('<script>', wallStart);
  const wall = html.slice(wallStart, wallEnd);
  const tiles = [];
  const re = /<a class="lt( ey-feature)?" href="([^"]+)"[^>]*title="([^"]*)"/g;
  let m;
  while ((m = re.exec(wall))) {
    if (m[1]) continue; // EY excluded
    tiles.push({ href: m[2].replace(/&#x27;/g, "'").replace(/&amp;/g, '&'), title: m[3] });
  }
  const data = JSON.parse(fs.readFileSync(path.join(REPO, 'next', 'Activate', 'peer-highlights.json'), 'utf8'));
  const byUrl = new Map(data.map((d) => [d.url, d]));

  const fails = [];
  for (const t of tiles) {
    const d = byUrl.get(t.href);
    if (!d) { fails.push(`${t.title}: no peer-highlights.json entry for ${t.href}`); continue; }
    if (d.highlight.length > 60) fails.push(`${t.title}: highlight is ${d.highlight.length} chars (>60): "${d.highlight}"`);
    if (!d.product) fails.push(`${t.title}: empty product`);
  }
  // every data entry's url must correspond to a real tile (no orphan/stale entries)
  const tileHrefs = new Set(tiles.map((t) => t.href));
  for (const d of data) {
    if (!tileHrefs.has(d.url)) fails.push(`peer-highlights.json entry "${d.company}" (${d.url}) does not match any peer-wall tile`);
  }

  if (!quiet) console.log(`=== fh169-peer-highlights-check: ${tiles.length} peer-wall tiles (EY excluded), ${data.length} highlight entries ===`);
  if (fails.length) {
    console.log(`${fails.length} failure(s):`);
    for (const f of fails) console.log(' -', f);
  } else if (!quiet) {
    console.log(`PASS: every non-EY peer-wall tile has a highlights entry, every highlight <=60 chars, every url matches its tile.`);
  }
  process.exit(fails.length ? 1 : 0);
}
main();
