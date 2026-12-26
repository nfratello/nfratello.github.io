/* FH177: injects the shared site footer into every /next/ page.
 * Idempotent: replaces everything between the fh177 markers (or inserts
 * before </body>). The footer CSS is appended to next/hub.css the same way.
 * Usage: node tools/fh177-apply-footer.js */
'use strict';
const fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '..');
const nextDir = path.join(repo, 'next');

const INDUSTRIES = {
  Education: ['Contoso University', 'Education'],
  Energy: ['Contoso Energy', 'Energy'],
  FinancialServices: ['Contoso Financial Group', 'FSI'],
  Health: ['Contoso Health', 'Health'],
  HighTech: ['Contoso Software', 'HighTech'],
  Hospitality: ['Contoso Hospitality', 'Hospitality'],
  Manufacturing: ['Contoso Manufacturing', 'Manufacturing'],
  ProfessionalServices: ['Contoso Consulting', 'ProServices'],
  Retail: ['Contoso Brands', 'Retail'],
  Telecom: ['Contoso Telecom', 'TMG'],
};
const PRODUCT = 'Product names were checked against Microsoft Learn in December 2026.';
const STORIES = "Figures in Customer stories are drawn from each company's own public Microsoft customer story, linked above.";

function disclaimer(company, kind) {
  if (kind === 'scenarios') return `Illustrative scenarios. ${company} and all people shown are fictional. Figures in the Outcomes and film sections are examples, not customer results. ${STORIES} ${PRODUCT}`;
  if (kind === 'salesforce') return `Illustrative scenarios. Contoso Software and all people shown are fictional. Figures are examples, not customer results. ${PRODUCT}`;
  if (kind === 'activate') return `Customer logos and figures are drawn from each company's own public Microsoft customer story, linked on each card. ${PRODUCT}`;
  return `Illustrative content. Figures are examples, not customer results. ${PRODUCT}`;
}

function pageInfo(rel) {
  const parts = rel.split('/'); // e.g. Health/index.html, Health/Outcomes/x/index.html
  const top = parts[0];
  if (top === 'index.html') return { company: 'Contoso companies', kind: 'scenarios', page: '' };
  if (INDUSTRIES[top]) {
    const [company, aka] = INDUSTRIES[top];
    return { company, kind: 'scenarios', page: parts.length === 2 ? aka : '' };
  }
  if (top === 'Salesforce') return { kind: 'salesforce', page: '' };
  if (top === 'Activate') return { kind: 'activate', page: '' };
  if (top === 'functions') return { kind: 'generic', page: '' };
  throw new Error('No footer rule for ' + rel);
}

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

function footerHtml(rel) {
  const info = pageInfo(rel);
  const depth = rel.split('/').length; // dirs below next/ plus the file
  const icon = '../'.repeat(depth) + 'icons/MicrosoftCopilot.png';
  const url = 'https://aka.ms/BusinessProcessHub' + (info.page ? '/' + info.page : '');
  const short = url.replace('https://', '');
  const svg = '<svg aria-hidden="true" class="akl-i" fill="none" focusable="false" height="14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="14"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>';
  return '<!--fh177-footer--><footer class="sitefoot"><div class="wrap">' +
    '<div class="flinks"><a href="https://nfratello.github.io/Frontier_Home.html">Frontier with Microsoft</a><a href="https://nfratello.github.io/design-standards.md">Design standards</a></div>' +
    '<p class="fdisc">' + esc(disclaimer(info.company, info.kind)) + '</p>' +
    '<p class="clarity-note">This site uses Microsoft Clarity to understand how pages are used. <a href="https://privacy.microsoft.com/privacystatement" rel="noopener" target="_blank">Privacy statement</a>.</p>' +
    '<span class="fw-bar"><span aria-hidden="true" class="fwdiv"></span><span class="fwt">Built with Copilot <img alt="" height="14" src="' + icon + '" width="14"></span><span aria-hidden="true">|</span>' +
    '<button aria-label="Copy link ' + url + '" class="aka" data-url="' + url + '" title="' + url + '" type="button">' + svg + '<span aria-live="polite" class="akl">' + short + '</span></button>' +
    '<span aria-hidden="true" class="fwdiv"></span><span class="fwt">Orchestrated by <a href="https://linkedin.com/in/nickfratello" rel="noopener" target="_blank">Nick Fratello</a></span></span>' +
    '</div></footer><script src="' + '../'.repeat(depth - 1) + 'footer.js"></script><!--/fh177-footer-->';
}

