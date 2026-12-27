'use strict';
const fs = require('fs'), path = require('path');
const nx = path.join(__dirname, '..', 'next');
for (const ind of ['Hospitality', 'Education', 'Energy', 'FinancialServices', 'Health', 'HighTech', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom']) {
  const h = fs.readFileSync(path.join(nx, ind, 'index.html'), 'utf8');
  const rows = h.split('<tr ').slice(1).filter(r => r.includes('data-outcome'));
  for (const r of rows) {
    const slug = (r.match(/data-outcome="([^"]+)"/) || [])[1];
    const role = (r.match(/font-weight:600">([^<]+)<\/div><div style="color:#64748b/) || [])[1];
    const name = (r.match(/class="oname"[^>]*>([^<]+)</) || [])[1];
    const chips = [...r.matchAll(/<span>([^<]+)<\/span><\/div>(?=<span class="pconn"|<\/div>)/g)].map(m => m[1]);
    const len = (r.match(/aria-label="Play film \(([^)]+)\)"/) || [])[1];
    console.log([ind, slug, role, name, chips.join('|'), len].join(' ; '));
  }
}
