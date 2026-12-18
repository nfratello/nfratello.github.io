#!/usr/bin/env node
/* tools/layer-card-check.js — flags the FH104 Update 1 regression: a
 * "Better together" layer card (`class="layer"`) with a coloured border on
 * EVERY side (old buggy `style="border-color:#hex"`, which the CSS applies
 * to all four sides) instead of only a 4px colour bar on the top edge
 * (`style="--c:#hex"`, consumed by `border-block-start:4px solid var(--c)`).
 * Added for FH104 after Nick found a coloured outline (not a top bar) on
 * the Hospitality industry page's layer cards, traced to every industry
 * page template plus the Hub home.
 * Static/source-based: no browser needed. Usage: node tools/layer-card-check.js */
'use strict';
const path = require('path');
const fs = require('fs');
const { listHtmlFiles, REPO_ROOT } = require('./lib');

const BUGGY = /<div class="layer" style="border-color:/g;

let failures = 0;
for (const file of listHtmlFiles()) {
  const html = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = BUGGY.exec(html))) {
    const line = html.slice(0, m.index).split('\n').length;
    console.log(`${path.relative(REPO_ROOT, file)}:${line}: layer card uses coloured outline (style="border-color:...") instead of top colour bar (style="--c:...")`);
    failures++;
  }
}
console.log(`\n${failures} layer card(s) with the coloured-outline regression found.`);
process.exit(failures ? 1 : 0);
