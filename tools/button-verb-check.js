#!/usr/bin/env node
/* tools/button-verb-check.js — standing rule 27 (FH149): action verbs on
 * buttons and links must say exactly where they lead. Finds every text
 * node that starts with one of the verbs this rule cares about (Watch,
 * Try, See, or the four retired verbs Walk/Open/Explore/View) and
 * classifies it by looking at the nearest href/onclick *before* that
 * text in the source (a deliberately simple text-node scan rather than
 * a full nested-tag parse, since this codebase's buttons/links are each
 * a single short leaf element and a generic HTML parser is overkill --
 * and brittle regex tag-balancing is worse than no balancing at all):
 *   - Retired verbs (Walk, Open, Explore, View) always fail.
 *   - "Watch ..." must have a nearby `playFilm(...)` call.
 *   - "Try ..." must have a nearby reference to "demo" (href or onclick).
 *   - "See ..." is reported but not failed (rule 27 does not constrain
 *     every possible destination a "See" label could have beyond "not a
 *     film, not interactive").
 *
 * Usage: node tools/button-verb-check.js [path/to/page.html ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const RETIRED = ['Walk', 'Open', 'Explore', 'View'];
const VERBS = ['Watch', 'Try', 'See', ...RETIRED];
const WINDOW = 800; // chars of preceding markup to search for href/onclick

function findPages() {
  const dir = path.join(REPO_ROOT, 'next');
  const out = [];
  (function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) out.push(path.relative(REPO_ROOT, full).replace(/\\/g, '/'));
    }
  })(dir);
  return out;
}

// (?![a-z]) stops "Open" from matching the first six letters of a
// different word like "Opens" -- the verb must be a whole word.
const TEXT_RE = new RegExp(`>(${VERBS.join('|')})(?![a-z])([^<]{0,70})<`, 'g');

function classify(verb, context) {
  if (RETIRED.includes(verb)) {
    return { ok: false, reason: `retired verb "${verb}"` };
  }
  if (verb === 'Watch') {
    const ok = /playFilm\(/.test(context);
    return { ok, reason: ok ? '' : 'Watch has no nearby playFilm(...) call' };
  }
  if (verb === 'Try') {
    // "nearby interactive demo" also covers this codebase's own demo
    // controls, which are wired by id via addEventListener elsewhere in
    // the page rather than an inline onclick (dStart/dOpen/dPosterBtn/
    // dEx/dPv).
    const ok = /demo/i.test(context) || /id="d(?:Open|Poster|Ex|Start|Pv)/.test(context);
    return { ok, reason: ok ? '' : 'Try has no nearby reference to the interactive demo' };
  }
  return { ok: true, reason: '' };
}

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : findPages();
  const rows = [];
  let failures = 0;
  for (const rel of pages) {
    const file = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    let m;
    TEXT_RE.lastIndex = 0;
    while ((m = TEXT_RE.exec(html))) {
      const verb = m[1];
      const label = (verb + m[2]).replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·').trim();
      // Skip headings (<h1>-<h6>) -- rule 27 constrains button/link
      // verbs, not narrative headline copy.
      const tagM = /<([a-z0-9]+)(?:\s[^>]*)?$/i.exec(html.slice(Math.max(0, m.index - 300), m.index));
      if (tagM && /^h[1-6]$/i.test(tagM[1])) continue;
      const windowStart = Math.max(0, m.index - WINDOW);
      const context = html.slice(windowStart, m.index);
      const { ok, reason } = classify(verb, context);
      rows.push({ page: rel, label, verb, ok, reason });
      if (!ok) failures++;
    }
  }

  console.log('\nPage                                                     | Label                                   | Verb    | Result');
  console.log('----------------------------------------------------------|-----------------------------------------|---------|-------');
  for (const r of rows) {
    console.log(`${r.page.padEnd(58)} | ${r.label.slice(0, 40).padEnd(40)} | ${r.verb.padEnd(7)} | ${r.ok ? 'PASS' : 'FAIL (' + r.reason + ')'}`);
  }
  console.log(`\n${failures} button-verb failure(s) across ${rows.length} verb-led label(s) on ${pages.length} page(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
