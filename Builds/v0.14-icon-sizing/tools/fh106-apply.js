#!/usr/bin/env node
/* tools/fh106-apply.js — FH106 "one chapter, one screen" safe CSS/markup
 * patch, applied identically across every industry page's embedded
 * <style> block (the 14 industry pages carry a near-identical, baked-in
 * copy of the same template styles — see FH106 report for why this is a
 * literal multi-file find/replace rather than a single shared stylesheet
 * edit). Each substitution is applied with String.replaceAll and the
 * script reports how many files/occurrences it touched so a 0-match
 * substitution is obvious and can be investigated rather than silently
 * skipped. Run with --dry to preview counts without writing.
 */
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

// [search, replace] — applied in order, each must match at least once in
// every file or the run reports it so it can be checked by hand.
const CSS_SUBS = [
  [
    '.sec{max-width:var(--page-max);margin:0 auto;padding-block:64px 24px;padding-inline:var(--page-pad)}',
    '.sec{max-width:var(--page-max);margin:0 auto;padding-block:48px 40px;padding-inline:var(--page-pad)}',
  ],
  [
    '.sec h2{font-size:clamp(26px,1.6vw + 1rem,34px);margin-block:8px 10px;text-wrap:balance}',
    '.sec h2{font-size:clamp(30px,1.6vw + 1rem,36px);margin-block:6px 8px;text-wrap:balance}',
  ],
  [
    '.lede{font-size:18px;color:var(--muted);max-width:640px;margin:10px 0 0}',
    '.lede{font-size:16px;line-height:1.35;color:var(--muted);max-width:640px;margin:8px 0 0}',
  ],
  [
    '.filmpanel h2{font-size:clamp(26px,1.6vw + 1rem,34px)}',
    '.filmpanel h2{font-size:clamp(30px,1.6vw + 1rem,36px)}',
  ],
  [
    '.vw{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:#000}',
    '.vw{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:#000;margin-inline:auto}\n@media (min-width:761px){.filmpanel .vw{height:min(100%,calc(100svh - var(--stick-top,104px) - 230px));width:auto;max-width:100%}}',
  ],
  [
    '.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-block-start:28px;align-items:stretch}',
    '.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-block-start:18px;align-items:stretch}\n@media (min-width:981px){.row3.scrollrow{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:20px;padding-bottom:4px}.row3.scrollrow>*{flex:0 0 calc((100% - 40px)/3);scroll-snap-align:start}}',
  ],
  [
    '.oc .bd{padding:18px;display:flex;flex-direction:column;flex:1}',
    '.oc .bd{padding:16px;display:flex;flex-direction:column;flex:1}',
  ],
  [
    '.oc .bd h3.pn{font-size:23px;font-weight:700;color:#0b1f3a;margin:0 0 8px;line-height:1.2;width:fit-content;border-bottom:3px solid var(--acc,#0e7490);padding-bottom:6px}',
    '.oc .bd h3.pn{font-size:23px;font-weight:700;color:#0b1f3a;margin:0 0 6px;line-height:1.2;width:fit-content;border-bottom:3px solid var(--acc,#0e7490);padding-bottom:4px}',
  ],
  [
    '.oc h4{font-size:15px;font-weight:400;color:#374151;line-height:1.4;margin:0 0 12px;text-wrap:initial}',
    '.oc h4{font-size:15px;font-weight:400;color:#374151;line-height:1.35;margin:0 0 10px;text-wrap:initial;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
  ],
  [
    '.oc .who{display:flex;align-items:center;gap:10px;margin-bottom:12px}',
    '.oc .who{display:flex;align-items:center;gap:10px;margin-bottom:10px}',
  ],
  [
    '.oc .ocst{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}',
    '.oc .ocst{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px}',
  ],
  [
    '.oc .lockup.sm{margin-bottom:12px}',
    '.oc .lockup.sm{margin-bottom:10px}',
  ],
  [
    '.oc .ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:14px;border-top:1px solid #eef0f2}',
    '.oc .ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:12px;border-top:1px solid #eef0f2}',
  ],
  [
    '.cs{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-block-start:28px;align-items:stretch}',
    '.cs{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-block-start:18px;align-items:stretch}',
  ],
  [
    '.st .bd{padding:22px;display:flex;flex-direction:column;gap:10px;flex:1}',
    '.st .bd{padding:18px;display:flex;flex-direction:column;gap:8px;flex:1}',
  ],
  [
    '.st h4{font-size:17px;line-height:1.35;text-wrap:balance}',
    '.st h4{font-size:17px;line-height:1.3;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
  ],
  [
    '.st p{font-size:14px;color:var(--muted);margin:0}',
    '.st p{font-size:14px;line-height:1.35;color:var(--muted);margin:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
  ],
  [
    '.why .it{display:flex;gap:14px;margin-block-start:22px}',
    '.why .it{display:flex;gap:12px;margin-block-start:16px}',
  ],
  [
    '/* Outcomes — FH101 Option B + left fade outcome card (rule 40). 2:1 photo,',
    '/* Scrollrow arrows (FH106 rule 46d, shared scroll-row.js) */\n.scrollrow-wrap{position:relative}\n.scrollrow-arrow{position:absolute;top:34%;width:36px;height:36px;border-radius:50%;border:1px solid #e2e8f0;background:#fff;box-shadow:0 6px 16px rgba(15,23,42,.15);display:flex;align-items:center;justify-content:center;cursor:pointer;color:#0b1f3a;z-index:2}\n.scrollrow-arrow:disabled{opacity:.35;cursor:default}\n.scrollrow-wrap.no-scroll .scrollrow-arrow{display:none}\n.scrollrow-prev{left:-18px}\n.scrollrow-next{right:-18px}\n@media (max-width:980px){.scrollrow-arrow{display:none}}\n\n/* Outcomes — FH101 Option B + left fade outcome card (rule 40). 2:1 photo,',
  ],
];

const SCRIPT_TAG_OLD = '<script defer src="../../share-line.js"></script>';
const SCRIPT_TAG_NEW = '<script defer src="../../share-line.js"></script>\n<script defer src="../../scroll-row.js"></script>';

function applyToFile(file, dry) {
  let html = fs.readFileSync(file, 'utf8');
  const report = [];
  for (const [search, replace] of CSS_SUBS) {
    const count = html.split(search).length - 1;
    if (count === 0) { report.push(`MISS: ${search.slice(0, 60)}...`); continue; }
    html = html.split(search).join(replace);
    report.push(`ok x${count}: ${search.slice(0, 40)}...`);
  }
  const scriptCount = html.split(SCRIPT_TAG_OLD).length - 1;
  if (scriptCount > 0) html = html.split(SCRIPT_TAG_OLD).join(SCRIPT_TAG_NEW);
  else report.push('MISS: share-line.js script tag');
  if (!dry) fs.writeFileSync(file, html);
  return report;
}

function main() {
  const dry = process.argv.includes('--dry');
  const only = process.argv.includes('--scrollrow-only')
    ? ['Manufacturing', 'Telecom']
    : INDUSTRY_DIRS;
  for (const dir of only) {
    const file = path.join(HUB, dir, 'index.html');
    if (!fs.existsSync(file)) { console.log(`skip (missing): ${dir}`); continue; }
    const report = applyToFile(file, dry);
    const misses = report.filter((r) => r.startsWith('MISS'));
    console.log(`${dir}: ${report.length - misses.length} applied, ${misses.length} missed${misses.length ? ' -> ' + misses.join(' | ') : ''}`);
  }
}
main();
