// FH182: list bare "Service" product labels (not Field Service / Contact Center / Customer Service) in /next/ and generator data.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
function walk(d, out) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== 'assets' && f.name !== 'node_modules') walk(p, out); } else if (/\.(html|js|json|py)$/.test(f.name)) out.push(p); } return out; }
const files = walk(path.join(root, 'next'), []).concat(walk(path.join(root, 'tools', 'fh150-gen'), []), ['fh180-functions-data.json', 'fh180-build-functions.js', 'fh181-fix-labels.js'].map(f => path.join(root, 'tools', f)), fs.readdirSync(path.join(root, 'tools')).filter(f => /^fh145-build.*\.py$/.test(f)).map(f => path.join(root, 'tools', f)));
const re = /(?<![\w-])(?<!Field&nbsp;)(?<!Field )(?<!Customer&nbsp;)(?<!Customer )(?<!Field\u00a0)(?<!Customer\u00a0)Service(?![\w-])/g;
let n = 0;
for (const f of files) { const t = fs.readFileSync(f, 'utf8'); let m; const hits = []; while ((m = re.exec(t))) hits.push(t.slice(Math.max(0, m.index - 45), m.index + 40).replace(/\s+/g, ' ')); if (hits.length) { n += hits.length; console.log(path.relative(root, f) + ' (' + hits.length + ')'); hits.slice(0, 4).forEach(h => console.log('   ' + h)); } }
console.log('total', n);
