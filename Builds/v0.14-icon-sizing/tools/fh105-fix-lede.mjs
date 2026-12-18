// FH105 follow-up 2: the .lede max-width:640px was forcing the one-line
// intro to wrap onto 2 lines in the .dcol (actual available width ~736px),
// inflating the header-block height and starving the preview/button row of
// vertical room (hit the 560px floor + overflowed at tight viewports).
// Loosen the cap so the single sentence stays on one line.
import fs from 'fs';
const DIRS = ['Hospitality', 'AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const OLD = '.daysec .lede{font-size:15.5px;margin-block-start:0;max-width:640px}';
const NEW = '.daysec .lede{font-size:15.5px;margin-block-start:0;max-width:none;white-space:nowrap}';
for (const d of DIRS) {
  const p = `Intelligent_Business_Process_Hub/${d}/index.html`;
  let s = fs.readFileSync(p, 'utf8');
  if (!s.includes(OLD)) throw new Error(`${d}: lede CSS pattern not found`);
  s = s.replace(OLD, NEW);
  fs.writeFileSync(p, s);
  console.log(d, 'patched');
}
