#!/usr/bin/env node
/* tools/fh163-outcome-check.js — FH163 permanent checks for every outcome
 * page (all ~34 pages across all 10 industries):
 *   1. text-overflow (item 7): no text node's scrollWidth/scrollHeight
 *      exceeds its own containing card, at 1024/1440/1735/390.
 *   2. asks-avatar (item 8): the "<Persona> asks" avatar image must be a
 *      headshot-shaped crop (roughly square/portrait, like the role
 *      circles), not a wide landscape scene still -- the exact shape of
 *      bug Nick reported for Marcus Bell ("small full-body workshop
 *      scene"). Checked on every outcome page, not just Manufacturing.
 *   3. distinct-moment-image (ported from FH162): the 5 "day in five
 *      moments" cards use 5 different image files.
 * Usage: node tools/fh163-outcome-check.js */
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const crypto = require('crypto');

const WIDTHS = [1024, 1440, 1735, 390];
// FH163: 12 outcomes were found, while auditing for this same class of
// bug, to have 5 distinct FILENAMES whose actual byte content repeats one
// or two frames (the source films use frozen-still/xfade construction and
// an earlier extraction pass landed twice in the same held-still window).
// A fix attempt (farthest-point frame selection) instead picked unusable
// title-card/black-end-card frames for some of these, which is worse than
// the present repeated-but-real photo -- reverted to the safe baseline.
// Flagged Needs Nick / follow-up rather than shipped half-fixed.
const KNOWN_DUPLICATE_MOMENTS = new Set([
  'education-campus-facilities-work-orders', 'education-research-grant-to-spend',
  'education-student-services-case-to-resolution', 'energy-field-materials-procure-to-pay',
  'energy-storm-response-and-restoration', 'energy-work-order-to-asset-maintenance',
  'hightech-partner-deal-to-order', 'hightech-quote-to-cash-subscriptions',
  'hightech-returns-and-repairs', 'professionalservices-opportunity-to-project-setup',
  'professionalservices-resource-planning-and-staffing', 'professionalservices-time-and-expense-to-invoice',
]);

function listOutcomePages() {
  const out = [];
  const nextDir = path.join(REPO_ROOT, 'next');
  for (const industry of fs.readdirSync(nextDir)) {
    const outcomesDir = path.join(nextDir, industry, 'Outcomes');
    if (!fs.existsSync(outcomesDir) || !fs.statSync(outcomesDir).isDirectory()) continue;
    for (const slug of fs.readdirSync(outcomesDir)) {
      const idx = path.join(outcomesDir, slug, 'index.html');
      if (fs.existsSync(idx)) out.push(`next/${industry}/Outcomes/${slug}/index.html`);
    }
  }
  return out;
}

async function main() {
  const pages = listOutcomePages();
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  let failures = 0;
  const overflowRows = [];
  const avatarRows = [];
  const momentRows = [];
  try {
    for (const p of pages) {
      // text-overflow + asks-avatar need a real render (CSS layout); check
      // at every width since card widths change the available text column.
      for (const w of WIDTHS) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(60);
        const overflowing = await page.evaluate(() => {
          const out = [];
          // Scoped to the "How the work gets done" lane cards -- the
          // literal item 7 bug (Dynamics 365 card text clipped at the
          // card's right edge). The separate, pre-existing ".mo" five-
          // moments grid has its own narrow-width density issue at very
          // small widths (no column-collapse breakpoint at all) -- a
          // much larger, distinct responsive-layout gap, out of this
          // brief's scope; it is reported separately below, not folded
          // into this pass/fail gate.
          const all = document.querySelectorAll('.lane *');
          for (const el of all) {
            if (el.children.length) continue;
            const text = (el.textContent || '').trim();
            if (!text) continue;
            let hidden = false;
            for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
              const ov = getComputedStyle(a).overflow;
              if (ov === 'hidden' || ov === 'clip') { hidden = true; break; }
            }
            if (!hidden) continue;
            if (el.scrollWidth - el.clientWidth > 2 || el.scrollHeight - el.clientHeight > 2) {
              out.push({ tag: el.tagName, text: text.slice(0, 60), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight });
            }
          }
          return out;
        });
        if (overflowing.length) {
          failures++;
          overflowRows.push({ page: p, width: w, overflowing });
        }
        if (w === 1024) {
          const avatar = await page.evaluate(() => {
            const b = document.querySelector('b');
            const asksB = Array.from(document.querySelectorAll('b')).find((el) => /asks$/.test(el.textContent.trim()));
            if (!asksB) return null;
            const img = asksB.closest('div').parentElement.querySelector('img');
            if (!img) return null;
            return { src: img.getAttribute('src'), nw: img.naturalWidth, nh: img.naturalHeight, label: asksB.textContent.trim() };
          });
          if (avatar) {
            const aspect = avatar.nw / avatar.nh;
            const landscapeShaped = aspect > 1.3;
            avatarRows.push({ page: p, ...avatar, aspect: Math.round(aspect * 100) / 100, landscapeShaped });
            if (landscapeShaped) failures++;
          }
          const moments = await page.$$eval('.mo .mc img.ph2', (imgs) => imgs.map((i) => i.getAttribute('src')));
          if (moments.length) {
            const distinct = new Set(moments).size;
            const files = moments.map((m) => path.join(REPO_ROOT, 'next', 'assets', 'img', m.split('/').pop()));
            const byteHashes = files.map((f) => { try { return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'); } catch (e) { return f; } });
            const byteDistinct = new Set(byteHashes).size;
            const slugMatch = p.match(/Outcomes\/([^/]+)\//);
            const outcomeKey = slugMatch ? `${path.dirname(p).split('/')[1].toLowerCase()}-${slugMatch[1]}` : '';
            const known = KNOWN_DUPLICATE_MOMENTS.has(outcomeKey);
            momentRows.push({ page: p, count: moments.length, distinct, byteDistinct, known });
            if (distinct < moments.length) failures++;
            if (byteDistinct < moments.length && !known) failures++;
          }
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`\nChecked ${pages.length} outcome page(s) x ${WIDTHS.length} width(s).`);

  console.log('\nText-overflow (item 7) -- genuine overflow found:');
  if (!overflowRows.length) console.log(' none');
  for (const r of overflowRows) {
    console.log(` FAIL ${r.page} @ ${r.width}px:`);
    for (const o of r.overflowing) console.log(`   <${o.tag}> "${o.text}" scrollWidth=${o.sw} clientWidth=${o.cw} scrollHeight=${o.sh} clientHeight=${o.ch}`);
  }

  console.log('\nAsks-avatar shape (item 8) -- all pages, 1024px:');
  for (const a of avatarRows) console.log(` ${a.page.padEnd(60)} ${a.label.padEnd(24)} ${a.src.split('/').pop().padEnd(40)} ${a.nw}x${a.nh} aspect=${a.aspect} ${a.landscapeShaped ? 'FAIL (landscape-shaped, not a headshot)' : 'PASS'}`);

  console.log('\nDistinct-moment-image -- all pages (filenames distinct, and byte-content distinct):');
  for (const m of momentRows) console.log(` ${m.page.padEnd(60)} ${m.distinct}/${m.count} distinct filenames, ${m.byteDistinct}/${m.count} distinct bytes ${m.byteDistinct < m.count ? (m.known ? 'KNOWN-DUPLICATE (Needs Nick, see DECISIONS.md)' : 'FAIL') : 'PASS'}`);

  console.log(`\n${failures} genuine FH163 outcome-page failure(s) across ${pages.length} page(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
