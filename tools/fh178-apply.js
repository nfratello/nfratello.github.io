#!/usr/bin/env node
/* FH178: make every /next/ page work like its live twin (analytics, linked header + Menu,
   Brief link, See links, share buttons, meta description, accessibility).
   Idempotent: safe to re-run. After it runs, re-run tools/fh177-apply-footer.js. */
'use strict';
const fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '..');
const NEXT = path.join(repo, 'next');
const LIVE = path.join(repo, 'Intelligent_Business_Process_Hub');
const DRY = process.argv.includes('--dry');

const BRIEF = 'https://nfratello.github.io/microsoft-brief/';
const COACH = 'https://nfratello.github.io/microsoft-brief/coach/';
const DEMOS = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demos/';
const NEWS = 'https://aka.ms/MicrosoftBriefNewsletter';
const U = {
  copilot: 'https://www.microsoft.com/en-us/microsoft-365/copilot',
  studio: 'https://www.microsoft.com/en-us/microsoft-copilot-studio',
  agent365: 'https://www.microsoft.com/en-us/microsoft-agent-365',
  d365: 'https://www.microsoft.com/en-us/dynamics-365',
  security: 'https://www.microsoft.com/en-us/security',
};
const NUM = { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight' };
const INDUSTRIES = ['Education', 'Energy', 'FinancialServices', 'Health', 'HighTech', 'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const NAME_FIX = { HEALTHEQUITY: 'HealthEquity' };

function walk(d, o) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (e.name === 'index.html') o.push(p); } return o; }
const esc = (s) => s.replace(/&(?!amp;|nbsp;|#)/g, '&amp;');
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const A = (href, txt, ext) => '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + txt + '</a>';
const log = { desc: [], logos: [], unhandled: [] };

function liveDesc(ind) {
  const f = path.join(LIVE, ind, 'index.html');
  if (!fs.existsSync(f)) return null;
  const m = fs.readFileSync(f, 'utf8').match(/<meta name="description" content="([^"]*)"/);
  return m ? m[1] : null;
}

function descFor(kind, ind, rel, t, shortName) {
  const title = (t.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1];
  const head = title.replace(/ \(preview\).*$/, '');
  if (kind === 'industry') {
    const n = (t.match(/data-outcome="/g) || []).length;
    const live = liveDesc(ind);
    // Energy, ProfessionalServices and Retail live descriptions are a copy of the HighTech text
    const ok = live && (ind === 'HighTech' || !/high-tech companies quote/.test(live));
    if (ok) { log.desc.push(rel + ': copied from live'); return live; }
    const d = (NUM[n] || n) + ' ' + head + ' outcomes end to end, with Copilot, agents and Dynamics 365, and the peers already doing it.';
    log.desc.push(rel + ': written (live twin ' + (live ? 'is a copy of another industry' : 'missing') + ')');
    return esc(d);
  }
  log.desc.push(rel + ': written (no live twin)');
  if (kind === 'home') return 'Real roles, real processes, end to end. See how teams run their business with Copilot, agents and Dynamics 365, by industry and by function.';
  if (kind === 'outcome') return esc(head.split(' | ')[0] + ' for ' + shortName + ': the problem today, the KPI it moves, and the Copilot, agent and Dynamics 365 workflow behind it.');
  if (kind === 'function') return esc(head.split(' | ')[0] + ': outcomes that run on Dynamics 365, role first, with the film and the result for each.');
  if (kind === 'activate') return 'Dynamics 365 Activate helps you understand what you run today, decide what to keep, simplify or redesign, and move it to Dynamics 365 with guardrails.';
  return 'Already on Salesforce? Two paths to Copilot: keep Salesforce and add Copilot, or move to Dynamics 365 with Activate.';
}

const files = walk(NEXT, []);
let changed = 0;
for (const f of files) {
  const rel = path.relative(NEXT, f).replace(/\\/g, '/');
  const parts = rel.split('/');
  const depth = parts.length;
  const up = '../'.repeat(depth - 1);
  const root = up + '../';
  const hubHref = up || './';
  let kind, ind = 'none';
  if (rel === 'index.html') kind = 'home';
  else if (parts[0] === 'functions') kind = 'function';
  else if (parts[0] === 'Activate') kind = 'activate';
  else if (parts[0] === 'Salesforce') kind = 'salesforce';
  else { ind = parts[0]; kind = parts.length === 2 ? 'industry' : 'outcome'; }
  let t = fs.readFileSync(f, 'utf8');
  const orig = t;
  const eol = t.includes('\r\n') ? '\r\n' : '\n';
  const nl = (s) => s.replace(/\n/g, eol);
  const title = (t.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1];
  const shortName = kind === 'outcome' ? (title.split(' | ')[1] || '') : title.replace(/ \(preview\).*$/, '');

  // 1. analytics + data attributes + shared script
  if (!t.includes('/assets/js/analytics.js')) t = t.replace('<head>', nl('<head>\n<script src="/assets/js/analytics.js" async></script>'));
  if (!/<html[^>]*data-site=/.test(t)) {
    t = t.replace('<html lang="en">', '<html lang="en" data-site="hub" data-industry="' + ind + '" data-page-type="' + kind + '">');
  }
  if (!t.includes('hub-nav.js')) t = t.replace('</head>', '<script src="' + up + 'hub-nav.js" defer></script></head>');

  // 6. meta description
  if (!/<meta name="description"/.test(t)) {
    const d = descFor(kind, ind, rel, t, shortName);
    t = t.replace('<meta name="robots" content="noindex">', nl('<meta name="robots" content="noindex">\n<meta name="description" content="' + d + '">'));
  }

  // 2. header
  if (!t.includes('<header class="hdr">')) {
    const links = [[BRIEF, 'The Brief'], [hubHref, 'The Hub', true], [DEMOS, 'Demos'], [COACH, 'The Coach']];
    const navLinks = links.map((l) => '<a ' + (l[2] ? 'class="on" aria-current="page" ' : '') + 'href="' + l[0] + '">' + l[1] + '</a>').join('');
    const re = /<div class="top"><div class="brand">([\s\S]*?)<\/div>\s*<div class="nav"><span>The Brief<\/span>[\s\S]*?<\/div><\/div>/;
    if (!re.test(t)) log.unhandled.push(rel + ': header not matched');
    else {
      t = t.replace(re, (m, brand) => '<header class="hdr"><div class="top"><a class="brand" href="' + root + 'Frontier_Home.html" aria-label="Becoming Frontier home">' + brand + '</a>' + eol +
        '<nav class="nav" aria-label="Frontier sites">' + navLinks + '</nav>' +
        '<details class="gmenu"><summary aria-label="Menu">Menu</summary><nav aria-label="Frontier sites">' + navLinks + '</nav></details></div>');
      t = t.replace('<div class="msbar"></div>', '<div class="msbar"></div></header>');
    }
  }

  // section bar -> in-page anchors
  const subMap = {
    industry: { 'Outcomes': '#outcomes', 'Demo': '#demo', 'Success stories': '#stories', 'Why Microsoft': '#why' },
    home: { 'Industries': '#panel-industry', 'Functions': '#panel-function', 'Better together': '#together', 'Dynamics 365 skills': root + 'dynamics-365-skills/' },
    function: { 'Functions': up + '#panel-function' },
    activate: { 'How it works': '#how', 'Who switched': '#who', 'On Dynamics 365': '#on365', 'Join the preview': '#join' },
    salesforce: { 'Two paths': '#paths', 'Comparison': '#compare', 'Activate': '#activate' },
  }[kind];
  if (subMap) {
    t = t.replace(/<div class="sub">([\s\S]*?)<\/div>/, (m, inner) => '<div class="sub">' + inner.replace(/<span>([^<]*)<\/span>/g, (mm, txt) => {
      const key = txt.replace(/&nbsp;/g, ' ');
      return subMap[key] ? '<a href="' + subMap[key] + '">' + txt + '</a>' : mm;
    }) + '</div>');
  }

  // anchor ids
  const addId = (re, id) => { if (!t.includes('id="' + id + '"') && re.test(t)) t = t.replace(re, (m) => m.replace(/^<div /, '<div id="' + id + '" ')); };
  if (kind === 'industry') {
    addId(/<div style="background:#f4f7fb;padding:40px 0 44px">(?=<div class="wrap">\s*(?:<div[^>]*>){1,2}<div class="eyebrow"[^>]*>Success stories)/, 'stories');
    addId(/<div style="padding:40px 0 44px">(?=<div class="wrap"><div class="pwf">)/, 'why');
  }
  if (kind === 'home') addId(/<div class="card" style="display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;padding:18px 22px">/, 'together');

  // 3. Brief band
  if (kind === 'industry') {
    t = t.replace(/<div style="background:#fff">(<div class="gline" style="border-radius:0"><\/div><div class="wrap" style="padding:22px 32px;display:flex;align-items:center;gap:24px">\s*<div><div class="eyebrow" style="color:#c2410c">The Brief)/, '<div id="brief" style="background:#fff">$1');
    t = t.replace('<span class="chip" style="margin-left:auto;background:#0f172a;color:#fff;border:0;padding:8px 16px;font-weight:600">Get the Brief</span>',
      '<span class="jn" id="brief-count">Join <b>3,500+</b> readers</span><a class="chip li-cta" href="' + NEWS + '" target="_blank" rel="noopener" style="background:#0f172a;color:#fff;border:0;padding:8px 16px;font-weight:600">Get the Brief</a>');
  }
  if (kind === 'home' && !t.includes('id="brief"')) {
    const band = '<div id="brief" style="background:#fff;margin-top:34px"><div class="gline" style="border-radius:0"></div><div class="wrap" style="padding:22px 32px;display:flex;align-items:center;gap:24px">' +
      '<div><div class="eyebrow" style="color:#c2410c">The Brief</div><div style="font-weight:600;font-size:18px">What is new with Copilot, agents and Dynamics&nbsp;365, every Monday, in 2 minutes</div></div>' +
      '<span class="jn" id="brief-count">Join <b>3,500+</b> readers</span><a class="chip li-cta" href="' + NEWS + '" target="_blank" rel="noopener" style="background:#0f172a;color:#fff;border:0;padding:8px 16px;font-weight:600">Get the Brief</a></div></div>' + eol;
    if (t.includes('<!--fh177-footer-->')) t = t.replace('<!--fh177-footer-->', band + '<!--fh177-footer-->');
    else log.unhandled.push(rel + ': footer marker missing for Brief band');
  }

  // 4. Why Microsoft "See ..." links
  const S = '<div style="color:#7dd3fc;font-size:14px;font-weight:600;margin-top:2px">';
  const sp = '(?: |&nbsp;|\u00a0)';
  t = t.replace(new RegExp(S + 'See (Microsoft' + sp + '365 Copilot)</div>', 'g'), (m, x) => S + 'See ' + A(U.copilot, x, 1) + '</div>');
  t = t.replace(new RegExp(S + 'See (Copilot' + sp + 'Studio) and (Agent' + sp + '365)</div>', 'g'), (m, a, b) => S + 'See ' + A(U.studio, a, 1) + ' and ' + A(U.agent365, b, 1) + '</div>');
  t = t.replace(new RegExp(S + 'See (Dynamics' + sp + '365) and (Microsoft Security)</div>', 'g'), (m, a, b) => S + 'See ' + A(U.d365, a, 1) + ' and ' + A(U.security, b, 1) + '</div>');

  // 5. share: hero aka line + per-outcome share
  const shareSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>';
  const linkSvg = '<svg aria-hidden="true" class="akl-i" fill="none" focusable="false" height="14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="14"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>';
  t = t.replace(/(<div style="color:#94a3b8;font-size:14px;margin-top:18px">)Share it: (aka\.ms\/[^<]+)<\/div>/, (m, d, aka) =>
    d + 'Share it: <button type="button" class="aka akh" data-url="https://' + aka + '" aria-label="Copy link https://' + aka + '" title="https://' + aka + '">' + linkSvg + '<span class="akl" aria-live="polite">' + aka + '</span></button></div>');
  const sh2 = (url, what) => '<button type="button" class="sh2" aria-label="Share this outcome" data-share-url="' + url + '" title="Copy link to ' + what + '">' + shareSvg + '</button>';

  // rows: real link on the outcome name, real buttons for film chips, share per outcome
  t = t.replace(/<tr([^>]*?)onclick="location\.href='([^']+)'"([^>]*)>([\s\S]*?)<\/tr>/g, (m, a, href, b, body) => {
    if (!/<a class="(oname|ul)"/.test(body)) body = body.replace(/<span class="(oname|ul)"([^>]*)>([\s\S]*?)<\/span>/, '<a class="$1" href="' + href + '"$2>$3</a>');
    return '<tr' + a + 'onclick="location.href=\'' + href + '\'"' + b + '>' + body + '</tr>';
  });
  t = t.replace(/<span class="chip"([^>]*)onclick="event\.stopPropagation\(\);playFilm\('([^']+)'\)"([^>]*)>([\s\S]*?)<\/span><\/td>/g, (m, a, id, b, inner) => {
    const time = (inner.match(/([0-9]+:[0-9]{2})\s*$/) || [, ''])[1];
    return '<button type="button" class="chip"' + a + 'onclick="event.stopPropagation();playFilm(\'' + id + '\')"' + b + ' aria-label="Play film' + (time ? ' (' + time + ')' : '') + '">' + inner + '</button>' + '@@SH2@@</td>';
  });
  // attach per-outcome share to the row's film cell
  t = t.replace(/<tr([^>]*?)onclick="location\.href='([^']+)'"([^>]*)>([\s\S]*?)<\/tr>/g, (m, a, href, b, body) => {
    body = body.replace('@@SH2@@', sh2(href, 'this outcome'));
    return '<tr' + a + 'onclick="location.href=\'' + href + '\'"' + b + '>' + body + '</tr>';
  });
  t = t.replace(/@@SH2@@/g, '');
  if (kind === 'outcome' && !t.includes('class="sh2"')) t = t.replace('<div class="pn"><span>', '<div class="pn">' + sh2('', 'this outcome') + '<span>');

  // 7. accessibility
  t = t.replace(/<span class="chip"([^>]*)onclick="document\.getElementById\('(outcomes|demo)'\)\.scrollIntoView\(\{behavior:'smooth'\}\)"([^>]*)>([^<]*)<\/span>/g, '<a class="chip" href="#$2"$1$3>$4</a>');
  t = t.replace(/<span class="chip" id="(dStart|dOpen)"([^>]*)>([^<]*)<\/span>/g, '<button type="button" class="chip" id="$1"$2>$3</button>');
  t = t.replace(/<span( class="on")? id="(tab-ind|tab-fn)" onclick="([^"]*)">([^<]*)<\/span>/g, '<button type="button"$1 id="$2" onclick="$3">$4</button>');
  t = t.replace(/<div class="(play|vframe)" style="cursor:pointer" onclick="playFilm\('([^']+)'\)">/g, '<div class="$1" style="cursor:pointer" role="button" tabindex="0" aria-label="Play the film" onclick="playFilm(\'$2\')">');
  t = t.replace(/(<div class="vi dpv" id="dPv") aria-label=/, '$1 role="button" tabindex="0" aria-label=');
  if (!/id="ofilter"[^>]*aria-label/.test(t)) t = t.replace('<input id="ofilter" type="text"', '<input id="ofilter" type="text" aria-label="Filter outcomes by role, outcome or what it runs on"');
  if (!/id="hq"[^>]*aria-label/.test(t)) t = t.replace('<input id="hq" type="text"', '<input id="hq" type="text" aria-label="Search outcomes, roles or processes"');

  // customer logos: alt text from the kicker that sits with each logo
  t = t.replace(/<div class="ss-chip"><img src="([^"]+)" alt="">/g, (m, src, off) => {
    const after = t.slice(off, off + 2500);
    const k = (after.match(/class="ss-kk">([^<]+)</) || [, ''])[1].replace(/^FROM THE FIELD\s*(·|&middot;)\s*/i, '').trim();
    if (!k) { log.unhandled.push(rel + ': no kicker for ' + src); return m; }
    const kk = k.split(/\s*·\s*/)[0];
    const FIX = { 'University Of South Carolina': 'University of South Carolina', 'University Of Leicester': 'University of Leicester', 'Adnoc': 'ADNOC', 'E.on Uk': 'E.ON UK', 'Ltm': 'LTM', 'Bdo Usa': 'BDO USA', 'Lc Waikiki': 'LC Waikiki', 'Cosmo Consult': 'COSMO CONSULT', 'Snö Hotels': 'Snö Hotels' };
    const nm0 = NAME_FIX[kk] || (kk === kk.toUpperCase() ? titleCase(kk) : kk);
    const nm = FIX[nm0] || nm0;
    log.logos.push(rel + ' | ' + src.split('/').pop() + ' => ' + nm + ' logo');
    return '<div class="ss-chip"><img src="' + src + '" alt="' + esc(nm) + ' logo">';
  });

  if (t !== orig) { changed++; if (DRY) { let i = 0; while (i < t.length && t[i] === orig[i]) i++; console.log('DIFF ' + rel + ' @' + i + ': ' + JSON.stringify(orig.slice(i - 40, i + 80)) + ' => ' + JSON.stringify(t.slice(i - 40, i + 120))); } if (!DRY) fs.writeFileSync(f, t); }
}

// shared CSS (replaced between markers on every run)
const cssFile = path.join(NEXT, 'hub.css');
let css = fs.readFileSync(cssFile, 'utf8');
const MS = '/*fh178*/', ME = '/*/fh178*/';
const block = fs.readFileSync(path.join(__dirname, 'fh178-hub.css'), 'utf8').trim();
const eolC = css.includes('\r\n') ? '\r\n' : '\n';
const blockN = MS + eolC + block.replace(/\r?\n/g, eolC) + eolC + ME;
const a = css.indexOf(MS), b = css.indexOf(ME);
if (a >= 0 && b > a) css = css.slice(0, a) + blockN + css.slice(b + ME.length);
else css = css.replace(/\s*$/, '') + eolC + blockN + eolC;
if (!DRY) fs.writeFileSync(cssFile, css);

console.log('pages changed:', changed, 'of', files.length, DRY ? '(dry run)' : '');
console.log('DESCRIPTIONS\n' + log.desc.join('\n'));
console.log('LOGO ALTS\n' + log.logos.join('\n'));
console.log('UNHANDLED\n' + (log.unhandled.join('\n') || '(none)'));
