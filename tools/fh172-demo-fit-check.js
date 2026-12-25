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
 * ?mini=1 is not touched by the demo-page part of this check (it only loads the full page).
 * FH172b adds: the embedded ?mini=1 preview on each of the 9 /next/<Industry>/ demo
 * sections must not be blank (iframe created, .dl/#scr have size, visible text).
 * Usage: node tools/fh172-demo-fit-check.js [Industry ...] [--shots=<dir>] */
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const INDUSTRIES = ['AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech',
  'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const SIZES = [[1024, 768], [1366, 768], [1440, 900], [390, 844]];
const EMBED_INDUSTRIES = ['Energy', 'FinancialServices', 'Health', 'HighTech',
  'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];
const EMBED_SIZES = [[1024, 768], [1440, 900]];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };

// FH172b: the embedded ?mini=1 preview on /next/<Industry>/ must not be blank.
// The page is served under https://nfratello.github.io from the local checkout (route),
// so the absolute demo URLs the click-to-open pages use stay same-origin and local.
async function embedCheck(browser, ind, w, h, shots) {
  const issues = [];
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.route('https://nfratello.github.io/**', (route) => {
    let p = decodeURIComponent(new URL(route.request().url()).pathname);
    let f = path.join(REPO_ROOT, p);
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) { /* 404 below */ }
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'not found' });
    return route.fulfill({ status: 200, contentType: MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  try {
    await page.goto(`https://nfratello.github.io/next/${ind}/?cb=${Date.now()}`, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => { const s = document.getElementById('demo'); if (s) s.scrollIntoView(); });
    await page.waitForTimeout(800);
    if (!(await page.$('#dPv iframe'))) await page.click('#dPosterBtn', { timeout: 3000 }).catch(() => {});
    await page.waitForSelector('#dPv iframe', { timeout: 8000 }).catch(() => {});
    const fe = await page.$('#dPv iframe');
    if (!fe) {
      issues.push('embedded preview iframe never created' + (errs.length ? ' (page error: ' + errs[0] + ')' : ''));
    } else {
      await page.waitForTimeout(2500);
      const fr = await fe.contentFrame();
      const info = fr ? await fr.evaluate(() => {
        const vis = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' ? [b.width, b.height] : [0, 0]; };
        const scr = document.getElementById('scr') || document.querySelector('.main');
        const cap = document.getElementById('cap');
        const cb = cap ? cap.getBoundingClientRect() : null;
        const capInfo = cap ? { len: cap.innerText.trim().length, l: cb.left, t: cb.top, r: cb.right, b: cb.bottom, clipped: cap.scrollHeight > cap.clientHeight + 1 || cap.scrollWidth > cap.clientWidth + 1, vw: window.innerWidth, vh: window.innerHeight } : null;
        return { cap: capInfo, mini: document.body.classList.contains('mini'), dl: vis(document.querySelector('.dl')), scr: vis(scr), scrText: scr ? scr.innerText.trim().length : 0, text: document.body.innerText.trim().length };
      }).catch((e) => ({ err: e.message })) : { err: 'no frame document' };
      const fb = await fe.boundingBox();
      if (info.err) issues.push('embedded preview unreadable: ' + info.err);
      else {
        if (!fb || fb.width < 100 || fb.height < 100) issues.push('embedded preview iframe has no size');
        if (!info.mini) issues.push('embedded preview is not in mini mode');
        if (!info.dl || info.dl[0] < 100 || info.dl[1] < 100) issues.push('embedded preview app pane (.dl) has zero size');
        if (!info.scr || info.scr[1] < 50) issues.push('embedded preview screen (#scr) has zero height');
        if (info.text < 200 || info.scrText < 20) issues.push('embedded preview has no visible text (page ' + info.text + ' chars, screen ' + info.scrText + ')');
      }
      if (!info.err) {
        const pvb = await (await page.$('#dPv')).boundingBox();
        const c = info.cap;
        if (!c || c.len < 1) issues.push('embedded preview caption (#cap) is missing or empty');
        else if (fb && pvb) {
          const sx = fb.width / (info.vw || 1600), sy = fb.height / (info.vh || 900);
          const cl = fb.x + c.l * sx, cr = fb.x + c.r * sx, ct = fb.y + c.t * sy, cbm = fb.y + c.b * sy;
          if (c.clipped || cl < pvb.x - 1 || cr > pvb.x + pvb.width + 1 || ct < pvb.y - 1 || cbm > pvb.y + pvb.height + 1 || c.b > c.vh + 1 || c.r > c.vw + 1) issues.push('embedded preview caption is cropped at ' + w + 'x' + h);
        }
      }
      if (shots) await (await page.$('#dPv')).screenshot({ path: path.join(shots, `embed_${ind}_${w}x${h}.png`) }).catch(() => {});
    }
  } catch (e) {
    issues.push('could not load /next/' + ind + '/ (' + e.message.split('\n')[0] + ')');
  }
  await ctx.close().catch(() => {});
  return issues;
}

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
  for (const ind of EMBED_INDUSTRIES) {
    if (!industries.includes(ind)) continue;
    for (const [w, h] of EMBED_SIZES) {
      combos++;
      for (const i of await embedCheck(browser, ind, w, h, shots)) failures.push(`${ind} /next/ embed @${w}x${h}: ${i}`);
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
    if (!failures.length) { console.log(`PASS: ${combos} demo/size combinations (footnote overlap, clipped moment text/Hub link, clipped tab label, blank embedded preview).`); process.exit(0); }
    console.log(`FAIL: ${failures.length} issue(s) across ${combos} demo/size combinations:`);
    for (const f of failures) console.log('  ' + f);
    process.exit(1);
  }).catch((e) => { console.error(e); process.exit(2); });
}
