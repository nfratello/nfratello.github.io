#!/usr/bin/env node
/* tools/fh158-pages-check.js — FH158 permanent check for the two preview
 * pages next/Salesforce/ and next/Activate/:
 *   1. no sideways scroll from 360 to 2560 (document scrollWidth vs innerWidth)
 *   2. every <img> loads (lazy images are forced eager first)
 *   3. every internal link resolves (file exists under the repo / #id exists)
 *   4. every customer-logo tile (.lt) is the same size within its grid,
 *      vertically centred in its tile within 2px, never upscaled (logo
 *      sizing itself -- FH170's visible-ink optical-weight model -- is
 *      checked separately by tools/logo-weight-check.js, since FH170
 *      deliberately varies width/height per logo within the old FH161
 *      size classes)
 *   5. Activate: the industry filter chips work (visible card count == chip
 *      count) and ?industry=<slug> applies on load
 * Usage: node tools/fh158-pages-check.js [--shots]   (--shots also writes
 * Handoff-ready screenshots to tools/screenshots/fh158/). */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const PAGES = ['next/Salesforce/index.html', 'next/Activate/index.html'];
const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1536, 1920, 2560];
const SHOT_WIDTHS = [1024, 1440, 360];
const SHOTS = process.argv.includes('--shots');

async function main() {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  let failures = 0;
  const log = (ok, msg) => { if (!ok) failures++; console.log((ok ? 'PASS ' : 'FAIL ') + msg); };
  try {
    for (const p of PAGES) {
      const base = `http://127.0.0.1:${port}/${p}`;
      // 1. scroll width
      for (const w of WIDTHS) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        await page.goto(base, { waitUntil: 'load', timeout: 60000 });
        const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
        log(r.sw <= r.iw, `${p} @${w}: scrollWidth ${r.sw} <= innerWidth ${r.iw}`);
        await page.close();
      }
      // 2-5 at 1440
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(base, { waitUntil: 'load', timeout: 60000 });
      await page.evaluate(async () => {
        const imgs = Array.from(document.images);
        imgs.forEach((i) => { i.loading = 'eager'; });
        await Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
      });
      const imgs = await page.evaluate(() => Array.from(document.images).map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })));
      const broken = imgs.filter((i) => !i.ok);
      log(broken.length === 0, `${p}: ${imgs.length} images, ${broken.length} broken ${broken.map((b) => b.src).join(', ')}`);

      const links = await page.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href')));
      const ids = await page.evaluate(() => Array.from(document.querySelectorAll('[id]')).map((e) => e.id));
      let bad = [];
      let ext = 0;
      for (const href of new Set(links)) {
        if (/^https?:\/\//.test(href)) {
          try { new URL(href); ext++; } catch (e) { bad.push(href); }
          continue;
        }
        if (href.startsWith('#')) { if (!ids.includes(href.slice(1))) bad.push(href); continue; }
        const u = new URL(href, base);
        let f = path.join(REPO_ROOT, decodeURIComponent(u.pathname));
        if (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory())) f = path.join(f, 'index.html');
        if (!fs.existsSync(f)) bad.push(href);
      }
      log(bad.length === 0, `${p}: ${new Set(links).size} distinct links (${ext} external well-formed), unresolved: ${bad.join(', ') || 'none'}`);

      const tiles = await page.evaluate(async () => {
        const out = [];
        for (const t of document.querySelectorAll('.lt')) {
          const lg = t.querySelector('.lg');
          if (!lg) { out.push({ text: true, w: t.getBoundingClientRect().width, h: t.getBoundingClientRect().height }); continue; }
          const img = lg.querySelector('img');
          const tr = t.getBoundingClientRect(), lr = lg.getBoundingClientRect(), ir = img.getBoundingClientRect();
          if (tr.width === 0) continue; // hidden (filtered) card
          const cw = Math.max(1, Math.round(lr.width)), ch = Math.max(1, Math.round(lr.height));
          const c = document.createElement('canvas'); c.width = cw; c.height = ch;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, ir.left - lr.left, ir.top - lr.top, ir.width, ir.height);
          const d = ctx.getImageData(0, 0, cw, ch).data;
          let minY = ch, maxY = -1;
          for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
            const i = (y * cw + x) * 4;
            if (255 - d[i] > 24 || 255 - d[i + 1] > 24 || 255 - d[i + 2] > 24) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
          }
          out.push({
            alt: img.alt, w: tr.width, h: tr.height, artH: maxY - minY + 1, artW: lr.width, cls: lg.className.replace('lg lg-', ''),
            centerOff: (lr.top + minY + (maxY - minY + 1) / 2) - (tr.top + tr.height / 2),
            upscaled: ir.width > img.naturalWidth + 0.5 || ir.height > img.naturalHeight + 0.5,
          });
        }
        return out;
      });
      if (tiles.length) {
        const logos = tiles.filter((t) => !t.text);
        // FH161's "within a class, the controlled dimension matches within
        // 4px" rule is retired as of FH170: logos are now deliberately
        // sized by visible-ink optical weight (sqrt(w*h) of the trimmed
        // artwork hits a shared target, capped at max width/height), so a
        // 170px-wide wordmark and a 122px-wide wordmark in the same "wide"
        // class are BOTH correct -- a wide aspect ratio needs less width
        // to carry the same weight as a wider one. The authoritative
        // per-logo check is tools/logo-weight-check.js (each logo's own
        // expected optical-weight target, +/-12%), run separately in
        // check-all.js. Centering and no-upscale remain valid regardless
        // of the box-sizing model and stay enforced here.
        const off = logos.filter((t) => Math.abs(t.centerOff) > 2);
        log(off.length === 0, `${p}: logos vertically centred within 2px (${off.length} off: ${off.map((o) => o.alt + ' ' + o.centerOff.toFixed(1)).join(', ')})`);
        log(!logos.some((t) => t.upscaled), `${p}: no logo upscaled beyond its natural pixels`);
        const hh = new Set(tiles.map((t) => Math.round(t.h)));
        log(hh.size === 1, `${p}: all tiles the same height (${Array.from(hh).join(',')}px)`);
      } else {
        log(!p.includes('Activate'), `${p}: no logo tiles (expected only on Salesforce)`);
      }

      if (p.includes('Activate')) {
        const chips = await page.evaluate(() => Array.from(document.querySelectorAll('#whoChips .fchip')).map((c) => ({ k: c.dataset.ind, n: parseInt(c.querySelector('.n').textContent, 10) })));
        for (const c of chips) {
          await page.click(`#whoChips .fchip[data-ind="${c.k}"]`);
          const vis = await page.evaluate(() => Array.from(document.querySelectorAll('#whoGrid .sw')).filter((x) => !x.hidden).length);
          const emptyShown = await page.evaluate(() => !document.getElementById('whoEmpty').hidden);
          log(vis === c.n && emptyShown === (c.n === 0), `${p}: filter "${c.k}" shows ${vis} cards (chip says ${c.n})${emptyShown ? ', empty state shown' : ''}`);
        }
        const p2 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        await p2.goto(base + '?industry=professionalservices#who', { waitUntil: 'load' });
        const v2 = await p2.evaluate(() => ({ vis: Array.from(document.querySelectorAll('#whoGrid .sw')).filter((x) => !x.hidden).length, on: document.querySelector('#whoChips .fchip.on').dataset.ind }));
        log(v2.vis === 4 && v2.on === 'professionalservices', `${p}: ?industry=professionalservices#who applies on load (${v2.vis} cards, chip ${v2.on})`);
        await p2.close();
      }
      await page.close();

      if (SHOTS) {
        const outDir = path.join(__dirname, 'screenshots', 'fh158');
        fs.mkdirSync(outDir, { recursive: true });
        for (const w of SHOT_WIDTHS) {
          const sp = await browser.newPage({ viewport: { width: w, height: 900 } });
          await sp.goto(base, { waitUntil: 'load', timeout: 60000 });
          await sp.evaluate(async () => {
            const imgs = Array.from(document.images);
            imgs.forEach((i) => { i.loading = 'eager'; });
            await Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
          });
          const name = `FH158_${p.split('/')[1]}_${w}.png`;
          await sp.screenshot({ path: path.join(outDir, name), fullPage: true });
          console.log('shot ' + name);
          await sp.close();
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`\n${failures} FH158 page check failure(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
