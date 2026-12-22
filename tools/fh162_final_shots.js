const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, 'fh162_shots');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

const HEROES = ['Energy', 'ProfessionalServices', 'Education', 'FinancialServices', 'Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'Retail'];
const OUTCOME_SAMPLE = {
  Hospitality: 'disruption-recovery', Manufacturing: 'predictive-maintenance', HighTech: 'quote-to-cash-subscriptions',
  Telecom: 'order-fallout-to-activation', Health: 'medical-supply-recall', FinancialServices: 'commercial-lending',
  Retail: 'stockout-to-shelf', Energy: 'storm-response-and-restoration', ProfessionalServices: 'opportunity-to-project-setup',
  Education: 'research-grant-to-spend',
};

(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  for (const p of HEROES) {
    const page = await browser.newPage({ viewport: { width: 1735, height: 760 } });
    await page.goto(`http://127.0.0.1:${port}/next/${p}/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(OUT, 'hero_' + p + '_1735.png') });
    await page.close();
  }
  for (const [ind, slug] of Object.entries(OUTCOME_SAMPLE)) {
    const page = await browser.newPage({ viewport: { width: 1735, height: 1100 } });
    await page.goto(`http://127.0.0.1:${port}/next/${ind}/Outcomes/${slug}/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(OUT, 'outcome_' + ind + '_1735.png'), fullPage: true });
    await page.close();
  }
  // Financial Services role circle close-up (table area) + Energy at 1024
  for (const w of [1024]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(`http://127.0.0.1:${port}/next/Energy/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(OUT, 'hero_Energy_' + w + '.png') });
    await page.close();
  }
  const fsPage = await browser.newPage({ viewport: { width: 1440, height: 1200 } });
  await fsPage.goto(`http://127.0.0.1:${port}/next/FinancialServices/index.html`, { waitUntil: 'load' });
  await fsPage.waitForTimeout(100);
  const table = await fsPage.$('table');
  if (table) await table.screenshot({ path: path.join(OUT, 'rolecircle_FinancialServices_table.png') });
  await fsPage.close();
  await browser.close();
  server.close();
  console.log('done');
})();
