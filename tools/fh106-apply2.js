#!/usr/bin/env node
/* tools/fh106-apply2.js — FH106 round 2: further safe spacing trims on
 * the outcome/story card internals, identical across all 14 industry
 * pages. Run after fh106-apply.js. Same literal multi-file substitution
 * pattern; see that file's header comment for why. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const HUB = path.join(ROOT, 'Intelligent_Business_Process_Hub');
const INDUSTRY_DIRS = [
  'AEC', 'Education', 'Energy', 'FinancialServices', 'Government', 'Health',
  'HighTech', 'Hospitality', 'LegalServices', 'Manufacturing', 'Mobility',
  'ProfessionalServices', 'Retail', 'Telecom',
];
const CSS_SUBS = [
  [
    '.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-block-start:18px;align-items:stretch}',
    '.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-block-start:12px;align-items:stretch}',
  ],
  [
    '.cs{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-block-start:18px;align-items:stretch}',
    '.cs{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-block-start:12px;align-items:stretch}',
  ],
  [
    '.sec h2{font-size:clamp(30px,1.6vw + 1rem,36px);margin-block:6px 8px;text-wrap:balance}',
    '.sec h2{font-size:clamp(30px,1.6vw + 1rem,36px);margin-block:4px 6px;text-wrap:balance}',
  ],
  [
    '.lede{font-size:16px;line-height:1.35;color:var(--muted);max-width:640px;margin:8px 0 0}',
    '.lede{font-size:16px;line-height:1.3;color:var(--muted);max-width:640px;margin:6px 0 0}',
  ],
  [
    '.oc .bd{padding:16px;display:flex;flex-direction:column;flex:1}',
    '.oc .bd{padding:14px;display:flex;flex-direction:column;flex:1}',
  ],
  [
    '.oc .bd h3.pn{font-size:23px;font-weight:700;color:#0b1f3a;margin:0 0 6px;line-height:1.2;width:fit-content;border-bottom:3px solid var(--acc,#0e7490);padding-bottom:4px}',
    '.oc .bd h3.pn{font-size:22px;font-weight:700;color:#0b1f3a;margin:0 0 4px;line-height:1.15;width:fit-content;border-bottom:3px solid var(--acc,#0e7490);padding-bottom:3px}',
  ],
  [
    '.oc h4{font-size:15px;font-weight:400;color:#374151;line-height:1.35;margin:0 0 10px;text-wrap:initial;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.oc h4{font-size:14.5px;font-weight:400;color:#374151;line-height:1.3;margin:0 0 8px;text-wrap:initial;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
  ],
  [
    '.oc .who{display:flex;align-items:center;gap:10px;margin-bottom:10px}',
    '.oc .who{display:flex;align-items:center;gap:10px;margin-bottom:8px}',
  ],
  [
    '.oc .ocst{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px}',
    '.oc .ocst{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}',
  ],
  [
    '.oc .ocst div{background:#f3f4f6;border-radius:10px;padding:10px 12px;min-height:80px;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box}',
    '.oc .ocst div{background:#f3f4f6;border-radius:10px;padding:8px 12px;min-height:80px;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box}',
  ],
  [
    '.oc .lockup.sm{margin-bottom:10px}',
    '.oc .lockup.sm{margin-bottom:8px}',
  ],
  [
    '.oc .ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:12px;border-top:1px solid #eef0f2}',
    '.oc .ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:10px;border-top:1px solid #eef0f2}',
  ],
  [
    '.st .bd{padding:18px;display:flex;flex-direction:column;gap:8px;flex:1}',
    '.st .bd{padding:16px;display:flex;flex-direction:column;gap:6px;flex:1}',
  ],
];
function applyToFile(file, dry) {
  let html = fs.readFileSync(file, 'utf8');
  const report = [];
  for (const [search, replace] of CSS_SUBS) {
    const count = html.split(search).length - 1;
    if (count === 0) { report.push(`MISS: ${search.slice(0, 60)}...`); continue; }
    html = html.split(search).join(replace);
    report.push(`ok x${count}`);
  }
  if (!dry) fs.writeFileSync(file, html);
  return report;
}
function main() {
  const dry = process.argv.includes('--dry');
  for (const dir of INDUSTRY_DIRS) {
    const file = path.join(HUB, dir, 'index.html');
    if (!fs.existsSync(file)) { console.log(`skip (missing): ${dir}`); continue; }
    const report = applyToFile(file, dry);
    const misses = report.filter((r) => r.startsWith('MISS'));
    console.log(`${dir}: ${report.length - misses.length} applied, ${misses.length} missed${misses.length ? ' -> ' + misses.join(' | ') : ''}`);
  }
}
main();
