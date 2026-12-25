#!/usr/bin/env node
/* FH172b repro: embedded demo preview on /next/<Industry>/ (live or local). */
'use strict';
const path = require('path');
const fs = require('fs');
const { launchBrowser, startStaticServer } = require('./lib');
(async () => {
  let srv = null;
  let base = process.env.BASE || 'https://nfratello.github.io';
  if (process.env.LOCAL) { srv = await startStaticServer(); base = `http://127.0.0.1:${srv.port}`; }
  const out = process.env.OUT || 'C:/Scout/fh172b-shots';
  fs.mkdirSync(out, { recursive: true });
  const inds = (process.argv.slice(2).length ? process.argv.slice(2) : ['Hospitality', 'ProfessionalServices']);
  const browser = await launchBrowser();
  for (const ind of inds) for (const [w, h] of [[1024, 768], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
    await page.goto(`${base}/next/${ind}/?cb=${Date.now()}`, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    await page.evaluate(() => document.getElementById('demo').scrollIntoView());
    await page.waitForTimeout(800);
    if (!(await page.$('#dPv iframe'))) await page.click('#dPosterBtn').catch(() => {});
    await page.waitForSelector('#dPv iframe', { timeout: 15000 }).catch(() => {});
    const f = page.locator('#dPv');
    await page.waitForTimeout(2500);
    const info = await page.evaluate(() => {
      const fr = document.querySelector('#dPv iframe');
      if (!fr) return { err: 'no iframe' };
      const d = fr.contentDocument; const r = fr.getBoundingClientRect();
      const q = (s) => { const e = d.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
      return { src: fr.src, frame: [Math.round(r.width), Math.round(r.height)], bodyClass: d.body.className, dl: q('.dl'), main: q('.main'), scr: q('#scr'), sh: d.documentElement.scrollHeight, text: d.body.innerText.length, dlStyle: getComputedStyle(d.querySelector('.dl')).gridTemplateRows };
    });
    console.log(ind, w + 'x' + h, JSON.stringify(info), errs.slice(0, 3).join(' | '));
    await f.screenshot({ path: path.join(out, `${ind}_${w}.png`) });
    await page.close();
  }
  await browser.close();
  if (srv) srv.server.close();
})();
