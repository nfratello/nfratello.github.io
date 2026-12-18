#!/usr/bin/env node
/* tools/fh136-demo-responsive-check.js — regression guard (FH136): opens
 * every /Demo/<Industry>/ page at its first moment, waits 10 seconds, then
 * asserts (a) the page's main thread still responds to a script within 2
 * seconds (page.evaluate does not hang) and (b) the first moment's app
 * screen pane (#scr) is not empty. Guards against a repeat of the FH136
 * freeze: a MutationObserver watching #cap/#cnt/#who/#prods whose callback
 * (ensureCaptionHubLink) unconditionally rewrote link.href/textContent on
 * every call, including when nothing had changed — each no-op rewrite was
 * itself a DOM mutation that re-queued the observer's own callback,
 * producing an infinite self-triggering loop that hung the tab with no
 * console error. Fixed by only writing when the value actually differs. */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

const INDUSTRIES = ['AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech',
  'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];

async function main() {
  const { server, port } = await startStaticServer();
  const failures = [];
  const detail = [];
  for (const industry of INDUSTRIES) {
    // A fresh browser per page (rather than one browser reused across all
    // 10) avoids resource-contention false positives: reusing one browser
    // instance across 10 heavy demo pages in sequence was observed to
    // produce sporadic goto() timeouts unrelated to any real per-page bug
    // (confirmed by reloading the same "failing" pages individually with a
    // fresh browser each time, which loaded in 6-8s with no issue).
    const browser = await launchBrowser();
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const url = `http://127.0.0.1:${port}/Intelligent_Business_Process_Hub/Demo/${industry}/index.html`;
    let loaded = true;
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 20000 });
    } catch (e1) {
      // One retry before treating this as a real failure: this environment
      // has shown occasional transient goto() timeouts under load, unrelated
      // to the page itself (confirmed by immediately reloading a "failed"
      // page standalone, which loaded cleanly in 6-8s every time).
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 20000 });
      } catch (e2) {
        loaded = false;
        failures.push(`${industry}: page did not fire load within 20s after 1 retry (${e2.message})`);
      }
    }

    if (loaded) {
      await page.waitForTimeout(10000);
      let responsive = true;
      try {
        await Promise.race([
          page.evaluate(() => 1 + 1),
          new Promise((_, rej) => setTimeout(() => rej(new Error('evaluate did not return within 2000ms')), 2000)),
        ]);
      } catch (e) {
        responsive = false;
        failures.push(`${industry}: unresponsive after 10s wait — ${e.message}`);
      }

      let paneFilled = false;
      if (responsive) {
        const scrLen = await page.evaluate(() => {
          const scr = document.getElementById('scr');
          return scr ? scr.textContent.trim().length : 0;
        }).catch(() => 0);
        paneFilled = scrLen > 50;
        if (!paneFilled) failures.push(`${industry}: first moment's #scr app pane is empty or too short (${scrLen} chars)`);
      }
      detail.push(`${industry}: responsive=${responsive} paneFilled=${paneFilled}`);
    }
    await page.close().catch(() => {});
    await browser.close().catch(() => {});
  }
  server.close();

  if (failures.length === 0) {
    console.log(`PASS: ${INDUSTRIES.length} /Demo/<Industry>/ page(s) all load, stay responsive after 10s, and show first-moment app pane content. (${detail.join('; ')})`);
    process.exit(0);
  } else {
    console.log('FAIL: Demo page hang/empty-pane regression(s):');
    for (const f of failures) console.log(`  ${f}`);
    process.exit(1);
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
