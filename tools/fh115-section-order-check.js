#!/usr/bin/env node
/* tools/fh115-section-order-check.js — design-standards rule 50 (FH115):
 * fails if any industry page (all 13 except Legal Services, which was
 * explicitly not touched by FH115) does not have its top-level sections in
 * the fixed order: hero, together, film (where present), outcomes,
 * day (where present), stories, why, brief. */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const HUB = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub');
const INDUSTRIES = ['Hospitality', 'AEC', 'Manufacturing', 'Retail', 'Health', 'FinancialServices',
  'Energy', 'HighTech', 'ProfessionalServices', 'Education', 'Government', 'Mobility', 'Telecom'];
const REQUIRED_ORDER = ['hero', 'together', 'film', 'outcomes', 'day', 'stories', 'why', 'brief'];

const failures = [];
for (const industry of INDUSTRIES) {
  const file = path.join(HUB, industry, 'index.html');
  if (!fs.existsSync(file)) { failures.push(`${industry}: index.html missing`); continue; }
  const content = fs.readFileSync(file, 'utf8');
  const ids = [];
  const re = /<section id="([a-z]+)"/g;
  let m;
  while ((m = re.exec(content))) {
    if (REQUIRED_ORDER.includes(m[1])) ids.push(m[1]);
  }
  // The page's own id order, filtered to only ids present, must be a
  // subsequence of REQUIRED_ORDER in the same relative order.
  const expected = REQUIRED_ORDER.filter((id) => ids.includes(id));
  const matches = ids.length === expected.length && ids.every((id, i) => id === expected[i]);
  if (!matches) {
    failures.push(`${industry}: found order [${ids.join(',')}], expected [${expected.join(',')}]`);
  }
}

if (failures.length === 0) {
  console.log(`PASS: ${INDUSTRIES.length} industry page(s) all have correct section order.`);
  process.exit(0);
} else {
  console.log('FAIL: section order violation(s):');
  for (const f of failures) console.log(`  ${f}`);
  process.exit(1);
}
