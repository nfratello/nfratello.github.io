// Reports tool versions and presence for the Scout dev environment. Read-only. Run: node tools/env-check.js
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const rows = [];
const add = (name, ok, detail) => rows.push({ name, ok, detail });

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 60000, shell: process.platform === 'win32' && opts.shell, cwd: repo });
  if (r.error || r.status !== 0) return null;
  return ((r.stdout || '') + (r.stderr || '')).trim();
}
const first = (s) => (s || '').split(/\r?\n/)[0];

const git = run('git', ['--version']);
add('git', !!git, first(git));

const gh = run('gh', ['--version']);
add('gh', !!gh, first(gh));
const ghStatus = run('gh', ['api', 'user', '--jq', '.login']);
add('gh active account', ghStatus === 'nfratello', ghStatus || 'unknown (expected nfratello)');

add('node', true, process.version);
const npm = run('npm', ['--version'], { shell: true });
add('npm', !!npm, npm);

let py = run('python', ['--version']);
add('python', !!py, py);
for (const [label, code] of [
  ['Pillow', 'import PIL; print(PIL.__version__)'],
  ['numpy', 'import numpy; print(numpy.__version__)'],
]) {
  const v = py ? run('python', ['-c', code]) : null;
  add(label, !!v, v || 'missing');
}
const cvCode = [
  'import cv2, os',
  'p = os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml")',
  'c = cv2.CascadeClassifier(p)',
  'print(cv2.__version__, "haar face cascade loaded" if not c.empty() else "HAAR EMPTY")',
].join('\n');
const cv = py ? run('python', ['-c', cvCode]) : null;
add('opencv (Haar face detection)', !!cv && !/EMPTY/.test(cv), cv || 'missing');

let pwVersion = null;
let pwBrowsers = [];
try {
  const pw = require(path.join(repo, 'node_modules', 'playwright-core'));
  pwVersion = require(path.join(repo, 'node_modules', 'playwright-core', 'package.json')).version;
  for (const t of ['chromium', 'firefox', 'webkit']) {
    let p = null;
    try { p = pw[t].executablePath(); } catch (e) { /* not available */ }
    pwBrowsers.push(`${t}:${p && fs.existsSync(p) ? 'installed' : 'missing'}`);
  }
} catch (e) { /* node_modules missing */ }
add('Playwright (playwright-core)', !!pwVersion, pwVersion || 'missing (run npm ci)');
add('Playwright browsers', pwBrowsers.some((b) => b.startsWith('chromium:installed')), pwBrowsers.join(' ') || 'n/a');

const ffprobe = run('ffprobe', ['-version']);
add('ffprobe', !!ffprobe, first(ffprobe) || 'missing');

const handoff = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff';
for (const f of ['SCOUT_STANDING_RULES.md', 'HANDOFF.md', 'Hub_Handoff_Note_Dec17.md', 'ETA_LOG.md']) {
  const fp = path.join(handoff, f);
  if (!fs.existsSync(fp)) { add(`OneDrive ${f}`, false, 'missing'); continue; }
  // attrib flag O = offline (cloud-only placeholder)
  const out = spawnSync('attrib', [fp], { encoding: 'utf8' }).stdout || '';
  const flags = out.slice(0, out.indexOf(fp.slice(0, 3))).toUpperCase();
  const cloudOnly = /O/.test(flags);
  let readable = false;
  try { fs.readFileSync(fp, { encoding: 'utf8' }).slice(0, 10); readable = true; } catch (e) { /* ignore */ }
  add(`OneDrive ${f}`, readable && !cloudOnly, cloudOnly ? 'cloud-only' : readable ? 'local' : 'unreadable');
}

const w = Math.max(...rows.map((r) => r.name.length));
for (const r of rows) console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${r.name.padEnd(w)}  ${r.detail}`);
const bad = rows.filter((r) => !r.ok);
console.log(bad.length ? `\n${bad.length} item(s) missing: ${bad.map((b) => b.name).join(', ')}` : '\nAll checks OK');
process.exit(0);
