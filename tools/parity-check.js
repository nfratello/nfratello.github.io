#!/usr/bin/env node
/* FH178 parity check: every /next/ page must work like the live pages.
   HARD checks (fail the run) on all /next/ pages:
     analytics script, data-site / data-industry / data-page-type, meta description,
     real header nav links (Brief, Hub, Demos, Coach) + mobile Menu, section bar as real links with live targets,
     Brief link (Hub home + industry pages), footer, customer logo alt text, labelled filter inputs,
     no clickable <span>/<div> without a role (rows excepted: they hold a real link).
   REPORT (informational): for pages with a live twin, links / buttons / scripts / meta tags the live page has and the
   /next/ page lacks, minus intentional design changes. Usage: node tools/parity-check.js [--verbose] */
'use strict';
const fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '..');
const NEXT = path.join(repo, 'next');
const LIVE = path.join(repo, 'Intelligent_Business_Process_Hub');
const VERBOSE = process.argv.includes('--verbose');
const NEWS = 'aka.ms/MicrosoftBriefNewsletter';

function walk(d, o) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (e.name === 'index.html') o.push(p); } return o; }
const strip = (s) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const norm = (s) => strip(s).toLowerCase();

// Live items that the /next/ redesign deliberately changed (reported, not failed).
const INTENTIONAL = [/^vision$/, /^watch the demo$/, /^outcomes?$/, /^skip to/, /^follow on linkedin$/, /^dynamics 365 skills$/, /^explore /, /^read the story$/];

