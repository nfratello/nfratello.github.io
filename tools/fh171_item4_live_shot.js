const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');
const DEST = path.join(path.dirname(REPO_ROOT), 'Handoff', 'From Scout');

(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  await page.goto(`http://127.0.0.1:${port}/next/ProfessionalServices/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForTimeout(500);
  const card = page.locator('.ss-two .ss-dt').nth(1).locator('.ss-dim'); // BDO card image box only
  await card.scrollIntoViewIfNeeded();
  await card.screenshot({ path: path.join(DEST, 'FH171_item4_bdo_card_1024.jpg'), type: 'jpeg', quality: 92 });
  console.log('FH171_item4_bdo_card_1024.jpg written');
  await page.close();
  await browser.close();
  server.close();
})();
