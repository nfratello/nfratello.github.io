#!/usr/bin/env node
/* tools/fh166d_apply_peer_pills.js — FH166d: converts the "See who
 * switched / See more customer stories on Microsoft.com" text links
 * beside each industry page's "Your peers, already doing it" heading
 * into two pill buttons (see next/hub.css .peer-pills/.peer-pill),
 * across all 10 industry pages. Idempotent: skips a page already
 * converted (no "See who switched</a><span class="link">" pattern left). */
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

const URLS = {
  Hospitality: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atravel-transportation',
  Manufacturing: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Amanufacturing',
  HighTech: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atechnology',
  Telecom: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Atelecommunications%2Cindustry%3Amedia',
  Health: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Ahealthcare',
  FinancialServices: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Afinancial-services',
  Retail: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aretail-consumer-goods',
  Energy: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aenergy-resources',
  ProfessionalServices: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Aprofessional-services',
  Education: 'https://www.microsoft.com/en/customers/search?filters=product%3Adynamics-365%2Cindustry%3Agovernment%2Cindustry%3Aeducation',
};

// Lucide "arrow-up-right", 14px, stroke-width 2 -- same inline-SVG
// convention already used for the search icon elsewhere on these pages.
const ARROW_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>';

let changed = 0;
for (const [industry, url] of Object.entries(URLS)) {
  const file = path.join(REPO, 'next', industry, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  const OLD_RE = /<div style="display:flex;flex-wrap:wrap;gap:6px 22px;justify-content:flex-end"><a class="link" href="(\.\.\/Activate\/\?industry=[a-z]+#who)">See who switched<\/a><span class="link">See more customer stories on Microsoft\.com<\/span><\/div>/;
  const m = html.match(OLD_RE);
  if (!m) {
    console.log(`${industry}: pattern not found (already converted, or markup differs) -- skipping`);
    continue;
  }
  const switchedHref = m[1];
  const replacement = `<div class="peer-pills"><a class="peer-pill" href="${switchedHref}">See who switched</a><a class="peer-pill" href="${url}" target="_blank" rel="noopener">See all Dynamics&nbsp;365 stories ${ARROW_SVG}</a></div>`;
  html = html.replace(OLD_RE, replacement);
  // Allow the heading row to wrap the pill row under the intro line at narrow widths.
  html = html.replace(
    '<div style="display:flex;align-items:flex-end;justify-content:space-between"><div><div class="eyebrow">Success stories</div><h2 style="margin-top:6px">Your peers, already doing it</h2>',
    '<div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px"><div><div class="eyebrow">Success stories</div><h2 style="margin-top:6px">Your peers, already doing it</h2>'
  );
  fs.writeFileSync(file, html);
  changed++;
  console.log(`${industry}: pill row applied (See who switched -> ${switchedHref}; See all Dynamics 365 stories -> ${url})`);
}
console.log(`\n${changed}/${Object.keys(URLS).length} page(s) converted.`);
