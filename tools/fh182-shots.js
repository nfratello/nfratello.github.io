const { launchBrowser } = require('./lib');
const out = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\FH182\\';
const B = 'https://nfratello.github.io/next/';
const shots = [
  ['hubhome-morerow', 'index.html', '#morerow'],
  ['education-link', 'Education/index.html', 'a[href$="#outcomes"]'],
  ['hospitality-footnote', 'Hospitality/index.html', 'div:has(> .outcome-table), table'],
  ['hospitality-whymicrosoft', 'Hospitality/index.html', '.lchips:has(.nd:nth-child(4)) >> nth=-1'],
  ['salesforce-statcards', 'Salesforce/index.html', '.card.kpi'],
  ['activate-statcards', 'Activate/index.html', '.card.kpi'],
];
(async () => {
  const b = await launchBrowser();
  for (const w of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    for (const [name, url, sel] of shots) {
      await p.goto(B + url, { waitUntil: 'networkidle' });
      let loc = p.locator(sel).first();
      if (name === 'hubhome-morerow') loc = p.locator('#morerow');
      if (name === 'hospitality-footnote') loc = p.locator('text=are Dynamics').first();
      if (name === 'education-link') loc = p.locator('text=See 3 more').first();
      if (name === 'hospitality-whymicrosoft') loc = p.locator('.lchips').last();
      await loc.scrollIntoViewIfNeeded();
      await p.waitForTimeout(500);
      const bb = await loc.boundingBox();
      await p.evaluate((y) => window.scrollTo(0, y), Math.max(0, bb.y + (await p.evaluate(() => scrollY)) - 250));
      await p.waitForTimeout(400);
      await p.screenshot({ path: out + name + '-' + w + '.png' });
    }
    await ctx.close();
  }
  await b.close();
})();
