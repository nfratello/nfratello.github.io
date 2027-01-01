#!/usr/bin/env node
/* tools/fh183e-solve.js: reads the probe dump (fh183e-hero-face-check.js --solve dump.json), grid-searches a
 * desktop focal point (--bpd, 1200/1366/1440/1735) and a stacked-band focal point (--bpn, 1024/768/390) per page
 * so every face passes. Writes tools/fh183e-positions.json (existing "img" re-crops are kept) and lists pages with no solution. */
'use strict';
const fs = require('fs'), path = require('path');
const { evaluate } = require('./fh183e-hero-face-check');
const dump = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = fs.existsSync(path.join(__dirname, 'fh183e-positions.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'fh183e-positions.json'), 'utf8')) : {};
const unsolved = [];
function search(byW, ws, xs, ys) {
  let best = null;
  for (const y of ys) for (const x of xs) {
    let bad = 0;
    for (const w of ws) { const d = byW[w]; if (d && d.p.kind !== 'none') bad += evaluate(d.p, d.faces, [x / 100, y / 100]).length ? 1 : 0; }
    if (bad === 0) { const score = Math.abs(x - 80) + Math.abs(y - 18); if (!best || score < best.score) best = { x, y, score }; }
  }
  return best;
}
const X = [], Y = []; for (let i = 0; i <= 100; i += 2) X.push(i); for (let i = 0; i <= 100; i += 2) Y.push(i);
for (const [page, byW] of Object.entries(dump)) {
  const any = Object.values(byW)[0]; if (!any || any.p.kind !== 'outcome') continue;
  const slug = page.split('/').pop();
  const d = search(byW, [1200, 1366, 1440, 1735], X, Y), n = search(byW, [1024, 768, 390], X, Y);
  if (d && n) out[slug] = Object.assign(out[slug] || {}, { bpd: `${d.x}% ${d.y}%`, bpn: `${n.x}% ${n.y}%` });
  else unsolved.push(`${page} desktop:${d ? 'ok' : 'NO'} band:${n ? 'ok' : 'NO'}`);
}
fs.writeFileSync(path.join(__dirname, 'fh183e-positions.json'), JSON.stringify(out, null, 1));
console.log(`solved ${Object.keys(out).length}; unsolved ${unsolved.length}`); unsolved.forEach(u => console.log('  ' + u));