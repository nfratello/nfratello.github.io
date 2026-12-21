/* tools/fh157b-lockups.js — builds the two Activate lockup tiles from one HTML so size, Copilot icon and text size are identical,
 * measures both with Playwright (must agree within 1px), and writes transparent PNGs to next/logos/.
 * Salesforce has no usable logo in Microsoft-published material (Nick, 2026-12-21): its tile uses the word "Salesforce" in the Hub body font. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const ICONS = path.resolve(__dirname, '..', '..', 'Brand Assets', 'Icons');
const OUT = path.resolve(__dirname, '..', 'next', 'logos');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(path.join(ICONS, f)).toString('base64');
const css = fs.readFileSync(path.resolve(__dirname, '..', 'next', 'hub.css'), 'utf8');
const font = (css.match(/body\{font-family:([^;]+);/) || [])[1];
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:12px;background:transparent;font-family:${font};}
.lockup{display:flex;align-items:center;justify-content:center;gap:14px;box-sizing:border-box;width:380px;height:56px;padding:12px 20px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;margin-bottom:16px}
.lockup img{width:32px;height:32px;display:block}
.lockup .t{font-size:20px;font-weight:600;color:#0f172a;line-height:1;white-space:nowrap}
.lockup .plus{font-size:20px;font-weight:600;color:#94a3b8;line-height:1}
.pair{display:flex;align-items:center;gap:10px}
</style>
<div class="lockup" id="sf" aria-label="Microsoft Copilot plus Salesforce"><img class="cp" src="${b64('MicrosoftCopilot.png')}" alt=""><span class="plus">+</span><span class="t">Salesforce</span></div>
<div class="lockup" id="d365" aria-label="Microsoft Copilot plus Dynamics 365"><img class="cp" src="${b64('MicrosoftCopilot.png')}" alt=""><span class="plus">+</span><span class="pair"><img class="dy" src="${b64('Dynamics365-ProductFamily.png')}" alt=""><span class="t">Dynamics 365</span></span></div>`;
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => {
    const r = e => { const b = e.getBoundingClientRect(); return { w: +b.width.toFixed(2), h: +b.height.toFixed(2) }; };
    const out = {};
    for (const id of ['sf', 'd365']) {
      const el = document.getElementById(id);
      out[id] = { tile: r(el), copilotIcon: r(el.querySelector('.cp')), textFontPx: getComputedStyle(el.querySelector('.t')).fontSize, textWeight: getComputedStyle(el.querySelector('.t')).fontWeight, family: getComputedStyle(el.querySelector('.t')).fontFamily };
    }
    return out;
  });
  console.log(JSON.stringify(m, null, 2));
  const eq = (a, b) => Math.abs(a - b) <= 1;
  const ok = eq(m.sf.tile.w, m.d365.tile.w) && eq(m.sf.tile.h, m.d365.tile.h) && eq(m.sf.copilotIcon.w, m.d365.copilotIcon.w) && eq(m.sf.copilotIcon.h, m.d365.copilotIcon.h) && m.sf.textFontPx === m.d365.textFontPx && m.sf.textWeight === m.d365.textWeight;
  console.log(ok ? 'MEASURE PASS: tile, Copilot icon and text size equal within 1px' : 'MEASURE FAIL');
  await page.locator('#sf').screenshot({ path: path.join(OUT, 'lockup-copilot-salesforce.png'), omitBackground: true });
  await page.locator('#d365').screenshot({ path: path.join(OUT, 'lockup-copilot-dynamics365.png'), omitBackground: true });
  await browser.close();
  process.exit(ok ? 0 : 1);
})();
