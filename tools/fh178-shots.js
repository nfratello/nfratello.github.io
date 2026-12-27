// FH178 screenshots: Health header, Why Microsoft, Brief band at 390 and 1440 (+ mobile Menu open, sticky header).
const path = require('path');
const { chromium } = require('playwright-core');
const out = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\FH178';
require('fs').mkdirSync(out, { recursive: true });
const url = 'file:///' + 'C:/Scout/nfratello.github.io/next/Health/index.html';
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(url);
    await p.waitForTimeout(800);
    await p.screenshot({ path: path.join(out, `header_${w}.png`), clip: { x: 0, y: 0, width: w, height: 170 } });
    if (w === 390) {
      await p.click('details.gmenu summary');
      await p.screenshot({ path: path.join(out, `header_menu_open_${w}.png`), clip: { x: 0, y: 0, width: w, height: 300 } });
      await p.click('details.gmenu summary');
    }
    for (const id of ['why', 'brief']) {
      const el = await p.$('#' + id);
      await el.scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await el.screenshot({ path: path.join(out, `${id}_${w}.png`) });
    }
    await p.evaluate(() => window.scrollTo(0, 1500));
    await p.waitForTimeout(300);
    const top = await p.evaluate(() => Math.round(document.querySelector('.top').getBoundingClientRect().top));
    console.log(w, 'top bar y after scroll =', top, 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth));
    await p.screenshot({ path: path.join(out, `sticky_${w}.png`), clip: { x: 0, y: 0, width: w, height: 200 } });
    await p.close();
  }
  await b.close();
})();
