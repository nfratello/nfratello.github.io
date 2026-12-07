#!/usr/bin/env node
/* FH111 — wire demo_open / demo_moment / demo_close into the day-engine JS
 * (day-engine/day-shell.html) and the ten already-built Demo/<Industry>/
 * index.html pages, which carry the same JS verbatim (built by
 * tools/build-day.mjs from the same shell). Applies the same three string
 * replacements to every file and reports any file where a pattern didn't
 * match exactly once, so nothing is silently skipped.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const targets = [
  path.join(root, 'Intelligent_Business_Process_Hub', 'day-engine', 'day-shell.html'),
  ...[
    'AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech',
    'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom',
  ].map((i) => path.join(root, 'Intelligent_Business_Process_Hub', 'Demo', i, 'index.html')),
];

const REPLACEMENTS = [
  {
    label: 'demo_moment hook in go(i)',
    find: 'function go(i){\n cur=i;mode=\'st\';',
    replace:
      "function go(i){\n if(window.FHAnalytics)window.FHAnalytics.track('demo_moment',{moment:STEPS[i]&&STEPS[i].id});\n cur=i;mode='st';",
  },
  {
    label: 'demo_close hook on bX',
    find: "$('bX').onclick=()=>{if(window.top!==window){window.top.postMessage({dil:'open',id:STEPS[Math.max(cur,0)].id},'*');return;}location.href=BACK;};",
    replace:
      "$('bX').onclick=()=>{if(window.FHAnalytics)window.FHAnalytics.track('demo_close');if(window.top!==window){window.top.postMessage({dil:'open',id:STEPS[Math.max(cur,0)].id},'*');return;}location.href=BACK;};",
  },
  {
    label: 'demo_open on full (non-mini) load',
    regex: /if\(MINI\)\{document\.body\.classList\.add\('mini'\);playing=false;(?:if\(!REDUCED\)toggle\(\);|toggle\(\);)\}/,
    replace: (m) => `${m}else if(window.FHAnalytics){window.FHAnalytics.track('demo_open',{demo_industry:document.documentElement.getAttribute('data-industry')||'none'});}`,
  },
];

let okCount = 0;
let failCount = 0;
for (const file of targets) {
  if (!fs.existsSync(file)) {
    console.log('MISSING:', file);
    failCount++;
    continue;
  }
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes("window.FHAnalytics.track('demo_moment'")) {
    console.log('ALREADY WIRED, skipping:', path.relative(root, file));
    okCount++;
    continue;
  }
  let fileOk = true;
  for (const r of REPLACEMENTS) {
    if (r.regex) {
      const matches = html.match(new RegExp(r.regex.source, 'g')) || [];
      if (matches.length !== 1) {
        console.log(`FAIL [${r.label}] expected 1 match, found ${matches.length} in`, path.relative(root, file));
        fileOk = false;
        continue;
      }
      html = html.replace(r.regex, r.replace);
      continue;
    }
    const count = html.split(r.find).length - 1;
    if (count !== 1) {
      console.log(`FAIL [${r.label}] expected 1 match, found ${count} in`, path.relative(root, file));
      fileOk = false;
      continue;
    }
    html = html.replace(r.find, r.replace);
  }
  if (fileOk) {
    fs.writeFileSync(file, html, 'utf8');
    console.log('OK:', path.relative(root, file));
    okCount++;
  } else {
    failCount++;
  }
}
console.log(`\n${okCount} file(s) wired, ${failCount} failure(s).`);
process.exit(failCount ? 1 : 0);
