#!/usr/bin/env node
/* tools/fh172-demo-fit-check.js (FH172 item 2). Opens every
 * /Intelligent_Business_Process_Hub/Demo/<Industry>/ page at 1024x768,
 * 1366x768, 1440x900 and 390x844 (4 sizes x 10 demos), steps through every
 * moment and checks:
 *   1. footnote ("Concept mockup ...") never overlaps the counter, dots or
 *      arrows (desktop #cnt/#dots/#bP/#bPl/#bN, phone .ps-count/.ps-dots/
 *      ps back/next buttons) and is itself inside the viewport;
 *   2. moment card text (#cap, phone caption) and its Hub link are not
 *      clipped: not cut by the viewport or by an overflow:hidden ancestor,
 *      and #cap does not overflow its own box;
 *   3. top moment tabs (#chaps button) show no cut-off label: every tab is
 *      fully visible, or the strip is a horizontal scroller (overflow-x
 *      auto/scroll) and the ACTIVE tab is fully visible.
 * ?mini=1 is not touched by this check (it only loads the full page).
 * Usage: node tools/fh172-demo-fit-check.js [Industry ...] [--shots=<dir>] */
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser } = require('./lib');

const INDUSTRIES = ['AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech',
  'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const SIZES = [[1024, 768], [1366, 768], [1440, 900], [390, 844]];

function pageCheck() {
  const out = [];
  const vw = window.innerWidth, vh = window.innerHeight;
  const vis = (el) => {
    if (!el) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const rect = (el) => el.getBoundingClientRect();
  const inter = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  // visible clip rect = viewport intersected with every non-visible-overflow ancestor
  function clipRect(el, ignoreScroll) {
    let l = 0, t = 0, r = vw, b = vh;
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const cs = getComputedStyle(p);
      const ox = cs.overflowX, oy = cs.overflowY;
      const clipsX = ox !== 'visible', clipsY = oy !== 'visible';
      if (!clipsX && !clipsY) continue;
      if (ignoreScroll && (ox === 'auto' || ox === 'scroll' || oy === 'auto' || oy === 'scroll')) continue;
      const pr = p.getBoundingClientRect();
      if (clipsX) { l = Math.max(l, pr.left); r = Math.min(r, pr.right); }
      if (clipsY) { t = Math.max(t, pr.top); b = Math.min(b, pr.bottom); }
    }
    return { left: l, top: t, right: r, bottom: b };
  }
  const fullyIn = (el, c, tol = 1) => {
    const r = rect(el);
    return r.left >= c.left - tol && r.right <= c.right + tol && r.top >= c.top - tol && r.bottom <= c.bottom + tol;
  };
  // an element is reachable if it sits in a scrollable ancestor (user can scroll to it)
  function reachable(el) {
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const cs = getComputedStyle(p);
      const scrolls = (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight + 1;
      if (scrolls) return true;
    }
    return false;
  }

  // 0. controls and top-bar buttons must sit inside the viewport horizontally
  ['#cnt', '#dots', '#bP', '#bPl', '#bN', '.tb button', '#bX'].forEach((s) => {
    document.querySelectorAll(s).forEach((e) => {
      if (!vis(e)) return;
      const r = rect(e);
      if (r.right > vw + 1 || r.left < -1) out.push('control outside viewport: ' + s + ' (right ' + Math.round(r.right) + ' vs ' + vw + ')');
    });
  });

  // 1. footnote vs controls
  const lbl = document.querySelector('.lbl, .ps-foot, #ps-foot');
  if (vis(lbl)) {
    const lr = rect(lbl);
    const ctrls = ['#cnt', '#dots', '#bP', '#bPl', '#bN', '.ps-count', '.ps-dots', '#ps-back', '#ps-next']
      .map((s) => document.querySelector(s)).filter(vis);
    for (const c of ctrls) if (inter(lr, rect(c))) out.push('footnote overlaps ' + (c.id ? '#' + c.id : '.' + c.className));
    if ((lr.bottom > vh + 1 && !reachable(lbl)) || lr.right > vw + 1 || lr.left < -1) out.push('footnote outside viewport');
    if (lbl.scrollWidth > lbl.clientWidth + 1) out.push('footnote text clipped');
  }

  // 2. moment card + hub link
  const cap = document.getElementById('cap');
  const capEls = [];
  if (vis(cap)) {
    capEls.push(cap);
    if (cap.scrollHeight > cap.clientHeight + 1) out.push('#cap content taller than its box (' + cap.scrollHeight + '>' + cap.clientHeight + ')');
    cap.querySelectorAll('.t, h3, p, #ps-cap-hub').forEach((e) => capEls.push(e));
  }
  const pcap = document.getElementById('ps-caption');
  if (vis(pcap)) { capEls.push(pcap); pcap.querySelectorAll('h3, p').forEach((e) => capEls.push(e)); }
  for (const e of capEls) {
    if (!vis(e)) continue;
    const c = clipRect(e, false);
    if (!fullyIn(e, c) && !reachable(e)) out.push('clipped: ' + (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ' (bottom ' + Math.round(rect(e).bottom) + ' vs clip ' + Math.round(c.bottom) + ')');
  }
  const hub = document.getElementById('ps-cap-hub');
  if (vis(cap) && !hub) out.push('no Hub link in #cap');

  // 3. tabs
  const chaps = document.getElementById('chaps');
  if (vis(chaps)) {
    const btns = [...chaps.querySelectorAll('button')];
    const cs = getComputedStyle(chaps);
    const scroller = cs.overflowX === 'auto' || cs.overflowX === 'scroll';
    const on = chaps.querySelector('button.on');
    const check = scroller ? (on ? [on] : []) : btns;
    for (const b of check) {
      const c = clipRect(b, true);
      const cc = scroller ? { left: Math.max(c.left, rect(chaps).left), right: Math.min(c.right, rect(chaps).right), top: c.top, bottom: c.bottom } : c;
      if (!fullyIn(b, cc)) out.push('tab cut off: "' + b.textContent.trim() + '"');
    }
    if (!scroller && chaps.scrollWidth > chaps.clientWidth + 1) out.push('tab strip overflows its box');
  }
  return out;
}

async function run({ industries = INDUSTRIES, shots = null, quiet = false } = {}) {
  const { server, port } = await startStaticServer();
  const failures = [];
  let combos = 0;
  const browser = await launchBrowser();
  for (const ind of industries) {
    for (const [w, h] of SIZES) {
      combos++;
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const url = `http://127.0.0.1:${port}/Intelligent_Business_Process_Hub/Demo/${ind}/index.html`;
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 30000 });
        await page.waitForTimeout(1200);
        const seen = new Set();
        for (let step = 0; step < 12; step++) {
          const issues = await page.evaluate(pageCheck);
          const cnt = await page.evaluate(() => {
            const a = document.querySelector('.ps-count'), b = document.getElementById('cnt');
            const el = (a && a.offsetParent) ? a : b; return el ? el.textContent.trim() : '';
          });
          for (const i of issues) {
            const key = i.replace(/\(.*\)/, '');
            if (!seen.has(key)) { seen.add(key); failures.push(`${ind} @${w}x${h} [${cnt}]: ${i}`); }
          }
          if (shots && step === 0) {
            await page.screenshot({ path: path.join(shots, `${ind}_${w}x${h}.png`) });
            await page.evaluate(() => { const d = document.querySelector('.dl'); if (d) d.scrollTop = d.scrollHeight; });
            await page.screenshot({ path: path.join(shots, `${ind}_${w}x${h}_bottom.png`) });
            await page.evaluate(() => { const d = document.querySelector('.dl'); if (d) d.scrollTop = 0; });
          }
          const m = /(\d+) of (\d+)/.exec(cnt);
          if (m && m[1] === m[2]) break;
          const next = await page.$('#ps-next:visible, #bN:visible');
          if (!next) break;
          const label = (await next.textContent()) || '';
          if (/See .* on The Hub|Explore/.test(label)) break;
          await next.click({ timeout: 3000 }).catch(() => {});
          await page.waitForTimeout(500);
        }
      } catch (e) {
        failures.push(`${ind} @${w}x${h}: could not load/step (${e.message.split('\n')[0]})`);
      }
      await page.close().catch(() => {});
    }
  }
  await browser.close().catch(() => {});
  server.close();
  return { failures, combos };
}

module.exports = { run, INDUSTRIES, SIZES };

if (require.main === module) {
  const args = process.argv.slice(2);
  const shotsArg = args.find((a) => a.startsWith('--shots='));
  const inds = args.filter((a) => !a.startsWith('--'));
  const shots = shotsArg ? shotsArg.slice(8) : null;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  run({ industries: inds.length ? inds : INDUSTRIES, shots }).then(({ failures, combos }) => {
    if (!failures.length) { console.log(`PASS: ${combos} demo/size combinations (footnote overlap, clipped moment text/Hub link, clipped tab label).`); process.exit(0); }
    console.log(`FAIL: ${failures.length} issue(s) across ${combos} demo/size combinations:`);
    for (const f of failures) console.log('  ' + f);
    process.exit(1);
  }).catch((e) => { console.error(e); process.exit(2); });
}
