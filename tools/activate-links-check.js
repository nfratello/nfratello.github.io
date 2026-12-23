#!/usr/bin/env node
/* tools/activate-links-check.js — FH166b: next/Activate/'s "Your peers, by
 * industry" section must carry exactly one "See all Dynamics 365 <industry>
 * stories" link per industry group, with an href byte-identical to the
 * table in FH166b_2026-12-22_Activate_See_All_Stories_Links.md (no
 * re-encoding/trailing-slash normalization), opening in a new tab with
 * rel="noopener". Blocking, no allowlist.
 * Usage: node tools/activate-links-check.js [--quiet] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const EXPECTED = {
  hospitality: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atravel-transportation',
  manufacturing: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Amanufacturing',
  hightech: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atechnology',
  telecom: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atelecommunications%2Cindustry%3Amedia',
  health: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Ahealthcare',
  financialservices: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Afinancial-services',
  retail: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aretail-consumer-goods',
  energy: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aenergy-resources',
  professionalservices: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aprofessional-services',
  education: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Agovernment%2Cindustry%3Aeducation',
};

function main() {
  const quiet = process.argv.includes('--quiet');
  const file = path.join(REPO_ROOT, 'next', 'Activate', 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const fails = [];
  const starts = [...html.matchAll(/<div class="ind" id="wall-([a-z]+)">/g)].map((m) => ({ key: m[1], idx: m.index }));
  const joinIdx = html.indexOf('<div id="join"');
  for (let i = 0; i < starts.length; i++) {
    const { key, idx } = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1].idx : joinIdx;
    const segment = html.slice(idx, end);
    const want = EXPECTED[key];
    if (!want) { fails.push(`${key}: no expected URL in this check's table (unknown industry group)`); continue; }
    const m = segment.match(/See all Dynamics&nbsp;365 ([^<]*) stories<\/a>/);
    const linkTagM = segment.match(/<a class="link" href="([^"]*)" target="_blank" rel="noopener"[^>]*>See all Dynamics&nbsp;365/);
    if (!m || !linkTagM) { fails.push(`${key}: missing "See all Dynamics 365 ... stories" link`); continue; }
    const href = linkTagM[1];
    if (href !== want) fails.push(`${key}: href mismatch\n     got:  ${href}\n     want: ${want}`);
  }
  for (const key of Object.keys(EXPECTED)) {
    if (!starts.some((s) => s.key === key)) fails.push(`${key}: industry group not found on the page at all`);
  }
  if (!quiet) console.log(`=== activate-links-check: ${starts.length} industry groups, ${Object.keys(EXPECTED).length} expected links ===`);
  if (fails.length) {
    console.log(`${fails.length} "See all stories" link failure(s) (BLOCKING, no allowlist):`);
    for (const f of fails) console.log(' -', f);
  } else if (!quiet) {
    console.log(`PASS: all 10 "See all Dynamics 365 <industry> stories" links present with byte-identical hrefs.`);
  }
  process.exit(fails.length ? 1 : 0);
}
main();
