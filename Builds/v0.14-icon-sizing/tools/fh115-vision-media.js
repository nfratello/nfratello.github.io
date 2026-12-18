#!/usr/bin/env node
/* tools/fh115-vision-media.js — FH115 step 3 (media): build the Vision film
 * card's 16:9 real-scene poster and 10-12s muted preview loop for each
 * industry that has an existing full film. Cuts a 15s-26s window (verified
 * real-scene, past the title card) from the existing
 * `<Industry>_Industry_Film_v1*.mp4`, scales to 960px wide, strips audio, and
 * encodes H.264 under 2MB. Captions are already burned into the source
 * footage (verified by frame inspection), so the cut carries them through —
 * no second subtitle layer is rendered (an earlier attempt to re-burn from
 * the .vtt produced a visible double/ghosted caption). Also grabs a poster
 * frame from inside the window.
 * Output (FH97 naming, no "Contoso"):
 *   <Industry>/<Industry>_Vision_Preview.mp4
 *   <Industry>/<Industry>_Vision_Poster.jpg
 * Requires ffmpeg/ffprobe on PATH. Usage: node tools/fh115-vision-media.js [--write] [Industry ...]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { REPO_ROOT } = require('./lib');

const HUB = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub');
const FILMED = ['Hospitality', 'AEC', 'Manufacturing', 'Retail', 'Health', 'FinancialServices',
  'Energy', 'HighTech', 'ProfessionalServices', 'Telecom'];

const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const only = args.filter((a) => a !== '--write');
const industries = only.length ? only : FILMED;

const WIN_START = 15; // seconds — past every industry's title card (verified)
const WIN_DUR = 11; // seconds — within the 10-12s spec
const POSTER_AT = 18; // seconds — a real-scene frame inside the window

function processIndustry(industry) {
  const dir = path.join(HUB, industry);
  const mp4 = fs.readdirSync(dir).find((f) => /_Industry_Film.*\.mp4$/i.test(f));
  if (!mp4) { console.log(`${industry}: SKIP (no industry film mp4 found)`); return; }
  const srcMp4 = path.join(dir, mp4);
  const outPreview = path.join(dir, `${industry}_Vision_Preview.mp4`);
  const outPoster = path.join(dir, `${industry}_Vision_Poster.jpg`);

  if (!WRITE) {
    console.log(`${industry}: DRY (would cut ${WIN_START}-${WIN_START + WIN_DUR}s from ${mp4}; source already has burned-in captions)`);
    return;
  }

  // Poster: one real-scene frame inside the window, 960px wide (16:9 source).
  execFileSync('ffmpeg', ['-y', '-ss', String(POSTER_AT), '-i', srcMp4,
    '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '3', outPoster], { stdio: 'pipe' });

  // Preview: 11s muted H.264 loop, 960px wide, no audio. The source film
  // already has its captions burned into the footage (verified by frame
  // inspection), so a plain cut carries them through without re-rendering a
  // second (ghosting) subtitle layer on top.
  execFileSync('ffmpeg', ['-y', '-ss', String(WIN_START), '-t', String(WIN_DUR), '-i', srcMp4,
    '-vf', 'scale=960:-2', '-an', '-c:v', 'libx264', '-profile:v', 'main', '-preset', 'slow',
    '-crf', '20', '-maxrate', '2800k', '-bufsize', '3000k', '-movflags', '+faststart', outPreview],
    { stdio: 'pipe' });

  const size = fs.statSync(outPreview).size;
  const kb = (size / 1024).toFixed(0);
  const under2mb = size < 2 * 1024 * 1024;
  console.log(`${industry}: WROTE ${outPreview} (${kb} KB, ${under2mb ? 'OK under 2MB' : 'FAIL over 2MB'}) + ${path.basename(outPoster)}`);
}

for (const ind of industries) processIndustry(ind);
