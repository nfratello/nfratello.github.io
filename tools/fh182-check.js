#!/usr/bin/env node
/* tools/fh182-check.js (FH182)
 * 1. No bare "Service" Dynamics 365 product label on any /next/ page or generator data
 *    (chips, table footnotes, "Sales, Service and ..."). "Field Service", "Customer Service", role and agent names are fine.
 * 2. Hub home "More industries and departments" row: 8 tiles with real hrefs.
 * 3. Hash shim on the Hub home: twins go to functions/<fn>/, others go to the classic page with the same hash.
 * 4. Education page has the "See 3 more ..." link. */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

const NEXT = path.join(REPO_ROOT, 'next');
const fails = [];

function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (/\.(html|json|js)$/.test(e.name)) out.push(p);
  }
  return out;
}

const BARE = [
  /(?:^|[>"'(])\s*Service(?:,|\s+and\s+(?:Sales|finance|Finance))[^<"']{0,40}(?:are|is)\s+Dynamics 365/,
  /\bSales,\s+Service(?:\s|&nbsp;|\u00a0)+and\b/,
  /(?<!Customer(?:\s|&nbsp;|\u00a0))(?<!Field(?:\s|&nbsp;|\u00a0))(?<!Azure OpenAI )\bService,\s+Sales\b/,
  /<span[^>]*>\s*Service\s*<\/span>/,
  /"label"\s*:\s*"Service"/,
];
const files = walk(NEXT, []).concat(walk(path.join(REPO_ROOT, 'tools', 'fh150-gen', 'data'), []));
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  for (const re of BARE) if (re.test(t)) fails.push(`bare "Service" label in ${path.relative(REPO_ROOT, f)} (${re})`);
}

(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const base = 'http://127.0.0.1:' + port;
  const browser = await launchBrowser();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  await page.goto(base + '/next/index.html', { waitUntil: 'load' });
  const tiles = await page.$$eval('#morerow a.card', (as) => as.map((a) => a.getAttribute('href')));
  if (tiles.length !== 8 || tiles.some((h) => !h || h === '#')) fails.push('more-row: expected 8 tiles with real hrefs, got ' + JSON.stringify(tiles));
  if (!(await page.$eval('#morerow', (e) => /More industries and departments/.test(e.textContent)))) fails.push('more-row heading missing');

  const cases = [
    ['#dept-sales', /\/next\/functions\/sales\/$/],
    ['#dept-service', /\/next\/functions\/customer-service\/$/],
    ['#dept-fieldservice', /\/next\/functions\/field-service\/$/],
    ['#dept-finance', /\/next\/functions\/finance\/$/],
    ['#dept-supplychain', /\/next\/functions\/supply-chain-and-operations\/$/],
    ['#dept-projects', /\/next\/functions\/projects\/$/],
    ['#dept-marketing', /\/Intelligent_Business_Process_Hub\/index\.html#dept-marketing$/],
    ['#dept-hr', /\/Intelligent_Business_Process_Hub\/index\.html#dept-hr$/],
    ['#dept-security', /\/Intelligent_Business_Process_Hub\/index\.html#dept-security$/],
    ['#government', /\/Intelligent_Business_Process_Hub\/index\.html#government$/],
    ['#hospitality', /\/next\/Hospitality\/$/],
  ];
  for (const [hash, re] of cases) {
    await page.goto(base + '/next/blank-nonexistent', { waitUntil: 'load' }).catch(() => {});
    await page.goto(base + '/next/index.html' + hash, { waitUntil: 'load' }).catch(() => {});
    await page.waitForTimeout(400);
    const u = page.url();
    if (!re.test(u)) fails.push(`hash shim ${hash} -> ${u}`);
  }

  await page.goto(base + '/next/Education/index.html', { waitUntil: 'load' });
  const link = await page.$$eval('a', (as) => as.filter((a) => /See 3 more State, local and education outcomes/.test(a.textContent)).map((a) => a.getAttribute('href')));
  if (link.length !== 1 || !/Education\/index\.html#outcomes$|classic\.html#outcomes$/.test(link[0])) fails.push('Education "See 3 more" link wrong: ' + JSON.stringify(link));

  await browser.close();
  server.close();
  if (fails.length) { console.log('FH182 check FAIL'); fails.forEach((f) => console.log('  ' + f)); process.exit(1); }
  console.log('FH182 check PASS (no bare Service labels, more row, hash shim, Education link)');
})().catch((e) => { console.error(e); process.exit(1); });
