#!/usr/bin/env node
/* tools/fh183f-thumb-check.js (FH183f)
 * Every hero background and film thumbnail on outcome, industry and Salesforce pages must be listed in
 * tools/image-kind.json as kind "photo". FAIL on kind "slide" or "screen", or on an image that is not listed.
 * Usage: node tools/fh183f-thumb-check.js [--write-template] */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const KINDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'image-kind.json'), 'utf8'));

function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name === 'index.html' && /next[\\/](Salesforce|[A-Za-z]+([\\/]Outcomes[\\/][^\\/]+)?)[\\/]index\.html$/.test(p)) out.push(p);
  }
  return out;
}

function heroAndThumb(t) {
  const bg = (/class="ph"[^>]*background-image:url\(['"]?([^'")]+)/.exec(t) || /<img class="herophoto"[^>]*src="([^"]+)"/.exec(t) || [])[1];
  const th = (/class="vi"><img src="([^"]+)"/.exec(t) || /class="vcard"[\s\S]{0,400}?<img[^>]*src="([^"]+)"/.exec(t) || [])[1];
  return [bg, th].filter(Boolean).map(s => path.basename(s.split('?')[0]));
}

const pages = walk(path.join(ROOT, 'next'), []);
const fails = [];
let n = 0;
for (const p of pages) {
  for (const img of heroAndThumb(fs.readFileSync(p, 'utf8'))) {
    n++;
    const k = KINDS[img];
    if (!k) fails.push(`${path.relative(ROOT, p)}: ${img} not listed in tools/image-kind.json`);
    else if (k !== 'photo') fails.push(`${path.relative(ROOT, p)}: ${img} is a ${k}, not a photo`);
  }
}
if (fails.length) { console.log(`FAIL fh183f-thumb-check: ${fails.length} problem(s)\n  ` + fails.join('\n  ')); process.exit(1); }
console.log(`PASS fh183f-thumb-check: ${n} hero/thumbnail images on ${pages.length} pages, all kind "photo"`);
