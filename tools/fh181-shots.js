// FH181 screenshots: full pages at 390 and 1440 for every changed page, stat rows at 390/1024/1440, contact sheets of changed regions.
'use strict';
const fs = require('fs'), path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');
const OUT = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\FH181';
fs.mkdirSync(OUT, { recursive: true });
const NEXT = path.join(REPO_ROOT, 'next');
function pages(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!['assets', 'logos'].includes(e.name)) pages(p, out); } else if (e.name === 'index.html') out.push(p);
  }
  return out;
}
(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const base = 'http://127.0.0.1:' + port;
  const files = pages(NEXT, []).map((f) => path.relative(NEXT, path.dirname(f)).replace(/\\/g, '/'));
  const regions = { 390: [], 1440: [] };
  for (const w of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    for (const rel of files) {
      await page.goto(base + '/next/' + (rel ? rel + '/' : ''), { waitUntil: 'load' });
      await page.waitForTimeout(150);
      const name = (rel || 'hub-home').replace(/[\/]/g, '_');
      const full = path.join(OUT, `${name}-${w}.png`);
      await page.screenshot({ path: full, fullPage: true });
      // Region that changed on this page (first match wins), for the contact sheet.
      let loc = page.locator('a.link[aria-label="Try the Dynamics 365 demo"]').first().locator('xpath=../..');
      if (!(await page.locator('a.link[aria-label="Try the Dynamics 365 demo"]').count())) loc = page.locator('table, #panel-industry').first();
      if (await loc.count()) {
        const clip = path.join(OUT, '_region-' + name + '-' + w + '.png');
        await loc.screenshot({ path: clip }).catch(() => {});
        if (fs.existsSync(clip)) regions[w].push({ name, clip });
      }
    }
    await ctx.close();
  }
  for (const w of [390, 1024, 1440]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    for (const [rel, sel] of [['Salesforce', '.kpis'], ['Activate', '.akpis']]) {
      await page.goto(base + '/next/' + rel + '/', { waitUntil: 'load' });
      await page.waitForTimeout(150);
      await page.locator(sel).screenshot({ path: path.join(OUT, `statrow-${rel}-${w}.png`) });
    }
    await ctx.close();
  }
  // Contact sheets of changed regions (one per viewport).
  for (const w of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width: w === 390 ? 1200 : 1800, height: 900 } });
    const page = await ctx.newPage();
    const cell = w === 390 ? 220 : 420;
    const html = '<body style="margin:0;background:#fff;font:11px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px">' +
      regions[w].map((r) => `<div style="width:${cell}px"><div>${r.name}</div><img style="width:100%;border:1px solid #ccc" src="data:image/png;base64,${fs.readFileSync(r.clip).toString('base64')}"></div>`).join('') + '</body>';
    await page.setContent(html);
    await page.screenshot({ path: path.join(OUT, `contact-sheet-${w}.png`), fullPage: true });
    await ctx.close();
  }
  for (const f of fs.readdirSync(OUT)) if (f.startsWith('_region-')) fs.unlinkSync(path.join(OUT, f));
  await browser.close(); server.close();
  console.log('done', files.length, 'pages');
})().catch((e) => { console.error(e); process.exit(1); });
