const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');
const label = process.argv[2];
const out = 'C:/Users/nifra/OneDrive - Microsoft/Documents/Cowork/Frontier Hub/Handoff/From Scout/FH179';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  try {
    for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage();
      await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(1200);
      const tile = page.locator('#on365 .lw').first().locator('a.lt').nth(touch ? 1 : 1);
      await tile.scrollIntoViewIfNeeded();
      if (touch) await tile.tap(); else await tile.hover();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/${label}-${w}.png` });
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();
