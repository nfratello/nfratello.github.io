// FH171 item 5 contact sheet: Energy demo preview, before (14c7775, the
// commit before the ?mini=1 fix) and after (live working tree), opened
// and scrolled to its bottom-right controls, at 1024px.
// Writes Handoff/From Scout/FH171_item5_demo_before.jpg and
// FH171_item5_demo_after.jpg.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

const DEST = path.join(path.dirname(REPO_ROOT), 'Handoff', 'From Scout');
const BEFORE_SHA = '14c7775'; // last commit before FH171 item 5's ?mini=1 fix

async function shoot(root, outFile) {
  const { server, port } = await startStaticServer(root);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  await page.goto(`http://127.0.0.1:${port}/next/Energy/index.html`, { waitUntil: 'load' });
  await page.locator('#demo').scrollIntoViewIfNeeded();
  await page.locator('#dPosterBtn, #dOpen').first().click();
  await page.waitForTimeout(2500);
  const pv = page.locator('#dPv');
  await pv.scrollIntoViewIfNeeded();
  await pv.screenshot({ path: outFile, type: 'jpeg', quality: 92 });
  await page.close();
  await browser.close();
  server.close();
  console.log(`${outFile} written`);
}

(async () => {
  fs.mkdirSync(DEST, { recursive: true });
  await shoot(REPO_ROOT, path.join(DEST, 'FH171_item5_demo_after.jpg'));

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fh171-item5-before-'));
  const tarFile = path.join(tmpDir, 'before.tar');
  execFileSync('git', ['archive', BEFORE_SHA, '-o', tarFile], { cwd: REPO_ROOT });
  execFileSync('tar', ['-xf', tarFile, '-C', tmpDir]);
  await shoot(tmpDir, path.join(DEST, 'FH171_item5_demo_before.jpg'));
  fs.rmSync(tmpDir, { recursive: true, force: true });
})();
