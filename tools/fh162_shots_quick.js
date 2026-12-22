const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');
const path = require('path');
(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const pages = ['Energy', 'ProfessionalServices', 'Education', 'FinancialServices', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'Retail', 'Hospitality'];
  for (const p of pages) {
    const page = await browser.newPage({ viewport: { width: 1735, height: 1000 } });
    await page.goto(`http://127.0.0.1:${port}/next/${p}/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(80);
    const el = await page.$('.hero, header + div, body');
    await page.screenshot({ path: path.join(__dirname, 'fh162_shots', p + '_1735.png'), clip: { x: 0, y: 0, width: 1735, height: 760 } }).catch(() => {});
    await page.close();
  }
  await browser.close();
  server.close();
})();
