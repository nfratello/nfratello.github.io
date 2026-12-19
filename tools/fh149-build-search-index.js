#!/usr/bin/env node
/* tools/fh149-build-search-index.js — FH149 item 1: builds the Hub home
 * search index covering every outcome across all 10 industries and all 6
 * Dynamics 365 functions, not just Hospitality's 3 next/ outcomes.
 *
 * For the 9 industries not yet rebuilt in next/, scrapes each live
 * Intelligent_Business_Process_Hub/<Industry>/index.html's own outcome
 * cards (title, result headline, persona role, both stat fragments) so
 * real keywords like "invoice", "recall", "quote" are searchable, and
 * links to the live outcome anchor (Outcomes/#id) since those pages are
 * not rebuilt yet. Hospitality's 3 outcomes point at the real next/
 * pages and are scraped from next/Hospitality/index.html itself so the
 * keyword set (and the link) stays in sync with the preview build.
 *
 * Usage: node tools/fh149-build-search-index.js > next/search-index.json
 */
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.dirname(__dirname);

const LIVE = path.join(REPO, 'Intelligent_Business_Process_Hub');

const INDUSTRIES = [
  { dir: 'AEC', label: 'Engineering and construction' },
  { dir: 'Energy', label: 'Energy and utilities' },
  { dir: 'FinancialServices', label: 'Financial services' },
  { dir: 'Health', label: 'Health and life sciences' },
  { dir: 'HighTech', label: 'High tech' },
  { dir: 'Manufacturing', label: 'Manufacturing' },
  { dir: 'ProfessionalServices', label: 'Professional services' },
  { dir: 'Retail', label: 'Retail and consumer goods' },
  { dir: 'Telecom', label: 'Telecom and media' },
];

function stripTags(s) {
  return s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

// Pull every <div class="oc ..."> ... </a> outcome-card block (title,
// h4, who/role, both ocst stat fragments) out of a page's own markup.
// Cards are >1 line of minified HTML with nested tags, so this walks
// balanced div depth from each "oc " card start rather than a single
// regex across the whole file (outcome cards can nest .ph/.bd/.ocst
// divs many levels deep).
function extractCards(html) {
  const cards = [];
  const startRe = /<div class="oc[ "]/g;
  let m;
  while ((m = startRe.exec(html))) {
    let i = m.index;
    let depth = 0;
    let j = i;
    const tagRe = /<div\b|<\/div>/g;
    tagRe.lastIndex = i;
    let t;
    let end = -1;
    while ((t = tagRe.exec(html))) {
      if (t[0] === '<div\b' || t[0].startsWith('<div')) depth++;
      else depth--;
      if (depth === 0) { end = tagRe.lastIndex; break; }
    }
    if (end === -1) break;
    cards.push(html.slice(i, end));
    startRe.lastIndex = end;
  }
  return cards;
}

function parseCard(block, baseUrl) {
  const hrefM = /<a class="ocx" href="([^"]+)"/.exec(block);
  const titleM = /<h3 class="pp[^"]*">([^<]+)<\/h3>/.exec(block);
  const h4M = /<h4>([^<]+)<\/h4>/.exec(block);
  const roleM = /<span class="role">([^<]+)<\/span>/.exec(block);
  const statMs = [...block.matchAll(/<div><b>([^<]*)<\/b><small>([^<]*)<\/small><\/div>/g)];
  if (!titleM || !hrefM) return null;
  const title = stripTags(titleM[1]);
  const h4 = h4M ? stripTags(h4M[1]) : '';
  const role = roleM ? stripTags(roleM[1]) : '';
  const stats = statMs.map((s) => stripTags(s[1]) + ' ' + stripTags(s[2])).join(' ');
  const href = baseUrl + hrefM[1];
  const keywords = [title, h4, role, stats].join(' ').toLowerCase();
  return { label: title, sub: 'Outcome · ' + role, href, keywords };
}

const entries = [];

// Any industry already rebuilt in next/ (Hospitality, and now each FH150
// industry as it ships): scrape the real next/ build so hrefs point at
// the rebuilt preview pages, not the live page it supersedes.
function scrapeNextIndustry(dir) {
  const htmlPath = path.join(REPO, 'next', dir, 'index.html');
  if (!fs.existsSync(htmlPath)) return [];
  const html = fs.readFileSync(htmlPath, 'utf8');
  const out = [];
  // next/ outcome rows are <tr ... onclick="location.href='Outcomes/x/'" data-outcome="x">
  const rowRe = /onclick="location\.href='([^']+)'"[^>]*data-outcome="([^"]+)">(.*?)<\/tr>/gs;
  let rm;
  while ((rm = rowRe.exec(html))) {
    const href = dir + '/' + rm[1];
    const row = rm[3];
    const roleM = /font-weight:600">([^<]+)<\/div><div style="color:#64748b;font-size:13px">([^<]+)<\/div>/.exec(row);
    const outM = /--c:#[0-9a-f]+;font-weight:600;font-size:17px">([^<]+)<\/span><div[^>]*>([^<]+)<\/div>/.exec(row);
    const role = roleM ? stripTags(roleM[1]) + ' ' + stripTags(roleM[2]) : '';
    const title = outM ? stripTags(outM[1]) : rm[2];
    const result = outM ? stripTags(outM[2]) : '';
    // Pull the KPI line from the outcome's own subpage too, so real
    // phrases like "invoices matched" are searchable even though they're
    // not on the industry page's row.
    let extra = '';
    const subPath = path.join(REPO, 'next', dir, rm[1], 'index.html');
    if (fs.existsSync(subPath)) {
      const subHtml = fs.readFileSync(subPath, 'utf8');
      const evMs = [...subHtml.matchAll(/<span class="ev">([^<]*)<\/span>/g)];
      extra = evMs.map((e) => stripTags(e[1])).join(' ');
    }
    const keywords = [title, result, role, extra].join(' ').toLowerCase();
    out.push({ label: title, sub: 'Outcome · ' + role, href, keywords });
  }
  return out;
}

const NEXT_BUILT_DIRS = fs
  .readdirSync(path.join(REPO, 'next'), { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name !== 'functions' && !e.name.startsWith('.'))
  .map((e) => e.name)
  .filter((name) => fs.existsSync(path.join(REPO, 'next', name, 'index.html')));

for (const dir of NEXT_BUILT_DIRS) entries.push(...scrapeNextIndustry(dir));

// Any industry NOT yet rebuilt in next/: scrape its live page's own
// outcome cards instead.
for (const { dir } of INDUSTRIES) {
  if (NEXT_BUILT_DIRS.includes(dir)) continue; // already covered above
  const file = path.join(LIVE, dir, 'index.html');
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  const baseUrl = '../Intelligent_Business_Process_Hub/' + dir + '/';
  for (const block of extractCards(html)) {
    const card = parseCard(block, baseUrl);
    if (card) entries.push(card);
  }
}

const out =
  '/* FH149: built by tools/fh149-build-search-index.js -- do not hand-edit; ' +
  're-run the build script after any outcome copy change. */\n' +
  'var SEARCH_OUTCOMES_DATA = ' + JSON.stringify(entries, null, 0) + ';\n';
fs.writeFileSync(path.join(REPO, 'next', 'search-index-data.js'), out);
console.log(entries.length + ' outcome entries written to next/search-index-data.js');
