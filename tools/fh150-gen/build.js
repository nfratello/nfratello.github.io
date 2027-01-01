#!/usr/bin/env node
/* tools/fh150-gen/build.js — FH150 generator. Builds next/<Industry>/index.html
 * and next/<Industry>/Outcomes/<slug>/index.html for one industry from a
 * data file, using next/Hospitality/'s own signed-off (FH149/FH153) pages as
 * the literal structural template -- never re-derived markup, only the
 * content substituted, so every icon-size/connector/offset fix already
 * shipped there carries over automatically.
 *
 * Usage: node tools/fh150-gen/build.js <industry-slug>
 * Reads: tools/fh150-gen/data/<industry-slug>.js
 * Writes: next/<Industry>/index.html, next/<Industry>/Outcomes/<slug>/index.html
 */
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..', '..');
const slug = process.argv[2];
if (!slug) { console.error('Usage: node build.js <industry-slug>'); process.exit(1); }
const data = require(path.join(__dirname, 'data', slug + '.js'));

function esc(s) { return s == null ? '' : String(s); }

// ---- product icon helpers (match next/hub.css classes exactly) ----
const ICON = {
  cowork: 'industry-e7142a45c8c4332e.png',
  copilot: 'hubhome-5d8b792c3b05cc6d.png',
  agents: 'hubhome-7d7988f5d29d3d3b.svg',
  dynamics365: 'hubhome-49b5b6959909a09a.svg',
  service: 'hubhome-0027a7a3ae702f49.svg',
  sales: 'hubhome-62b95f9c2cc91b32.svg',
  supplychain: 'hubhome-a727ac0f1cd8c599.svg',
  finance: 'hubhome-9baf17ae04e9e642.svg',
};
// FH153's measured per-icon ao* offset classes, by icon key (box size the
// offset was measured at is noted; these are the only 3 box sizes used
// across .prod/.irow/.mv .mi in this codebase).
const AO = {
  cowork: 'ao4', copilot_irow: 'ao4', copilot_mv: 'ao5',
  service: 'ao1', supplychain: 'ao1', finance_prod: 'ao2',
};

function prodIcon(key, extraClass, imgPrefix, inlineStyle) {
  const cls = ['', extraClass || ''].filter(Boolean).join(' ').trim();
  return `<img${cls ? ' class="' + cls + '"' : ''}${inlineStyle ? ' style="' + inlineStyle + '"' : ''} src="${imgPrefix}assets/img/${ICON[key]}">`;
}

function runsOnRow(products, imgPrefix) {
  // products: array of {key, label, box} where box is 'cowork'(32) default
  // sized by ICON_SIZE_CLASS map below.
  const sizeClass = { cowork: 'ic32 ' + AO.cowork, finance: 'ic27 ' + AO.finance_prod, service: AO.service, supplychain: AO.supplychain };
  const parts = products.map((p) => {
    const cls = sizeClass[p.key] || '';
    return `<div class="prod"><div class="pslot"><img${cls ? ' class="' + cls.trim() + '"' : ''} src="${imgPrefix}assets/img/${ICON[p.key]}"></div><span>${esc(p.label)}</span></div>`;
  });
  return `<div class="prodrow">${parts.join('<span class="pconn"></span>')}</div>`;
}

function outcomesTableRows(outcomes, imgPrefix, industrySlug) {
  return outcomes.map((o, i) => {
    const n = i + 1;
    const filmKey = `${industrySlug}_outcome${n}`;
    const filmCell = o.filmLen
      ? `<span class="chip" style="border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box;font-weight:600;cursor:pointer" onclick="event.stopPropagation();playFilm('${filmKey}')"><span style="color:#8b5cf6"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg></span>${esc(o.filmLen)}</span>`
      : `<span class="filmna">Film coming</span>`;
    return `<tr class="" style="cursor:pointer" onclick="location.href='Outcomes/${o.slug}/'" data-outcome="${o.slug}"><td><div style="display:flex;gap:12px;align-items:center"><div class="rolepic"><div class="rpw"><img src="${imgPrefix}assets/img/${o.faceImg || o.cardImg}"></div></div><div><div style="font-weight:600">${esc(o.role)}</div><div style="color:#64748b;font-size:13px">${esc(o.roleGroup)}</div></div></div></td>
<td><span class="oname">${esc(o.title)}</span><div style="color:#475569;font-size:14px;margin-top:6px">${esc(o.subtitle)}</div></td>
<td>${runsOnRow(o.runsOn, imgPrefix)}</td>
<td>${filmCell}</td></tr>`;
  }).join('');
}

