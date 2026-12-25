#!/usr/bin/env node
// FH173b item 8 (rule 27): "Open the demo" -> "Try the demo" on the 10 industry pages
// and in tools/fh107-part2-apply.js (the generator that wrote them).
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const inds = ['AEC', 'Education', 'Energy', 'FinancialServices', 'Government', 'Health', 'HighTech', 'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const files = [path.join(root, 'tools', 'fh107-part2-apply.js')];
for (const i of inds) {
  const f = path.join(root, 'Intelligent_Business_Process_Hub', i, 'index.html');
  if (fs.existsSync(f)) files.push(f);
}
let total = 0;
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  const n = (s.match(/Open the demo/g) || []).length;
  if (n) { fs.writeFileSync(f, s.replace(/Open the demo/g, 'Try the demo')); total += n; }
  console.log(`${path.relative(root, f)}: ${n}`);
}
console.log(`replaced ${total}`);
