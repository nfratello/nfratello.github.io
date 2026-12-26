// FH177 screenshots of the footer at 390 and 1440.
const path = require('path');
const { chromium } = require('playwright-core');
const out = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\FH177';
require('fs').mkdirSync(out, { recursive: true });
const pages = { Health: 'Health', ProfessionalServices: 'ProfessionalServices', Activate: 'Activate', HubHome: '' };
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const [name, dir] of Object.entries(pages)) {
    for (const w of [390, 1440]) {
      const p = await b.newPage({ viewport: { width: w, height: 900 } });
      await p.goto('file:///' + path.join('C:\\Scout\\nfratello.github.io\\next', dir, 'index.html').replace(/\\/g, '/'));
      await p.waitForTimeout(800);
      const el = await p.$('footer.sitefoot');
      await el.scrollIntoViewIfNeeded();
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      const bb = await el.boundingBox();
      bb.y += await p.evaluate(() => window.scrollY);
      console.log(name, w, 'scrollWidth', sw, 'footer h', Math.round(bb.height));
      await p.screenshot({ path: path.join(out, `footer_${name}_${w}.png`), clip: { x: 0, y: Math.max(0, bb.y - 120), width: w, height: bb.height + 120 }, fullPage: true });
      await p.close();
    }
  }
  await b.close();
})();
