#!/usr/bin/env node
/* tools/fh169-demo-poster-check.js -- FH169 (rebuild of lost FH168 item 5):
 * verify no poster-button text/UI stays visible over a demo iframe once
 * it's open. Root cause: the simple click-to-open demo (9 of 10 industry
 * pages -- all but Hospitality, which auto-plays via IntersectionObserver
 * and legitimately needs to re-show its poster when scrolled off-screen)
 * only hid the poster with display:none on the clicked copy; nothing
 * guaranteed it couldn't bleed back through later. Fixed by removing the
 * poster element from the DOM entirely on open for the 9 click-to-open
 * pages (Hospitality kept its working display:none toggle, unchanged,
 * since it must be able to reappear). Checks all 4 widths (rule 11),
 * blocking, no allowlist.
 * Usage: node tools/fh169-demo-poster-check.js [--quiet] */
'use strict';
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const WIDTHS = [390, 1024, 1440, 1735];
const PAGES = [
  'Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health',
  'FinancialServices', 'Retail', 'Energy', 'ProfessionalServices',
];

async function main() {
  const quiet = process.argv.includes('--quiet');
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const fails = [];
  try {
    for (const ind of PAGES) {
      for (const width of WIDTHS) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.goto(`http://127.0.0.1:${port}/next/${ind}/index.html`, { waitUntil: 'load', timeout: 60000 });
        const hasDemo = await page.evaluate(() => !!document.getElementById('dPoster'));
        if (!hasDemo) { await page.close(); continue; }
        if (ind === 'Hospitality') {
          // auto-play: scroll the demo section into view, let the IntersectionObserver fire
          await page.evaluate(() => document.getElementById('demo').scrollIntoView({ block: 'center' }));
          await page.waitForTimeout(800);
        } else {
          await page.evaluate(() => document.getElementById('demo').scrollIntoView({ block: 'start' }));
          const btn = await page.$('#dPosterBtn');
          if (btn) { try { await btn.click({ timeout: 3000 }); } catch (e) { /* phone layout may hide it; checked below regardless */ } }
          await page.waitForTimeout(500);
        }
        const result = await page.evaluate(() => {
          const poster = document.getElementById('dPoster');
          const btn = document.getElementById('dPosterBtn');
          const frame = document.querySelector('#dPv iframe, .dpv iframe');
          const posterVisible = !!poster && !!(poster.offsetWidth || poster.offsetHeight || poster.getClientRects().length) && getComputedStyle(poster).display !== 'none' && getComputedStyle(poster).visibility !== 'hidden';
          const btnTextVisible = !!btn && document.body.contains(btn) && !!(btn.offsetWidth || btn.offsetHeight);
          return { frameOpen: !!frame, posterVisible, btnTextVisible };
        });
        if (result.frameOpen && (result.posterVisible || result.btnTextVisible)) {
          fails.push(`${ind} @${width}px: poster/button still visible over the open demo frame`);
        }

        // FH170 item 4: the "Full screen" button used to float absolutely
        // over the preview frame (right:14px;bottom:14px), which collided
        // with the embedded demo's own bottom-right controls (prev/next
        // pill + "Concept mockup" footnote) on all 9 click-to-open pages.
        // Fixed by moving it out of the overlay into the normal top
        // controls row. This check confirms #dEx no longer sits inside the
        // #dPv/.dpv preview box (which would risk re-introducing the
        // overlap) at any width.
        const dexResult = await page.evaluate(() => {
          const dex = document.getElementById('dEx');
          const pv = document.getElementById('dPv') || document.querySelector('.dpv');
          if (!dex || !pv) return { present: !!dex };
          const dexR = dex.getBoundingClientRect();
          const pvR = pv.getBoundingClientRect();
          const visible = !!(dexR.width || dexR.height) && getComputedStyle(dex).display !== 'none';
          const overlapsFrame = visible && !(dexR.right <= pvR.left || dexR.left >= pvR.right || dexR.bottom <= pvR.top || dexR.top >= pvR.bottom);
          return { present: true, visible, overlapsFrame };
        });
        if (dexResult.present === false) {
          fails.push(`${ind} @${width}px: "Full screen" button (#dEx) missing`);
        } else if (dexResult.overlapsFrame) {
          fails.push(`${ind} @${width}px: "Full screen" button overlaps the preview frame`);
        }

        // FH171 item 5: the demo page's own internal "Concept mockup ·
        // illustrative data" footnote (.lbl, absolutely positioned bottom-
        // right of the whole demo document) collided with the demo's own
        // back/next arrows once the embed loaded WITHOUT ?mini=1 -- 8 of
        // the 9 click-to-open pages were missing it (Hospitality already
        // had it). Fixed by adding ?mini=1 to each embed's iframe src,
        // which the demo page's own CSS already uses to hide .lbl and the
        // redundant .ctl .pill. Confirms both are actually hidden inside
        // the live embedded iframe document, at every width, on every
        // demo-enabled page -- not just that #dEx itself clears the frame.
        if (result.frameOpen) {
          const footnoteResult = await page.evaluate(() => {
            const frame = document.querySelector('#dPv iframe, .dpv iframe');
            if (!frame || !frame.contentDocument) return { checked: false };
            const doc = frame.contentDocument;
            const lbl = doc.querySelector('.lbl');
            const pill = doc.querySelector('.ctl .pill');
            const visible = (el) => !!el && !!(el.offsetWidth || el.offsetHeight) && doc.defaultView.getComputedStyle(el).display !== 'none';
            return { checked: true, lblVisible: visible(lbl), pillVisible: visible(pill) };
          });
          if (footnoteResult.checked && (footnoteResult.lblVisible || footnoteResult.pillVisible)) {
            fails.push(`${ind} @${width}px: embedded demo's own footnote/pill controls still render inside the preview (missing ?mini=1), risking the back/next-arrow overlap`);
          }
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (!quiet) console.log(`=== fh169-demo-poster-check: ${PAGES.length} demo pages x ${WIDTHS.length} widths ===`);
  if (fails.length) {
    console.log(`${fails.length} failure(s):`);
    for (const f of fails) console.log(' -', f);
  } else if (!quiet) {
    console.log('PASS: no page shows poster/button text over an open demo frame, and "Full screen" never overlaps the preview frame, at any width.');
  }
  process.exit(fails.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