function dchButtons(moments) {
  return moments.map((m, i) => `<button type="button" data-id="${m.id}"${i === 0 ? ' class="on"' : ''}>${m.time}<br>${m.label}</button>`).join('\n');
}

function irowHtml(prefix, imgPrefix) {
  return `<div class="irow"${prefix ? ' style="margin-left:17px"' : ''}><div class="it"><span class="bx">${prodIcon('copilot', 'ic27 ' + AO.copilot_irow, imgPrefix)}</span>Copilot</div><span class="sep"></span><div class="it"><span class="bx">${prodIcon('agents', '', imgPrefix)}</span>Agents</div><span class="sep"></span><div class="it"><span class="bx">${prodIcon('dynamics365', '', imgPrefix)}</span>Dynamics&nbsp;365</div></div>`;
}

// FH155 item 5: real success-stories hero + two-card layout (ported from
// each industry's own live page), replacing the single flattened image
// FH145/146 had reduced this section to. d.successStories = { hero, cards[] },
// each with { photo, logo, kicker, fig, headline, body, href, products? }.
function successStoriesHtml(ss, imgPrefix) {
  if (!ss) return '';
  const h = ss.hero;
  const products = h.products && h.products.length
    ? `<div class="ss-pr">${h.products.map((p) => `<span>${esc(p)}</span>`).join('')}</div>` : '';
  const cards = ss.cards.map((c) => `<div class="ss-dt"><div class="ss-dim"><img src="${imgPrefix}assets/img/${c.photoOut}" alt="" loading="lazy"></div><div class="ss-chip"><img src="${imgPrefix}assets/img/${c.logoOut}" alt=""></div><div class="ss-dtx"><div class="ss-kk">${esc(c.kicker)}</div><div class="ss-fig">${esc(c.fig)}</div><h4>${esc(c.headline)}</h4><p>${esc(c.body)}</p><a href="${c.href}" rel="noopener" target="_blank">Read the story</a></div></div>`).join('');
  return `<div class="ss-hero"><div class="ss-him"><img src="${imgPrefix}assets/img/${h.photoOut}" alt="" loading="lazy"><div class="ss-chip"><img src="${imgPrefix}assets/img/${h.logoOut}" alt=""></div></div><div class="ss-htx"><div class="ss-kk">${esc(h.kicker)}</div><div class="ss-fig">${esc(h.fig)}</div><h3>${esc(h.headline)}</h3><p>${esc(h.body)}</p>${products}<a href="${h.href}" rel="noopener" target="_blank">Read the story</a></div></div><div class="ss-two">${cards}</div>`;
}

// ================= INDUSTRY INDEX PAGE =================
function renderIndex() {
  const d = data;
  const outcomeCount = d.outcomes.length;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.displayName)} (preview) | The Hub</title>
