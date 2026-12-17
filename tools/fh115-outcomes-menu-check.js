#!/usr/bin/env node
/* tools/fh115-outcomes-menu-check.js — design-standards rule 50 (FH115):
 * fails if any industry page's Outcomes nav badge count (#oCount) or its
 * dropdown menu row count (#menu-outcomes .ddi) does not exactly match the
 * page's own actual number of outcome cards (#outcomes .oc). Outcome cards
 * are rendered client-side from each industry's own data file, so this
 * needs a real browser (static regex can't see them) — same
 * static-server + playwright-core/msedge pattern as orphan-check.js. */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

const INDUSTRIES = ['Hospitality', 'AEC', 'Manufacturing', 'Retail', 'Health', 'FinancialServices',
  'Energy', 'HighTech', 'ProfessionalServices', 'Education', 'Government', 'Mobility', 'Telecom'];

const CHECK_FN = `() => {
  const cardCount = document.querySelectorAll('#outcomes .oc').length;
  const badgeEl = document.getElementById('oCount');
  const badgeCount = badgeEl ? parseInt(badgeEl.textContent.trim(), 10) : null;
  const menuRowCount = document.querySelectorAll('#menu-outcomes .ddi').length;
  return { cardCount, badgeCount, menuRowCount };
}`;

async function main() {
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const failures = [];
  const detail = [];
  try {
    for (const industry of INDUSTRIES) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
      const url = `http://127.0.0.1:${port}/Intelligent_Business_Process_Hub/${industry}/index.html`;
      await page.goto(url, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(150);
      // eslint-disable-next-line no-eval
      const { cardCount, badgeCount, menuRowCount } = await page.evaluate(new Function('return ' + CHECK_FN)());
      await page.close();

      detail.push(`${industry}: cards=${cardCount} badge=${badgeCount} menuRows=${menuRowCount}`);
      if (cardCount === 0) { failures.push(`${industry}: no outcome cards found (#outcomes .oc)`); continue; }
      if (badgeCount !== cardCount) {
        failures.push(`${industry}: badge shows ${badgeCount}, actual outcome cards = ${cardCount}`);
      }
      if (menuRowCount !== cardCount) {
        failures.push(`${industry}: menu lists ${menuRowCount} row(s), actual outcome cards = ${cardCount}`);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length === 0) {
    console.log(`PASS: ${INDUSTRIES.length} industry page(s) — Outcomes badge and menu count match actual cards. (${detail.join('; ')})`);
    process.exit(0);
  } else {
    console.log('FAIL: Outcomes count mismatch(es):');
    for (const f of failures) console.log(`  ${f}`);
    process.exit(1);
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
