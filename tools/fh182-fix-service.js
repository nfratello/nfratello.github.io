// FH182 item 1: bare "Service" product label -> "Customer Service" (non-breaking space).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
function walk(d, out) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'assets') walk(p, out); } else if (p.endsWith('.html')) out.push(p); } return out; }
const html = [
  [/(<img[^>]*>)Service<\/span>/g, '$1Customer&nbsp;Service</span>'],
  [/Service, Sales, Supply chain/g, 'Customer&nbsp;Service, Sales, Supply chain'],
  [/, Service and Finance are Dynamics/g, ', Customer&nbsp;Service and Finance are Dynamics'],
  [/and Service are Dynamics/g, 'and Customer&nbsp;Service are Dynamics'],
  [/(class="nd"[^>]*>)Service<\/span>/g, '$1Customer&nbsp;Service</span>'],
  [/Sales, Service and finance in one Copilot/g, 'Sales, Customer&nbsp;Service and finance in one Copilot'],
];
const js = [
  [/, Service and Finance are Dynamics/g, ', Customer\\u00a0Service and Finance are Dynamics'],
  [/and Service are Dynamics/g, 'and Customer\\u00a0Service are Dynamics'],
  [/Sales, Service and finance in one Copilot/g, 'Sales, Customer\\u00a0Service and finance in one Copilot'],
];
let n = 0;
function apply(f, rules) { let s = fs.readFileSync(f, 'utf8'), t = s; for (const [a, b] of rules) t = t.replace(a, b); if (t !== s) { fs.writeFileSync(f, t); n++; console.log('fixed', path.relative(root, f)); } }
for (const f of walk(path.join(root, 'next'), [])) apply(f, html);
for (const f of ['tools/fh150-gen/data/hightech.js', 'tools/fh150-gen/data/manufacturing.js']) apply(path.join(root, f), js);
apply(path.join(root, 'tools/fh158_build_pages.py'), [[/Sales, Service and finance in one Copilot/g, 'Sales, Customer&nbsp;Service and finance in one Copilot']]);
apply(path.join(root, 'next/icons.json'), [[/"label": "Service"/g, '"label": "Customer Service"']]);
apply(path.join(root, 'next/Activate/peer-highlights.json'), [[/D365 Sales, Service, Customer Insights/g, 'D365 Sales, Customer\u00a0Service, Customer Insights']]);
console.log('files fixed', n);
