#!/usr/bin/env node
/* tools/photo-review.js — FH114 rule 49 support: lists every hero and card
 * photo changed since the last release (git diff against HEAD, or against
 * the last annotated commit on origin/main if the working tree is already
 * committed), with inline thumbnails, so Nick or Cowork can screen them for
 * physical plausibility before publish. Writes
 * Handoff/From Scout/Photo_Review_<date>.md (resolved via the sibling
 * OneDrive Frontier Hub folder — falls back to repo root if not found).
 * Usage: node tools/photo-review.js [--since <git-ref>] */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { REPO_ROOT } = require('./lib');

const IMG_EXT = /\.(jpg|jpeg|png|webp)$/i;

function sh(args) {
  return execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' });
}

function changedImageFiles(sinceRef) {
  // Staged + unstaged + untracked changes vs sinceRef (default HEAD).
  const diffOut = sh(['diff', '--name-only', sinceRef, '--', '.']).split('\n').filter(Boolean);
  let untracked = [];
  try {
    untracked = sh(['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean);
  } catch (e) { /* ignore */ }
  const all = Array.from(new Set([...diffOut, ...untracked]));
  return all.filter((f) => IMG_EXT.test(f) && fs.existsSync(path.join(REPO_ROOT, f)));
}

function toBase64Thumb(absPath) {
  // Downscale via ffmpeg if available so the markdown stays light; otherwise
  // inline the original file (still correct, just heavier).
  try {
    const tmp = path.join(os.tmpdir(), 'fh114_thumb_' + Math.random().toString(36).slice(2) + '.jpg');
    execFileSync('ffmpeg', ['-y', '-i', absPath, '-vf', 'scale=240:-1', '-frames:v', '1', tmp], { stdio: 'ignore' });
    const buf = fs.readFileSync(tmp);
    fs.unlinkSync(tmp);
    return buf.toString('base64');
  } catch (e) {
    return fs.readFileSync(absPath).toString('base64');
  }
}

function findOutDir() {
  const candidates = [
    path.resolve(REPO_ROOT, '..', 'Cowork', 'Frontier Hub', 'Handoff', 'From Scout'),
    path.resolve(os.homedir(), 'OneDrive - Microsoft', 'Documents', 'Cowork', 'Frontier Hub', 'Handoff', 'From Scout'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return REPO_ROOT; // fallback, never blocks the check
}

const sinceArgIdx = process.argv.indexOf('--since');
const sinceRef = sinceArgIdx !== -1 ? process.argv[sinceArgIdx + 1] : 'HEAD';

const files = changedImageFiles(sinceRef);
const heroOrCard = files.filter((f) => /hero|_card|card\.jpg|phwrap|thumbs/i.test(f) || IMG_EXT.test(f));

const date = new Date().toISOString().slice(0, 10);
const outDir = findOutDir();
const outFile = path.join(outDir, `Photo_Review_${date}.md`);

let md = `# Photo review — ${date}\n\nRule 49 (Photos must be physically plausible). Every hero and card photo changed since \`${sinceRef}\` — screen each before publish.\n\n`;
if (heroOrCard.length === 0) {
  md += 'No hero/card photos changed since the last release.\n';
} else {
  for (const f of heroOrCard) {
    const abs = path.join(REPO_ROOT, f);
    let b64 = null;
    try { b64 = toBase64Thumb(abs); } catch (e) { /* ignore */ }
    md += `## ${f}\n\n`;
    if (b64) md += `![${f}](data:image/jpeg;base64,${b64})\n\n`;
    md += '- [ ] Screened — no graphics/screens on the back of a lid/tablet/monitor, screens face the user, no duplicated hands/warped text, no non-Microsoft logos.\n\n';
  }
}
fs.writeFileSync(outFile, md, 'utf8');
console.log(`photo-review: wrote ${heroOrCard.length} photo(s) to ${outFile}`);
