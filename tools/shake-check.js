#!/usr/bin/env node
/* tools/shake-check.js — FH139 + FH152. Samples 3 evenly-spaced windows
 * per video (25%/50%/75% of duration, well clear of the 0.8s crossfades
 * at scene boundaries used by tools/rebuild_outcome_film.py) and fails if
 * background jitter exceeds 0.15px (measured by tools/measure-jitter.py,
 * phase-correlation residual). FH139 (Dec 15) only scanned Outcomes/*.mp4
 * folders; FH152 (Dec 18, URGENT) found the live Manufacturing industry
 * film still shaking because the Vision/Industry films were never in
 * scope at all. Now scans every *.mp4 under Intelligent_Business_Process_Hub/
 * and next/ (the whole Hub's video footprint, live and preview) — no
 * per-folder-name allowlist to maintain, so a new video of any kind is
 * covered automatically. (assets/skills/*.mp4 are a separate, unrelated
 * screen-recording demo library for the Dynamics 365 Skills page, not
 * part of the Hub's filmed-scene pipeline this check and rebuild method
 * target — out of scope per FH152's own "Live pages and next/" line.)
 *
 * FH143: skips re-measuring a video whose file signature (size+mtime)
 * matches the last time it PASSED (cached in qa/.shake-cache.json) — a
 * rebuild always changes the file's mtime/size, so this only skips videos
 * that are genuinely unchanged since their last clean run. Remaining
 * videos are measured with up to 4 running at once — using the async
 * execFile (not execFileSync): the sync form blocks Node's single-threaded
 * event loop for the whole ffprobe/python call, which silently serializes
 * every "concurrent" video one after another regardless of the pool size.
 * The async form actually overlaps them. */
'use strict';
const { execFile } = require('child_process');
const util = require('util');
const execFileP = util.promisify(execFile);
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, fileSignature, loadCache, saveCache, runPool } = require('./lib');

const ROOT = path.join(__dirname, '..');
const THRESHOLD_PX = 0.15;
const HUB = path.join(ROOT, 'Intelligent_Business_Process_Hub');
const NEXT = path.join(ROOT, 'next');
const CACHE_PATH = path.join(ROOT, 'qa', '.shake-cache.json');
// Each video now runs its 3 windows concurrently too (see measureVideo),
// so this caps at CONCURRENCY*3 simultaneous python processes — kept at 3
// (9 at once) rather than the original 4 to avoid over-subscribing a
// shared, non-dedicated machine.
const CONCURRENCY = 3;

function findAllVideos(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findAllVideos(full));
    } else if (entry.isFile() && entry.name.endsWith('.mp4')) {
      results.push(full);
    }
  }
  return results;
}

async function probeDuration(file) {
  const { stdout } = await execFileP('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of',
    'default=noprint_wrappers=1:nokey=1', file,
  ], { encoding: 'utf8' });
  return parseFloat(stdout.trim());
}

async function measureVideo(abs) {
  const label = path.relative(ROOT, abs).replace(/\\/g, '/');
  let duration;
  try {
    duration = await probeDuration(abs);
  } catch (e) {
    return { label, pass: false, lines: [`FAIL  ${label}: could not probe duration (${e.message})`] };
  }
  const windows = [0.25, 0.5, 0.75].map((f) => Math.max(1, Math.round(duration * f)));
  // The 3 windows of one video are independent too — run them concurrently
  // rather than one at a time, same reasoning as the pool across videos.
  const results = await Promise.all(windows.map(async (start) => {
    try {
      const { stdout } = await execFileP('python', [
        path.join(__dirname, 'measure-jitter.py'),
        abs, '--start', String(start), '--duration', '1.5', '--fps', '15',
      ], { encoding: 'utf8', maxBuffer: 1024 * 1024 * 16 });
      const result = JSON.parse(stdout);
      const jitter = result.jitter_px;
      const ok = typeof jitter === 'number' && jitter <= THRESHOLD_PX;
      return { ok, line: `${ok ? 'PASS' : 'FAIL'}  ${label} @${start}s: jitter=${jitter}px (threshold ${THRESHOLD_PX}px)` };
    } catch (e) {
      return { ok: false, line: `FAIL  ${label} @${start}s: could not measure (${e.message})` };
    }
  }));
  return { label, pass: results.every((r) => r.ok), lines: results.map((r) => r.line) };
}

async function main() {
  const videos = [...findAllVideos(HUB), ...findAllVideos(NEXT)].sort();
  const cache = loadCache(CACHE_PATH);
  const toMeasure = [];
  const cached = [];
  for (const abs of videos) {
    const sig = fileSignature(abs);
    const rel = path.relative(REPO_ROOT, abs);
    const entry = cache[rel];
    if (entry && entry.sig === sig && entry.pass) {
      cached.push({ label: path.relative(ROOT, abs).replace(/\\/g, '/'), rel, sig });
    } else {
      toMeasure.push({ abs, rel, sig });
    }
  }

  const measured = await runPool(toMeasure, CONCURRENCY, async ({ abs }) => measureVideo(abs));

  let anyFail = false;
  for (const c of cached) console.log(`PASS  ${c.label} (cached, unchanged since last clean run)`);
  for (let i = 0; i < measured.length; i++) {
    const m = measured[i];
    const { rel, sig } = toMeasure[i];
    for (const line of m.lines) console.log(line);
    cache[rel] = { sig, pass: m.pass };
    if (!m.pass) anyFail = true;
  }
  saveCache(CACHE_PATH, cache);

  console.log(anyFail ? 'SHAKE CHECK: FAIL' : `SHAKE CHECK: PASS (${videos.length} videos, ${cached.length} cached/unchanged, ${toMeasure.length} measured)`);
  process.exit(anyFail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });

