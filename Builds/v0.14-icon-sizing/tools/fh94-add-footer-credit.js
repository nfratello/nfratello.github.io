// FH94 step 5: add the footer "Orchestrated by Nick Fratello" line, reusing the
// exact same share-line markup/behavior the header already uses (assets/js share-line
// equivalent logic lives in each page's own script, wired generically by class name —
// see Intelligent_Business_Process_Hub/index.html, which already has this pattern from
// an earlier WIP commit; this script replicates it to every other footer-bearing page).
// Scoped strictly to the <footer>...</footer> block of each file so the header's own
// share line (same class names) is never touched.
const fs = require('fs');

const files = [
  'index.html',
  'Frontier_Home.html',
  'Frontier_Style_Guide.html',
  'Dynamics_365_Skills.html',
  'icons/index.html',
  'Intelligent_Business_Process_Hub/AEC/index.html',
  'Intelligent_Business_Process_Hub/Education/index.html',
  'Intelligent_Business_Process_Hub/Energy/index.html',
  'Intelligent_Business_Process_Hub/FinancialServices/index.html',
  'Intelligent_Business_Process_Hub/Government/index.html',
  'Intelligent_Business_Process_Hub/Health/index.html',
  'Intelligent_Business_Process_Hub/HighTech/index.html',
  'Intelligent_Business_Process_Hub/Hospitality/index.html',
  'Intelligent_Business_Process_Hub/Manufacturing/index.html',
  'Intelligent_Business_Process_Hub/Mobility/index.html',
  'Intelligent_Business_Process_Hub/ProfessionalServices/index.html',
  'Intelligent_Business_Process_Hub/Retail/index.html',
  'Intelligent_Business_Process_Hub/Telecom/index.html',
];

const CREDIT = '<span aria-hidden="true" class="fwdiv"></span><span class="fwt">Orchestrated by <a href="https://linkedin.com/in/nickfratello" rel="noopener" target="_blank">Nick Fratello</a></span>';

let changed = 0, skipped = 0, alreadyDone = 0;
for (const rel of files) {
  const html = fs.readFileSync(rel, 'utf8');
  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/);
  if (!footerMatch) { console.log('NO FOOTER:', rel); skipped++; continue; }
  const footer = footerMatch[0];
  if (footer.indexOf('Orchestrated by') !== -1) { console.log('already has credit:', rel); alreadyDone++; continue; }
  const fwBarRe = /(<span class="fw-bar">[\s\S]*?<\/button>)<\/span>/;
  if (!fwBarRe.test(footer)) { console.log('NO fw-bar MATCH:', rel); skipped++; continue; }
  const newFooter = footer.replace(fwBarRe, '$1' + CREDIT + '</span>');
  const newHtml = html.replace(footer, newFooter);
  fs.writeFileSync(rel, newHtml, 'utf8');
  console.log('updated:', rel);
  changed++;
}
console.log(`\n${changed} updated, ${alreadyDone} already done, ${skipped} skipped/needs manual look.`);
