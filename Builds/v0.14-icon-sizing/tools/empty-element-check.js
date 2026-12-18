#!/usr/bin/env node
/* tools/empty-element-check.js — flags empty chip/pill/button/box elements:
 * no visible text, no <img>, no background-icon class, and not a known
 * decorative element (aria-hidden icon swatches, gradient overlays, dots).
 * Added for FH98 after Nick found an empty rounded box left on a Hub page.
 * Static/source-based: no browser needed. Usage: node tools/empty-element-check.js */
'use strict';
const path = require('path');
const fs = require('fs');
const { listHtmlFiles, REPO_ROOT } = require('./lib');

// Classes that are legitimately empty by design (decorative chrome, not content chips).
const ALLOW_CLASS = /\b(dot|ms|wic|lci|fade|ldiv|fwdiv|mstrip|pi|bar-fill|spinner|swatch)\b/;
// Only look at elements whose class suggests they are meant to hold content:
// chip/pill/tag/badge/button/box-like UI that should always show text or an icon.
const TARGET_CLASS = /\b(chip|pill|badge|btn|button|tagbox|box)\b/i;

let failures = 0;
for (const file of listHtmlFiles()) {
  const html = fs.readFileSync(file, 'utf8');
  const re = /<(span|div|a|button)\b([^>]*)>(\s*)<\/\1>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[2];
    if (/aria-hidden="true"/.test(attrs)) continue; // decorative icon/swatch spans
    const classMatch = attrs.match(/class="([^"]*)"/);
    const classes = classMatch ? classMatch[1] : '';
    if (!TARGET_CLASS.test(classes)) continue; // not a content-bearing chip/pill/button/box
    if (ALLOW_CLASS.test(classes)) continue;
    const line = html.slice(0, m.index).split('\n').length;
    console.log(`${path.relative(REPO_ROOT, file)}:${line}: empty element <${m[1]} class="${classes}"></${m[1]}>`);
    failures++;
  }
}
console.log(`\n${failures} empty chip/pill/button/box element(s) found.`);
process.exit(failures ? 1 : 0);
