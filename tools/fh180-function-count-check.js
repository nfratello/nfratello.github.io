#!/usr/bin/env node
/* tools/fh180-function-count-check.js (FH180): for each function, the /next/ home-card count equals the
 * rows on /next/functions/<slug>/; every row link resolves to a /next/ outcome page (file exists = 200 when
 * served); every row's Runs on includes that function's Dynamics 365 app; no page says "only rebuilt";
 * the summary line matches; every outcome that runs on the app is listed (no missing rows).
 * Usage: node tools/fh180-function-count-check.js */
'use strict';
const fs = require('fs'), path = require('path');
const nx = path.join(__dirname, '..', 'next');
const FN = {
  'sales': ['Sales', 'Sales'],
  'customer-service': ['Customer Service', 'Service|Customer Service'],
  'field-service': ['Field Service', 'Field Service'],
  'finance': ['Finance', 'Finance'],
  'supply-chain-and-operations': ['Supply Chain Management', 'Supply chain'],
  'projects': ['Project Operations', 'Project Operations'],
};
const IND = ['Hospitality', 'Education', 'Energy', 'FinancialServices', 'Health', 'HighTech', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const norm = s => s.replace(/&nbsp;/g, ' ').trim();
const chipsOf = r => [...r.matchAll(/<span>([^<]+)<\/span><\/div>(?=<span class="pconn"|<\/div>)/g)].map(m => norm(m[1])).filter(c => c !== 'Cowork');
const rowsOf = h => h.split('<tr ').slice(1).filter(x => /^[^>]*data-outcome="/.test(x));

const fails = [];
const home = fs.readFileSync(path.join(nx, 'index.html'), 'utf8');
const expected = {};
for (const ind of IND) for (const r of rowsOf(fs.readFileSync(path.join(nx, ind, 'index.html'), 'utf8')))
  for (const [slug, [, chips]] of Object.entries(FN))
    if (chipsOf(r).some(c => chips.split('|').includes(c))) (expected[slug] = expected[slug] || []).push(ind + '/' + r.match(/data-outcome="([^"]+)"/)[1]);

for (const [slug, [app, chips]] of Object.entries(FN)) {
  const h = fs.readFileSync(path.join(nx, 'functions', slug, 'index.html'), 'utf8');
  const rows = rowsOf(h);
  const card = home.match(new RegExp(`href="functions/${slug}/">.*?font-size:13px">(\\d+) outcomes?`, 's'));
  const cardN = card ? +card[1] : -1;
  if (cardN !== rows.length) fails.push(`${slug}: home card says ${cardN}, page has ${rows.length} rows`);
  if (/only rebuilt/i.test(h)) fails.push(`${slug}: contains "only rebuilt"`);
  const seen = [];
  for (const r of rows) {
    const href = (r.match(/class="oname" href="([^"]+)"/) || [])[1];
    const m = href && href.match(/^\.\.\/\.\.\/([A-Za-z]+)\/Outcomes\/([^/]+)\/$/);
    if (!m || !IND.includes(m[1])) { fails.push(`${slug}: bad row link ${href}`); continue; }
    if (!fs.existsSync(path.join(nx, m[1], 'Outcomes', m[2], 'index.html'))) fails.push(`${slug}: ${href} does not exist`);
    seen.push(m[1] + '/' + m[2]);
    if (!chipsOf(r).some(c => chips.split('|').includes(c))) fails.push(`${slug}: ${m[2]} Runs on lacks ${app} (${chipsOf(r).join(', ')})`);
  }
  const want = expected[slug] || [];
  for (const w of want) if (!seen.includes(w)) fails.push(`${slug}: missing ${w}`);
  const inds = new Set(seen.map(s => s.split('/')[0])).size;
  if (!h.replace(/&nbsp;/g, ' ').includes(`${rows.length} outcomes across ${inds} industries that run on Dynamics 365 ${app}.`)) fails.push(`${slug}: summary line missing or wrong`);
  console.log(`${slug}: card ${cardN}, rows ${rows.length}, industries ${inds}`);
}
if (fails.length) { console.log('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('fh180-function-count-check: PASS');
