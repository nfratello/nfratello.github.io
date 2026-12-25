// FH170 item 1 contact sheets: full #on365 logo wall (all 10 industries) on
// the Activate page, before (f03a402, last commit before FH170's resize) and
// after (live working tree) the optical-weight sizing change.
//
// Renders the "before" snapshot from a git archive of f03a402 into a temp
// dir (never touches the live working tree) and the "after" snapshot from
// the live repo, each via the repo's own static-server + Playwright
// helpers, at 1024px. Writes Handoff/From Scout/FH170_logos_before.jpg and
// FH170_logos_after.jpg.
//
// Usage (from repo root): node tools/fh170_logos_before_after.js
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

const DEST = path.join(path.dirname(REPO_ROOT), 'Handoff', 'From Scout');
const BEFORE_SHA = 'f03a402'; // last commit before FH170 items 1-3 (54dc8df)

async function shoot(root, outFile) {
  const { server, port } = await startStaticServer(root);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForTimeout(600);
  const wall = page.locator('#on365');
  await wall.scrollIntoViewIfNeeded();
  await wall.screenshot({ path: outFile, type: 'jpeg', quality: 90 });
  await page.close();
  await browser.close();
  server.close();
  console.log(`${outFile} written`);
}

(async () => {
  fs.mkdirSync(DEST, { recursive: true });

  // "after": live working tree, as-is.
  await shoot(REPO_ROOT, path.join(DEST, 'FH170_logos_after.jpg'));

  // "before": git-archive the pre-FH170 commit into a throwaway temp dir.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fh170-before-'));
  const tarFile = path.join(tmpDir, 'before.tar');
  execFileSync('git', ['archive', BEFORE_SHA, '-o', tarFile], { cwd: REPO_ROOT });
  execFileSync('tar', ['-xf', tarFile, '-C', tmpDir]);
  await shoot(tmpDir, path.join(DEST, 'FH170_logos_before.jpg'));
  fs.rmSync(tmpDir, { recursive: true, force: true });
})();
