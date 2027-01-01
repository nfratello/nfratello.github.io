#!/usr/bin/env node
/* tools/check-all.js — runs every static check and prints one PASS/FAIL
 * table. Does NOT run screenshots or deploy (those are explicit, separate
 * steps). Usage: node tools/check-all.js
 *
 * FH143: full-site runs of the 19+ individual check scripts used to take
 * well over 15 minutes, dominated by two things: (1) most of the
 * browser-based checks each launched their own standalone Edge instance
 * (several seconds of overhead apiece, ~10 checks = a lot of repeated
 * startup cost), and (2) every check ran strictly one after another even
 * though they are independent processes. Fixed by: starting ONE shared
 * browser server for the whole run (every check's launchBrowser() in
 * lib.js connects to it via CHECK_ALL_WS_ENDPOINT instead of launching its
 * own — see lib.js), and running the checks themselves with a bounded
 * concurrency pool instead of sequentially. shake-check.js and
 * video-endcard-check.js additionally skip re-measuring any video whose
 * file signature (size+mtime) matches its last clean (PASS) run, cached in
 * qa/.shake-cache.json / qa/.endcard-cache.json. */
'use strict';
const { execFile } = require('child_process');
const path = require('path');
const { runPool } = require('./lib');

const CHECKS = [
  ['validate-html', 'validate-html.js'],
  ['product-name', 'product-name-check.js'],
  ['numbers (advisory)', 'numbers-check.js'],
  ['contrast', 'contrast-check.js'],
  ['orphan (rendered)', 'orphan-check.js'],
  ['overlap (rendered)', 'overlap-check.js'],
  ['contoso-url', 'contoso-url-check.js'],
  ['empty-element', 'empty-element-check.js'],
  ['broken-image', 'broken-image-check.js'],
  ['layer-card-border', 'layer-card-check.js'],
  ['chapter-fit (advisory)', 'chapter-audit.js'],
  ['video-endcard', 'video-endcard-check.js'],
  ['section-order (FH115)', 'fh115-section-order-check.js'],
  ['outcomes-menu-count (FH115)', 'fh115-outcomes-menu-check.js'],
  ['vision-card (FH115)', 'fh115-vision-card-check.js'],
  ['submenu-dropdown (FH135)', 'fh135-submenu-check.js'],
  ['demo-responsive (FH136)', 'fh136-demo-responsive-check.js'],
  ['shake (FH139)', 'shake-check.js'],
  ['device-screen (FH141)', 'fh141-device-check.js'],
  ['section-fit (FH142)', 'fh142-section-fit-check.js'],
  ['marker-alignment (FH142)', 'fh142-marker-align-check.js'],
  ['scroll-width (FH142)', 'fh142-scroll-width-check.js'],
  ['hero-wide-screen (FH144)', 'fh144-hero-wide-check.js'],
  ['preview-scroll-hero (FH145/146)', 'fh145-next-check.js'],
  ['icon-visible-size (FH147)', 'fh147-icon-size-check.js'],
  ['icon-row-alignment (FH149)', 'icon-row-alignment-check.js'],
  ['button-verb (FH149)', 'button-verb-check.js'],
  ['icon-size-guard (FH153)', 'icon-size-guard.js'],
  ['hero-overlap (FH154)', 'fh154-hero-overlap-check.js'],
  ['outcome-table-stories (FH155)', 'fh155-outcome-check.js'],
  ['logo-official (FH156)', 'logo-official-check.js'],
  ['hero-face-overlay (FH160)', 'fh160-hero-check.js'],
  ['salesforce-activate-pages (FH158)', 'fh158-pages-check.js'],
  // logo-sizing (FH161) is RETIRED by FH170: it enforced an "identical
  // width/height within a size class" rule (lg-w/lg-m/lg-s) that is now
  // the opposite of correct -- FH170 replaced per-class box sizing with
  // true per-logo optical-weight sizing (sqrt(ink area) matched across
  // ALL logos, capped at 170x52), which deliberately gives logos
  // different box widths/heights. See tools/logo-weight-check.js, its
  // full replacement, and Scout_Report_FH170.md for why.
  ['activate-logo (FH166)', 'activate-logo-check.js'],
  ['activate-links (FH166b)', 'activate-links-check.js'],
  ['image-qa-gate (FH166d)', 'image-qa-check.js'],
  ['peer-pills (FH166d)', 'fh166d-peer-pills-check.js'],
  ['peer-highlights (FH169)', 'fh169-peer-highlights-check.js'],
  ['peer-popup (FH179)', 'fh179-peer-popup-check.js'],
  ['demo-poster (FH169)', 'fh169-demo-poster-check.js'],
  ['logo-weight (FH170)', 'logo-weight-check.js'],
  ['logo-weight (FH170)', 'logo-weight-check.js'],
  ['demo-fit 4 sizes x 10 (FH172)', 'fh172-demo-fit-check.js'],
  ['site-footer (FH177)', 'footer-check.js'],
  ['next-parity (FH178)', 'parity-check.js'],
  ['next-dead-control (FH181)', 'fh181-dead-control-check.js'],
  ['function-counts (FH180)', 'fh180-function-count-check.js'],
  ['service-label-and-hash-shim (FH182)', 'fh182-check.js'],
  ['curled-top-edge (FH183)', 'fh183-edge-check.js'],
  ['hero-faces-clear (FH183e)', 'fh183e-hero-face-check.js'],
  ['thumb-image-kind (FH183f)', 'fh183f-thumb-check.js'],
];

