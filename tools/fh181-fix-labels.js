// FH181: "Runs on" chip for Dynamics 365 Customer Service must read "Customer Service", never "Service".
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}
let n = 0;
for (const f of walk(path.join(root, 'next'), [])) {
  const s = fs.readFileSync(f, 'utf8');
  const t = s.split('<span>Service</span>').join('<span>Customer Service</span>');
  if (t !== s) { fs.writeFileSync(f, t); n++; console.log('fixed', path.relative(root, f)); }
}
const src = [
  ['tools/fh145-build-functions.py', '<span>Service</span>', '<span>Customer Service</span>'],
  ['tools/fh150-gen/data/hightech.js', "label: 'Service'", "label: 'Customer Service'"],
  ['tools/fh150-gen/data/manufacturing.js', "label: 'Service'", "label: 'Customer Service'"],
  ['tools/fh180-fix-chips.js', '<span>Service</span>\';', '<span>Customer Service</span>\';'],
];
for (const [f, a, b] of src) {
  const p = path.join(root, f), s = fs.readFileSync(p, 'utf8');
  if (s.includes(a)) { fs.writeFileSync(p, s.split(a).join(b)); console.log('source', f); }
}
console.log('pages fixed', n);
