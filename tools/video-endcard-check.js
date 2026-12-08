#!/usr/bin/env node
/* tools/video-endcard-check.js — FH114: fails if any .mp4 under
 * Intelligent_Business_Process_Hub does not end on the official Brand
 * Central end card (black BG card + fading-in aka.ms link). Grabs the
 * last ~1s frame, scales to 480px wide, crops the bottom 20% (the
 * fading-in link line differs per folder so it's excluded from the
 * compare), and diffs it against tools/End_Card_Reference_Frame.png with
 * ffmpeg's blend=difference + signalstats (YAVG mean abs diff on a
 * 0-255 grayscale scale). Threshold 8, same as the FH114 audit.
 * Requires ffmpeg on PATH. Usage: node tools/video-endcard-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { REPO_ROOT } = require('./lib');

const HUB_DIR = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub');
const REF_FRAME = path.join(__dirname, 'End_Card_Reference_Frame.png');
const THRESHOLD = 8;

function listMp4s(dir) {
  const out = [];
  (function walk(d) {
    if (!fs.existsSync(d)) return;
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      // FH115: *_Vision_Preview.mp4 files are short muted loops cut from a
      // real-scene window of the full film (not the full film itself), so
      // by design they do not end on the official end card. Exclude them
      // from this check, which targets the full `_Industry_Film_v*.mp4`s.
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.mp4') &&
        !entry.name.toLowerCase().endsWith('_vision_preview.mp4')) out.push(full);
    }
  })(dir);
  return out;
}

function endCardDiff(videoPath) {
  const filter =
    '[0:v]scale=480:-1,crop=iw:ih*0.8:0:0[a];' +
    '[1:v]scale=480:-1,crop=iw:ih*0.8:0:0[b];' +
    '[a][b]blend=all_mode=difference,format=gray,signalstats,metadata=print';
  const res = spawnSync(
    'ffmpeg',
    ['-y', '-sseof', '-1.0', '-i', videoPath, '-loop', '1', '-i', REF_FRAME,
      '-frames:v', '1', '-filter_complex', filter, '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  const out = (res.stdout || '') + (res.stderr || '');
  const m = /lavfi\.signalstats\.YAVG=([\d.]+)/.exec(out);
  return m ? parseFloat(m[1]) : null;
}

if (!fs.existsSync(REF_FRAME)) {
  console.log('SKIP: tools/End_Card_Reference_Frame.png missing — cannot check end cards');
  process.exit(0);
}

let ffmpegOk = true;
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
} catch (e) {
  ffmpegOk = false;
}
if (!ffmpegOk) {
  console.log('SKIP: ffmpeg not found on PATH — cannot check end cards');
  process.exit(0);
}

const videos = listMp4s(HUB_DIR);
const missing = [];
for (const v of videos) {
  const diff = endCardDiff(v);
  if (diff === null || diff >= THRESHOLD) {
    missing.push({ file: path.relative(REPO_ROOT, v), diff });
  }
}

if (missing.length === 0) {
  console.log(`video-endcard: PASS — ${videos.length} videos checked, 0 missing the end card`);
  process.exit(0);
} else {
  console.log(`video-endcard: FAIL — ${missing.length} of ${videos.length} videos missing the official end card:`);
  for (const m of missing) console.log(`  ${m.file} (diff=${m.diff === null ? 'n/a' : m.diff.toFixed(2)})`);
  process.exit(1);
}