<link rel="stylesheet" href="../hub.css">
</head><body><div class="top"><div class="brand"><span class="ms"><i style="background:#f25022"></i><i style="background:#7fba00"></i><i style="background:#00a4ef"></i><i style="background:#ffb900"></i></span><b>Microsoft</b>Becoming Frontier</div>
<div class="nav"><span>The Brief</span><span class="on">The Hub</span><span>Demos</span><span>The Coach</span></div></div><div class="sub"><b>The Hub</b><span class="sep">/</span><b>${esc(d.displayName)}</b><span class="sep">|</span><span>Outcomes</span>${d.demoPoster ? '<span>Demo</span>' : ''}<span>Success stories</span><span>Why Microsoft</span></div><div class="msbar"></div>
<div class="hd"><div style="position:absolute;right:0;top:0;bottom:0;width:46%;background:url(../assets/img/${d.heroPhoto}) ${d.heroPhotoPos || '80% 22%'}/cover"></div>
<div style="position:absolute;right:0;top:0;bottom:0;width:46%;background:linear-gradient(90deg,#081628 0%,rgba(8,22,40,.85) 35%,rgba(8,22,40,.2) 75%,rgba(8,22,40,0))"></div>
<div class="wrap" style="padding:30px 32px 44px;position:relative">
<div class="eyebrow"><span class="dot" style="background:${d.accent};box-shadow:0 0 0 3px color-mix(in srgb,${d.accent} 35%,transparent)"></span>${esc(d.displayName)} · ${outcomeCount} outcome${outcomeCount === 1 ? '' : 's'}</div>
<div class="hdgrid" style="display:grid;grid-template-columns:minmax(0,1fr) 420px 150px;gap:36px;align-items:center;margin-top:14px"><div>
<h1 style="font-size:42px">${esc(d.headline)}</h1>
<div style="font-size:18px;color:#e2e8f0;line-height:1.5;margin-top:12px">${esc(d.heroBody)}</div>
${irowHtml(false, '../')}
<div style="display:flex;gap:12px;margin-top:22px"><span class="chip" style="background:#fff;color:#0f172a;border:0;font-weight:600;padding:8px 16px;cursor:pointer" onclick="document.getElementById('outcomes').scrollIntoView({behavior:'smooth'})">Pick an outcome</span>${d.demoPoster ? `<span class="chip" style="background:transparent;color:#fff;border-color:#475569;padding:8px 16px;cursor:pointer" onclick="document.getElementById('demo').scrollIntoView({behavior:'smooth'})">Try the demo</span>` : ''}</div></div>
${d.visionPoster ? `<div class="vcard"><div class="vi"><img src="../assets/img/${d.visionPoster}" style="height:250px;object-position:${d.visionPosterPos || '55% 40%'}"><div class="play" style="cursor:pointer" onclick="playFilm('vision')"><span><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg></span></div><div class="vlab">Watch the story <span>${d.visionLen}</span></div></div></div><div></div>` : '<div></div><div></div>'}</div>
<div style="color:#94a3b8;font-size:14px;margin-top:18px">Share it: aka.ms/BusinessProcessHub/${d.liveFolder}</div></div>
<div style="position:absolute;right:24px;bottom:16px;background:rgba(8,22,40,.75);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:5px 13px;font-size:13px;color:#e2e8f0">${esc(d.personaRole)}, ${esc(d.personaCompany)}</div></div>
<div class="wrap" id="outcomes" style="padding:34px 32px 34px"><div class="eyebrow">Outcomes</div><h2 style="margin:6px 0 16px">Pick an outcome</h2>
<div class="flexwrap" style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><div class="card" style="flex:1;display:flex;gap:10px;align-items:center;padding:10px 14px;color:#64748b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="ofilter" type="text" placeholder="Filter by role, outcome or what it runs on" style="border:0;outline:0;background:transparent;font:inherit;color:inherit;width:100%"></div>
</div>
<div class="card tablewrap" style="overflow:hidden;position:relative"><div class="gline" style="border-radius:0"></div><table style="width:100%;border-collapse:collapse">
<thead><tr style="background:#f8fafc;color:#475569;font-size:13px;text-align:left"><th style="padding:10px 18px;font-weight:600;width:27%">Role</th><th style="font-weight:600">Outcome and result</th><th style="font-weight:600;width:24%">Runs on</th><th style="font-weight:600;width:9%">Film</th></tr></thead>
<tbody>${outcomesTableRows(d.outcomes, '../', d.folderName.toLowerCase())}<tr id="onomatch" style="display:none"><td colspan="4" style="text-align:center;color:#64748b;padding:24px 18px">No matches</td></tr></tbody></table></div>
<div style="color:#64748b;font-size:13px;margin-top:10px">${esc(d.runsOnFooter)}</div>
</div>
${d.demoPoster ? `<div class="dark" id="demo" style="padding:40px 0 44px"><div class="wrap">
<div class="flexwrap" style="display:flex;align-items:flex-end;justify-content:space-between;gap:20px"><div><div class="eyebrow">Demo · ${esc(d.demoEyebrow)} <span style="margin-left:8px;background:rgba(34,197,94,.15);color:#4ade80;border-radius:999px;padding:3px 10px;letter-spacing:.06em">Live preview</span></div>
<h2 style="margin-top:8px">${esc(d.demoHeadline)}</h2><div style="color:#cbd5e1;margin-top:6px">${esc(d.demoBody)}</div></div>
<div style="display:flex;gap:10px;align-items:center;flex:none"><span class="chip" id="dStart" style="background:transparent;color:#fff;border-color:#475569;padding:8px 16px;cursor:pointer">Start from ${d.demoMoments[0].time}</span><span class="chip" id="dOpen" style="background:#fff;color:#0f172a;border:0;font-weight:600;padding:8px 16px;cursor:pointer">Try the demo</span><a href="/Intelligent_Business_Process_Hub/Demo/" style="color:#7dd3fc;font-weight:600;font-size:14px;text-decoration:none">See all ten demos</a></div></div>
<div class="vframe" style="margin-top:20px"><div class="vi dpv" id="dPv" aria-label="Preview of the day in the life experience, click to open full screen">
<div class="dposter" id="dPoster"><img src="../assets/img/${d.demoPoster}" alt="" loading="lazy"><button class="dposebtn" id="dPosterBtn" type="button">Try the demo</button></div>
<button class="dex" id="dEx" type="button">Full screen</button>
</div></div>
<div class="dch" id="dCh" role="list" aria-label="Moments" style="margin-top:14px">
${dchButtons(d.demoMoments)}
</div>

</div></div>` : ''}

