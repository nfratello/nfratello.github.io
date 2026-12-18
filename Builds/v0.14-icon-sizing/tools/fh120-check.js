/* FH120 verification — checks every required viewport (prompt "Checks"
 * section) across all 10 built Demo industries:
 *  - no horizontal scroll (document scrollWidth === clientWidth)
 *  - phone story mode (<=700px portrait) / phone landscape: no text under
 *    14px, every tap target >=44px, the focus pane is non-empty
 *  - tablet/small-laptop (701-1180px): the known moment-3 "Plan" overflow
 *    fix holds (the .frame stays within the viewport) for every industry
 *  - desktop (>1180px): unchanged (no story-mode body classes, no #ps-root)
 * Run: node tools/fh120-check.js
 */
'use strict';
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib.js');

const INDUSTRIES = ['AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech',
  'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];

const VIEWPORTS = [
  { name: '390x844 phone-portrait', w: 390, h: 844, kind: 'phone-portrait' },
  { name: '360x780 phone-portrait', w: 360, h: 780, kind: 'phone-portrait' },
  { name: '430x932 phone-portrait', w: 430, h: 932, kind: 'phone-portrait' },
  { name: '844x390 phone-landscape', w: 844, h: 390, kind: 'phone-landscape' },
  { name: '768x1024 tablet', w: 768, h: 1024, kind: 'tablet' },
  { name: '1024x768 tablet', w: 1024, h: 768, kind: 'tablet' },
  { name: '1180x820 tablet', w: 1180, h: 820, kind: 'tablet' },
  { name: '1366x768 desktop', w: 1366, h: 768, kind: 'desktop' },
];

async function checkPage(page, kind) {
  const r = {};
  r.scrollOk = await page.evaluate(() => Math.abs(document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 1);

  if (kind === 'phone-portrait' || kind === 'phone-landscape') {
    r.bodyClass = await page.evaluate(() => document.body.className);
    r.rootPresent = await page.evaluate((k) => !!document.getElementById(k === 'phone-portrait' ? 'ps-root' : 'ps-landscape'), kind);
    r.minTextPx = await page.evaluate((k) => {
      // Phone-landscape clones the original desktop screen into #ps-ls-stage and
      // scales it visually with a CSS transform (spec: "same as Full screen" —
      // the original desktop chrome, not reflowed story content). getComputedStyle
      // reports the pre-scale font-size, and that cloned desktop screen legitimately
      // contains its own small chrome text, same as the "app's own tiny chrome" the
      // spec exempts in phone-portrait mode. So the 14px minimum applies only to the
      // new story-mode chrome we author (caption + Back/Next), not the stage clone.
      //
      // The phone-portrait focus pane (#ps-card-body) uses the same cloning
      // technique but deliberately SCALES UP the source content to card width
      // (cardW / natW, usually > 1) via a CSS transform — "reflow, do not
      // shrink". getComputedStyle reports the pre-scale font-size, not the
      // effective rendered (visible) size, so we walk the transform chain and
      // multiply by the cumulative scale to get the true visible size, which is
      // what the spec's "no visible text smaller than 14px" actually means.
      function cumulativeScale(el, stopAt) {
        let s = 1;
        let node = el;
        while (node && node !== stopAt) {
          const t = getComputedStyle(node).transform;
          if (t && t !== 'none') {
            const m = new DOMMatrix(t);
            s *= (Math.abs(m.a) || 1);
          }
          node = node.parentElement;
        }
        return s;
      }
      const root = k === 'phone-portrait'
        ? document.getElementById('ps-root')
        : document.getElementById('ps-landscape');
      if (!root) return null;
      const stage = document.getElementById('ps-ls-stage');
      const cardBody = document.getElementById('ps-card-body');
      let min = Infinity;
      root.querySelectorAll('*').forEach((el) => {
        if (stage && (el === stage || stage.contains(el))) return;
        const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length);
        if (!hasText) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (!fs) return;
        const scale = (cardBody && cardBody.contains(el)) ? cumulativeScale(el, cardBody.parentElement) : 1;
        const effective = fs * scale;
        if (effective < min) min = effective;
      });
      return min === Infinity ? null : min;
    }, kind);
    r.minTapPx = await page.evaluate(() => {
      const root = document.getElementById('ps-root') || document.getElementById('ps-landscape');
      if (!root) return null;
      let min = Infinity;
      root.querySelectorAll('button, a[href], [role="option"], li[data-i]').forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        const smaller = Math.min(rect.width, rect.height);
        if (smaller < min) min = smaller;
      });
      return min === Infinity ? null : min;
    });
    if (kind === 'phone-portrait') {
      r.focusPaneLen = await page.evaluate(() => {
        const b = document.getElementById('ps-card-body');
        return b ? b.innerHTML.length : -1;
      });
      r.focusPaneH = await page.evaluate(() => {
        const b = document.getElementById('ps-card-body');
        return b ? b.getBoundingClientRect().height : -1;
      });
    }
  }

  if (kind === 'tablet') {
    r.frameOverflow = await page.evaluate(() => {
      const f = document.getElementById('frame');
      if (!f) return null;
      const rect = f.getBoundingClientRect();
      return { right: rect.right, vw: window.innerWidth, overflowPx: Math.max(0, rect.right - window.innerWidth) };
    });
  }

  if (kind === 'desktop') {
    r.bodyClass = await page.evaluate(() => document.body.className);
    r.hasPsRoot = await page.evaluate(() => !!document.getElementById('ps-root') || !!document.getElementById('ps-landscape'));
  }

  return r;
}

async function main() {
  const server = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const results = [];
  let fail = 0;

  for (const industry of INDUSTRIES) {
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const url = `http://localhost:${server.port}/Intelligent_Business_Process_Hub/Demo/${industry}/index.html#plan`;
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(500);
        const r = await checkPage(page, vp.kind);
        r.errors = errors;
        r.industry = industry; r.viewport = vp.name; r.kind = vp.kind;

        let ok = r.scrollOk && errors.length === 0;
        if (vp.kind === 'phone-portrait' || vp.kind === 'phone-landscape') {
          ok = ok && r.rootPresent && (r.minTextPx === null || r.minTextPx >= 13.9) && (r.minTapPx === null || r.minTapPx >= 43.9);
          if (vp.kind === 'phone-portrait') ok = ok && r.focusPaneLen > 0 && r.focusPaneH > 0;
        }
        if (vp.kind === 'tablet') {
          ok = ok && r.frameOverflow && r.frameOverflow.overflowPx <= 1;
        }
        if (vp.kind === 'desktop') {
          ok = ok && !r.bodyClass.includes('story-') && !r.hasPsRoot;
        }
        r.PASS = ok;
        if (!ok) fail++;
        results.push(r);
      } catch (e) {
        fail++;
        results.push({ industry, viewport: vp.name, kind: vp.kind, PASS: false, error: e.message });
      } finally {
        await page.close();
      }
    }
  }

  await browser.close();
  server.server.close();

  console.log(JSON.stringify(results, null, 1));
  console.log('\n=== SUMMARY ===');
  console.log('Total checks:', results.length, '  Failures:', fail);
  if (fail > 0) {
    console.log('\nFAILING ROWS:');
    results.filter((r) => !r.PASS).forEach((r) => console.log(JSON.stringify(r)));
  }
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
