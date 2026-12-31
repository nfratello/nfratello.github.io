const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');
const fs = require('fs');
const out = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\FH182b\\';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const B = `http://127.0.0.1:${port}/next/`;
  const b = await launchBrowser();
  for (const w of [390, 1024, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    for (const pg of ['Salesforce', 'Activate']) {
      await p.goto(B + pg + '/', { waitUntil: 'networkidle' });
      const k = p.locator('.card.kpi').first().locator('xpath=..');
      await k.scrollIntoViewIfNeeded();
      await p.waitForTimeout(400);
      await k.screenshot({ path: `${out}${pg.toLowerCase()}-kpis-${w}.png` });
      if (w === 1440) {
        const info = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); return !e.classList.contains('kpi') && parseFloat(s.borderTopWidth) >= 3 && s.borderTopStyle !== 'none'; }).slice(0, 5).map(e => e.className + ' ' + e.tagName));
        console.log(pg, JSON.stringify(info));
      }
    }
    await ctx.close();
  }
  // corner close-ups at 1440
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 4 });
  const p = await ctx.newPage();
  await p.goto(B + 'Salesforce/', { waitUntil: 'networkidle' });
  const c = p.locator('.card.kpi').first();
  await c.scrollIntoViewIfNeeded();
  const bb = await c.boundingBox();
  await p.screenshot({ path: out + 'corner-kpi-1440.png', clip: { x: bb.x - 8, y: bb.y - 8, width: 80, height: 60 } });
  await p.screenshot({ path: out + 'corner-kpi-right-1440.png', clip: { x: bb.x + bb.width - 72, y: bb.y - 8, width: 80, height: 60 } });
  await p.goto(B + 'index.html', { waitUntil: 'networkidle' });
  const t = await p.evaluate(() => { const n = document.querySelector('.searchbox'); n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, cls: n.className }; });
  console.log('ref', JSON.stringify(t));
  if (t) await p.screenshot({ path: out + 'corner-copilot-ref-1440.png', clip: { x: t.x - 8, y: t.y - 8, width: 80, height: 60 } });
  await b.close(); server.close();
})();
