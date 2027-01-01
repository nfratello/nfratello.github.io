#!/usr/bin/env node
/* tools/fh183e-solve-industry.js: grid-searches object-position per industry hero from a probe dump
 * (fh183e-hero-face-check.js --solve dump.json) for three bands: stacked (<=1199: 1024/768/390),
 * 1200-1299 (1200) and >=1300 (1366/1440/1735), and rewrites the page-level .herophoto rule with media queries.
 * Usage: node tools/fh183e-solve-industry.js dump.json [--write] */
'use strict';
const fs = require('fs'), path = require('path');
const { evaluate } = require('./fh183e-hero-face-check');
const { REPO_ROOT } = require('./lib');
const dump = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const write = process.argv.includes('--write');
const BANDS = [[1200], [1366, 1440, 1735], [1024, 768, 390]];
function solve(ds) {
  let best = null;
  for (let y = 0; y <= 100; y++) for (let x = 0; x <= 100; x++) {
    const bad = ds.reduce((n, d) => n + (evaluate(d.p, d.faces, [x / 100, y / 100], 16).length ? 1 : 0), 0);
    const s = Math.abs(x - 50) + Math.abs(y - 20);
    if (!best || bad < best.bad || (bad === best.bad && s < best.s)) best = { x, y, bad, s };
  }
  return best;
}
for (const [page, byW] of Object.entries(dump)) {
  if (page.includes('/')) continue;
  const r = BANDS.map(b => solve(b.map(w => byW[w]).filter(d => d && d.p.kind === 'industry' && d.p.box)));
  console.log(`${page}: ` + r.map(b => `${b.x}% ${b.y}% bad ${b.bad}`).join(' | '));
  if (write) {
    const f = path.join(REPO_ROOT, 'next', page, 'index.html');
    const t = fs.readFileSync(f, 'utf8');
    const css = `.herophoto{object-position:${r[1].x}% ${r[1].y}% !important}@media (min-width:1200px) and (max-width:1299px){.herophoto{object-position:${r[0].x}% ${r[0].y}% !important;height:76% !important;top:0 !important;bottom:auto !important}}@media (max-width:1199px){.herophoto{object-position:${r[2].x}% ${r[2].y}% !important}}`;
    const u = t.replace(/\.herophoto\{object-position:[^}]*\}(@media[^{]*\{\.herophoto\{object-position:[^}]*\}\})*/, css);
    if (u !== t) fs.writeFileSync(f, u);
  }
}
