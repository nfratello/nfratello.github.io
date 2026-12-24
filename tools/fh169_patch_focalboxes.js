#!/usr/bin/env node
/* tools/fh169_patch_focalboxes.js — FH169 item 7 (rebuild of lost FH168
 * item 7): patch the 22 story-card manifest entries that have no measured
 * focalBox with the by-eye values already recorded (but never applied) in
 * tools/fh166d_build_manifest.js's STORY_CARDS table. This is an additive
 * patch to the live next/assets/img/image-manifest.json (merge by `file`,
 * only fills a missing focalBox/faceBoxes/focalBoxSource/notes) -- it does
 * NOT regenerate the whole manifest, which would drop the 11 FH167
 * hero-thumb/hero-banner entries fh166d_build_manifest.js's own
 * buildInherited() doesn't know about (confirmed by a reverted dry run
 * this session: a full rebuild dropped professionalservices-story-thumb.jpg
 * and the other 10 FH167 entries entirely).
 * Usage: node tools/fh169_patch_focalboxes.js */
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..');
const MANIFEST_PATH = path.join(REPO, 'next', 'assets', 'img', 'image-manifest.json');

// Same by-eye values as tools/fh166d_build_manifest.js STORY_CARDS, for only
// the files whose focalBox is missing from the live manifest (FH168 item 7).
const PATCH = {
  'hospitality-ss-hero-photo.jpg': { focalBox: [0.05, 0.08, 0.9, 0.5], faceBoxes: [], notes: 'wide aircraft shot, no face' },
  'hospitality-ss-card1-photo.webp': { focalBox: [0.2, 0.0, 0.6, 1.0], faceBoxes: [], notes: 'mountain-village establishing shot, no face' },
  'hospitality-ss-card2-photo.jpg': { focalBox: [0.0, 0.05, 1.0, 0.9], faceBoxes: [], notes: 'hotel room, no face' },
  'manufacturing-ss-hero-photo.webp': { focalBox: [0.0, 0.25, 1.0, 0.65], faceBoxes: [[0.22, 0.42, 0.06, 0.18], [0.5, 0.45, 0.05, 0.16]], notes: 'two kayakers, backs to camera, faces not frontal/cut' },
  'manufacturing-ss-card1-photo.webp': { focalBox: [0.03, 0.15, 0.45, 0.65], faceBoxes: [], notes: 'logo/product collage, no face' },
  'manufacturing-ss-card2-photo.webp': { focalBox: [0.1, 0.0, 0.8, 1.0], faceBoxes: [], notes: 'aerial building shot, no face' },
  'hightech-ss-card1-photo.webp': { focalBox: [0.25, 0.0, 0.4, 1.0], faceBoxes: [[0.33, 0.05, 0.14, 0.4]] },
  'hightech-ss-card2-photo.webp': { focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [], notes: 'abstract brand graphic, no face/logo at edge' },
  'telecom-ss-hero-photo.webp': { focalBox: [0.5, 0.05, 0.45, 0.9], faceBoxes: [[0.57, 0.15, 0.1, 0.35], [0.68, 0.2, 0.12, 0.45]] },
  'telecom-ss-card1-photo.webp': { focalBox: [0.28, 0.0, 0.5, 1.0], faceBoxes: [], notes: 'building + mobilezone wordmark, whole' },
  'telecom-ss-card2-photo.webp': { focalBox: [0.38, 0.0, 0.32, 1.0], faceBoxes: [[0.5, 0.08, 0.1, 0.3]] },
  'health-ss-hero-photo.webp': { focalBox: [0.2, 0.0, 0.6, 1.0], faceBoxes: [[0.24, 0.03, 0.12, 0.35], [0.45, 0.0, 0.12, 0.38], [0.6, 0.35, 0.09, 0.3], [0.68, 0.3, 0.12, 0.4]], notes: 'family of 4, every head whole with headroom' },
  'health-ss-card1-photo.webp': { focalBox: [0.22, 0.25, 0.55, 0.45], faceBoxes: [], notes: 'building sign, whole' },
  'health-ss-card2-photo.webp': { focalBox: [0.2, 0.25, 0.5, 0.45], faceBoxes: [], notes: 'flag/logo, whole' },
  'financialservices-ss-hero-photo.webp': { focalBox: [0.3, 0.1, 0.42, 0.85], faceBoxes: [[0.35, 0.15, 0.12, 0.4], [0.55, 0.1, 0.12, 0.45]], notes: 'reference "good crop" per FH166d\'s own prompt -- untouched' },
  'retail-ss-card1-photo.webp': { focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [], notes: 'quilted-backpack product wall (Vera Bradley); top/bottom edge text-heuristic flags are the shelf\'s own repeating pattern, visually confirmed not text -- documented in fh166d_story_card_sweep.py KNOWN_TEXT_FALSE_POSITIVES, not a PASS(intent) label (rule 29/FH169 item 7)' },
  'professionalservices-ss-hero-photo.webp': { focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [], notes: 'crowd photo + world map + logo lockup, whole' },
  'professionalservices-ss-card1-photo.webp': { focalBox: [0.28, 0.25, 0.4, 0.45], faceBoxes: [], notes: 'lobby sign, whole' },
  'professionalservices-ss-card2-photo.webp': { focalBox: [0.25, 0.0, 0.55, 1.0], faceBoxes: [[0.35, 0.05, 0.12, 0.6], [0.63, 0.1, 0.1, 0.45], [0.78, 0.12, 0.1, 0.45]] },
  'education-ss-hero-photo.webp': { focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [[0.1, 0.05, 0.1, 0.4]] },
  'education-ss-card1-photo.webp': { focalBox: [0.4, 0.0, 0.5, 1.0], faceBoxes: [[0.55, 0.05, 0.14, 0.45]] },
  'education-ss-card2-photo.webp': { focalBox: [0.3, 0.0, 0.4, 1.0], faceBoxes: [[0.4, 0.0, 0.14, 0.35]] },
};

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
let patched = 0;
const stillMissing = [];
for (const entry of manifest.images) {
  if (entry.slot !== 'story-card') continue;
  if (entry.focalBox) continue;
  const p = PATCH[entry.file];
  if (!p) { stillMissing.push(entry.file); continue; }
  entry.focalBox = p.focalBox;
  entry.faceBoxes = p.faceBoxes;
  entry.focalBoxSource = 'reviewed-fh166d (by-eye values from tools/fh166d_build_manifest.js STORY_CARDS, applied FH169 -- recorded at build time but never merged into the live manifest)';
  if (p.notes) entry.notes = p.notes;
  patched++;
}

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 1) + '\n');
console.log(`Patched ${patched} story-card entries with a measured focalBox.`);
if (stillMissing.length) console.log('Still missing (no PATCH entry found):', stillMissing.join(', '));
