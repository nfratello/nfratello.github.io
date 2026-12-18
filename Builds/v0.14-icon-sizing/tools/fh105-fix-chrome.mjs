// FH105 follow-up: tighten --dchrome safety margin (+16px buffer) and add a
// second measurement pass after resize/load so the preview width -> button
// text wrap -> height feedback loop converges instead of leaving stale slack.
import fs from 'fs';
const DIRS = ['Hospitality', 'AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];

const OLD = `  fitChrome();
  window.addEventListener('resize', fitChrome);`;
const NEW = `  fitChrome();
  setTimeout(fitChrome, 60);
  window.addEventListener('resize', function () { fitChrome(); setTimeout(fitChrome, 60); });`;

const OLD_TOTAL = 'var total = hd.getBoundingClientRect().height + ch.getBoundingClientRect().height + 60;';
const NEW_TOTAL = 'var total = hd.getBoundingClientRect().height + ch.getBoundingClientRect().height + 76;';

for (const d of DIRS) {
  const p = `Intelligent_Business_Process_Hub/${d}/index.html`;
  let s = fs.readFileSync(p, 'utf8');
  if (!s.includes(OLD)) throw new Error(`${d}: resize listener pattern not found`);
  if (!s.includes(OLD_TOTAL)) throw new Error(`${d}: total calc pattern not found`);
  s = s.replace(OLD, NEW).replace(OLD_TOTAL, NEW_TOTAL);
  fs.writeFileSync(p, s);
  console.log(d, 'patched');
}
