#!/usr/bin/env node
/* tools/check-all.js — runs every static check and prints one PASS/FAIL
 * table. Does NOT run screenshots or deploy (those are explicit, separate
 * steps). Usage: node tools/check-all.js */
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');

const CHECKS = [
  ['validate-html', 'validate-html.js'],
  ['product-name', 'product-name-check.js'],
  ['numbers (advisory)', 'numbers-check.js'],
  ['contrast', 'contrast-check.js'],
  ['orphan (rendered)', 'orphan-check.js'],
  ['overlap (rendered)', 'overlap-check.js'],
  ['contoso-url', 'contoso-url-check.js'],
  ['empty-element', 'empty-element-check.js'],
  ['broken-image', 'broken-image-check.js'],
  ['layer-card-border', 'layer-card-check.js'],
  ['chapter-fit (advisory)', 'chapter-audit.js'],
  ['video-endcard', 'video-endcard-check.js'],
  ['section-order (FH115)', 'fh115-section-order-check.js'],
  ['outcomes-menu-count (FH115)', 'fh115-outcomes-menu-check.js'],
  ['vision-card (FH115)', 'fh115-vision-card-check.js'],
  ['submenu-dropdown (FH135)', 'fh135-submenu-check.js'],
  ['demo-responsive (FH136)', 'fh136-demo-responsive-check.js'],
  ['shake (FH139)', 'shake-check.js'],
  ['device-screen (FH141)', 'fh141-device-check.js'],
  ['section-fit (FH142)', 'fh142-section-fit-check.js'],
  ['marker-alignment (FH142)', 'fh142-marker-align-check.js'],
  ['scroll-width (FH142)', 'fh142-scroll-width-check.js'],
];

const results = [];
for (const [label, script] of CHECKS) {
  try {
    const out = execFileSync('node', [path.join(__dirname, script)], { encoding: 'utf8' });
    results.push({ label, pass: true, tail: out.trim().split('\n').slice(-1)[0] });
  } catch (e) {
    const out = (e.stdout || '').toString();
    results.push({ label, pass: false, tail: out.trim().split('\n').slice(-1)[0] || e.message });
  }
}

console.log('\nCheck                           | Result | Detail');
console.log('---------------------------------|--------|-------');
for (const r of results) {
  console.log(`${r.label.padEnd(32)} | ${(r.pass ? 'PASS' : 'FAIL').padEnd(6)} | ${r.tail}`);
}
const hardFailures = results.filter((r) => !r.pass && !r.label.includes('(advisory)'));
console.log(`\n${hardFailures.length === 0 ? 'ALL CHECKS PASS' : hardFailures.length + ' CHECK(S) FAILED'}`);
process.exit(hardFailures.length ? 1 : 0);
