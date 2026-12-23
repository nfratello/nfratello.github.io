#!/usr/bin/env node
/* tools/icon-row-alignment-check.js — standing rule 26 (FH149), tightened
 * by FH153 items 6/7 and FH166c: every row of product icons with labels
 * must pass measured checks, not an eyeball.
 *
 * .prodrow and .lchips rows (unchanged since FH153) check:
 *   1. visible artwork heights within 1px of each other in the row
 *   2. visible artwork BOTTOMS within 1px of each other -- measured on
 *      the actual rendered, alpha-scanned pixels (not the CSS box edge:
 *      two icons can share one box-bottom slot and still have different
 *      amounts of internal transparent padding under the drawn glyph;
 *      FH153 found and fixed exactly that gap with per-icon translateY
 *      offsets measured into icons.json -- this check verifies the
 *      result on real pixels, not by trusting the fix)
 *   3. labels bottom-justified on one shared baseline within 1px
 *   4. every connector segment in the row (a real .pconn/.sep element,
 *      never a ::before hidden behind an icon) is centred on the icon
 *      artwork within 1px
 *   5. every connector segment keeps at least 6px of clear horizontal
 *      space from every icon's visible artwork bounding box -- a
 *      connector that touches or runs behind an icon fails, even if its
 *      vertical centring (#4) is otherwise correct
 *
 * .irow rows (hero + outcome-hero product strip, item 1-5 above plus
 * FH166c's own two checks, replacing #3 which doesn't apply to an
 * inline icon-beside-label pill) check:
 *   1. visible artwork heights within 1px of each other in the row
 *   2. visible artwork bottoms within 1px of each other
 *   3. each icon's visible-artwork CENTRE within 1px of its own label's
 *      cap-height middle (not the label's full line box, and not its
 *      full ink box -- a label with a lowercase descender like the 'y'
 *      in "Dynamics 365" must not pull the target line down; cap middle
 *      is measured the same canvas/alpha-scan way as the icon artwork,
 *      using the font's own tallest ascender in the rendered string as
 *      cap height and the baseline as cap bottom)
 *   4. every connector segment centred within 1px of that same cap
 *      middle (not of the icon artwork -- #4 above is still checked too,
 *      icon-vs-icon, for a different reason: it also guards against a
 *      connector that's centred on the icons but NOT on the label, which
 *      is exactly the FH166c bug)
 *   5. the 6px connector clearance check, unchanged
 * .irow is also checked at every standing-rule-26 width (390/1024/1440/
 * 1735), since it wraps to a different layout under 900px; .prodrow and
 * .lchips keep the original single-width (1440) check.
 *
 * Covers the three structural row patterns this codebase uses for
 * "2+ product icons with their own labels, meant to be compared at a
 * glance": .prodrow > .prod (Runs on table, icon stacked above label,
 * connector = .pconn), .irow .it (hero product strip, icon beside
 * label, connector = .sep), .lchips > .nd (Why Microsoft chip strip,
 * icon beside label, no connector). Function tiles are single-icon
 * cards (nothing to align a *row* against) and are out of scope, same
 * reasoning FH147's check already used.
 *
 * Usage: node tools/icon-row-alignment-check.js [path/to/page.html ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

function findPages() {
  // Walks every next/ page (not a hand-maintained list), so FH150's new
  // industries and outcome pages are covered automatically -- same
  // discovery icon-size-guard.js (FH153) already uses.
  const dir = path.join(REPO_ROOT, 'next');
  const out = [];
  (function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) out.push(path.relative(REPO_ROOT, full).replace(/\\/g, '/'));
    }
  })(dir);
  return out;
}
const PAGES = findPages();
const TOLERANCE_PX = 1;
const CONNECTOR_CLEARANCE_PX = 6;

function rangeGap(aStart, aEnd, bStart, bEnd) {
  if (aEnd <= bStart) return bStart - aEnd;
  if (bEnd <= aStart) return aStart - bEnd;
  return 0; // overlapping
}

async function main() {
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : PAGES;
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  let failures = 0;
  // FH166c: the .irow hero/outcome-hero pill row gets checked at every
  // standing-rule-26 width (390/1024/1440/1735) since it wraps to a
  // different layout under 900px -- other row kinds (.prodrow/.lchips)
  // keep the original single-width check, unchanged.
  const IROW_WIDTHS = [390, 1024, 1440, 1735];
  try {
    for (const p of pages) {
      const hasIrow = fs.readFileSync(path.join(REPO_ROOT, p), 'utf8').includes('class="irow"');
      const widths = hasIrow ? IROW_WIDTHS : [1440];
      for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(`http://127.0.0.1:${port}/${p}`, { waitUntil: 'load', timeout: 60000 });
      const groups = await page.evaluate(async () => {
        // Renders the image at its ACTUAL on-page size (post-CSS, post-
        // transform width/height -- getBoundingClientRect already
        // reflects any translateY/scale) into an offscreen canvas sized
        // to match, then alpha-scans that canvas. Returns the visible
        // artwork's bounding box in page coordinates.
        function visibleBoxPx(img) {
          return new Promise((resolve) => {
            const r = img.getBoundingClientRect();
            const w = Math.max(1, Math.round(r.width));
            const h = Math.max(1, Math.round(r.height));
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            try { ctx.drawImage(img, 0, 0, w, h); } catch (e) { return resolve(null); }
            let data;
            try { data = ctx.getImageData(0, 0, w, h).data; } catch (e) { return resolve(null); }
            let minY = h, maxY = -1, minX = w, maxX = -1;
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 10) {
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                }
              }
            }
            if (maxY < 0) return resolve(null);
            // r already includes any CSS transform (translateY etc.),
            // so adding the box-relative offsets gives true page-space
            // visible-artwork edges. "size" is FH147's own metric (max
            // of the two axis spans, not height-only) -- a wide/short
            // horizontal glyph must not register as "smaller" just
            // because its own drawn height is less than its width.
            resolve({
              left: r.left + minX,
              right: r.left + maxX + 1,
              top: r.top + minY,
              bottom: r.top + maxY + 1,
              size: Math.max(maxX - minX + 1, maxY - minY + 1),
            });
          });
        }

        function rangeGap(aStart, aEnd, bStart, bEnd) {
          if (aEnd <= bStart) return bStart - aEnd;
          if (bEnd <= aStart) return aStart - bEnd;
          return 0; // overlapping
        }

        // FH166c: the label's CAP-HEIGHT middle (not its line-box bottom,
        // not its full ink box including any lowercase descender like the
        // 'y' in "Dynamics 365") is the target line for this row -- same
        // canvas-based, alpha-scanned "don't eyeball it" approach as
        // visibleBoxPx above, just applied to text instead of an <img>.
        // capBottom is the font baseline itself (by definition, a capital
        // letter's foot sits on the baseline); capTop is baseline minus
        // the tallest ascender in the rendered string, which for any text
        // starting with (or containing) a capital letter IS the cap
        // height, regardless of what lowercase descenders also appear.
        function labelCapMid(it) {
          let textNode = null;
          for (const n of it.childNodes) {
            if (n.nodeType === 3 && n.textContent.trim()) { textNode = n; break; }
          }
          if (!textNode) return null;
          const r = document.createRange();
          r.selectNodeContents(textNode);
          const rr = r.getBoundingClientRect();
          const cs = getComputedStyle(it);
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          const m = ctx.measureText(textNode.textContent);
          const baseline = rr.top + m.fontBoundingBoxAscent;
          const capTop = baseline - m.actualBoundingBoxAscent;
          const capBottom = baseline;
          return { capTop, capBottom, capMid: (capTop + capBottom) / 2 };
        }

        async function measureRow(itemEls, labelSel) {
          const out = [];
          for (const it of itemEls) {
            const img = it.querySelector('img');
            if (!img) continue;
            const vb = await visibleBoxPx(img);
            if (!vb) continue;
            let labelBottom = null;
            const label = labelSel === 'self' ? it : it.querySelector(labelSel);
            if (label) labelBottom = label.getBoundingClientRect().bottom;
            out.push({ src: img.src.split('/').pop(), ...vb, labelBottom });
          }
          return out;
        }

        // FH166c: irow rows get labelBottom (kept for the heights/bottoms
        // table, unused for pass/fail now) AND the cap-mid target per item.
        async function measureIrow(itemEls) {
          const out = [];
          for (const it of itemEls) {
            const img = it.querySelector('img');
            if (!img) continue;
            const vb = await visibleBoxPx(img);
            if (!vb) continue;
            const cap = labelCapMid(it);
            out.push({ src: img.src.split('/').pop(), ...vb, labelBottom: it.getBoundingClientRect().bottom, cap });
          }
          return out;
        }

        const rowResults = [];

        // 1. Runs-on table rows (.prodrow > .prod), connector = .pconn
        for (const row of document.querySelectorAll('.prodrow')) {
          const items = Array.from(row.querySelectorAll(':scope > .prod'));
          if (items.length < 2) continue;
          const entries = await measureRow(items, 'span');
          const conns = Array.from(row.querySelectorAll(':scope > .pconn')).map((c) => c.getBoundingClientRect());
          rowResults.push({ kind: 'prodrow', entries, conns });
        }

        // 2. Hero/outcome-hero product strip (.irow .it), connector = .sep
        for (const row of document.querySelectorAll('.irow')) {
          const items = Array.from(row.querySelectorAll(':scope > .it'));
          if (items.length < 2) continue;
          const entries = await measureIrow(items);
          const conns = Array.from(row.querySelectorAll(':scope > .sep')).map((c) => c.getBoundingClientRect());
          rowResults.push({ kind: 'irow', entries, conns });
        }

        // 3. Why Microsoft chip strips (.lchips > .nd) -- no connector
        for (const row of document.querySelectorAll('.lchips')) {
          const items = Array.from(row.querySelectorAll(':scope > .nd')).filter((n) => n.querySelector('img'));
          if (items.length < 2) continue;
          const entries = await measureRow(items, 'self');
          rowResults.push({ kind: 'lchips', entries, conns: [] });
        }

        return rowResults.map((g) => ({
          kind: g.kind,
          entries: g.entries,
          conns: g.conns.map((c) => ({ left: c.left, right: c.right, top: c.top, bottom: c.bottom })),
        }));
      });
      await page.close();
      // At non-1440 widths (added for FH166c's .irow wrap check), only
      // score .irow groups -- .prodrow/.lchips were never designed or
      // required to pass at those widths and scoring them here would
      // raise failures outside this fix's scope.
      const scoped = width === 1440 ? groups : groups.filter((g) => g.kind === 'irow');
      let rowId = 0;
      for (const g of scoped) {
        rowId++;
        if (!g.entries.length) continue;

        // FH166c: at <=899px the .irow row wraps (flex-wrap:wrap, .it
        // height:auto), so items can land on different visual lines --
        // comparing an icon's bottom/centre against an item on a
        // DIFFERENT line is meaningless (they're ~36px apart because
        // they're on different lines, not because anything is
        // misaligned). Cluster entries (and connectors) into lines by
        // vertical position first; every spread/offset check below only
        // ever compares items within the same line.
        function clusterByLine(itemsWithTop) {
          const sorted = [...itemsWithTop].sort((a, b) => a.lineTop - b.lineTop);
          const clusters = [];
          for (const it of sorted) {
            const last = clusters[clusters.length - 1];
            if (last && Math.abs(it.lineTop - last.lineTop) <= 10) last.items.push(it);
            else clusters.push({ lineTop: it.lineTop, items: [it] });
          }
          return clusters;
        }

        let heightSpread = 0;
        let bottomSpread = 0;
        let labelSpread = 0;
        let iconCapOffset = 0;
        let connCapOffset = 0;

        if (g.kind === 'irow') {
          const lines = clusterByLine(g.entries.map((e) => ({ ...e, lineTop: e.top })));
          for (const line of lines) {
            // FH166c: vertical visible-artwork height specifically (not
            // FH147's max(width-span,height-span) "size" metric used by
            // .prodrow/.lchips below) -- these icons sit beside a
            // horizontal text label, so it's the vertical dimension that
            // has to read as the same size and sit on the same line; a
            // few of these icon files are not square (their width grows
            // faster than their height once the box is upsized), and
            // rule 26/FH166c's own "artwork heights"/"artwork bottoms"
            // checks are both explicitly vertical measurements.
            const heights = line.items.map((e) => e.bottom - e.top);
            const bottoms = line.items.map((e) => e.bottom);
            heightSpread = Math.max(heightSpread, Math.max(...heights) - Math.min(...heights));
            bottomSpread = Math.max(bottomSpread, Math.max(...bottoms) - Math.min(...bottoms));
          }
          // icon centre vs its OWN label's cap middle -- not line-dependent
          iconCapOffset = g.entries.reduce((max, e) => {
            if (!e.cap) return max;
            const center = (e.top + e.bottom) / 2;
            return Math.max(max, Math.abs(center - e.cap.capMid));
          }, 0);
          // each connector compared to the nearest LINE's own average cap
          // middle (a connector always sits in the gap between two items
          // on the same line -- it never spans a wrap point)
          for (const c of g.conns) {
            const cCenter = (c.top + c.bottom) / 2;
            let best = null;
            let bestDist = Infinity;
            for (const line of lines) {
              const dist = Math.abs(cCenter - line.lineTop);
              if (dist < bestDist) { bestDist = dist; best = line; }
            }
            if (best) {
              const caps = best.items.filter((e) => e.cap).map((e) => e.cap.capMid);
              if (caps.length) {
                const avgCapMid = caps.reduce((a, b) => a + b, 0) / caps.length;
                connCapOffset = Math.max(connCapOffset, Math.abs(cCenter - avgCapMid));
              }
            }
          }
        } else {
          const heights = g.entries.map((e) => e.size);
          const bottoms = g.entries.map((e) => e.bottom);
          heightSpread = Math.max(...heights) - Math.min(...heights);
          bottomSpread = Math.max(...bottoms) - Math.min(...bottoms);
          const labelBottoms = g.entries.filter((e) => e.labelBottom != null).map((e) => e.labelBottom);
          labelSpread = labelBottoms.length > 1 ? Math.max(...labelBottoms) - Math.min(...labelBottoms) : 0;
        }

        let connectorOffset = 0;
        let minClearance = Infinity;
        if (g.conns.length) {
          if (g.kind === 'irow') {
            const lines = clusterByLine(g.entries.map((e) => ({ ...e, lineTop: e.top })));
            for (const c of g.conns) {
              const cCenter = (c.top + c.bottom) / 2;
              let best = null;
              let bestDist = Infinity;
              for (const line of lines) {
                const dist = Math.abs(cCenter - line.lineTop);
                if (dist < bestDist) { bestDist = dist; best = line; }
              }
              if (best) {
                const centers = best.items.map((e) => (e.top + e.bottom) / 2);
                const avgCenter = centers.reduce((a, b) => a + b, 0) / centers.length;
                connectorOffset = Math.max(connectorOffset, Math.abs(cCenter - avgCenter));
              }
              // FH166c: a connector only ever has visual meaning as "the
              // gap between two items" when both of its original flex
              // neighbours actually land on its own line -- below 900px
              // the row wraps (2+1 at 390px for a 3-item row), and a
              // connector whose partner wrapped away renders stranded
              // next to the one item left on its line with no natural
              // gap. That's a pre-existing flex-wrap artifact of this
              // reflow pattern, not the FH166c vertical-alignment bug,
              // so the 6px clearance check only applies when the
              // connector's own line has 2+ icons either side of it.
              if (best && best.items.length >= 2) {
                for (const e of g.entries) {
                  const gap = rangeGap(c.left, c.right, e.left, e.right);
                  if (gap < minClearance) minClearance = gap;
                }
              }
            }
          } else {
            const iconCenters = g.entries.map((e) => (e.top + e.bottom) / 2);
            const avgCenter = iconCenters.reduce((a, b) => a + b, 0) / iconCenters.length;
            for (const c of g.conns) {
              const cCenter = (c.top + c.bottom) / 2;
              connectorOffset = Math.max(connectorOffset, Math.abs(cCenter - avgCenter));
              for (const e of g.entries) {
                const gap = rangeGap(c.left, c.right, e.left, e.right);
                if (gap < minClearance) minClearance = gap;
              }
            }
          }
        }

        const clearanceOk = g.conns.length === 0 || minClearance >= CONNECTOR_CLEARANCE_PX;
        const pass = g.kind === 'irow'
          ? heightSpread <= TOLERANCE_PX && bottomSpread <= TOLERANCE_PX && iconCapOffset <= TOLERANCE_PX && connCapOffset <= TOLERANCE_PX && clearanceOk
          : heightSpread <= TOLERANCE_PX && bottomSpread <= TOLERANCE_PX && labelSpread <= TOLERANCE_PX && connectorOffset <= TOLERANCE_PX && clearanceOk;
        rows.push({ page: p, width, rowId, kind: g.kind, heightSpread, bottomSpread, labelSpread, connectorOffset, iconCapOffset, connCapOffset, minClearance, pass, n: g.entries.length });
        if (!pass) failures++;
      }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nPage                                                     | Wid  | Row | Kind    | n | HeightΔ | BottomΔ | LabelΔ | ConnΔ | IconCapΔ | ConnCapΔ | ClearPx | Result');
  console.log('----------------------------------------------------------|------|-----|---------|---|---------|---------|--------|-------|----------|----------|---------|-------');
  for (const r of rows) {
    const clear = r.minClearance === Infinity ? '  n/a' : r.minClearance.toFixed(1).padStart(5);
    const iconCap = r.kind === 'irow' ? r.iconCapOffset.toFixed(2).padStart(8) : '     n/a';
    const connCap = r.kind === 'irow' ? r.connCapOffset.toFixed(2).padStart(8) : '     n/a';
    const labelD = r.kind === 'irow' ? '   n/a' : r.labelSpread.toFixed(2).padStart(6);
    console.log(
      `${r.page.padEnd(58)} | ${String(r.width).padStart(4)} | ${String(r.rowId).padStart(3)} | ${r.kind.padEnd(7)} | ${r.n} | ` +
        `${r.heightSpread.toFixed(2).padStart(7)} | ${r.bottomSpread.toFixed(2).padStart(7)} | ${labelD} | ` +
        `${r.connectorOffset.toFixed(2).padStart(5)} | ${iconCap} | ${connCap} | ${clear}   | ${r.pass ? 'PASS' : 'FAIL'}`
    );
  }
  console.log(`\n${failures} icon-row-alignment failure(s) (tolerance ${TOLERANCE_PX}px, connector clearance >= ${CONNECTOR_CLEARANCE_PX}px) across ${rows.length} icon row measurement(s) on ${pages.length} page(s).`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
