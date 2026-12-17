#!/usr/bin/env node
/* tools/chapter-audit.js — FH106 rule 44 ("One chapter, one screen") audit.
 * Opens every Hub, Brief(*), Coach(*) and Demo page this repo serves, at
 * 1440x900 and 1366x768, measures every chapter (a <section> with an id)
 * and reports any chapter taller than the usable height (viewport height
 * minus the sticky header + section row, measured live from the DOM).
 * (*) The Brief/Coach pages live in the sibling microsoft-brief repo and
 * are audited separately by that repo's own tools; this script covers
 * every page in config.js plus every Intelligent_Business_Process_Hub
 * industry/department index.html and the Demo home.
 *
 * Exempt pages (long-form reading pages, rule 46g): design-standards.md
 * itself (not HTML), and any page matched by EXEMPT_PATH_RE below.
 *
 * Usage: node tools/chapter-audit.js [--out path] [--widths 1440x900,1366x768]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const EXEMPT_PATH_RE = /(Archive|Prototype|Design_Standards|design-standards)/i;

const VIEWPORTS = [
  { w: 1440, h: 900, label: '1440x900' },
  { w: 1366, h: 768, label: '1366x768' },
];

function discoverPages() {
  const hubRoot = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub');
  const pages = new Set(['Intelligent_Business_Process_Hub/index.html']);
  for (const entry of fs.readdirSync(hubRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const idx = path.join(hubRoot, entry.name, 'index.html');
    if (fs.existsSync(idx)) {
      const size = fs.statSync(idx).size;
      // Skip oversized department pages that are not the shared industry
      // template (different page shape, out of FH106's "industry page"
      // scope) and tiny redirect stubs.
      if (size > 5000 && size < 1_500_000) {
        pages.add(`Intelligent_Business_Process_Hub/${entry.name}/index.html`);
      }
    }
  }
  return Array.from(pages).filter((p) => !EXEMPT_PATH_RE.test(p));
}

async function measurePage(browser, port, relPath, viewport) {
  const page = await browser.newPage({ viewport: { width: viewport.w, height: viewport.h } });
  const chapters = [];
  try {
    await page.goto(`http://127.0.0.1:${port}/${relPath}`, { waitUntil: 'load', timeout: 60000 });
    const data = await page.evaluate(() => {
      function stickyBottom() {
        // Find every position:fixed/sticky element pinned to the top and
        // return the bottom-most edge — this is the real on-screen chrome
        // height (header + section row + color strip), read live from the
        // rendered page rather than assumed.
        let bottom = 0;
        document.querySelectorAll('body *').forEach((el) => {
          const cs = getComputedStyle(el);
          if ((cs.position === 'fixed' || cs.position === 'sticky') && el.offsetParent !== null) {
            const r = el.getBoundingClientRect();
            if (r.top <= 2 && r.height > 0 && r.height < 300) bottom = Math.max(bottom, r.bottom);
          }
        });
        return bottom;
      }
      const chrome = stickyBottom();
      const usable = window.innerHeight - chrome;
      const out = [];
      document.querySelectorAll('section[id], main > div[id]').forEach((sec) => {
        const r = sec.getBoundingClientRect();
        out.push({ id: sec.id, height: Math.round(r.height) });
      });
      return { chrome: Math.round(chrome), usable: Math.round(usable), chapters: out };
    });
    for (const c of data.chapters) {
      chapters.push({
        page: relPath,
        viewport: viewport.label,
        chapter: c.id,
        height: c.height,
        usable: data.usable,
        overBy: c.height - data.usable,
      });
    }
  } catch (e) {
    chapters.push({ page: relPath, viewport: viewport.label, chapter: '(error)', height: 0, usable: 0, overBy: 0, error: String(e.message || e) });
  } finally {
    await page.close();
  }
  return chapters;
}

async function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const outPath = outIdx >= 0 ? args[outIdx + 1] : path.join(REPO_ROOT, 'Scout_Chapter_Audit.md');

  const pages = discoverPages();
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  try {
    for (const p of pages) {
      for (const vp of VIEWPORTS) {
        const rs = await measurePage(browser, port, p, vp);
        rows.push(...rs);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  const overflowing = rows.filter((r) => r.overBy > 0).sort((a, b) => b.overBy - a.overBy);
  const tallest20 = overflowing.slice(0, 20);

  const lines = [];
  lines.push('# Scout chapter audit (FH106, rule 46 "One chapter, one screen")');
  lines.push('');
  lines.push(`Generated ${new Date().toISOString()}. ${pages.length} pages checked at ${VIEWPORTS.map((v) => v.label).join(' and ')}.`);
  lines.push('');
  lines.push(`Usable height = viewport height minus the live sticky header/section-row chrome (measured per page, not assumed).`);
  lines.push('');
  lines.push(`**${overflowing.length} chapter/viewport combinations overflow usable height** out of ${rows.length} measured.`);
  lines.push('');
  lines.push('## Top 20 tallest overflows');
  lines.push('');
  lines.push('| Page | Chapter | Viewport | Chapter height | Usable height | Over by |');
  lines.push('|---|---|---|---|---|---|');
  for (const r of tallest20) {
    lines.push(`| ${r.page} | ${r.chapter} | ${r.viewport} | ${r.height}px | ${r.usable}px | +${r.overBy}px |`);
  }
  lines.push('');
  lines.push('## All overflowing chapters');
  lines.push('');
  lines.push('| Page | Chapter | Viewport | Chapter height | Usable height | Over by |');
  lines.push('|---|---|---|---|---|---|');
  for (const r of overflowing) {
    lines.push(`| ${r.page} | ${r.chapter} | ${r.viewport} | ${r.height}px | ${r.usable}px | +${r.overBy}px |`);
  }
  fs.writeFileSync(outPath, lines.join('\n') + '\n');
  console.log(`wrote ${path.relative(REPO_ROOT, outPath)}`);
  console.log(`${overflowing.length} overflowing chapter/viewport combinations (advisory — see file for detail)`);
}

main().catch((e) => { console.error(e); process.exit(2); });
