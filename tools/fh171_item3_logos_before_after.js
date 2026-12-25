// FH171 item 3 contact sheet: Caledonian Sleeper and Waterbedrijf
// Groningen logo tiles, before (cb7e576, the 52px-height-cap state) and
// after (live working tree, 64px cap for taller-than-wide/near-square
// marks). Renders "before" from a git-archive snapshot (never touches
// the live working tree); "after" from the live repo.
// Writes Handoff/From Scout/FH171_item3_logos_before.jpg and
// FH171_item3_logos_after.jpg.
//
// Usage (from repo root): node tools/fh171_item3_logos_before_after.js
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

const DEST = path.join(path.dirname(REPO_ROOT), 'Handoff', 'From Scout');
const BEFORE_SHA = 'cb7e576'; // last commit before FH171 item 3's cap change

async function shoot(root, outFile) {
  const { server, port } = await startStaticServer(root);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForTimeout(600);
  const wall = page.locator('#on365'); // full wall; both affected rows (Hospitality, Energy) are in view
  await wall.scrollIntoViewIfNeeded();
  await wall.screenshot({ path: outFile, type: 'jpeg', quality: 90 });
  await page.close();
  await browser.close();
  server.close();
  console.log(`${outFile} written`);
}

(async () => {
  fs.mkdirSync(DEST, { recursive: true });
  await shoot(REPO_ROOT, path.join(DEST, 'FH171_item3_logos_after.jpg'));

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fh171-before-'));
  const tarFile = path.join(tmpDir, 'before.tar');
  execFileSync('git', ['archive', BEFORE_SHA, '-o', tarFile], { cwd: REPO_ROOT });
  execFileSync('tar', ['-xf', tarFile, '-C', tmpDir]);
  await shoot(tmpDir, path.join(DEST, 'FH171_item3_logos_before.jpg'));
  fs.rmSync(tmpDir, { recursive: true, force: true });
})();
