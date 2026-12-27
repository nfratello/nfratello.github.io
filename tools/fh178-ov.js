const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const pg of ['Activate', 'Salesforce']) {
    const p = await b.newPage({ viewport: { width: 390, height: 900 } });
    await p.goto('file:///C:/Scout/nfratello.github.io/next/' + pg + '/index.html');
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > 391 && getComputedStyle(e).position !== 'fixed').slice(0, 8).map((e) => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + (e.parentElement.className)));
    console.log(pg, r);
    await p.close();
  }
  await b.close();
})();