// How many check scripts run at once. Each may itself open several browser
// pages against the one shared browser server, so this is deliberately
// below CHECKS.length to avoid over-subscribing CPU/ffmpeg — tuned from
// observed full-site run time, not a hard limit. FH143: dropped from 6 to
// 4 after a 6-wide run produced one transient page-load timeout/crash on
// a shared, non-dedicated machine (the same check passed immediately when
// re-run standalone) — trading a little speed for fewer false failures.
const CONCURRENCY = 4;

function runCheck(script, env) {
  return new Promise((resolve) => {
    execFile('node', [path.join(__dirname, script)], { encoding: 'utf8', maxBuffer: 1024 * 1024 * 64, env }, (err, stdout) => {
      const tail = stdout.trim().split('\n').slice(-1)[0];
      resolve({ pass: !err, tail: tail || (err && err.message), out: stdout });
    });
  });
}

async function main() {
  const start = Date.now();
  let browserServer = null;
  let wsEndpoint = null;
  try {
    const { chromium } = require('playwright-core');
    browserServer = await chromium.launchServer({ channel: 'msedge' });
    wsEndpoint = browserServer.wsEndpoint();
  } catch (e) {
    console.log(`(could not start a shared browser server, each check will launch its own: ${e.message})`);
  }
  const env = Object.assign({}, process.env, wsEndpoint ? { CHECK_ALL_WS_ENDPOINT: wsEndpoint } : {});

  const outcomes = await runPool(CHECKS, CONCURRENCY, async ([label, script, opts]) => {
    const t0 = Date.now();
    process.stderr.write(`[start] ${label}\n`);
    const r = await runCheck(script, env);
    process.stderr.write(`[done]  ${label} (${Math.round((Date.now() - t0) / 1000)}s) ${r.pass ? 'PASS' : 'FAIL'}\n`);
    return { label, pass: r.pass, tail: r.tail, report: opts && opts.report ? r.out : null };
  });

  if (browserServer) await browserServer.close();

  console.log('\nCheck                           | Result | Detail');
  console.log('---------------------------------|--------|-------');
  for (const r of outcomes) {
    console.log(`${r.label.padEnd(32)} | ${(r.pass ? 'PASS' : 'FAIL').padEnd(6)} | ${r.tail}`);
  }
  // FH161: the logo measurement report (min and max visible-artwork width and height per size class at 1024 px)
  for (const r of outcomes) if (r.report) console.log(`\n${r.label} report\n${r.report.trim()}`);
  const hardFailures = outcomes.filter((r) => !r.pass && !r.label.includes('(advisory)'));
  const elapsedS = Math.round((Date.now() - start) / 1000);
  console.log(`\n${hardFailures.length === 0 ? 'ALL CHECKS PASS' : hardFailures.length + ' CHECK(S) FAILED'} — ${CHECKS.length} checks in ${elapsedS}s (concurrency ${CONCURRENCY}${wsEndpoint ? ', shared browser' : ''})`);
  process.exit(hardFailures.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
