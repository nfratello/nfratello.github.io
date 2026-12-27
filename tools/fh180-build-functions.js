/* FH180: one data source (the 10 /next/ industry pages) -> tools/fh180-functions-data.json
 * -> the six next/functions/<slug>/index.html pages AND the home function-card counts.
 * Membership: an outcome is listed under a function only if that function's
 * Dynamics 365 app is in the outcome's "Runs on" chips.
 * Usage: node tools/fh180-build-functions.js */
'use strict';
const fs = require('fs'), path = require('path');
const nx = path.join(__dirname, '..', 'next');

const INDUSTRIES = [
  ['Hospitality', 'Hospitality and travel'],
  ['Education', 'State, local and education'],
  ['Energy', 'Energy and utilities'],
  ['FinancialServices', 'Financial services'],
  ['Health', 'Health and life sciences'],
  ['HighTech', 'High tech'],
  ['Manufacturing', 'Manufacturing'],
  ['ProfessionalServices', 'Professional services'],
  ['Retail', 'Retail and consumer goods'],
  ['Telecom', 'Telecom and media'],
];
const FUNCTIONS = [
  { slug: 'sales', label: 'Sales', app: 'Sales', chips: ['Sales'] },
  { slug: 'customer-service', label: 'Customer service', app: 'Customer Service', chips: ['Service', 'Customer Service'] },
  { slug: 'field-service', label: 'Field service', app: 'Field Service', chips: ['Field Service'] },
  { slug: 'finance', label: 'Finance', app: 'Finance', chips: ['Finance'] },
  { slug: 'supply-chain-and-operations', label: 'Supply chain and operations', app: 'Supply Chain Management', chips: ['Supply chain'] },
  { slug: 'projects', label: 'Projects', app: 'Project Operations', chips: ['Project Operations'] },
];
const norm = s => s.replace(/&nbsp;/g, ' ').trim();

