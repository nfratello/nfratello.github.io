#!/usr/bin/env node
/* tools/fh166d-peer-pills-check.js — blocking, no allowlist. Every
 * industry page's "Your peers, already doing it" section must have
 * exactly two pill buttons: "See who switched" (unchanged Activate
 * link) and "See all Dynamics 365 stories" with the exact href from
 * this run's table, target="_blank" rel="noopener", and the external-
 * link arrow icon. Usage: node tools/fh166d-peer-pills-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const EXPECTED = {
  Hospitality: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atravel-transportation',
  Manufacturing: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Amanufacturing',
  HighTech: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atechnology',
  Telecom: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atelecommunications%2Cindustry%3Amedia',
  Health: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Ahealthcare',
  FinancialServices: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Afinancial-services',
  Retail: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aretail-consumer-goods',
  Energy: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aenergy-resources',
  ProfessionalServices: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aprofessional-services',
  Education: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Agovernment%2Cindustry%3Aeducation',
};

function main() {
  const fails = [];
  for (const [industry, want] of Object.entries(EXPECTED)) {
    const file = path.join(REPO_ROOT, 'next', industry, 'index.html');
    if (!fs.existsSync(file)) { fails.push(`${industry}: page not found`); continue; }
    const html = fs.readFileSync(file, 'utf8');
    const section = html.match(/<div class="peer-pills">([\s\S]*?)<\/div>/);
    if (!section) { fails.push(`${industry}: no .peer-pills section found`); continue; }
    const seg = section[1];
    const switched = seg.match(/<a class="peer-pill" href="(\.\.\/Activate\/\?industry=[a-z]+#who)">See who switched<\/a>/);
    if (!switched) fails.push(`${industry}: "See who switched" pill missing or malformed`);
    const all = seg.match(/<a class="peer-pill" href="([^"]+)" target="_blank" rel="noopener">See all Dynamics&nbsp;365 stories/);
    if (!all) { fails.push(`${industry}: "See all Dynamics 365 stories" pill missing, or missing target="_blank" rel="noopener"`); continue; }
    if (all[1] !== want) fails.push(`${industry}: href mismatch\n     got:  ${all[1]}\n     want: ${want}`);
    if (!/arrow-up-right|polyline points="7 7 17 7 17 17"/.test(seg)) fails.push(`${industry}: missing external-link arrow icon`);
  }
  console.log(`=== fh166d-peer-pills-check: ${Object.keys(EXPECTED).length} industry pages ===`);
  if (fails.length) {
    console.log(`${fails.length} peer-pill failure(s) (BLOCKING, no allowlist):`);
    for (const f of fails) console.log(' -', f);
  } else {
    console.log('PASS: all 10 pages have both pills with byte-identical hrefs.');
  }
  process.exit(fails.length ? 1 : 0);
}
main();
