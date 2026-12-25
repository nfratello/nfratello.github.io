// FH171 item 5: the embedded demo-preview iframe (8 of 9 demo-enabled
// industry pages -- Hospitality already does this) loaded its demo page
// WITHOUT ?mini=1, so the demo's own internal "Concept mockup ·
// illustrative data" footnote (.lbl, absolutely positioned bottom-right of
// the whole demo document) and its own internal prev/play/next pill
// (.ctl .pill) both rendered inside the small embedded preview, where the
// footnote collided with the demo's own back/next arrows. The demo page
// already has CSS (`body.mini .lbl,.ctl .pill{display:none}`) built
// specifically to strip both in an embedded context -- it just wasn't
// being triggered for these 8 pages. Fixed by adding ?mini=1 to the
// embedded iframe's src (matching Hospitality's existing pattern), one
// line per page, no visual redesign needed.
// Usage (from repo root): node tools/fh171_item5_demo_mini_fix.js [--write]
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const PAGES = [
  'Energy', 'HighTech', 'Telecom', 'Health', 'ProfessionalServices',
  'FinancialServices', 'Manufacturing', 'Retail',
];

const write = process.argv.includes('--write');
let changed = 0;
for (const page of PAGES) {
  const file = path.join(REPO_ROOT, 'next', page, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const before = "frame.src = HOME + '#' + moment;";
  const after = "frame.src = HOME + '?mini=1#' + moment;";
  if (!html.includes(before)) {
    console.log(`${page}: pattern not found, skipped`);
    continue;
  }
  if (write) {
    fs.writeFileSync(file, html.replace(before, after));
  }
  console.log(`${page}: ${write ? 'updated' : 'would update'}`);
  changed++;
}
console.log(`${changed} of ${PAGES.length} pages ${write ? 'updated' : 'would be updated'}.`);
