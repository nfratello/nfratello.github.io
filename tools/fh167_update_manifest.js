// tools/fh167_update_manifest.js — FH167 item 4: update next/assets/img/
// image-manifest.json for the 11 new images (9 hero-thumb + 2 hero-banner):
// remove the 9 stale "hero-thumb" placeholder entries (the old <industry>-
// hero-poster.jpg files, now superseded), remove the 2 stale "hero-banner"
// placeholder entries that never matched the real live file for Energy/
// ProfessionalServices (energy-hero-wide.png / energy-hero.png /
// professionalservices-hero-wide.png / professionalservices-hero.png --
// none of these .png files were ever referenced by any live page; the real
// live files were -hero-isaac.jpg / -hero-ingrid.jpg, now replaced by the
// new -persona-hero.jpg files), and add the 11 new, fully-measured entries.
// Run once; writes the file back with the same JSON.stringify(_, null, 1)
// formatting the existing file already uses (confirmed: 1-space indent).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REPO = path.join(__dirname, '..');
const IMG = path.join(REPO, 'next', 'assets', 'img');
const MANIFEST_PATH = path.join(REPO, 'next', 'assets', 'img', 'image-manifest.json');
const SPECS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh167-poster-specs.json'), 'utf8'));

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(IMG, file))).digest('hex');
}

const OLD_HERO_THUMB_REMOVE = [
  'education-hero-poster.jpg', 'energy-hero-poster.jpg', 'financialservices-hero-poster.jpg',
  'health-hero-poster.jpg', 'hightech-hero-poster.jpg', 'manufacturing-hero-poster.jpg',
  'professionalservices-hero-poster.jpg', 'retail-hero-poster.jpg', 'telecom-hero-poster.jpg',
];
const STALE_HERO_BANNER_REMOVE = [
  // Never matched any live page (live pages used -hero-isaac.jpg / -hero-ingrid.jpg,
  // now replaced below by the new -persona-hero.jpg files).
  'energy-hero-wide.png', 'energy-hero.png',
  'professionalservices-hero-wide.png', 'professionalservices-hero.png',
];

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const before = manifest.images.length;
manifest.images = manifest.images.filter(
  (im) => !OLD_HERO_THUMB_REMOVE.includes(im.file) && !STALE_HERO_BANNER_REMOVE.includes(im.file)
);
const removed = before - manifest.images.length;

const newEntries = [];
for (const [file, spec] of Object.entries(SPECS)) {
  newEntries.push({
    file,
    pages: [spec.page],
    slot: spec.slot,
    objectPosition: spec.objectPosition,
    focalBox: spec.face,
    faceBoxes: spec.faces || [spec.face],
    focalBoxSource: 'fh167-poster-specs.json (tools/fh167_compute_specs.py: Haar face detection + manual curation, visually verified via tools/fh167_contact_sheet.py)',
    source: spec.source,
    approvedBy: 'Nick, Dec 22 2026',
    sha256: sha256(file),
    notes:
      spec.slot === 'hero-thumb'
        ? 'FH167: Hospitality-model two-person story-moment hero video thumbnail, replaces the old single-persona-closeup/wide-establishing-shot poster'
        : 'FH167: new Hospitality-model generated persona hero background photo, replaces the pre-FH167 banner photo',
  });
}
manifest.images.push(...newEntries);

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 1) + '\n');
console.log(`Removed ${removed} stale entries (${OLD_HERO_THUMB_REMOVE.length} old hero-thumb + ${STALE_HERO_BANNER_REMOVE.length} stale hero-banner placeholders).`);
console.log(`Added ${newEntries.length} new entries.`);
console.log(`Total images in manifest: ${manifest.images.length} (was ${before}).`);
