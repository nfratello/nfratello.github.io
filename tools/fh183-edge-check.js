#!/usr/bin/env node
/* FH183: fails if any rounded element on any /next/ page draws its top edge
 * with a clipped ::before/::after bar or a child .gline/bar. The curled-edge
 * method is a real border-top (see .gedge / .kpi in next/hub.css).
 * Allowed: full-width lines on elements with no rounded corners.
 * Usage: node tools/fh183-edge-check.js [--audit]  (--audit prints JSON) */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

function pages() {
  const out = [];
  (function walk(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (!/^(assets|logos)$/.test(f.name)) walk(p); }
      else if (f.name.endsWith('.html')) out.push(path.relative(path.join(REPO_ROOT, 'next'), p).replace(/\\/g, '/'));
    }
  })(path.join(REPO_ROOT, 'next'));
  return out.sort();
}

function detect() {
  const radius = (cs) => ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].some((k) => parseFloat(cs[k]) > 0);
  const desc = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : '');
  const res = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (!radius(cs) || cs.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    for (const ps of ['::before', '::after']) {
      const p = getComputedStyle(el, ps);
      if (p.content === 'none' || p.content === 'normal') continue;
      if (p.position !== 'absolute') continue;
      const h = parseFloat(p.height), t = parseFloat(p.top), w = parseFloat(p.width);
      if (!(h > 0 && h <= 8) || !(t <= 1 && t >= -1)) continue;
      if (!(w >= r.width * 0.9)) continue;
      res.push({ el: desc(el), method: ps.replace('::', '') + ' bar ' + h + 'px', text: (el.textContent || '').trim().slice(0, 30) });
    }
    const c = el.firstElementChild;
    if (c) {
      const cr = c.getBoundingClientRect(), ccs = getComputedStyle(c);
      const bg = ccs.backgroundImage !== 'none' || (ccs.backgroundColor !== 'rgba(0, 0, 0, 0)');
      if (cr.height > 0 && cr.height <= 8 && Math.abs(cr.top - r.top) <= 2 && cr.width >= r.width * 0.9 && bg && !(c.children.length) && !(c.textContent || '').trim()) {
        res.push({ el: desc(el), method: 'child ' + desc(c) + ' ' + Math.round(cr.height) + 'px', text: (el.textContent || '').trim().slice(0, 30) });
      }
    }
  }
  // Stylesheet pass: also catches bars on elements hidden at load (pop-ups).
  const rules = [];
  for (const ss of document.styleSheets) { try { for (const r of ss.cssRules) if (r.style) rules.push(r); } catch (e) { /* cross-origin */ } }
  for (const r of rules) {
    if (!/::?(before|after)$/.test(r.selectorText) || r.selectorText.includes(',')) continue;
    const s = r.style;
    if (s.position !== 'absolute' || parseFloat(s.top) !== 0 || !(parseFloat(s.height) > 0 && parseFloat(s.height) <= 8)) continue;
    if (!(s.left === '0px' && s.right === '0px')) continue;
    const base = r.selectorText.replace(/::?(before|after)$/, '');
    const br = rules.find((x) => x.selectorText === base && x.style.borderRadius && parseFloat(x.style.borderRadius) > 0);
    if (br) res.push({ el: base, method: 'stylesheet ' + r.selectorText + ' bar', text: '' });
  }
  return res;
}

(async () => {
  const audit = process.argv.includes('--audit');
  const { server, port } = await startStaticServer(REPO_ROOT);
  const b = await launchBrowser();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const list = pages();
  const all = [];
  for (const pg of list) {
    await p.goto('http://127.0.0.1:' + port + '/next/' + pg, { waitUntil: 'load' });
    await p.waitForTimeout(150);
    for (const r of await p.evaluate(detect)) all.push({ page: pg, ...r });
  }
  await b.close(); server.close();
  if (audit) { console.log(JSON.stringify(all, null, 1)); return; }
  if (all.length) {
    for (const r of all) console.log('FAIL ' + r.page + ' ' + r.el + ' ' + r.method);
    console.log('FAIL fh183-edge-check: ' + all.length + ' rounded element(s) draw the top edge with a clipped bar');
    process.exit(1);
  }
  console.log('PASS fh183-edge-check: ' + list.length + ' pages, no clipped top-edge bars on rounded elements');
})();
