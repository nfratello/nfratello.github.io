// FH170 items 4 and 5 contact sheet: before/after crops for the two visual
// fixes that aren't logo-wall changes (see FH170_logos_before_after.js for
// item 1). Renders "before" from a git archive of the parent commit (never
// touches the live working tree) and "after" from the live repo, via the
// repo's own static-server + Playwright helpers, at 1024px.
// Writes Handoff/From Scout/FH170_items4_5_before_after.jpg.
//
// Usage (from repo root): node tools/fh170_items4_5_before_after.js
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

const DEST_DIR = path.join(path.dirname(REPO_ROOT), 'Handoff', 'From Scout');

const SHOTS = [
  {
    label: 'Item 5: ProfessionalServices hero photo (object-position 50% -> 20%, no cut faces)',
    beforeSha: '072066c', // parent of f55b6d1
    url: 'next/ProfessionalServices/index.html',
    selector: '.ss-him',
    viewport: { width: 1024, height: 900 },
  },
  {
    label: 'Item 4: Energy demo controls (Full screen button moved out of the preview overlay)',
    beforeSha: '54dc8df', // parent of 072066c
    url: 'next/Energy/index.html',
    selector: '#demo .wrap',
    viewport: { width: 1024, height: 900 },
  },
];

async function shootFromRoot(root, shot) {
  const { server, port } = await startStaticServer(root);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: shot.viewport });
  await page.goto(`http://127.0.0.1:${port}/${shot.url}`, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForTimeout(500);
  const el = page.locator(shot.selector).first();
  await el.scrollIntoViewIfNeeded();
  const buf = await el.screenshot();
  await page.close();
  await browser.close();
  server.close();
  return buf;
}

async function archiveRev(rev) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fh170-shot-'));
  const tarFile = path.join(tmpDir, 'rev.tar');
  execFileSync('git', ['archive', rev, '-o', tarFile], { cwd: REPO_ROOT });
  execFileSync('tar', ['-xf', tarFile, '-C', tmpDir]);
  return tmpDir;
}

(async () => {
  const { createCanvas, loadImage } = requireCanvasOrNull();
  const pairs = [];
  for (const shot of SHOTS) {
    const beforeDir = await archiveRev(shot.beforeSha);
    const beforeBuf = await shootFromRoot(beforeDir, shot);
    fs.rmSync(beforeDir, { recursive: true, force: true });
    const afterBuf = await shootFromRoot(REPO_ROOT, shot);
    pairs.push({ label: shot.label, beforeBuf, afterBuf });
  }

  if (!createCanvas) {
    // No node-canvas available: write the raw before/after PNGs side by
    // side as separate files instead of a composed sheet.
    fs.mkdirSync(DEST_DIR, { recursive: true });
    pairs.forEach((p, i) => {
      fs.writeFileSync(path.join(DEST_DIR, `FH170_item${i === 0 ? 5 : 4}_before.png`), p.beforeBuf);
      fs.writeFileSync(path.join(DEST_DIR, `FH170_item${i === 0 ? 5 : 4}_after.png`), p.afterBuf);
    });
    console.log('node-canvas not installed -- wrote individual before/after PNGs instead of one sheet.');
    return;
  }

  const imgs = await Promise.all(pairs.map(async (p) => ({
    before: await loadImage(p.beforeBuf),
    after: await loadImage(p.afterBuf),
    label: p.label,
  })));
  const pad = 14;
  const labelH = 44;
  const rowH = Math.max(...imgs.map((i) => Math.max(i.before.height, i.after.height))) + labelH + pad;
  const colW = Math.max(...imgs.map((i) => Math.max(i.before.width, i.after.width)));
  const canvas = createCanvas(colW * 2 + pad * 3, rowH * imgs.length + pad);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let y = pad;
  imgs.forEach((im) => {
    ctx.fillStyle = '#0f172a';
    ctx.font = '13px sans-serif';
    ctx.fillText(im.label, pad, y + 14);
    ctx.fillStyle = '#b91e1e';
    ctx.fillText('BEFORE', pad, y + 30);
    ctx.fillStyle = '#148238';
    ctx.fillText('AFTER', pad + colW + pad, y + 30);
    ctx.drawImage(im.before, pad, y + labelH);
    ctx.drawImage(im.after, pad + colW + pad, y + labelH);
    y += rowH;
  });
  fs.mkdirSync(DEST_DIR, { recursive: true });
  const out = path.join(DEST_DIR, 'FH170_items4_5_before_after.jpg');
  fs.writeFileSync(out, canvas.toBuffer('image/jpeg', { quality: 0.9 }));
  console.log(`${out} written`);
})();

function requireCanvasOrNull() {
  try {
    return require('canvas');
  } catch (e) {
    return {};
  }
}
