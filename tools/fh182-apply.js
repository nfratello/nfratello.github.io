// FH182 items 2b, 2c, 2d: Hub home "More industries and departments" row + hash shim, Education "See 3 more" link. Idempotent.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const LIVE = '../Intelligent_Business_Process_Hub/';
const CLASSIC = LIVE + 'index.html';

// ---- Hub home
const hp = path.join(root, 'next/index.html');
let h = fs.readFileSync(hp, 'utf8');
if (!h.includes('id="morerow"')) {
  const tile = (label, sub, href, classic) => `<a class="card ftile" href="${href}"${classic ? ' data-golive="classic"' : ''}><div><div style="font-weight:600">${label}</div><div style="color:#64748b;font-size:13px">${sub}</div></div></a>`;
  const ind = (l, f) => tile(l, 'See the industry page', LIVE + f + '/');
  const dep = (l, k) => tile(l, 'See the department page', CLASSIC + '#dept-' + k, true);
  const row = `<div id="morerow"><div class="eyebrow" style="margin-top:26px">More industries and departments</div><div style="color:#475569;font-size:14px;margin:4px 0 14px">Pages that are not part of the new layout yet</div>
<div class="moregrid" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px">${ind('Government', 'Government')}${ind('Mobility', 'Mobility')}${ind('Legal', 'LegalServices')}${dep('Marketing', 'marketing')}${dep('HR', 'hr')}${dep('IT', 'it')}${dep('Security', 'security')}${dep('Legal department', 'legal')}</div></div>\n`;
  const m = /<\/div>\s*<div id="panel-function"/.exec(h);
  if (!m) throw new Error('panel anchor missing');
  h = h.slice(0, m.index) + row + h.slice(m.index);
}
if (!h.includes('FH182 hash shim')) {
  const shim = `<script>
/* FH182 hash shim: old live hash routes land on the right page. Twins go to their page; everything else goes to the classic page with the same hash. */
(function(){
  var CLASSIC='${CLASSIC}'; /*golive:classic*/
  var FN={'dept-sales':'functions/sales/','dept-service':'functions/customer-service/','dept-fieldservice':'functions/field-service/','dept-finance':'functions/finance/','dept-supplychain':'functions/supply-chain-and-operations/','dept-projects':'functions/projects/'};
  var IND={hospitality:'Hospitality/',manufacturing:'Manufacturing/',retail:'Retail/',rcg:'Retail/',health:'Health/',hls:'Health/',fsi:'FinancialServices/',financialservices:'FinancialServices/',energy:'Energy/',hightech:'HighTech/',proservices:'ProfessionalServices/',professionalservices:'ProfessionalServices/',education:'Education/',tmg:'Telecom/',telecom:'Telecom/'};
  var NOTWIN=['aec','government','mobility','legal','media','everyindustry'];
  var raw=(location.hash||'').replace(/^#/,'');
  if(!raw) return;
  var parts=raw.toLowerCase().split('/').filter(Boolean),dept=null,ind=null;
  parts.forEach(function(p){ if(p.indexOf('dept-')===0) dept=p; else if(IND[p]||NOTWIN.indexOf(p)>-1) ind=p; });
  var to=null;
  if(dept) to=FN[dept]||(CLASSIC+'#'+raw);
  else if(ind) to=IND[ind]||(CLASSIC+'#'+raw);
  if(to) location.replace(to);
})();
</script>
`;
  h = h.replace('<script src="footer.js"></script>', shim + '<script src="footer.js"></script>');
}
fs.writeFileSync(hp, h);

// ---- Education link
const ep = path.join(root, 'next/Education/index.html');
let e = fs.readFileSync(ep, 'utf8');
if (!e.includes('See 3 more State, local and education outcomes')) {
  const fm = /Contact(?:&nbsp;|\s)Center are Dynamics(?:&nbsp;|\s)365 apps\.<\/div>/.exec(e);
  if (!fm) throw new Error('edu footnote missing');
  const foot = fm[0];
  e = e.replace(foot, () => foot + `\n<div style="margin-top:14px"><a href="${LIVE}Education/index.html#outcomes" data-golive="classic" style="color:#4338ca;font-weight:600;text-decoration:none">See 3 more State, local and education outcomes &rarr;</a></div>`);
  fs.writeFileSync(ep, e);
}

// ---- css: more row stacks on phones like the function grid
const cp = path.join(root, 'next/hub.css');
let c = fs.readFileSync(cp, 'utf8');
if (!c.includes('.moregrid')) {
  c = c.replace('  .fngrid{grid-template-columns:minmax(0,1fr)!important}', '  .fngrid,.moregrid{grid-template-columns:minmax(0,1fr)!important}');
  fs.writeFileSync(cp, c);
}
console.log('applied');
