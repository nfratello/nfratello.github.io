#!/usr/bin/env node
/* tools/fh121-hub-linkedin-cta.js — FH121: convert the Hub repo's Brief
 * subscribe CTAs (nav "Subscribe" link on every page, the Hub home's
 * "Subscribe to The Brief" teaser card, and the embedded Brief section on
 * industry pages) from the old microsoft-brief/#join anchor to the Follow on
 * LinkedIn button, matching the microsoft-brief repo's own LI_URL constant.
 * Idempotent — safe to re-run. Usage: node tools/fh121-hub-linkedin-cta.js */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LI_URL = 'https://aka.ms/MicrosoftBriefNewsletter';

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function countReplace(str, re, replacement) {
  let n = 0;
  const next = str.replace(re, (...args) => { n++; return typeof replacement === 'function' ? replacement(...args) : replacement; });
  return { next, n };
}

const files = walk(ROOT, []);
const report = {};
function bump(file, key, n) {
  if (!n) return;
  report[file] = report[file] || {};
  report[file][key] = (report[file][key] || 0) + n;
}

for (const file of files) {
  const relFile = path.relative(ROOT, file).replace(/\\/g, '/');
  const original = fs.readFileSync(file, 'utf8');
  let html = original;

  // R1: global nav "Subscribe" CTA (appears twice per page: main nav + mobile gmenu).
  {
    const re = /<a class="cta" href="https:\/\/nfratello\.github\.io\/microsoft-brief\/#join">Subscribe<\/a>/g;
    const r = countReplace(html, re, `<a class="cta li-cta" href="${LI_URL}" target="_blank" rel="noopener">Follow on LinkedIn</a>`);
    html = r.next; bump(relFile, 'nav-cta', r.n);
  }

  // R2: Hub home "Subscribe to The Brief" teaser card button.
  {
    const re = /<a class="btn btn-brief" href="https:\/\/nfratello\.github\.io\/microsoft-brief\/#join">Subscribe\s*to\s*The\s*Brief<\/a>/g;
    const r = countReplace(html, re, `<a class="btn btn-brief li-cta" href="${LI_URL}" target="_blank" rel="noopener">Follow on LinkedIn</a>`);
    html = r.next; bump(relFile, 'home-brief-card', r.n);
  }

  // R3: embedded Brief section "Subscribe on LinkedIn" button on each industry page.
  {
    const re = /<a class="li" href="https:\/\/nfratello\.github\.io\/microsoft-brief\/#join" target="_blank" rel="noopener">Subscribe on\s*LinkedIn<\/a>/g;
    const r = countReplace(html, re, `<a class="li li-cta" href="${LI_URL}" target="_blank" rel="noopener">Follow on LinkedIn</a>`);
    html = r.next; bump(relFile, 'industry-brief-section', r.n);
  }

  if (html !== original) fs.writeFileSync(file, html, 'utf8');
}

const changedFiles = Object.keys(report);
console.log(`Touched ${changedFiles.length} files.`);
for (const f of changedFiles) {
  const parts = Object.entries(report[f]).map(([k, v]) => `${k}=${v}`).join(', ');
  console.log(`  ${f}: ${parts}`);
}