function extract() {
  const out = [];
  for (const [dir, indLabel] of INDUSTRIES) {
    const h = fs.readFileSync(path.join(nx, dir, 'index.html'), 'utf8');
    for (const r of h.split('<tr ').slice(1).filter(x => /^[^>]*data-outcome="/.test(x))) {
      const g = (re) => { const m = r.match(re); if (!m) throw new Error('parse ' + dir + ' ' + re); return m[1]; };
      const prodrow = g(/(<div class="prodrow">.*?<\/div><\/div>)<\/td>/s);
      out.push({
        industryDir: dir, industry: indLabel,
        slug: g(/data-outcome="([^"]+)"/),
        role: g(/font-weight:600">([^<]+)<\/div><div style="color:#64748b/),
        name: g(/class="oname"[^>]*>([^<]+)</),
        result: g(/class="oname"[^>]*>[^<]+<\/a><div[^>]*>([^<]+)</),
        photo: g(/<div class="rolepic">(.*?)<\/div><\/div>/s) + '</div></div>',
        prodrow,
        chips: [...prodrow.matchAll(/<span>([^<]+)<\/span><\/div>(?=<span class="pconn"|<\/div>)/g)].map(m => norm(m[1])).filter(c => c !== 'Cowork'),
        film: g(/aria-label="Play film \(([^)]+)\)"/),
      });
    }
  }
  return out;
}

const NB = s => s.replace(/Dynamics 365|Customer Service|Field Service|Supply Chain Management/g, m => m.replace(/ /g, '&nbsp;'));
const e = s => s.replace(/&(?!amp;|nbsp;|middot;)/g, '&amp;');
function rowHtml(o) {
  const to = `../../${o.industryDir}/Outcomes/${o.slug}/`;
  const fix = s => s.replace(/\.\.\/assets\//g, '../../assets/');
  return `<tr style="cursor:pointer" onclick="location.href='${to}'" data-outcome="${o.slug}" data-industry="${o.industryDir}"><td><div style="display:flex;gap:12px;align-items:center"><div class="rolepic">${fix(o.photo)}<div><div style="font-weight:600">${e(o.role)}</div><div style="color:#64748b;font-size:13px">${e(o.industry)}</div></div></div></td>
<td><a class="oname" href="${to}">${e(o.name)}</a><div style="color:#475569;font-size:14px;margin-top:6px">${e(o.result)}</div></td>
<td>${fix(o.prodrow)}</td>
<td><span class="chip" style="border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box;font-weight:600"><span style="color:#8b5cf6"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg></span>${o.film}</span></td></tr>`;
}

const TABLE_HEAD = '<thead><tr style="background:#f8fafc;color:#475569;font-size:13px;text-align:left"><th style="padding:10px 18px;font-weight:600;width:30%">Role and industry</th><th style="font-weight:600">Outcome and result</th><th style="font-weight:600;width:26%">Runs on</th><th style="font-weight:600;width:9%">Film</th></tr></thead>';
const TABLE_CSS = '<style>td{padding:16px 18px;border-top:1px solid #e2e8f0;vertical-align:middle} tbody tr{transition:background .2s} tbody tr:hover,tbody tr.rh{background:#faf5ff} .chip svg{width:12px;height:12px;vertical-align:-1px;margin-right:4px} .tblwrap{overflow-x:auto} @media(max-width:620px){.fnt thead{display:none} .fnt,.fnt tbody,.fnt tr,.fnt td{display:block;width:auto} .fnt tr{padding:14px 0;border-top:1px solid #e2e8f0} .fnt tr:first-child{border-top:0} .fnt td{border:0;padding:6px 16px}}</style>';

function page(f, rows) {
  const inds = new Set(rows.map(r => r.industryDir)).size;
  const note = `${rows.length} outcomes across ${inds} industries that run on ${NB('Dynamics 365 ' + f.app)}.`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${f.label} (preview) | Functions | The Hub</title>
<link rel="stylesheet" href="../../hub.css">
</head><body><div class="top"><div class="brand"><span class="ms"><i style="background:#f25022"></i><i style="background:#7fba00"></i><i style="background:#00a4ef"></i><i style="background:#ffb900"></i></span><b>Microsoft</b>Becoming Frontier</div>
<div class="nav"><span>The Brief</span><span class="on">The Hub</span><span>Demos</span><span>The Coach</span></div></div><div class="sub"><b>The Hub</b><span class="sep">/</span><b>${f.label}</b><span class="sep">|</span><span>Functions</span></div><div class="msbar"></div>
<div class="wrap" style="padding:34px 32px 34px"><div class="eyebrow">Functions &middot; ${NB('Dynamics 365 ' + f.app)}</div><h1 style="font-size:36px;margin:8px 0 10px">${f.label}</h1>
<div style="color:#475569;font-size:17px;max-width:720px">Every Hub outcome that runs on ${NB('Dynamics 365 ' + f.app)}, role first, the same way the industry pages show it.</div>
<div style="margin-top:22px" class="card"><div class="gline" style="border-radius:0"></div><div class="tblwrap"><table class="fnt" style="width:100%;border-collapse:collapse">${TABLE_HEAD}<tbody>${rows.map(rowHtml).join('')}</tbody></table></div></div>
<div class="fncount" style="color:#64748b;font-size:13px;margin-top:10px">${note}</div>
<div style="margin-top:28px"><a class="link" href="../../">&larr; Back to The Hub</a></div>
</div>
${TABLE_CSS}</body></html>`;
}

const all = extract();
const order = new Map(INDUSTRIES.map(([d], i) => [d, i]));
const data = { functions: {} };
let home = fs.readFileSync(path.join(nx, 'index.html'), 'utf8');
for (const f of FUNCTIONS) {
  const rows = all.filter(o => o.chips.some(c => f.chips.includes(c)))
    .sort((a, b) => order.get(a.industryDir) - order.get(b.industryDir) || a.role.localeCompare(b.role));
  data.functions[f.slug] = { app: f.app, count: rows.length, outcomes: rows.map(r => `${r.industryDir}/${r.slug}`) };
  fs.mkdirSync(path.join(nx, 'functions', f.slug), { recursive: true });
  fs.writeFileSync(path.join(nx, 'functions', f.slug, 'index.html'), page(f, rows));
  const re = new RegExp(`(href="functions/${f.slug}/">.*?font-size:13px">)\\d+ outcomes?`, 's');
  if (!re.test(home)) throw new Error('home card ' + f.slug);
  home = home.replace(re, `$1${rows.length} outcomes`);
  console.log(f.slug, rows.length, new Set(rows.map(r => r.industryDir)).size);
}
fs.writeFileSync(path.join(nx, 'index.html'), home);
fs.writeFileSync(path.join(__dirname, 'fh180-functions-data.json'), JSON.stringify(data, null, 1));