function links(t) {
  const out = [];
  for (const m of t.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const h = (m[1].match(/href="([^"]*)"/) || [, ''])[1];
    out.push({ href: h, text: norm(m[2]) || (m[1].match(/aria-label="([^"]*)"/) || [, ''])[1].toLowerCase() });
  }
  return out;
}
function buttons(t) { return [...t.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)].map((m) => norm(m[1])).filter(Boolean); }
function scripts(t) { return [...t.matchAll(/<script\b[^>]*src="([^"]*)"/g)].map((m) => m[1].replace(/^.*\//, '').replace(/\?.*$/, '')); }
function metas(t) { return [...t.matchAll(/<meta\b[^>]*name="([^"]*)"/g)].map((m) => m[1]); }

const fails = [];
const fail = (rel, msg) => fails.push(rel + ': ' + msg);
const gaps = {};
let pages = 0;

for (const f of walk(NEXT, [])) {
  pages++;
  const rel = path.relative(NEXT, f).replace(/\\/g, '/');
  const t = fs.readFileSync(f, 'utf8');
  const parts = rel.split('/');
  const kind = rel === 'index.html' ? 'home' : parts[0] === 'functions' ? 'function' : parts[0] === 'Activate' ? 'activate' : parts[0] === 'Salesforce' ? 'salesforce' : parts.length === 2 ? 'industry' : 'outcome';

  if (!/<script src="\/assets\/js\/analytics\.js" async><\/script>/.test(t)) fail(rel, 'missing analytics.js script');
  const htm = (t.match(/<html\b[^>]*>/) || [''])[0];
  for (const a of ['data-site', 'data-industry', 'data-page-type']) if (!new RegExp(a + '="[^"]+"').test(htm)) fail(rel, 'html missing ' + a);
  const d = (t.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1];
  if (d.trim().length < 40) fail(rel, 'missing or too short meta description');
  if (!/<meta name="robots" content="noindex">/.test(t)) fail(rel, 'noindex meta removed (go-live is FH151)');

  const hdr = (t.match(/<header class="hdr">([\s\S]*?)<\/header>/) || [, ''])[1];
  if (!hdr) fail(rel, 'no <header class="hdr"> (sticky header)');
  const nav = (hdr.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/) || [, ''])[1];
  const need = { 'The Brief': 'nfratello.github.io/microsoft-brief/', 'The Hub': '', 'Demos': 'Intelligent_Business_Process_Hub/Demos/', 'The Coach': 'microsoft-brief/coach/' };
  for (const k of Object.keys(need)) {
    const m = nav.match(new RegExp('<a [^>]*href="([^"]*)"[^>]*>' + k + '</a>'));
    if (!m) fail(rel, 'header nav link missing: ' + k);
    else if (need[k] && !m[1].includes(need[k])) fail(rel, 'header nav ' + k + ' wrong target ' + m[1]);
  }
  if (/<span>[^<]*<\/span>/.test(nav)) fail(rel, 'header nav still has <span> items');
  if (!/<details class="gmenu"><summary[^>]*>Menu<\/summary>/.test(hdr)) fail(rel, 'mobile Menu (<details class="gmenu">) missing');
  if (!/<a class="brand" href="[^"]*Frontier_Home\.html"/.test(hdr)) fail(rel, 'logo is not a link to Frontier_Home.html');

  const sub = (t.match(/<div class="sub">([\s\S]*?)<\/div>/) || [, ''])[1];
  if (sub) {
    if (/<span>[^<]*<\/span>/.test(sub)) fail(rel, 'section bar still has <span> items');
    for (const m of sub.matchAll(/<a href="#([^"]+)"/g)) if (!t.includes('id="' + m[1] + '"')) fail(rel, 'section bar anchor #' + m[1] + ' has no target id');
    if (kind === 'industry') for (const k of ['outcomes', 'stories', 'why']) if (!sub.includes('href="#' + k + '"')) fail(rel, 'section bar missing #' + k + ' link');
  }

  if (kind === 'home' || kind === 'industry') {
    if (!new RegExp('<a [^>]*href="https://' + NEWS.replace(/\./g, '\\.') + '"[^>]*>').test(t)) fail(rel, 'Brief link (' + NEWS + ') missing');
    if (!/id="brief-count"[^>]*>Join <b>[^<]+<\/b> readers/.test(t)) fail(rel, 'Brief reader count missing');
  }
  if (kind === 'industry') {
    if (!/<button type="button" class="aka akh" data-url="https:\/\/aka\.ms\//.test(t)) fail(rel, 'Share it line is not a copy button');
    if (/<span[^>]*>See (Microsoft|Copilot|Dynamics)/.test(t) || /<div[^>]*>See (Microsoft|Copilot|Dynamics)[^<]*<\/div>/.test(t)) fail(rel, 'Why Microsoft "See ..." line is not a link');
    for (const m of t.matchAll(/<img [^>]*src="[^"]*-ss-(?:hero|card\d)-logo[^"]*"[^>]*>/g)) if (!/alt="[^"]+ logo"/.test(m[0])) fail(rel, 'customer logo without alt: ' + m[0].slice(0, 80));
    if (!/class="sh2"/.test(t)) fail(rel, 'per-outcome Share button missing');
  }
  if (kind === 'outcome' && !/class="sh2"/.test(t)) fail(rel, 'outcome page Share button missing');
  if (/id="ofilter"/.test(t) && !/id="ofilter"[^>]*aria-label="[^"]+"/.test(t)) fail(rel, 'outcome filter input has no label');
  if (/id="hq"/.test(t) && !/id="hq"[^>]*aria-label="[^"]+"/.test(t)) fail(rel, 'home search input has no label');
  if (/<span class="chip"[^>]*onclick=/.test(t)) fail(rel, 'clickable chip is still a <span>');
  if (!/<footer class="sitefoot">/.test(t)) fail(rel, 'site footer missing');

  // live twin gap report
  let twin = null;
  if (kind === 'home') twin = path.join(LIVE, 'index.html');
  else if (kind === 'industry') twin = path.join(LIVE, parts[0], 'index.html');
  if (twin && fs.existsSync(twin)) {
    const lt = fs.readFileSync(twin, 'utf8');
    const nlinks = links(t), nSet = new Set(nlinks.map((l) => l.text)), nHref = new Set(nlinks.map((l) => l.href.replace(/^https?:\/\//, '')));
    const g = [];
    const seen = new Set();
    for (const l of links(lt)) {
      const key = l.text + '|' + l.href;
      if (seen.has(key) || !l.text || l.text.length > 80 || /[()+']\s*\+/.test(l.text)) continue; seen.add(key);
      if (INTENTIONAL.some((r) => r.test(l.text))) continue;
      const ext = /^https?:/.test(l.href);
      const hp = (h) => h.replace(/^https?:\/\/(nfratello\.github\.io)?/, '').replace(/^\//, '');
      if (ext ? !nHref.has(l.href.replace(/^https?:\/\//, '')) && ![...nHref].some((h) => hp(h) === hp(l.href)) : !nSet.has(l.text)) g.push('link "' + l.text + '"' + (ext ? ' -> ' + l.href : ''));
    }
    const nb = new Set(buttons(t));
    for (const b of buttons(lt)) if (!nb.has(b) && !seen.has('b|' + b)) { seen.add('b|' + b); if (!INTENTIONAL.some((r) => r.test(b))) g.push('button "' + b + '"'); }
    const ns = new Set(scripts(t));
    for (const s of scripts(lt)) if (!ns.has(s) && !seen.has('s|' + s)) { seen.add('s|' + s); g.push('script ' + s); }
    const nm = new Set(metas(t));
    for (const m of metas(lt)) if (!nm.has(m) && !seen.has('m|' + m)) { seen.add('m|' + m); g.push('meta ' + m); }
    gaps[rel] = g;
  }
}

let gapTotal = 0;
for (const k of Object.keys(gaps)) {
  gapTotal += gaps[k].length;
  if (VERBOSE && gaps[k].length) console.log('GAPS ' + k + ' (' + gaps[k].length + ')\n  ' + gaps[k].join('\n  '));
  else if (!VERBOSE && gaps[k].length) console.log('gaps ' + k + ': ' + gaps[k].length + ' live items not on /next/ (run with --verbose)');
}
for (const m of fails) console.log('FAIL ' + m);
console.log(fails.length ? 'FAIL: ' + fails.length + ' parity problems on ' + pages + ' pages' : 'PASS: ' + pages + ' /next/ pages pass the parity checks (' + gapTotal + ' live-only items reported, see --verbose)');
process.exit(fails.length ? 1 : 0);
