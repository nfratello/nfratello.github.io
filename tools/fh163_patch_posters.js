#!/usr/bin/env node
/* FH163 item 1/2/3: swap the 9 non-Hospitality hero posters for real story-scene
 * stills (not banner crops), remove the leftover per-page .vcard max-width
 * inline style that broke frame-size parity (item 3), and apply each new
 * poster's measured object-position. Hospitality is never touched. */
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..');
const SPECS = JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'fh163-poster-specs.json'), 'utf8'));

const PAGES = {
  Manufacturing: 'manufacturing-hero-poster.jpg',
  HighTech: 'hightech-hero-poster.jpg',
  Telecom: 'telecom-hero-poster.jpg',
  Health: 'health-hero-poster.jpg',
  FinancialServices: 'financialservices-hero-poster.jpg',
  Retail: 'retail-hero-poster.jpg',
  Energy: 'energy-hero-poster.jpg',
  ProfessionalServices: 'professionalservices-hero-poster.jpg',
  Education: 'education-hero-poster.jpg',
};

for (const [folder, posterFile] of Object.entries(PAGES)) {
  const spec = SPECS[posterFile];
  const htmlPath = path.join(REPO, 'next', folder, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  const before = html;

  // item 3: drop the leftover inline max-width on .vcard (Energy/FinancialServices only, no-op elsewhere)
  html = html.replace(/class="vcard" style="max-width:480px"/, 'class="vcard"');

  // item 1/2: point the poster <img> at the new file (same name, already
  // overwritten in next/assets/img) and set the new measured object-position.
  const imgRe = new RegExp(`(<img src="\\.\\./assets/img/${posterFile.replace('.', '\\.')}" style="height:250px;object-position:)[^"]*(")`);
  if (imgRe.test(html)) {
    html = html.replace(imgRe, `$1${spec.objectPosition}$2`);
  } else {
    console.error(`WARN: poster <img> pattern not found for ${folder}`);
  }

  if (html !== before) {
    fs.writeFileSync(htmlPath, html);
    console.log(`patched ${folder}/index.html`);
  } else {
    console.log(`no change needed for ${folder}/index.html`);
  }
}
