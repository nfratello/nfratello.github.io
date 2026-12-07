// FH105 follow-up 3: requirement #4 explicitly asks for the current moment
// button highlighted in TEAL (matching the mockup's #0e7490 outline/tint),
// not the site's default navy. Fix .dch button.on across all 10 pages.
import fs from 'fs';
const DIRS = ['Hospitality', 'AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const OLD = '.dch button.on{background:var(--navy,#081628);color:#fff;border-color:var(--navy,#081628);font-weight:700}';
const NEW = '.dch button.on{background:#ecfeff;color:#0e7490;border-color:#0e7490;font-weight:700}';
for (const d of DIRS) {
  const p = `Intelligent_Business_Process_Hub/${d}/index.html`;
  let s = fs.readFileSync(p, 'utf8');
  if (!s.includes(OLD)) throw new Error(`${d}: .dch button.on pattern not found`);
  s = s.replace(OLD, NEW);
  fs.writeFileSync(p, s);
  console.log(d, 'patched');
}
