// FH181: footer "Design standards" link points to the aka.ms short link, as on live pages.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const OLD = 'https://nfratello.github.io/design-standards.md', NEW = 'https://aka.ms/FrontierDesignStandards';
function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}
let n = 0;
for (const f of walk(path.join(root, 'next'), []).concat([path.join(root, 'tools', 'fh177-apply-footer.js')])) {
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(OLD)) { fs.writeFileSync(f, s.split(OLD).join(NEW)); n++; }
}
console.log('files updated', n);
