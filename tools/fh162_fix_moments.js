#!/usr/bin/env node
/* FH162 item 3 best-effort: for every outcome whose data file still repeats
 * one photo across all 5 "day in five moments" cards, extract 5 distinct,
 * evenly-spaced REAL frames from that SAME outcome's own short film
 * (ffmpeg -ss + crop, never padded/stretched/blurred), save them as new
 * persona stills, and rewrite the data file's moments[].photo fields to
 * point at the 5 distinct files. Then the caller re-runs
 * tools/fh150-gen/build.js per industry to regenerate the HTML.
 * Crop window matches the one Scout verified by eye on the Energy hero
 * film (no caption/UI card bleed): right ~50% of the 1920-wide frame,
 * full height minus the bottom caption band. Only a SAMPLE of outputs
 * were individually eyeballed given time -- see Scout_Report_FH162.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO = path.join(__dirname, '..');
const NEXTJS = fs.readFileSync(path.join(REPO, 'next', 'next.js'), 'utf8');
const FILMS = {};
for (const m of NEXTJS.matchAll(/(\w+): \{\s*src: '([^']+)'/g)) FILMS[m[1]] = m[2];

const DATA_DIR = path.join(REPO, 'tools', 'fh150-gen', 'data');
const IMG = path.join(REPO, 'next', 'assets', 'img');
const FRAC = [0.25, 0.42, 0.58, 0.75, 0.90];
const CROP = 'crop=880:860:1000:0'; // w:h:x:y -- pushed right/narrower to clear both the left data-card AND large centred title text seen on a first pass

function duration(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return parseFloat(out);
}

function extractFrame(file, ts, outPath) {
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(ts), '-i', file, '-vf', CROP, '-frames:v', '1', outPath]);
}

const industries = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.js')).map((f) => f.replace(/\.js$/, ''));
const report = [];
for (const slug of industries) {
  const dataPath = path.join(DATA_DIR, slug + '.js');
  let src = fs.readFileSync(dataPath, 'utf8');
  const data = require(dataPath);
  let changed = false;
  data.outcomes.forEach((o, i) => {
    const n = i + 1;
    const filmKey = `${data.folderName.toLowerCase()}_outcome${n}`;
    const filmRel = FILMS[filmKey];
    if (!filmRel) { report.push([slug, o.slug, 'NO FILM KEY -- left as-is']); return; }
    const filmAbs = path.join(REPO, filmRel.replace(/^\//, '').replace(/\//g, path.sep));
    if (!fs.existsSync(filmAbs)) { report.push([slug, o.slug, 'FILM FILE MISSING -- left as-is']); return; }
    const existingPhotos = new Set(o.moments.map((m) => m.photo));
    if (existingPhotos.size > 1) { report.push([slug, o.slug, 'already distinct -- skipped']); return; }
    const dur = duration(filmAbs);
    const newNames = [];
    FRAC.forEach((f, idx) => {
      const ts = (dur * f).toFixed(2);
      const outName = `${slug}-${o.slug}-moment${idx + 1}.jpg`;
      const outPath = path.join(IMG, outName);
      extractFrame(filmAbs, ts, outPath);
      newNames.push(outName);
    });
    // rewrite this outcome's 5 moments[].photo values in the source text, in order
    const outcomeBlockRe = new RegExp(`(slug: '${o.slug}'[\\s\\S]*?moments: \\[)([\\s\\S]*?)(\\],)`);
    const blockMatch = src.match(outcomeBlockRe);
    if (!blockMatch) { report.push([slug, o.slug, 'could not locate moments block in source -- left as-is']); return; }
    let momentsText = blockMatch[2];
    let k = 0;
    momentsText = momentsText.replace(/photo: '[^']+'/g, () => `photo: '${newNames[k++]}'`);
    src = src.slice(0, blockMatch.index) + blockMatch[1] + momentsText + blockMatch[3] + src.slice(blockMatch.index + blockMatch[0].length);
    changed = true;
    report.push([slug, o.slug, `5 distinct frames from ${path.basename(filmAbs)} @ ${FRAC.map((f) => (dur * f).toFixed(1)).join(',')}s`]);
  });
  if (changed) fs.writeFileSync(dataPath, src);
}
console.log(report.map((r) => r.join(' | ')).join('\n'));
console.log(`\n${report.filter((r) => r[2].startsWith('5 distinct')).length} outcome(s) updated.`);
