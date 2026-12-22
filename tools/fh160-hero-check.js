#!/usr/bin/env node
/* tools/fh160-hero-check.js — FH160 permanent check: on every industry
 * hero (the Hospitality-derived next/<Industry>/index.html pages), at
 * every required width, asserts:
 *   1. the persona's face (fh160-face-boxes.json, a box stored as a
 *      fraction of the SOURCE photo's own natural pixel size) is fully
 *      inside the visible, object-fit:cover-cropped photo area, with at
 *      least 16px of clearance to every edge of the rendered photo box;
 *   2. no headline/sentence/strip/button box intersects that face box;
 *   3. the hero buttons and product strip render at computed opacity 1,
 *      and elementFromPoint at each one's own centre returns that same
 *      element (nothing with a background painted on top of it).
 * Root cause this exists to catch: FH156/156b's page-scoped
 * background-size zoom overrides pushed faces out of frame entirely, and
 * a fade pseudo-element with no explicit z-index painted over the
 * buttons/strip instead of behind them (see hub.css's .hd/.herophoto/
 * .herofade rules and each page's own fh160_hero_fix.py-generated
 * narrow-width object-position override). Both classes of regression are
 * covered here so they cannot silently return.
 * Usage: node tools/fh160-hero-check.js [path/to/page.html ...] */
'use strict';
const path = require('path');
const fs = require('fs');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const PAGES = [
  'next/Hospitality/index.html',
  'next/Manufacturing/index.html',
  'next/HighTech/index.html',
  'next/Telecom/index.html',
  'next/Health/index.html',
  'next/FinancialServices/index.html',
  'next/Retail/index.html',
  'next/Energy/index.html',
  'next/ProfessionalServices/index.html',
  'next/Education/index.html',
  'next/Salesforce/index.html', // FH158/FH161: Lucia Ferreira, the same banner photo and crop as High Tech (hightech-outcome1-card.jpg)
  'next/Activate/index.html', // FH161: text-only hero (no persona photo): buttons/strip opacity and the 3-across stat cards
];
// Widths the paste named explicitly, plus 390 for the stacked (<900px)
// layout check.
const WIDTHS = [1024, 1280, 1366, 1440, 1920, 2560, 390];
const CLEARANCE_PX = 16;

const FACE_BOXES = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh160-face-boxes.json'), 'utf8'));