<div style="background:#f4f7fb;padding:40px 0 44px"><div class="wrap">
<div style="display:flex;align-items:flex-end;justify-content:space-between"><div><div class="eyebrow">Success stories</div><h2 style="margin-top:6px">Your peers, already doing it</h2><div style="color:#475569;margin-top:4px">Public Microsoft customer stories. Logos and figures exactly as published on each story page.</div></div>
<span class="link">See more customer stories on Microsoft.com</span></div>
<div style="margin-top:18px">${successStoriesHtml(d.successStories, '../')}</div>

</div></div>
<div style="padding:40px 0 44px"><div class="wrap"><div class="pwf"><div class="pw">
<div style="padding:28px 34px 30px">
<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:20px"><div><div class="eyebrow">Why Microsoft for ${esc(d.whyMicrosoftNoun)} · Better together</div>
<h2 style="margin-top:8px;font-size:30px">${esc(d.whyMicrosoftHeadline)}</h2>
<div style="color:#cbd5e1;margin-top:4px">${esc(d.whyMicrosoftBody)}</div></div>
<span class="chip" style="background:transparent;color:#e2e8f0;border-color:#475569;flex:none">Replay</span></div>
<div class="mvgrid" style="display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:30px;align-items:stretch">
<div class="viz">
<div class="lrow"><div class="ltag" style="color:#f0abfc">People</div><div class="lchips">${d.vizPeople.map((p) => `<span class="nd" style="--c:#e879f9">${esc(p)}</span>`).join('')}</div></div>
<div class="orbrow"><div class="orb"><span class="ring r1"></span><span class="ring r2"></span><span class="core"><img src="../assets/img/${ICON.copilot}"></span></div>
<div><div style="font-weight:600;font-size:17px">Copilot</div><div style="color:#cbd5e1;font-size:14px">${esc(d.vizCopilotBody)}</div></div></div>
<div class="lrow"><div class="ltag" style="color:#a78bfa">Agents</div><div class="lchips">${d.vizAgents.map((a) => `<span class="nd" style="--c:#a78bfa">${prodIcon('agents', '', '../')}${esc(a)}</span>`).join('')}</div></div><div class="lrow"><div class="ltag" style="color:#60a5fa">Dynamics&nbsp;365</div><div class="lchips">${d.vizDyn365.map((x) => `<span class="nd" style="--c:#60a5fa">${x.icon ? prodIcon(x.icon, x.icon === 'finance' ? 'ic18' : '', '../') : ''}${esc(x.label)}</span>`).join('')}</div></div>
<div style="color:#94a3b8;font-size:13px;margin:10px 0 0 114px">${esc(d.vizFooter)}</div>
</div>
<div style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;position:relative">
<div class="mline"></div>
${d.mvCards.map((c, i) => {
  const iconKey = i === 0 ? 'copilot' : i === 1 ? 'agents' : 'dynamics365';
  const cls = i === 0 ? 'ic32 ' + AO.copilot_mv : '';
  return `<div class="mv" style="--c:${c.color};--c2:${c.color2}"><span class="mk"></span><span class="mi">${prodIcon(iconKey, cls, '../')}</span><div><div style="font-weight:600">${esc(c.title)}</div><div style="color:#cbd5e1;font-size:14px">${esc(c.body)}</div><div style="color:#7dd3fc;font-size:14px;font-weight:600;margin-top:2px">${esc(c.link)}</div></div></div>`;
}).join('')}
</div></div></div></div></div></div></div>
<div style="background:#fff"><div class="gline" style="border-radius:0"></div><div class="wrap" style="padding:22px 32px;display:flex;align-items:center;gap:24px">
<div><div class="eyebrow" style="color:#c2410c">The Brief</div><div style="font-weight:600;font-size:18px">What is new for ${esc(d.whyMicrosoftNoun)}, every Monday, in 2 minutes</div></div>
<span class="chip" style="margin-left:auto;background:#0f172a;color:#fff;border:0;padding:8px 16px;font-weight:600">Get the Brief</span></div></div>
<script src="../next.js" data-industry="${esc(d.displayName)}"></script>
${d.demoScript}
</body></html>`;
}

// ================= OUTCOME PAGE =================
/* FH183e: per-page hero focal points (desktop bpd / stacked band bpn) and optional re-cropped hero-bg image, solved by tools/fh183e-solve.js */
const HERO_POS = (() => { try { return JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'fh183e-positions.json'), 'utf8')); } catch (e) { return {}; } })();
function renderOutcome(o, idx) {
  const n = idx + 1;
  const total = data.outcomes.length;
  const prev = idx === 0 ? { href: '../../', label: null } : { href: '../' + data.outcomes[idx - 1].slug + '/', label: null };
  const next = idx === total - 1 ? null : data.outcomes[idx + 1];
  const moments = o.moments.map((m) => `<div class="mc" style="--c:${m.color}"><span class="dt"></span><div class="cd"><img class="ph2" src="../../../assets/img/${m.photo}"><div class="tx">
