// FH172 item 4 contact sheet: Pamarco and Brisbane Grammar School tiles in the
// Activate peer wall. Usage: node tools/fh172_item4_sheet.js before|after
// "before" renders a git-archive snapshot of HEAD (run it BEFORE changing the files);
// "after" renders the live working tree. Writes Handoff/From Scout/FH172_item4_logos_<which>.jpg
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');

const DEST = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout';
const LOGOS = ['pamarco.png', 'brisbane-grammar-school.png'];

async function shoot(root, outFile) {
  const { server, port } = await startStaticServer(root);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${port}/next/Activate/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForTimeout(800);
  const shots = [];
  for (const f of LOGOS) {
    const row = page.locator(`.ind:has(img[src$="${f}"])`).first();
    await row.scrollIntoViewIfNeeded();
    const p = outFile.replace('.jpg', `_${f.replace('.png', '')}.png`);
    await row.screenshot({ path: p });
    shots.push(p);
  }
  await page.close();
  await browser.close();
  server.close();
  return shots;
}

(async () => {
  const which = process.argv[2] || 'after';
  const out = path.join(os.tmpdir(), `fh172_item4_${which}.jpg`);
  let root = REPO_ROOT;
  let tmpDir = null;
  if (which === 'before') {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fh172-before-'));
    const tarFile = path.join(tmpDir, 'before.tar');
    execFileSync('git', ['archive', 'HEAD', '-o', tarFile], { cwd: REPO_ROOT });
    execFileSync('tar', ['-xf', tarFile, '-C', tmpDir]);
    root = tmpDir;
  }
  const shots = await shoot(root, out);
  const { execFileSync: ex } = require('child_process');
  const py = `
from PIL import Image
import sys
ims=[Image.open(p).convert('RGB') for p in sys.argv[2:]]
W=max(i.width for i in ims); H=sum(i.height for i in ims)+10*(len(ims)-1)
s=Image.new('RGB',(W,H),'white'); y=0
for i in ims:
    s.paste(i,(0,y)); y+=i.height+10
s.save(sys.argv[1],quality=90)
`;
  const dest = path.join(DEST, `FH172_item4_logos_${which}.jpg`);
  ex('python', ['-c', py, dest, ...shots]);
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(dest);
})();
