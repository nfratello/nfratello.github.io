// FH181 dead-control fixes on /next/. Idempotent.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'next');
function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}
const DEMOS = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demos/';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
const COPY = '<span class="link" style="margin-left:auto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span>';
const DEMO_OLD = '<span class="link" style="margin-left:auto">' + ARROW + '</span>';
const DEMO_NEW = '<a class="link" href="' + DEMOS + '" aria-label="Try the Dynamics 365 demo" style="margin-left:auto">' + ARROW + '</a>';
const REPLAY = /<span class="chip" style="background:transparent;color:#e2e8f0;border-color:#475569;flex:none">Replay<\/span>/;
const SORT = /<div style="font-size:14px;color:#475569">Sort by <span class="chip">Default order<\/span> <span class="link" style="margin-left:14px">All outcomes<\/span><\/div>/;
const ROLES = /<span class="link" style="margin-left:auto;display:flex;gap:6px;align-items:center;white-space:nowrap">See all roles <svg[\s\S]*?<\/svg><\/span>/;
const counts = { demo: 0, copy: 0, replay: 0, sort: 0, roles: 0 };
for (const f of walk(root, [])) {
  let s = fs.readFileSync(f, 'utf8'), t = s;
  if (t.includes(DEMO_OLD)) { t = t.split(DEMO_OLD).join(DEMO_NEW); counts.demo++; }
  if (t.includes(COPY)) { t = t.split(COPY).join(''); counts.copy++; }
  if (REPLAY.test(t)) { t = t.replace(REPLAY, ''); counts.replay++; }
  if (SORT.test(t)) { t = t.replace(SORT, ''); counts.sort++; }
  if (ROLES.test(t)) { t = t.replace(ROLES, ''); counts.roles++; }
  if (t !== s) fs.writeFileSync(f, t);
}
console.log(JSON.stringify(counts));
