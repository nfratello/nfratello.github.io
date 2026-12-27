// FH180 screenshots: Sales and Finance function pages and the home function cards at 390 and 1440.
const path = require('path');
const { chromium } = require('playwright-core');
const out = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\FH180';
require('fs').mkdirSync(out, { recursive: true });
const base = 'file:///C:/Scout/nfratello.github.io/next/';
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    for (const s of ['sales', 'finance']) {
      await p.goto(base + `functions/${s}/index.html`);
      await p.waitForTimeout(800);
      await p.screenshot({ path: path.join(out, `${s}_${w}.png`), fullPage: true });
      console.log(s, w, 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth));
    }
    await p.goto(base + 'index.html');
    await p.waitForTimeout(800);
    await p.evaluate(() => { document.getElementById('panel-function').style.display = ''; });
    const el = await p.$('#panel-function');
    await el.scrollIntoViewIfNeeded();
    await el.screenshot({ path: path.join(out, `home_function_cards_${w}.png`) });
    await p.close();
  }
  await b.close();
})();
