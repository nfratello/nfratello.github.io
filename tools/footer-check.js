#!/usr/bin/env node
/* tools/footer-check.js (FH177): every /next/ page must carry the shared site
 * footer with the footer links, the disclaimer, the Clarity privacy notice
 * with its Privacy statement link, and the credit line; all footer links must
 * resolve. Usage: node tools/footer-check.js */
'use strict';
const fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '..');
const nextDir = path.join(repo, 'next');

function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

const fails = [];
const external = new Map();
let pages = 0;
for (const f of walk(nextDir, [])) {
  pages++;
  const rel = 'next/' + path.relative(nextDir, f).split(path.sep).join('/');
  const t = fs.readFileSync(f, 'utf8');
  const m = t.match(/<footer class="sitefoot">([\s\S]*?)<\/footer>/);
  if (!m) { fails.push(rel + ': site footer missing'); continue; }
  const foot = m[1];
  if (t.indexOf('</footer>') < t.lastIndexOf('<h1')) fails.push(rel + ': footer is not after the page content');
  if (!/<p class="fdisc">[^<]*Microsoft Learn in December 2026\.<\/p>/.test(foot)) fails.push(rel + ': disclaimer missing');
  if (/Illustrative scenarios\./.test(foot) && !/Illustrative scenarios\. Contoso [^.]*? and all people shown are fictional\./.test(foot)) fails.push(rel + ': scenarios disclaimer has no Contoso company');
  if (!/This site uses Microsoft Clarity to understand how pages are used\./.test(foot)) fails.push(rel + ': privacy notice missing');
  if (!/<a href="https:\/\/privacy\.microsoft\.com\/privacystatement"[^>]*>Privacy statement<\/a>/.test(foot)) fails.push(rel + ': privacy link missing');
  if (!/Frontier with Microsoft<\/a>/.test(foot) || !/Design standards<\/a>/.test(foot)) fails.push(rel + ': footer links missing');
  if (!/Built with Copilot/.test(foot) || !/Orchestrated by <a href="https:\/\/linkedin\.com\/in\/nickfratello"/.test(foot)) fails.push(rel + ': credit line missing');
  if (!/data-url="https:\/\/aka\.ms\/BusinessProcessHub(\/[A-Za-z]+)?"/.test(foot)) fails.push(rel + ': aka.ms link missing');
  const dir = path.dirname(f);
  const imgs = [...foot.matchAll(/src="([^"]+)"/g)].map((x) => x[1]);
  const scr = t.match(/<script src="([^"]*footer\.js)"><\/script>/);
  if (scr) imgs.push(scr[1]); else fails.push(rel + ': footer.js not loaded');
  for (const s of imgs) if (!fs.existsSync(path.resolve(dir, s))) fails.push(rel + ': local file not found ' + s);
  for (const a of foot.matchAll(/href="(https?:[^"]+)"/g)) {
    const u = a[1];
    const lm = u.match(/^https:\/\/nfratello\.github\.io\/(.+)$/);
    if (lm) { if (!fs.existsSync(path.join(repo, lm[1]))) fails.push(rel + ': link target not found ' + u); }
    else external.set(u, rel);
  }
}

async function head(u) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(15000) });
      if (r.status < 400 || [401, 403, 405, 999].includes(r.status)) return true;
    } catch (e) { /* try next method */ }
  }
  return false;
}

(async () => {
  for (const [u, rel] of external) if (!(await head(u))) fails.push(rel + ': external link does not resolve ' + u);
  if (pages < 53) fails.push('only ' + pages + ' /next/ pages found, expected 53');
  if (fails.length) { console.log(fails.join('\n')); console.log('FAIL footer-check: ' + fails.length + ' problem(s) on ' + pages + ' pages'); process.exit(1); }
  console.log('PASS footer-check: ' + pages + ' /next/ pages have footer, disclaimer, privacy notice, credit line; ' + external.size + ' external links resolve');
})();
