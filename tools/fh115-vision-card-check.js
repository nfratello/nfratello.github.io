#!/usr/bin/env node
/* tools/fh115-vision-card-check.js — design-standards rule 51 (FH115):
 * for every industry with a film section, fails if the Vision film card is
 * missing its poster, is missing/oversize/has audio on its preview clip, or
 * if the reduced-motion/Save-Data autoplay guard isn't present in the
 * shared vision-card.js. Industries with no film (Education, Government,
 * Mobility) are skipped — they keep their existing (film-less) card as-is
 * per FH115 and have no preview to check. Requires ffprobe on PATH. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { REPO_ROOT } = require('./lib');

const HUB = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub');
const FILMED = ['Hospitality', 'AEC', 'Manufacturing', 'Retail', 'Health', 'FinancialServices',
  'Energy', 'HighTech', 'ProfessionalServices', 'Telecom'];
const MAX_BYTES = 2 * 1024 * 1024;

let ffprobeOk = true;
try { execFileSync('ffprobe', ['-version'], { stdio: 'ignore' }); } catch (e) { ffprobeOk = false; }

const visionJs = path.join(REPO_ROOT, 'assets', 'js', 'vision-card.js');
const visionJsSrc = fs.existsSync(visionJs) ? fs.readFileSync(visionJs, 'utf8') : '';
const hasReducedMotionGuard = /prefers-reduced-motion/.test(visionJsSrc) && /allowAutoplay/.test(visionJsSrc);
const hasSaveDataGuard = /saveData/.test(visionJsSrc);

const failures = [];
if (!fs.existsSync(visionJs)) failures.push('assets/js/vision-card.js is missing');
if (!hasReducedMotionGuard) failures.push('vision-card.js: no prefers-reduced-motion autoplay guard found');
if (!hasSaveDataGuard) failures.push('vision-card.js: no Save-Data autoplay guard found');

for (const industry of FILMED) {
  const dir = path.join(HUB, industry);
  const page = path.join(dir, 'index.html');
  const poster = path.join(dir, `${industry}_Vision_Poster.jpg`);
  const preview = path.join(dir, `${industry}_Vision_Preview.mp4`);

  if (!fs.existsSync(page)) { failures.push(`${industry}: index.html missing`); continue; }
  const content = fs.readFileSync(page, 'utf8');
  if (!/class="vwframe"/.test(content)) { failures.push(`${industry}: no .vwframe Vision card found`); continue; }
  if (!/class="vwpreview"/.test(content) || !/class="vwpreview"[^>]*preload="none"/.test(content)) {
    failures.push(`${industry}: preview <video> missing or not preload="none"`);
  }

  if (!fs.existsSync(poster)) { failures.push(`${industry}: poster missing (${path.basename(poster)})`); }
  if (!fs.existsSync(preview)) { failures.push(`${industry}: preview clip missing (${path.basename(preview)})`); continue; }

  const size = fs.statSync(preview).size;
  if (size >= MAX_BYTES) {
    failures.push(`${industry}: preview is ${(size / 1024 / 1024).toFixed(2)}MB, must be under 2MB`);
  }

  if (ffprobeOk) {
    try {
      const streams = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type',
        '-of', 'csv=p=0', preview], { encoding: 'utf8' }).trim().split(/\r?\n/);
      if (streams.includes('audio')) failures.push(`${industry}: preview clip has an audio stream (must be video-only)`);
    } catch (e) {
      failures.push(`${industry}: ffprobe failed on preview clip (${e.message})`);
    }
  }
}

if (!ffprobeOk) {
  console.log('SKIP (partial): ffprobe not found on PATH — audio-stream check skipped, other checks still ran.');
}

if (failures.length === 0) {
  console.log(`PASS: ${FILMED.length} filmed industr${FILMED.length === 1 ? 'y' : 'ies'} — Vision card poster/preview/guards all OK.`);
  process.exit(0);
} else {
  console.log('FAIL: Vision film card issue(s):');
  for (const f of failures) console.log(`  ${f}`);
  process.exit(1);
}
