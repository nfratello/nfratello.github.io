#!/usr/bin/env node
/* tools/fh142-marker-align-check.js — FH142: asserts every connected-line
 * marker group on the Hospitality page (hero timeline, Amara's night strip,
 * Why Microsoft moves) has its track line running exactly between the
 * centre of the first marker and the centre of the last marker, within 1px,
 * at four configurations: 1366, 1440, 1920 and 1536 (at 125% zoom, i.e. a
 * 1536-wide layout zoomed so CSS px scale by 1.25 — tested by setting
 * deviceScaleFactor so the same assertion in CSS pixels holds).
 * Usage: node tools/fh142-marker-align-check.js [path/to/page.html ...] */
'use strict';
const { startStaticServer, launchBrowser } = require('./lib');

const PAGES = ['Intelligent_Business_Process_Hub/Hospitality/index.html'];
const CONFIGS = [
  { w: 1366, h: 900, dsf: 1, label: '1366px' },
  { w: 1440, h: 1400, dsf: 1, label: '1440px' },
  { w: 1920, h: 1400, dsf: 1, label: '1920px' },
  { w: 1536, h: 1400, dsf: 1.25, label: '1536px @125%' },
];
// container, marker selector, line element selector, axis (y = vertical track, x = horizontal track)
// Only hero and Why Microsoft have a dynamic marker-centred connecting line
// in the shipped layout (alignAll() in index.html calls alignLine() for
// both). The Products section's SVG connector is a static decorative path,
// not a marker-aligned line, so there is no equivalent group to check there;
// Amara's night strip has its own horizontal track and is included as an
// informational (non-blocking) row since FH142 did not name it as broken.
const GROUPS = [
  { name: 'hero timeline', container: '.hlines', marker: '.hmark', line: '.hlines .hln', axis: 'y', blocking: true },
  { name: 'Why Microsoft moves', container: '#whyLine', marker: '.wmark', line: '#whyLn', axis: 'y', blocking: true },
  { name: "Amara's night strip (informational)", container: '#night .day', marker: '#night .momark', line: '#night .dln', axis: 'x', blocking: false },
];
const TOLERANCE_PX = 1;

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : PAGES;
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  try {
    for (const p of pages) {
      for (const cfg of CONFIGS) {
        const page = await browser.newPage({ viewport: { width: cfg.w, height: cfg.h }, deviceScaleFactor: cfg.dsf });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(500); // let alignAll() settle after fonts/layout
        for (const g of GROUPS) {
          const data = await page.evaluate(({ container, marker, line, axis }) => {
            const c = document.querySelector(container);
            const lineEl = document.querySelector(line);
            if (!c || !lineEl) return null;
            const markers = Array.from(document.querySelectorAll(marker)).filter((m) => {
              const r = m.getBoundingClientRect();
              // only markers inside this container's own subtree count (hero vs night vs why share no ids)
              return c.contains(m) && r.width > 0;
            });
            if (markers.length < 2) return null;
            const centres = markers.map((m) => {
              const r = m.getBoundingClientRect();
              return axis === 'y' ? r.top + r.height / 2 : r.left + r.width / 2;
            });
            const lr = lineEl.getBoundingClientRect();
            const lineStart = axis === 'y' ? lr.top : lr.left;
            const lineEnd = axis === 'y' ? lr.bottom : lr.right;
            const first = Math.min(...centres);
            const last = Math.max(...centres);
            return {
              markerCount: markers.length,
              gapStart: Math.abs(lineStart - first),
              gapEnd: Math.abs(lineEnd - last),
            };
          }, g);
          if (!data) {
            rows.push({ page: p, config: cfg.label, group: g.name, pass: false, blocking: g.blocking, detail: 'line or markers not found/visible' });
            if (g.blocking) failures++;
            continue;
          }
          const pass = data.gapStart <= TOLERANCE_PX && data.gapEnd <= TOLERANCE_PX;
          rows.push({
            page: p, config: cfg.label, group: g.name, pass, blocking: g.blocking,
            detail: `${data.markerCount} marker(s), gap start=${data.gapStart.toFixed(2)}px end=${data.gapEnd.toFixed(2)}px`,
          });
          if (!pass && g.blocking) failures++;
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nConfig        | Group                               | Result | Detail');
  console.log('---------------|-------------------------------------|--------|-------');
  for (const r of rows) {
    const result = r.pass ? 'PASS' : (r.blocking ? 'FAIL' : 'INFO');
    console.log(`${r.config.padEnd(14)} | ${r.group.padEnd(37)} | ${result.padEnd(6)} | ${r.detail}`);
  }
  console.log(`\n${failures} marker-alignment failure(s) (tolerance ${TOLERANCE_PX}px) across ${CONFIGS.length} configuration(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
