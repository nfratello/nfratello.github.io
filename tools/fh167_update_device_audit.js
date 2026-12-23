// tools/fh167_update_device_audit.js — FH167: append device-screen review
// entries (standing rule 23) for the 11 new images: the 9 story-thumb
// hero video thumbnails and the 2 new persona hero backgrounds. Most of
// the 9 story-thumb scenes show no device at all (two people talking); a
// few show a tablet, a payment/IoT device, or a laptop top edge, each
// reviewed below. Appends to qa/device_audit.json, preserving its
// existing array + 2-space indent formatting.
'use strict';
const fs = require('fs');
const path = require('path');
const AUDIT_PATH = path.join(__dirname, '..', 'qa', 'device_audit.json');

const entries = [
  { file: 'next/assets/img/manufacturing-story-thumb.jpg', industry: 'manufacturing', scene: 'hero video thumbnail (FH167)', device: 'none', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: two technicians talking, one holding a parts box -- no screen in frame.' },
  { file: 'next/assets/img/hightech-story-thumb.jpg', industry: 'hightech', scene: 'hero video thumbnail (FH167)', device: 'tablet', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: the man writes on a tablet held flat in front of him with a stylus; the screen faces him, not the camera.' },
  { file: 'next/assets/img/telecom-story-thumb.jpg', industry: 'telecom', scene: 'hero video thumbnail (FH167)', device: 'payment/IoT device', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: a small countertop device (status light, no screen content) on the counter between the two people; no screen faces the camera.' },
  { file: 'next/assets/img/health-story-thumb.jpg', industry: 'health', scene: 'hero video thumbnail (FH167)', device: 'none', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: two colleagues talking in a supply corridor, one holding a box and a supply cart -- no screen in frame.' },
  { file: 'next/assets/img/financialservices-story-thumb.jpg', industry: 'financialservices', scene: 'hero video thumbnail (FH167)', device: 'none', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: two colleagues talking on a brewery floor -- no screen in frame.' },
  { file: 'next/assets/img/retail-story-thumb.jpg', industry: 'retail', scene: 'hero video thumbnail (FH167)', device: 'none', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: a delivery worker and a shopkeeper talking at a loading dock -- no screen in frame.' },
  { file: 'next/assets/img/energy-story-thumb.jpg', industry: 'energy', scene: 'hero video thumbnail (FH167)', device: 'none', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: two field workers talking at a substation, one carrying a tool case -- no screen in frame.' },
  { file: 'next/assets/img/professionalservices-story-thumb.jpg', industry: 'professionalservices', scene: 'hero video thumbnail (FH167)', device: 'none', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: two colleagues talking in an office lobby, one holding a portfolio -- no screen in frame.' },
  { file: 'next/assets/img/education-story-thumb.jpg', industry: 'education', scene: 'hero video thumbnail (FH167)', device: 'none', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: two colleagues in a lab unpacking equipment -- no screen in frame (a microscope, not a screen).' },
  { file: 'next/assets/img/energy-persona-hero.jpg', industry: 'energy', scene: 'persona hero background (FH167)', device: 'rugged tablet', source: 'generated, approved by Nick Dec 22 2026', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: Isaac Adeyemi holds a rugged tablet angled down toward himself; screen faces him, not the camera.' },
  { file: 'next/assets/img/professionalservices-persona-hero.jpg', industry: 'professionalservices', scene: 'persona hero background (FH167)', device: 'none', source: 'generated, approved by Nick Dec 22 2026', method: 'visually reviewed full-frame', screenFacesUser: true, gazeOnScreen: true, action: 'Pass: Ingrid Halvorsen holds a printed page, not a device -- no screen in frame.' },
];

// Append as raw text (not a full JSON.stringify of the whole array) so
// none of the file's ~380 existing entries gets reformatted (e.g.
// JSON.stringify would silently rewrite "timecode": 32.0 as 32, a
// numerically-identical but noisy cosmetic diff across unrelated rows).
const raw = fs.readFileSync(AUDIT_PATH, 'utf8');
const closeIdx = raw.lastIndexOf(']');
const beforeClose = raw.slice(0, closeIdx).replace(/\s+$/, '');
const newText = entries.map((e) => '  ' + JSON.stringify(e, null, 2).replace(/\n/g, '\n  ')).join(',\n');
const updated = beforeClose + ',\n' + newText + '\n]\n';
JSON.parse(updated); // validate before writing
fs.writeFileSync(AUDIT_PATH, updated);
console.log(`Appended ${entries.length} entries (raw text append, existing entries untouched).`);
