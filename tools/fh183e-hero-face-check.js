#!/usr/bin/env node
/* tools/fh183e-hero-face-check.js (FH183e)
 * Every hero banner (34 outcome pages .oh .ph, 10 industry .herophoto, Salesforce, Activate) at
 * 1200, 1366, 1440, 1735 (side-by-side) and 1024, 768, 390 (stacked band):
 *   FAIL if any persona face box (YuNet, tools/fh183e-face-boxes.json; industry images use the calibrated
 *   tools/fh160-face-boxes.json) overlaps the film card, the persona name pill or the "Outcome n of 5" nav
 *   (card/pill keep CLEAR px of clearance), is cut by the photo or viewport edge, or has < 8% headroom.
 * Usage: node tools/fh183e-hero-face-check.js [--report out.md] [--json out.json] [page ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT, listHtmlFiles } = require('./lib');

const WIDTHS = [1200, 1366, 1440, 1735, 1024, 768, 390];
const CLEAR = 24, NAV_CLEAR = 8, MIN_FACE_W = 0.06, HEADROOM = 0.08;
const F183 = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh183e-face-boxes.json'), 'utf8'));
const F160 = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh160-face-boxes.json'), 'utf8'));

function facesFor(file, industry) {
  if (industry && F160[file]) return [F160[file].box];
  if (F183[file] && F183[file].boxes) { const bx = F183[file].boxes, mx = Math.max(0, ...bx.map(b => b[2] - b[0])); return bx.filter(b => b[2] - b[0] >= Math.max(MIN_FACE_W, 0.6 * mx)); }
  if (F160[file]) return [F160[file].box];
  return [];
}
const ov = (a, b, m) => Math.min(a.x1, b.x1 + m) - Math.max(a.x0, b.x0 - m) > 0 && Math.min(a.y1, b.y1 + m) - Math.max(a.y0, b.y0 - m) > 0;

function pages() {
  const args = process.argv.slice(2).filter(a => /\.html$/.test(a));
  if (args.length) return args;
  const out = [];
  for (const f of listHtmlFiles(path.join(REPO_ROOT, 'next'))) {
    const rel = path.relative(REPO_ROOT, f).replace(/\\/g, '/');
    if (/^next\/[A-Za-z]+\/Outcomes\/[^/]+\/index\.html$/.test(rel) || /^next\/(Hospitality|Manufacturing|HighTech|Telecom|Health|FinancialServices|Retail|Energy|ProfessionalServices|Education|Salesforce|Activate)\/index\.html$/.test(rel)) out.push(rel);
  }
  return out.sort();
}

function evaluate(p, faces, pos, E = 0) {
  const why = [];
  const [iw, ih] = p.nat; const bw = p.box.x1 - p.box.x0, bh = p.box.y1 - p.box.y0;
  const s = Math.max(bw / iw, bh / ih); const rw = iw * s, rh = ih * s;
  const ox = p.box.x0 + (bw - rw) * pos[0], oy = p.box.y0 + (bh - rh) * pos[1];
  faces.forEach((f, i) => {
    const r = { x0: ox + f[0] * rw, y0: oy + f[1] * rh, x1: ox + f[2] * rw, y1: oy + f[3] * rh };
    const tag = `face${i + 1}`;
    if (r.x0 < p.box.x0 + E - 0.5 || r.x1 > p.box.x1 - E + 0.5 || r.y1 > p.box.y1 - E + 0.5 || r.y0 < p.box.y0 + E - 0.5) why.push(`${tag} cut by photo edge`);
    if (r.x1 > p.vw + 0.5 || r.x0 < -0.5) why.push(`${tag} cut by viewport`);
    if ((r.y0 - p.box.y0) < HEADROOM * bh - 0.5) why.push(`${tag} headroom ${(100 * (r.y0 - p.box.y0) / bh).toFixed(1)}%`);
    if (p.card && ov(r, p.card, CLEAR)) why.push(`${tag} within ${CLEAR}px of film card`);
    if (p.pill && ov(r, p.pill, CLEAR)) why.push(`${tag} within ${CLEAR}px of persona pill`);
    if (p.nav && ov(r, p.nav, NAV_CLEAR)) why.push(`${tag} within ${NAV_CLEAR}px of nav`);
  });
  return why;
}
const SOLVE = {};
async function probe(page, w) {
  return page.evaluate(async () => {
    const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x0: r.left + scrollX, y0: r.top + scrollY, x1: r.right + scrollX, y1: r.bottom + scrollY }; };
    const vis = e => { if (!e) return null; const r = R(e); return (r.x1 - r.x0 > 0 && r.y1 - r.y0 > 0 && getComputedStyle(e).display !== 'none') ? r : null; };
    const out = { vw: document.documentElement.clientWidth };
    const ph = document.querySelector('.oh .ph'), hp = document.querySelector('.herophoto');
    let box, src, w0, h0, posx, posy;
    if (ph) {
      const cs = getComputedStyle(ph); const m = /url\("?([^")]+)"?\)/.exec(cs.backgroundImage);
      src = m && m[1]; box = R(ph);
      [posx, posy] = cs.backgroundPosition.split(' ').map(v => parseFloat(v) / 100);
      out.kind = 'outcome';
    } else if (hp) {
      const cs = getComputedStyle(hp); src = hp.getAttribute('src'); box = vis(hp);
      [posx, posy] = cs.objectPosition.split(' ').map(v => parseFloat(v) / 100);
      out.kind = 'industry';
    } else { out.kind = 'none'; return out; }
    out.src = src; out.box = box;
    if (src) {
      const img = new Image(); img.src = src; try { await img.decode(); } catch (e) {}
      w0 = img.naturalWidth; h0 = img.naturalHeight;
    }
    out.nat = [w0, h0]; out.pos = [posx, posy];
    if (ph) { const cs = getComputedStyle(ph); out.bgsize = cs.backgroundSize; }
    out.card = vis(document.querySelector(ph ? '.oh .vframe' : '.vcard'));
    out.pill = vis(document.querySelector('.heropill, .oh > div[style*="right:28px"]'));
    out.nav = vis(document.querySelector('.oh .pn'));
    out.docw = document.documentElement.scrollWidth;
    return out;
  });
}

async function main() {
  const argv = process.argv.slice(2);
  const rep = argv.includes('--report') ? argv[argv.indexOf('--report') + 1] : null;
  const jsn = argv.includes('--json') ? argv[argv.indexOf('--json') + 1] : null;
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const rows = []; let fails = 0;
  try {
    for (const rel of pages()) {
      for (const w of WIDTHS) {
        const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
        const page = await ctx.newPage();
        await page.goto(`http://localhost:${port}/${rel}`, { waitUntil: 'load' });
        await page.waitForTimeout(150);
        const p = await probe(page, w);
        await ctx.close();
        const row = { page: rel.replace(/^next\//, '').replace(/\/index\.html$/, ''), w, result: 'PASS', why: [] };
        if (p.kind === 'none') { row.result = 'PASS'; row.why.push('no photo hero'); rows.push(row); continue; }
        if (p.docw > w + 1) { row.why.push('h-scroll'); }
        const file = path.basename((p.src || '').split('?')[0]);
        const faces = facesFor(file, p.kind === 'industry');
        row.why.push(...evaluate(p, faces, p.pos));
        if (process.argv.includes('--solve')) { (SOLVE[row.page] = SOLVE[row.page] || {})[w] = { p, faces }; }
        if (row.why.length) { row.result = 'FAIL'; fails++; }
        rows.push(row);
      }
    }
  } finally { await browser.close(); server.close(); }
  if (process.argv.includes('--solve')) fs.writeFileSync(process.argv[process.argv.indexOf('--solve') + 1], JSON.stringify(SOLVE));
  if (jsn) fs.writeFileSync(jsn, JSON.stringify(rows, null, 1));
  if (rep) {
    const L = ['# FH183e hero face audit', '', '| page | width | result | detail |', '|---|---|---|---|'];
    rows.forEach(r => L.push(`| ${r.page} | ${r.w} | ${r.result} | ${r.why.join('; ')} |`));
    fs.writeFileSync(rep, L.join('\n') + '\n');
  }
  const bad = rows.filter(r => r.result === 'FAIL');
  if (bad.length) {
    const byPage = {}; bad.forEach(r => (byPage[r.page] = byPage[r.page] || []).push(r.w));
    console.log(`FAIL fh183e-hero-face-check: ${bad.length} of ${rows.length} page/width combos fail on ${Object.keys(byPage).length} pages`);
    Object.entries(byPage).slice(0, 60).forEach(([k, v]) => console.log(`  ${k}: ${v.join(',')}`));
    process.exit(1);
  }
  console.log(`PASS fh183e-hero-face-check: ${rows.length} page/width combos, no face under the film card, pill or nav, none cut, headroom >= 8%`);
}
module.exports = { evaluate, WIDTHS };
if (require.main === module) main().catch(e => { console.error(e); process.exit(2); });


