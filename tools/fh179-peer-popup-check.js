#!/usr/bin/env node
/* tools/fh179-peer-popup-check.js -- FH179: peer-wall hover pop-up stays open
 * while the pointer moves from a logo to the pop-up's "See the story", the
 * whole pop-up is a link to the same story URL, it stays inside the viewport,
 * and no count badge renders next to industry headings.
 * Usage: node tools/fh179-peer-popup-check.js [--quiet] */
'use strict';
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

async function main() {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const fails = [];
  let checked = 0;
  try {
    for (const w of [1024, 1440]) {
      const page = await browser.newPage({ viewport: { width: w, height: 900 } });
      await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(1000);
      const badges = await page.locator('#on365 .ind h3 .n').count();
      if (badges) fails.push(`${w}: ${badges} count badge(s) next to industry headings`);
      const inds = await page.locator('#on365 .ind').evaluateAll((els) => els.map((e) => e.id));
      for (const id of inds) {
        const tile = page.locator(`#${id} .lw a.lt:not(.ey-feature)`).first();
        if (!(await tile.count())) continue;
        const title = await tile.getAttribute('title');
        const href = await tile.evaluate((a) => a.href);
        await page.mouse.move(0, 0);
        await tile.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await tile.hover();
        await page.waitForTimeout(150);
        const pop = page.locator('.pop');
        if ((await pop.count()) !== 1) { fails.push(`${w} ${id} "${title}": pop-up did not open`); continue; }
        const link = pop.locator('div', { hasText: 'See the story' }).last();
        const lb = await link.boundingBox();
        const tb = await tile.boundingBox();
        const x = tb.x + tb.width / 2;
        await page.mouse.move(x, tb.y + tb.height / 2);
        await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2, { steps: 20 });
        await page.waitForTimeout(500);
        const st = await page.evaluate(([px, py]) => {
          const ps = document.querySelectorAll('.pop');
          const p = ps[0];
          if (!p) return { open: false, n: 0 };
          const r = p.getBoundingClientRect();
          const hit = document.elementFromPoint(px, py);
          return {
            open: true, n: ps.length, href: p.href, text: p.textContent,
            hitInPop: !!(hit && hit.closest('.pop')), isLink: p.tagName === 'A',
            inView: r.left >= 0 && r.right <= document.documentElement.clientWidth && r.top >= 0 && r.bottom <= window.innerHeight,
            z: getComputedStyle(p).zIndex,
          };
        }, [lb.x + lb.width / 2, lb.y + lb.height / 2]);
        const tag = `${w} ${id} "${title}"`;
        if (!st.open) fails.push(`${tag}: pop-up closed while moving to "See the story"`);
        else {
          if (st.n !== 1) fails.push(`${tag}: ${st.n} pop-ups open`);
          if (!st.text.includes(title)) fails.push(`${tag}: a different pop-up replaced it (${st.text.slice(0, 40)})`);
          if (!st.isLink || st.href !== href) fails.push(`${tag}: pop-up is not a link to the story (${st.href})`);
          if (!st.hitInPop) fails.push(`${tag}: "See the story" not clickable (covered)`);
          if (!st.inView) fails.push(`${tag}: pop-up outside viewport`);
          if (Number(st.z) < 100) fails.push(`${tag}: pop-up z-index ${st.z} too low`);
        }
        checked++;
        await page.mouse.move(0, 0);
        await page.waitForTimeout(400);
        if ((await page.locator('.pop').count()) !== 0) fails.push(`${tag}: pop-up did not close after pointer left`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (!process.argv.includes('--quiet')) console.log(`=== fh179-peer-popup-check: ${checked} industry/width combos ===`);
  if (fails.length) { console.log(`${fails.length} failure(s):`); fails.forEach((f) => console.log(' -', f)); }
  else console.log('PASS: pop-up stays open from logo to "See the story", is a link, in viewport, no count badges.');
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
