// FH182 item 3: list every absolute or root-relative /next/ URL in the repo's /next/ tree and the live Demos/Demo folders.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
function walk(d, o) { if (!fs.existsSync(d)) return o; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git') walk(p, o); } else if (/\.(html|js|json|css|xml|txt|md)$/.test(e.name)) o.push(p); } return o; }
const re = /(?:https?:\/\/nfratello\.github\.io)?\/next\/[^\s"'<>)\\]*/g;
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ['next', 'Intelligent_Business_Process_Hub', 'sitemap.xml', 'robots.txt'];
let files = [];
for (const d of dirs) { const p = path.join(root, d); if (fs.existsSync(p) && fs.statSync(p).isFile()) files.push(p); else walk(p, files); }
let total = 0;
for (const f of files) { const t = fs.readFileSync(f, 'utf8'); const m = t.match(re); if (m) { total += m.length; console.log(path.relative(root, f) + ' x' + m.length + ' ' + [...new Set(m)].slice(0, 3).join(' | ')); } }
console.log('total', total);