function rectsOverlap(a, b) {
  if (!a || !b) return false;
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return ox > 0 && oy > 0;
}

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : PAGES;
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  try {
    for (const p of pages) {
      for (const w of WIDTHS) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(80); // let background-image/img decode settle
        const data = await page.evaluate(() => {
          function rect(el) {
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, w: r.width, h: r.height };
          }
          const img = document.querySelector('.herophoto');
          const buttons = document.querySelectorAll('.hdgrid .chip');
          const btnBoxes = Array.from(buttons).map((b) => {
            const br = b.getBoundingClientRect();
            const bcs = getComputedStyle(b);
            const cx = br.x + br.width / 2, cy = br.y + br.height / 2;
            const top = document.elementFromPoint(cx, cy);
            return {
              rect: { x: br.x, y: br.y, w: br.width, h: br.height },
              opacity: parseFloat(bcs.opacity),
              unoccluded: !!top && (top === b || b.contains(top)),
            };
          });
          const strip = document.querySelector('.hdgrid .irow');
          let stripCheck = null;
          if (strip) {
            const sr = strip.getBoundingClientRect();
            const scs = getComputedStyle(strip);
            const cx = sr.x + sr.width / 2, cy = sr.y + sr.height / 2;
            const top = document.elementFromPoint(cx, cy);
            stripCheck = {
              rect: { x: sr.x, y: sr.y, w: sr.width, h: sr.height },
              opacity: parseFloat(scs.opacity),
              unoccluded: !!top && (top === strip || strip.contains(top)),
            };
          }
          // FH161: stat cards ("kpi") sit just under / beside the hero on Salesforce and Activate; none may cover the persona's face.
          const cards = Array.from(document.querySelectorAll('.kpi')).map(rect);
          if (!img) return { noPhoto: true, strip: stripCheck, buttons: btnBoxes, cards };
          const r = img.getBoundingClientRect();
          const cs = getComputedStyle(img);
          const op = cs.objectPosition.split(' ').map((v) => parseFloat(v));
          return {
            src: img.getAttribute('src').split('/').pop(),
            box: { x: r.x, y: r.y, w: r.width, h: r.height },
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            objectPosition: op,
            headline: rect(document.querySelector('.hdgrid h1')),
            sentence: rect(document.querySelector('.hdgrid > div > div[style*="line-height:1.5"]')),
            strip: stripCheck,
            buttons: btnBoxes,
            cards,
          };
        });
        await page.close();

        if (data.noPhoto) {
          // Activate: a text-only hero (no persona photo, so no face to protect). Its stat cards must lay out 3 across from 900px
          // and stack below it (FH161 item 4); buttons and the product strip must render at full opacity, unoccluded.
          if (/Activate/.test(p)) {
            const okStrip = !data.strip || (data.strip.opacity === 1 && data.strip.unoccluded);
            const okBtn = data.buttons.every((b) => b.opacity === 1 && b.unoccluded);
            const c = data.cards;
            const sameRow = c.length === 3 && Math.abs(c[0].y - c[1].y) < 2 && Math.abs(c[1].y - c[2].y) < 2;
            const stacked = c.length === 3 && c[1].y > c[0].y + c[0].h - 1 && c[2].y > c[1].y + c[1].h - 1;
            const layoutOk = w >= 900 ? sameRow : stacked;
            const fail = !okStrip || !okBtn || !layoutOk;
            if (fail) failures++;
            rows.push({ page: p, width: w, result: fail ? `FAIL (${[okStrip ? null : 'strip-opacity/occlusion', okBtn ? null : 'button-opacity/occlusion', layoutOk ? null : (w >= 900 ? 'stat-cards-not-3-across' : 'stat-cards-not-stacked')].filter(Boolean).join(',')})` : 'PASS (text hero: no photo, cards ' + (w >= 900 ? '3 across' : 'stacked') + ')', fail });
            continue;
          }
          rows.push({ page: p, width: w, result: 'FAIL (no .herophoto found)', fail: true });
          failures++;
          continue;
        }

        const faceDef = FACE_BOXES[data.src];
        if (!faceDef) {
          rows.push({ page: p, width: w, result: `FAIL (no face box registered for ${data.src})`, fail: true });
          failures++;
          continue;
        }
        const [fx0, fy0, fx1, fy1] = faceDef.box;

        // object-fit:cover math: scale is bound by whichever axis needs
        // less growth to fully cover the render box.
        const scale = Math.max(data.box.w / data.naturalWidth, data.box.h / data.naturalHeight);
        const scaledW = data.naturalWidth * scale, scaledH = data.naturalHeight * scale;
        const extraW = scaledW - data.box.w, extraH = scaledH - data.box.h;
        // getComputedStyle resolves object-position to a "X% Y%" pair
        // (same percentage semantics as background-position): offset =
        // extra * (percent/100).
        const [posXPct, posYPct] = data.objectPosition;
        const posXFrac = Number.isFinite(posXPct) ? posXPct / 100 : 0.5;
        const posYFrac = Number.isFinite(posYPct) ? posYPct / 100 : 0.5;
        const offsetXScaled = extraW * posXFrac;
        const offsetYScaled = extraH * posYFrac;

        // Face box in rendered/viewport px, relative to the photo box's
        // own top-left corner.
        const faceLeft = fx0 * scaledW - offsetXScaled;
        const faceRight = fx1 * scaledW - offsetXScaled;
        const faceTop = fy0 * scaledH - offsetYScaled;
        const faceBottom = fy1 * scaledH - offsetYScaled;

        const faceClearance =
          faceLeft >= CLEARANCE_PX &&
          faceTop >= CLEARANCE_PX &&
          faceRight <= data.box.w - CLEARANCE_PX &&
          faceBottom <= data.box.h - CLEARANCE_PX;

        const faceViewport = {
          x: data.box.x + faceLeft, y: data.box.y + faceTop,
          w: faceRight - faceLeft, h: faceBottom - faceTop,
        };

        const headlineHit = rectsOverlap(faceViewport, data.headline);
        const sentenceHit = rectsOverlap(faceViewport, data.sentence);
        const stripHit = data.strip && rectsOverlap(faceViewport, data.strip.rect);
        const buttonHits = data.buttons.map((b) => rectsOverlap(faceViewport, b.rect));
        const anyButtonHit = buttonHits.some(Boolean);
        // 24px of clear space between the face and any stat card below it (FH161 item 3)
        const cardHit = (data.cards || []).some((c) => rectsOverlap({ x: faceViewport.x, y: faceViewport.y, w: faceViewport.w, h: faceViewport.h + 24 }, c));

        const stripOpacityOk = !data.strip || (data.strip.opacity === 1 && data.strip.unoccluded);
        const buttonsOpacityOk = data.buttons.length === 0 || data.buttons.every((b) => b.opacity === 1 && b.unoccluded);

        const fail = !faceClearance || headlineHit || sentenceHit || stripHit || anyButtonHit || cardHit || !stripOpacityOk || !buttonsOpacityOk;
        if (fail) failures++;
        const detail = [
          faceClearance ? null : 'face-clearance',
          headlineHit ? 'headline-over-face' : null,
          sentenceHit ? 'sentence-over-face' : null,
          stripHit ? 'strip-over-face' : null,
          anyButtonHit ? 'button-over-face' : null,
          cardHit ? 'stat-card-over-face' : null,
          stripOpacityOk ? null : 'strip-opacity/occlusion',
          buttonsOpacityOk ? null : 'button-opacity/occlusion',
        ].filter(Boolean).join(',');
        rows.push({ page: p, width: w, result: fail ? `FAIL (${detail})` : 'PASS', fail });
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                   | Width | Result');
  console.log('----------------------------------------|-------|-------');
  for (const r of rows) {
    console.log(`${r.page.padEnd(40)} | ${String(r.width).padStart(5)} | ${r.result}`);
  }
  console.log(`\n${failures} hero face/overlay failure(s) across ${pages.length} page(s) x ${WIDTHS.length} width(s). Every persona's face must stay fully inside its photo with 16px clearance, never crossed by text/strip/buttons, which must always render at opacity 1 and unoccluded.`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
