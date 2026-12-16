#!/usr/bin/env node
/* tools/shake-check.js — FH139. Samples 3 evenly-spaced windows per outcome
 * video (25%/50%/75% of duration, well clear of the 0.8s crossfades at
 * scene boundaries used by tools/rebuild_outcome_film.py) and fails if
 * background jitter exceeds 0.15px (measured by tools/measure-jitter.py,
 * phase-correlation residual). Scans every *.mp4 under an Outcomes/
 * folder, so new/rebuilt outcome videos are covered automatically — no
 * per-video hand-picked windows to maintain. Usage: node tools/shake-check.js */
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const THRESHOLD_PX = 0.15;
const HUB = path.join(ROOT, 'Intelligent_Business_Process_Hub');

function findOutcomeVideos(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findOutcomeVideos(full));
    } else if (entry.isFile() && entry.name.endsWith('.mp4') && path.basename(dir) === 'Outcomes') {
      results.push(full);
    }
  }
  return results;
}

function probeDuration(file) {
  const out = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of',
    'default=noprint_wrappers=1:nokey=1', file,
  ], { encoding: 'utf8' });
  return parseFloat(out.trim());
}

const videos = findOutcomeVideos(HUB).sort();
let anyFail = false;
for (const abs of videos) {
  const label = path.relative(HUB, abs);
  let duration;
  try {
    duration = probeDuration(abs);
  } catch (e) {
    console.log(`FAIL  ${label}: could not probe duration (${e.message})`);
    anyFail = true;
    continue;
  }
  const windows = [0.25, 0.5, 0.75].map((f) => Math.max(1, Math.round(duration * f)));
  for (const start of windows) {
    let result;
    try {
      const out = execFileSync('python', [
        path.join(__dirname, 'measure-jitter.py'),
        abs,
        '--start', String(start),
        '--duration', '1.5',
        '--fps', '15',
      ], { encoding: 'utf8' });
      result = JSON.parse(out);
    } catch (e) {
      console.log(`FAIL  ${label} @${start}s: could not measure (${e.message})`);
      anyFail = true;
      continue;
    }
    const jitter = result.jitter_px;
    const pass = typeof jitter === 'number' && jitter <= THRESHOLD_PX;
    if (!pass) anyFail = true;
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${label} @${start}s: jitter=${jitter}px (threshold ${THRESHOLD_PX}px)`);
  }
}

console.log(anyFail ? 'SHAKE CHECK: FAIL' : `SHAKE CHECK: PASS (${videos.length} videos)`);
process.exit(anyFail ? 1 : 0);