const CSS = `/* FH177: shared site footer (markup from the live pages, /next/ type scale and .wrap grid) */
.sitefoot{background:#081628;color:#94a3b8;font-size:13px;line-height:1.5;padding:32px 0 40px}
.sitefoot .flinks{display:flex;gap:16px;flex-wrap:wrap;margin-block-end:10px}
.sitefoot .flinks a{color:#e2e8f0}.sitefoot .flinks a:hover{text-decoration:underline}
.sitefoot .fdisc{margin:0}
.sitefoot .clarity-note{margin:10px 0 0;font-size:12px;color:#8a8f98}
.sitefoot .clarity-note a{color:#cbd5e1;text-decoration:underline}
.sitefoot a:focus-visible,.sitefoot button:focus-visible{outline:2px solid #50e6ff;outline-offset:2px}
.sitefoot .fw-bar{display:flex;align-items:center;gap:8px;margin-block-start:14px;font-size:13px;color:#94a3b8;line-height:1}
.sitefoot .fw-bar .fwdiv{display:inline-block;width:1px;align-self:stretch;min-height:16px;background:#475569}
.sitefoot .fw-bar .fwt{display:inline-flex;align-items:center;gap:5px}
.sitefoot .fw-bar .fwt img{width:14px;height:14px;display:block}
.sitefoot .fw-bar .fwt a{color:#e2e8f0;text-decoration:underline}
.sitefoot .fw-bar button.aka{display:inline-flex;align-items:center;gap:5px;background:none;border:0;padding:0;margin:0;font:inherit;color:#94a3b8;cursor:pointer}
.sitefoot .fw-bar button.aka svg.akl-i{width:14px;height:14px;flex:none}
.sitefoot .fw-bar button.aka:hover,.sitefoot .fw-bar button.aka:focus-visible{color:#50e6ff;text-decoration:underline}
.sitefoot .fw-bar button.aka.done{color:#6ee7a8;text-decoration:none}
@media (max-width:600px){.sitefoot .fw-bar{flex-wrap:wrap;white-space:normal;row-gap:6px}}
@media print{.sitefoot .fw-bar{display:none}}
`;

const JS = `/* FH177: copy-link button in the shared site footer (mirrors the live pages). */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sitefoot button.aka');
    if (!b || !navigator.clipboard) return;
    var label = b.querySelector('.akl'), orig = label.textContent;
    navigator.clipboard.writeText(b.getAttribute('data-url')).then(function () {
      b.classList.add('done'); label.textContent = 'Link copied';
      setTimeout(function () { b.classList.remove('done'); label.textContent = orig; }, 1500);
    });
  });
})();
`;

function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

const MARK = /<!--fh177-footer-->[\s\S]*?<!--\/fh177-footer-->/;
let n = 0;
for (const f of walk(nextDir, [])) {
  const rel = path.relative(nextDir, f).split(path.sep).join('/');
  let t = fs.readFileSync(f, 'utf8');
  const html = footerHtml(rel);
  if (MARK.test(t)) t = t.replace(MARK, () => html);
  else if (t.includes('</body>')) t = t.replace('</body>', () => html + '\n</body>');
  else throw new Error('no </body> in ' + rel);
  fs.writeFileSync(f, t);
  n++;
}
const cssPath = path.join(nextDir, 'hub.css');
let css = fs.readFileSync(cssPath, 'utf8');
css = css.replace(/\/\* FH177: shared site footer[\s\S]*$/, '').replace(/\s*$/, '\n') + CSS;
fs.writeFileSync(cssPath, css);
fs.writeFileSync(path.join(nextDir, 'footer.js'), JS);
console.log('footer applied to ' + n + ' pages');
