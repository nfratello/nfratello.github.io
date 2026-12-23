#!/usr/bin/env node
/* tools/image-qa-check.js — the Image QA gate's single blocking entry
 * point (Handoff/Image_QA_Gate.md, Scout standing rule 30, FH166d).
 * Wired into check-all.js in place of the three checks it replaces:
 *   - 'hero-poster+chips (FH163)'      -> fh163-hero-check.js
 *   - 'outcome-persona+moments (FH163)' -> fh163-outcome-check.js
 *   - 'fh164-posters+textwrap (FH164)' -> fh164-check.js
 * Their logic is kept (this script runs them, not a rewrite) -- the
 * manifest-driven gate (image_qa_gate.py) ADDS full rule 1/4/5/9/10
 * coverage for the "story-card" slot (every success-story card image on
 * every industry page), which none of the three scripts above covered.
 * Reads next/assets/img/image-manifest.json (one entry per image; see
 * tools/fh166d_build_manifest.js, which (re)generates it).
 *
 * FH167: hero-thumb (video poster) and hero-banner (persona background)
 * slot checks are now FULLY BLOCKING, same as every other slot -- FH166d
 * deferred them because Copilot was still preparing the new hero
 * thumbnails/persona banners this run delivers. fh163-hero-check.js and
 * fh163_image_checks.py were updated this run to register/measure the 9
 * new story-thumb files and the 2 new persona banners (tools/fh167-poster-
 * specs.json), and pass genuinely (0 failures) at 390/1024/1440/1735px
 * with no allowlist entry for any hero thumbnail or hero background,
 * Hospitality included (Hospitality's own hero/poster/page HTML are
 * untouched this run, confirmed byte-identical). */
'use strict';
const path = require('path');
const { execFileSync } = require('child_process');

function run(label, fn) {
  try {
    const out = fn();
    return { label, pass: true, out };
  } catch (e) {
    return { label, pass: false, out: (e.stdout || '').toString() + (e.message || '') };
  }
}

function node(script) {
  return execFileSync('node', [path.join(__dirname, script)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}
function py(script) {
  return execFileSync('python', [path.join(__dirname, script)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function main() {
  const results = [];
  // Blocking: the manifest-driven story-card gate (rules 1/4/5/9/10, this run's scope).
  results.push({ ...run('story-card gate (manifest)', () => py('image_qa_gate.py')), blocking: true });
  // Blocking: site-wide story-card face/mark sweep (same images, independent detector pass).
  results.push({ ...run('story-card sweep (all 10 pages)', () => py('fh166d_story_card_sweep.py')), blocking: true });
  // Blocking (kept, not replaced): the existing outcome persona/moment and
  // composition/textwrap checks -- unrelated to hero-thumb/hero-banner.
  results.push({ ...run('outcome persona+moments (FH163 logic, kept)', () => node('fh163-outcome-check.js')), blocking: true });
  results.push({ ...run('posters+textwrap (FH164/165 logic, kept)', () => node('fh164-check.js')), blocking: true });
  // FH167: hero-thumb poster + hero-banner persona checks are now blocking,
  // same as every other slot (no allowlist).
  results.push({ ...run('hero-thumb poster (FH163 logic, FH167: new thumbnails, now blocking)', () => node('fh163-hero-check.js')), blocking: true });

  console.log('=== Image QA gate (tools/image-qa-check.js) ===');
  let hardFail = false;
  for (const r of results) {
    const tag = r.pass ? 'PASS' : 'FAIL';
    console.log(`\n--- ${r.label}: ${tag} ---`);
    console.log(r.out.trim().split('\n').slice(-6).join('\n'));
    if (!r.pass && r.blocking) hardFail = true;
  }
  console.log(`\nImage QA gate: ${hardFail ? 'FAIL' : 'PASS'} (every slot blocking, no allowlist).`);
  process.exit(hardFail ? 1 : 0);
}
main();
