#!/usr/bin/env node
/* tools/fh166d_build_manifest.js — builds next/assets/img/image-manifest.json,
 * the Image QA gate manifest (standing rule 30, Handoff/Image_QA_Gate.md).
 *
 * Full detail (object-position, focal box set by Scout looking at the
 * image, face boxes, source) for every success-story card image (hero +
 * 2 cards x 10 industries = 30 images) -- these are the images this run's
 * prompt is gating and every one was reviewed this run (7 re-cropped in
 * part 1, 1 re-cropped in part 2 for the site-wide sweep, 22 reviewed and
 * already passing).
 *
 * Lighter, inherited entries for the other slots named in the gate file
 * (hero-banner/persona, hero-thumb/poster, moment, outcome-banner,
 * avatar/role-circle, demo-poster) -- these were not touched by this
 * run's content changes, so their focal/face box data is pulled from the
 * existing, already-measured registries (fh163-poster-specs.json,
 * fh160-face-boxes.json) rather than re-reviewed by eye; each such entry
 * is marked focalBoxSource:"inherited" so image-qa-check.js and future
 * runs know a by-eye re-check is still owed before claiming full gate
 * coverage for that slot. hero-thumb/hero-banner failures are reported,
 * not fixed, this run (Copilot is preparing replacements for FH167 per
 * this run's own instructions).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const IMG = path.join(REPO, 'next', 'assets', 'img');

// ---- Story-card images: full manifest detail, reviewed by eye this run ----
// focalBox / faceBoxes are fractions [x,y,w,h] of the SOURCE file (post
// FH166d re-crop where this run replaced the file). object-position is
// the real CSS value used (all default 50%/50% except HighTech's hero).
const STORY_CARDS = [
  // --- Hospitality (unchanged, reviewed, all pass) ---
  { file: 'hospitality-ss-hero-photo.jpg', pages: ['Hospitality'], slot: 'story-card', box: 'hero', focalBox: [0.05, 0.08, 0.9, 0.5], faceBoxes: [], source: 'Microsoft customer story: Air India (travel)', notes: 'wide aircraft shot, no face' },
  { file: 'hospitality-ss-card1-photo.webp', pages: ['Hospitality'], slot: 'story-card', box: 'card', focalBox: [0.2, 0.0, 0.6, 1.0], faceBoxes: [], source: 'Microsoft customer story: SNO Hotels (Spain)', notes: 'mountain-village establishing shot, no face' },
  { file: 'hospitality-ss-card2-photo.jpg', pages: ['Hospitality'], slot: 'story-card', box: 'card', focalBox: [0.0, 0.05, 1.0, 0.9], faceBoxes: [], source: 'Microsoft customer story: Whitbread / Premier Inn', notes: 'hotel room, no face' },
  // --- Manufacturing (unchanged, reviewed, all pass) ---
  { file: 'manufacturing-ss-hero-photo.webp', pages: ['Manufacturing'], slot: 'story-card', box: 'hero', focalBox: [0.0, 0.25, 1.0, 0.65], faceBoxes: [[0.22, 0.42, 0.06, 0.18], [0.5, 0.45, 0.05, 0.16]], source: 'Microsoft customer story: Lifetime Products (consumer products)', notes: 'two kayakers, backs to camera, faces not frontal/cut' },
  { file: 'manufacturing-ss-card1-photo.webp', pages: ['Manufacturing'], slot: 'story-card', box: 'card', focalBox: [0.03, 0.15, 0.45, 0.65], faceBoxes: [], source: 'Microsoft customer story: Pamarco (manufacturing)', notes: 'logo/product collage, no face' },
  { file: 'manufacturing-ss-card2-photo.webp', pages: ['Manufacturing'], slot: 'story-card', box: 'card', focalBox: [0.1, 0.0, 0.8, 1.0], faceBoxes: [], source: 'Microsoft customer story: Siemens Smart Infrastructure', notes: 'aerial building shot, no face' },
  // --- HighTech (hero re-cropped FH166d part 2) ---
  { file: 'hightech-ss-hero-photo.webp', pages: ['HighTech'], slot: 'story-card', box: 'hero', objectPosition: '56% 50%', focalBox: [0.3, 0.0, 0.45, 1.0], faceBoxes: [[0.33, 0.1, 0.1, 0.3], [0.63, 0.05, 0.1, 0.32]], source: 'Microsoft customer story: Microsoft Devices', notes: 'FH166d: object-position shifted from 50% to 56% to clear the right-hand technician\'s head (was ~4px from the edge)' },
  { file: 'hightech-ss-card1-photo.webp', pages: ['HighTech'], slot: 'story-card', box: 'card', focalBox: [0.25, 0.0, 0.4, 1.0], faceBoxes: [[0.33, 0.05, 0.14, 0.4]], source: 'Microsoft customer story: Lenovo (devices)' },
  { file: 'hightech-ss-card2-photo.webp', pages: ['HighTech'], slot: 'story-card', box: 'card', focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [], source: 'Microsoft customer story: LTM (technology consulting)', notes: 'abstract brand graphic, no face/logo at edge' },
  // --- Telecom (unchanged, reviewed, all pass) ---
  { file: 'telecom-ss-hero-photo.webp', pages: ['Telecom'], slot: 'story-card', box: 'hero', focalBox: [0.5, 0.05, 0.45, 0.9], faceBoxes: [[0.57, 0.15, 0.1, 0.35], [0.68, 0.2, 0.12, 0.45]], source: 'Microsoft customer story: Telekom Srbija' },
  { file: 'telecom-ss-card1-photo.webp', pages: ['Telecom'], slot: 'story-card', box: 'card', focalBox: [0.28, 0.0, 0.5, 1.0], faceBoxes: [], source: 'Microsoft customer story: mobilezone (telecom retail)', notes: 'building + mobilezone wordmark, whole' },
  { file: 'telecom-ss-card2-photo.webp', pages: ['Telecom'], slot: 'story-card', box: 'card', focalBox: [0.38, 0.0, 0.32, 1.0], faceBoxes: [[0.5, 0.08, 0.1, 0.3]], source: 'Microsoft customer story: Vodafone (legal department)' },
  // --- Health (unchanged, reviewed, all pass) ---
  { file: 'health-ss-hero-photo.webp', pages: ['Health'], slot: 'story-card', box: 'hero', focalBox: [0.2, 0.0, 0.6, 1.0], faceBoxes: [[0.24, 0.03, 0.12, 0.35], [0.45, 0.0, 0.12, 0.38], [0.6, 0.35, 0.09, 0.3], [0.68, 0.3, 0.12, 0.4]], source: 'Microsoft customer story: HealthEquity', notes: 'family of 4, every head whole with headroom' },
  { file: 'health-ss-card1-photo.webp', pages: ['Health'], slot: 'story-card', box: 'card', focalBox: [0.22, 0.25, 0.55, 0.45], faceBoxes: [], source: 'Microsoft customer story: Brown University Health / Rhode Island Hospital', notes: 'building sign, whole' },
  { file: 'health-ss-card2-photo.webp', pages: ['Health'], slot: 'story-card', box: 'card', focalBox: [0.2, 0.25, 0.5, 0.45], faceBoxes: [], source: 'Microsoft customer story: Bristol Myers Squibb', notes: 'flag/logo, whole' },
  // --- FinancialServices (hero = reference good crop, 2 cards re-cropped FH166d part 1) ---
  { file: 'financialservices-ss-hero-photo.webp', pages: ['FinancialServices'], slot: 'story-card', box: 'hero', focalBox: [0.3, 0.1, 0.42, 0.85], faceBoxes: [[0.35, 0.15, 0.12, 0.4], [0.55, 0.1, 0.12, 0.45]], source: 'Microsoft customer story: Generali France', notes: 'reference "good crop" per this run\'s prompt -- untouched' },
  { file: 'financialservices-ss-card1-photo.webp', pages: ['FinancialServices'], slot: 'story-card', box: 'card', focalBox: [0.28, 0.05, 0.4, 0.88], faceBoxes: [[0.35, 0.08, 0.18, 0.35]], source: 'Microsoft customer story: Zurich Insurance Group (zoom.microsoft.com/.../23452)', notes: 'FH166d: re-sourced the story page\'s own full (813-tall) header image and baked a center crop -- restores ~40px headroom above the man\'s head' },
  { file: 'financialservices-ss-card2-photo.webp', pages: ['FinancialServices'], slot: 'story-card', box: 'card', focalBox: [0.45, 0.05, 0.45, 0.85], faceBoxes: [[0.55, 0.1, 0.25, 0.4]], source: 'Microsoft customer story: Virgin Money', notes: 'FH166d: re-sourced the story page\'s own full (901-tall) header image, baked a right-anchored crop on her face' },
  // --- Retail (hero + 1 card re-cropped FH166d part 1) ---
  { file: 'retail-ss-hero-photo.webp', pages: ['Retail'], slot: 'story-card', box: 'hero', focalBox: [0.23, 0.1, 0.34, 0.8], faceBoxes: [], source: 'Microsoft customer story: Tiendas Cuadra', notes: 'FH166d: trimmed 457px off the left of the source so the CUADRA wall wordmark is fully outside the file -- bag whole and centred, boots partially cropped on the right (not required whole)' },
  { file: 'retail-ss-card1-photo.webp', pages: ['Retail'], slot: 'story-card', box: 'card', focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [], source: 'Microsoft customer story: Vera Bradley', notes: 'quilted-backpack product wall; top/bottom edge text-heuristic flags are the shelf\'s own repeating pattern, visually confirmed not text (see fh166d_story_card_sweep.py KNOWN_TEXT_FALSE_POSITIVES)' },
  { file: 'retail-ss-card2-photo.webp', pages: ['Retail'], slot: 'story-card', box: 'card', focalBox: [0.05, 0.08, 0.9, 0.84], faceBoxes: [], source: 'Microsoft customer story: LC Waikiki', notes: 'FH166d: re-sourced the story page\'s own full (813-tall) header image, baked a center crop -- restores headroom above every model\'s head' },
  // --- Energy (all 3 re-cropped FH166d part 1) ---
  { file: 'energy-ss-hero-photo.webp', pages: ['Energy'], slot: 'story-card', box: 'hero', focalBox: [0.0, 0.3, 0.68, 0.68], faceBoxes: [], source: 'Microsoft customer story: ADNOC', notes: 'FH166d: re-sourced the story page\'s own full (813-tall) header image -- default center crop now keeps the ADNOC wall sign, both foreground women and the two background walkers in frame at every width' },
  { file: 'energy-ss-card1-photo.webp', pages: ['Energy'], slot: 'story-card', box: 'card', focalBox: [0.1, 0.0, 0.85, 1.0], faceBoxes: [], source: 'Microsoft customer story: Regional Water Authority', notes: 'FH166d: re-sourced full (813-tall) header image, default center crop -- tap and glass of water both whole and centred' },
  { file: 'energy-ss-card2-photo.webp', pages: ['Energy'], slot: 'story-card', box: 'card', focalBox: [0.05, 0.0, 0.9, 1.0], faceBoxes: [], source: 'Microsoft customer story: E.ON UK', notes: 'FH166d: re-sourced full (813-tall) header image, baked right-anchored crop on the car\'s charging port/mirror (the real subject)' },
  // --- ProfessionalServices (unchanged, reviewed, all pass) ---
  { file: 'professionalservices-ss-hero-photo.webp', pages: ['ProfessionalServices'], slot: 'story-card', box: 'hero', focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [], source: 'Microsoft customer story: COSMO CONSULT', notes: 'crowd photo + world map + logo lockup, whole' },
  { file: 'professionalservices-ss-card1-photo.webp', pages: ['ProfessionalServices'], slot: 'story-card', box: 'card', focalBox: [0.28, 0.25, 0.4, 0.45], faceBoxes: [], source: 'Microsoft customer story: Marlabs', notes: 'lobby sign, whole' },
  { file: 'professionalservices-ss-card2-photo.webp', pages: ['ProfessionalServices'], slot: 'story-card', box: 'card', focalBox: [0.25, 0.0, 0.55, 1.0], faceBoxes: [[0.35, 0.05, 0.12, 0.6], [0.63, 0.1, 0.1, 0.45], [0.78, 0.12, 0.1, 0.45]], source: 'Microsoft customer story: BDO USA' },
  // --- Education (unchanged, reviewed, all pass) ---
  { file: 'education-ss-hero-photo.webp', pages: ['Education'], slot: 'story-card', box: 'hero', focalBox: [0.0, 0.0, 1.0, 1.0], faceBoxes: [[0.1, 0.05, 0.1, 0.4]], source: 'Microsoft customer story: University of South Carolina' },
  { file: 'education-ss-card1-photo.webp', pages: ['Education'], slot: 'story-card', box: 'card', focalBox: [0.4, 0.0, 0.5, 1.0], faceBoxes: [[0.55, 0.05, 0.14, 0.45]], source: 'Microsoft customer story: California State University San Marcos' },
  { file: 'education-ss-card2-photo.webp', pages: ['Education'], slot: 'story-card', box: 'card', focalBox: [0.3, 0.0, 0.4, 1.0], faceBoxes: [[0.4, 0.0, 0.14, 0.35]], source: 'Microsoft customer story: University of Leicester' },
];

function industryFromFile(f) {
  const m = f.match(/^([a-z]+?)(?:-hero-poster|-hero-wide|-hero\.|-outcome|-ss-)/);
  return m ? m[1] : null;
}

const INDUSTRY_NAME = {
  hospitality: 'Hospitality', manufacturing: 'Manufacturing', hightech: 'HighTech', telecom: 'Telecom',
  health: 'Health', financialservices: 'FinancialServices', retail: 'Retail', energy: 'Energy',
  professionalservices: 'ProfessionalServices', education: 'Education',
};

function buildInherited() {
  const entries = [];
  let posterSpecs = {};
  try { posterSpecs = JSON.parse(fs.readFileSync(path.join(__dirname, 'fh163-poster-specs.json'), 'utf8')); } catch (e) { /* ignore */ }

  // hero-thumb (hero-poster.jpg) -- 9 industries + Hospitality's herounified file
  for (const f of fs.readdirSync(IMG).filter((n) => /-hero-poster\.jpg$/.test(n))) {
    const ind = industryFromFile(f);
    const spec = posterSpecs[f];
    entries.push({
      file: f, pages: [INDUSTRY_NAME[ind] || ind], slot: 'hero-thumb',
      objectPosition: spec ? (spec.objectPosition || '50% 0%') : '50% 0%',
      focalBox: spec ? spec.face : null, faceBoxes: spec ? [spec.face] : [],
      focalBoxSource: 'inherited-fh163-poster-specs', approvedBy: null,
      notes: 'not touched this run; Copilot is preparing new hero thumbnails for Nick\'s review (FH167) -- failures reported, not fixed, this run.',
    });
  }
  entries.push({
    file: 'herounified-6b3c2b6ee5ea1eda.jpg', pages: ['Hospitality'], slot: 'hero-thumb',
    objectPosition: '50% 0%', focalBox: [0.435, 0.13, 0.39, 0.2], faceBoxes: [[0.435, 0.13, 0.39, 0.2]],
    focalBoxSource: 'inherited-fh163-poster-specs', approvedBy: null, notes: 'project reference poster, byte-identical since FH159',
  });

  // moment stills -- grouped per outcome, lighter entry (no by-eye focal box this run)
  for (const f of fs.readdirSync(IMG).filter((n) => /-moment\d\.jpg$/.test(n))) {
    const ind = industryFromFile(f);
    entries.push({
      file: f, pages: [INDUSTRY_NAME[ind] || ind], slot: 'moment',
      objectPosition: '50% 50%', focalBox: null, faceBoxes: [],
      focalBoxSource: 'not-reaudited-fh166d', approvedBy: null,
      notes: 'not touched this run; scope is story-card images. Run tools/fh163_moment_facecut_audit.py for the existing face-cut candidate scan.',
    });
  }

  // outcome persona / avatar circles
  for (const f of fs.readdirSync(IMG).filter((n) => /-outcome\d-persona\.png$/.test(n))) {
    const ind = industryFromFile(f);
    entries.push({
      file: f, pages: [INDUSTRY_NAME[ind] || ind], slot: 'avatar',
      objectPosition: '50% 50%', focalBox: null, faceBoxes: [],
      focalBoxSource: 'not-reaudited-fh166d', approvedBy: null, notes: 'not touched this run',
    });
  }

  // hero background (persona) images -- *-hero.* / *-hero-wide.*
  for (const f of fs.readdirSync(IMG).filter((n) => /-hero(-wide)?\.(jpg|webp|png)$/.test(n) && !/-hero-poster/.test(n))) {
    const ind = industryFromFile(f);
    if (!ind) continue;
    entries.push({
      file: f, pages: [INDUSTRY_NAME[ind] || ind], slot: 'hero-banner',
      objectPosition: '50% 0%', focalBox: null, faceBoxes: [],
      focalBoxSource: 'not-reaudited-fh166d', approvedBy: null,
      notes: 'not touched this run; Copilot is preparing two new persona banners for Nick\'s review (FH167) -- failures reported, not fixed, this run.',
    });
  }
  return entries;
}

const manifest = {
  $schema: 'Handoff/Image_QA_Gate.md',
  version: 'FH166d',
  generatedBy: 'tools/fh166d_build_manifest.js',
  note: 'Story-card entries (slot:"story-card") are full detail, reviewed by eye this run (FH166d). Other slots are lighter, inherited entries -- see each entry\'s focalBoxSource/notes.',
  images: [...STORY_CARDS.map((e) => ({ ...e, slot: 'story-card', objectPosition: e.objectPosition || '50% 50%', focalBoxSource: 'reviewed-fh166d', approvedBy: null })), ...buildInherited()],
};

fs.writeFileSync(path.join(IMG, 'image-manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`image-manifest.json written: ${manifest.images.length} entries (${STORY_CARDS.length} full story-card, ${manifest.images.length - STORY_CARDS.length} inherited).`);
