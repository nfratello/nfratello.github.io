#!/usr/bin/env node
// FH166d: inventory every success-story card image (hero + 2 cards) across
// all 10 industry pages, for the site-wide story-card sweep.
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const industries = ['Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'FinancialServices', 'Retail', 'Energy', 'ProfessionalServices', 'Education'];
const out = [];
for (const ind of industries) {
  const p = path.join(REPO, 'next', ind, 'index.html');
  if (!fs.existsSync(p)) { console.log('MISSING', p); continue; }
  const html = fs.readFileSync(p, 'utf8');
  const himMatch = html.match(/<div class="ss-him"><img src="([^"]+)"/);
  const heroKk = html.match(/<div class="ss-kk">FROM THE FIELD[^<]*<\/div>/);
  const dtRe = /<div class="ss-dt"><div class="ss-dim"><img src="([^"]+)"[^>]*><\/div>.*?<div class="ss-kk">([^<]+)<\/div>/gs;
  const cards = [];
  let m;
  while ((m = dtRe.exec(html))) cards.push({ src: m[1], kk: m[2] });
  out.push({ industry: ind, hero: himMatch ? himMatch[1] : null, heroKk: heroKk ? heroKk[0] : null, cards });
}
fs.writeFileSync(path.join(__dirname, 'fh166d_story_inventory.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
