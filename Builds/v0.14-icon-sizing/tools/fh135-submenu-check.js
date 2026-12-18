#!/usr/bin/env node
/* tools/fh135-submenu-check.js — design-standards regression guard (FH135):
 * on every page that has the Hub's "Industries"/"Departments" dropdown-menu
 * sub-header (the .lbmwrap/.lbm/.lbmenu pattern — not the industry pages'
 * own .ddm Outcomes dropdown, which is a different, unaffected mechanism),
 * opens each dropdown trigger and asserts the panel (a) becomes visible and
 * (b) is at least 200px tall, with no scrollbar appearing in the .lb sub
 * header bar itself. This guards against the FH135 regression: an
 * overflow-x:auto rule on .gh .lb .lbw forced overflow-y to also become
 * non-visible (a CSS overflow-shorthand quirk), clipping the dropdown panel
 * inside the 44px-tall bar instead of letting it render below it. */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

// Pages confirmed (by markup inspection) to use the .lbmwrap/.lbm/.lbmenu
// Industries+Departments dropdown pattern. Industry pages use a different,
// unaffected .ddm Outcomes dropdown (a sibling of .lbw, not a descendant,
// so it was never clippable by this bug) and are not included here.
const PAGES = [
  'Intelligent_Business_Process_Hub/index.html',
  'Intelligent_Business_Process_Hub/Demos/index.html',
];

const CHECK_FN = `() => {
  const bar = document.querySelector('.gh .lb .lbw');
  const barOverflow = bar ? getComputedStyle(bar).overflowY : null;
  const triggers = Array.from(document.querySelectorAll('.gh .lb .lbm'));
  return { barOverflow, triggerCount: triggers.length };
}`;

async function main() {
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const failures = [];
  const detail = [];
  try {
    for (const rel of PAGES) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
      const url = `http://127.0.0.1:${port}/${rel}`;
      await page.goto(url, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(150);

      // eslint-disable-next-line no-eval
      const { barOverflow, triggerCount } = await page.evaluate(new Function('return ' + CHECK_FN)());
      if (barOverflow && barOverflow !== 'visible') {
        failures.push(`${rel}: .gh .lb .lbw computed overflow-y is "${barOverflow}" (expected "visible") — dropdown would clip`);
      }
      if (triggerCount === 0) {
        failures.push(`${rel}: no .lbm dropdown trigger(s) found (expected Industries/Departments)`);
        await page.close();
        continue;
      }

      const triggerIds = await page.evaluate(() => Array.from(document.querySelectorAll('.gh .lb .lbm')).map((el) => el.id));
      for (const triggerId of triggerIds) {
        await page.click(`#${triggerId}`);
        await page.waitForTimeout(150);
        const panelId = await page.getAttribute(`#${triggerId}`, 'aria-controls');
        const panel = page.locator(`#${panelId}`);
        const visible = await panel.isVisible().catch(() => false);
        const box = visible ? await panel.boundingBox() : null;
        const height = box ? box.height : 0;
        detail.push(`${rel} #${triggerId}: visible=${visible} height=${Math.round(height)}px`);
        if (!visible) failures.push(`${rel} #${triggerId}: dropdown panel #${panelId} did not become visible`);
        else if (height < 200) failures.push(`${rel} #${triggerId}: dropdown panel #${panelId} only ${Math.round(height)}px tall (expected >=200px)`);
        // close it (Escape) before testing the next trigger
        await page.keyboard.press('Escape');
        await page.waitForTimeout(100);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length === 0) {
    console.log(`PASS: ${PAGES.length} page(s) with Hub sub-header dropdowns — all panels visible and >=200px tall, no bar overflow clipping. (${detail.join('; ')})`);
    process.exit(0);
  } else {
    console.log('FAIL: Hub sub-header dropdown regression(s):');
    for (const f of failures) console.log(`  ${f}`);
    process.exit(1);
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