<div style="font-size:12px;font-weight:700;letter-spacing:.08em;color:#64748b">${esc(m.time)}</div><div style="font-weight:600;font-size:16px;line-height:1.25;margin:2px 0 4px">${esc(m.title)}</div><div style="color:#475569;font-size:14px;line-height:1.4;min-height:58px">${esc(m.body)}</div><div class="pillwrap"><span class="pill" style="--c:${m.color}">${prodIcon(m.icon, '', '../../../')}${esc(m.tag)}</span></div></div></div></div>`).join('');

  const lanes = o.lanes.map((lane) => `<div class="lane" style="--c:${lane.color};display:flex;flex-direction:column;height:100%"><div style="display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${lane.color}"><span class="lhicon">${prodIcon(lane.icon, '', '../../../')}</span>${esc(lane.label)}</div>
<div style="font-weight:600;font-size:18px;margin:8px 0 6px">${esc(lane.title)}</div>${lane.steps.map((s) => `<div class="st"><span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg></span>${esc(s)}</div>`).join('')}<div style="color:#94a3b8;font-size:13px;margin-top:auto;padding-top:8px">${esc(lane.footer)}</div></div>`).join('');

  const kpis = o.kpis.map((k, i) => `<div class="card" style="padding:16px;position:relative;overflow:hidden"><div style="position:absolute;left:0;right:0;top:0;height:3px;background:${k.color}"></div><div style="font-size:32px;font-weight:600;color:${k.color}"><span class="ev">${esc(k.big)}</span></div><div style="font-weight:600">${esc(k.label)}</div><div style="color:#64748b;font-size:13px">${esc(k.sub)}</div></div>`).join('');

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)} (preview) | ${esc(data.displayName)} | The Hub</title>
<link rel="stylesheet" href="../../../hub.css">
</head><body><div class="top"><div class="brand"><span class="ms"><i style="background:#f25022"></i><i style="background:#7fba00"></i><i style="background:#00a4ef"></i><i style="background:#ffb900"></i></span><b>Microsoft</b>Becoming Frontier</div>
<div class="nav"><span>The Brief</span><span class="on">The Hub</span><span>Demos</span><span>The Coach</span></div></div><div class="msbar"></div><div class="oh"><div class="ph" style="background-image:url(../../../assets/img/${(HERO_POS[o.slug] && HERO_POS[o.slug].img) || o.cardImg});--bpd:${(HERO_POS[o.slug] && HERO_POS[o.slug].bpd) || '50% 18%'};--bpn:${(HERO_POS[o.slug] && HERO_POS[o.slug].bpn) || '50% 18%'}"></div><div class="wrap in" style="padding:20px 32px 40px">
<div class="crumb"><a href="../../../">The Hub</a><span>/</span><a href="../../">${esc(data.displayName)}</a><span>/</span><b>${esc(o.title)}</b>
<div class="pn"><span>Outcome ${n} of ${total}</span>${prev ? `<a href="${prev.href}">Previous</a>` : ''}${next ? `<a href="../${next.slug}/">Next: ${esc(next.title)}</a>` : ''}</div></div>
<div class="ohgrid" style="display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:40px;align-items:center;margin-top:26px;max-width:1010px">
<div><div class="rail"><div class="ln"></div><div><h1 style="font-size:42px">${esc(o.hgroup1)}<br>${esc(o.hgroup2)}</h1>
<div style="margin-top:14px;font-size:13px;color:#94a3b8;font-weight:600">The problem today</div><div style="font-size:18px;color:#e2e8f0">${esc(o.problem)}</div>
<div style="margin-top:14px;font-size:13px;color:#94a3b8;font-weight:600">KPI it moves</div><div style="font-size:20px;font-weight:600"><span class="ev">${esc(o.kpiHeadline)}</span></div>
<div style="font-size:15px;color:#cbd5e1;margin-top:2px">${esc(o.kpiSub)}</div></div></div>
${irowHtml(true, '../../../')}</div>
<div><div class="vframe" style="cursor:pointer" onclick="playFilm('${data.folderName.toLowerCase()}_outcome${n}')"><div class="vi"><img src="../../../assets/img/${o.cardImg}" style="height:250px;object-position:60% 35%"><div class="play"><span><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg></span></div>
<div style="position:absolute;left:12px;bottom:12px;background:rgba(15,23,42,.88);color:#fff;border-radius:8px;padding:5px 10px;font-weight:600;font-size:14px">Watch how it works${o.filmLen ? ' · ' + o.filmLen : ''}</div></div></div></div>
</div></div>
<div style="position:absolute;right:28px;bottom:16px;z-index:2;background:rgba(8,22,40,.75);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:5px 13px;font-size:13px;color:#e2e8f0">${esc(o.role)}, ${esc(o.company)}</div></div>
<div class="story">
<div class="sec"><div class="wrap"><div class="sh"><span class="num">1</span><h2>${esc(o.momentsHeadline)}</h2></div><div class="sd">${esc(o.momentsSub)}</div>
<div class="body" style="position:relative"><div class="mo">${moments}</div></div></div></div>

<div class="sec alt"><div class="wrap"><div class="sh"><span class="num">2</span><h2>Before and after</h2></div><div class="sd">The same day, two ways.</div>
<div class="body" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px">
<div class="card" style="padding:18px 20px;background:#fff"><div style="font-size:13px;font-weight:600;letter-spacing:.08em;color:#64748b">TODAY</div>
<ul class="ba-list ba-no" style="color:#475569">${o.today.map(r => `<li>${r}</li>`).join('')}</ul></div>
<div style="border-radius:16px;padding:2px;background:linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6)"><div style="background:#fff;border-radius:14px;padding:16px 20px;height:100%"><div style="font-size:13px;font-weight:600;letter-spacing:.08em;color:#8b5cf6">WITH COPILOT AND DYNAMICS 365</div>
<div class="ba-after"><ul class="ba-list ba-yes">${o.after.map(r => `<li>${r}</li>`).join('')}</ul><img class="ba-logo" src="../../../logos/lockup-copilot-dynamics365.png" alt="Copilot and Dynamics 365" width="760" height="112"></div></div></div></div></div></div>

<div class="sec dk"><div class="wrap"><div class="sh"><span class="num">3</span><h2>How the work gets done</h2></div><div class="sd">People direct it in Copilot, agents do the volume, Dynamics&nbsp;365 keeps the record.</div>
<div class="body lanesgrid" style="display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:stretch">
<div><div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><img src="../../../assets/img/${o.faceImg}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #081628,0 0 0 4px ${o.accent}"><div style="font-size:13px;color:#cbd5e1"><b style="color:#fff">${esc(o.askerLabel)}</b><br>in Copilot</div></div>
<div style="background:linear-gradient(135deg,#c026d3,#8b5cf6);color:#fff;border-radius:16px 16px 16px 4px;padding:14px 16px;font-size:17px">${esc(o.askPrompt)}</div>
<div style="margin-top:10px;padding:8px 12px;border-radius:999px;display:flex;gap:8px;align-items:center;color:#94a3b8;font-size:14px;border:1px solid #334155">${prodIcon('cowork', '', '../../../', 'width:18px;height:18px')}Ask Cowork</div></div>
${lanes}
</div></div></div>

<div class="sec" style="z-index:3"><div class="wrap"><div class="sh"><span class="num">4</span><h2>What you get back</h2></div><div class="sd">Each number opens its evidence: the calculation and the source.</div>
<div class="body" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;position:relative">
${kpis}
</div></div></div>

<div class="sec alt"><div class="wrap"><div class="sh"><span class="num">5</span><h2>See it for yourself</h2></div><div class="sd">Open the same process in the Contoso demo, or try the Copilot step with your own data.</div>
<div class="body" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px">
<div class="card" style="padding:16px 18px;display:flex;gap:14px;align-items:center">${prodIcon(o.demoLinkIcon || 'service', '', '../../../', 'width:34px;height:34px')}<div><div style="font-weight:600">${esc(o.demoLinkTitle)}</div><div style="color:#475569;font-size:14px">${esc(o.demoLinkBody)}</div></div><span class="link" style="margin-left:auto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span></div>
<div class="card" style="padding:16px 18px;display:flex;gap:14px;align-items:center">${prodIcon('cowork', '', '../../../', 'width:34px;height:34px')}<div><div style="font-weight:600">Copy the Cowork prompt</div><div style="color:#475569;font-size:14px">"${esc(o.askPrompt)}"</div></div><span class="link" style="margin-left:auto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span></div>
</div></div></div>
</div>
<div style="background:#081628;color:#fff"><div class="gline" style="border-radius:0"></div><div class="wrap flexwrap" style="padding:22px 32px;display:flex;align-items:center;gap:20px">
${next ? `<span style="color:#94a3b8;font-size:14px">Next outcome · ${n + 1} of ${total}</span>
<a class="tile" href="../${next.slug}/" style="background:#0d1f3a;border-color:#23395c;color:#fff;flex:1;max-width:560px;text-decoration:none"><div class="tp" style="width:84px;height:56px"><img src="../../../assets/img/${next.cardImg}"></div><div><div style="font-size:13px;color:#94a3b8">${esc(next.role)}</div><div style="font-weight:600">${esc(next.title)}: ${esc(next.subtitle)}</div></div><span class="go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span></a>` : `<span style="color:#94a3b8;font-size:14px">Last outcome · ${n} of ${total}</span>`}
<a class="link" href="../../" style="margin-left:auto;color:#7dd3fc">Back to ${esc(data.displayName)}</a></div></div>
<div class="wrap foot" style="border:0">Contoso ${esc(data.displayName)} and the people shown are fictional. Screens are re-created. What is real: available today, configurable or in preview, listed on each outcome.</div>
<script src="../../../next.js"></script></body></html>`;
}

// ================= WRITE FILES =================
const indFolder = path.join(REPO, 'next', data.folderName);
fs.mkdirSync(indFolder, { recursive: true });
fs.writeFileSync(path.join(indFolder, 'index.html'), renderIndex());
let count = 1;
data.outcomes.forEach((o, i) => {
  const outFolder = path.join(indFolder, 'Outcomes', o.slug);
  fs.mkdirSync(outFolder, { recursive: true });
  fs.writeFileSync(path.join(outFolder, 'index.html'), renderOutcome(o, i));
  count++;
});
console.log(`Built ${data.folderName}: index.html + ${data.outcomes.length} outcome page(s).`);
