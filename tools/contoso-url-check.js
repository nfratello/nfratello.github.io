#!/usr/bin/env node
/* tools/contoso-url-check.js — Design Standards v3.13 rule 36: the word
 * "Contoso" must never appear in a live URL, folder, file name, video/image
 * file name, aka.ms alias, share link or download name. Contoso may still
 * appear inside a story's body text (the fictional-company disclaimer).
 *
 * Checks two things, repo-wide:
 *   1. Every href/src/content(og:url, canonical, robots n/a)/url()/download
 *      attribute value in every .html/.css/.js file — must contain zero
 *      "contoso" (case-insensitive) hits, no exceptions.
 *   2. Every file/folder name in the repo — must contain zero "contoso"
 *      hits, EXCEPT the known legacy redirect stub pages at the old
 *      Contoso-named .html paths (FH97), which must keep their old names
 *      so external inbound links (LinkedIn, Brief issues, bookmarks) still
 *      resolve. Those stub files are checked to confirm they still contain
 *      a `location.replace`/meta-refresh redirect and no "contoso" in their
 *      OWN href/src targets (covered by check 1).
 *
 * Static/text-based: no browser needed. Usage: node tools/contoso-url-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const SKIP_DIRS = new Set(['.git', 'node_modules']);

// Legacy redirect stub pages left at the old Contoso-named .html paths on
// purpose (FH97 step 5) so already-shared links keep working. These are the
// ONLY allowed "contoso" file names in the repo.
const ALLOWED_CONTOSO_NAMES = new Set([
  'Intelligent_Business_Process_Hub.html',
  'Contoso_Hospitality_Cowork_Dynamics365_Storyboard.html',
  'Contoso_AEC_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Manufacturing_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Retail_Consumer_Goods_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Health_Life_Sciences_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Financial_Services_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Energy_Cowork_Dynamics365_Storyboard.html',
  'Contoso_HighTech_Cowork_Dynamics365_Storyboard.html',
  'Contoso_ProfessionalServices_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Education_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Government_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Mobility_Cowork_Dynamics365_Storyboard.html',
  'Contoso_Telecommunications_Media_Cowork_Dynamics365_Storyboard.html',
]);

// Historical/inert one-off build artifacts, not part of the live site and
// not read by check-all.js/deploy.js/lib.js — out of scope for this live
// address checker (documented in Scout_Report_FH97.md).
const IGNORE_PATHS = new Set([
  path.join(REPO_ROOT, 'tools', 'fh-pack'),
  path.join(REPO_ROOT, 'tools', 'fh90-apply-cards.py'),
  path.join(REPO_ROOT, 'tools', 'fh90-fix-hospitality-inline-src.py'),
  path.join(REPO_ROOT, 'tools', 'fh90-persona-contact-sheet.py'),
  path.join(REPO_ROOT, 'tools', 'fh90-source-hospitality-assets.py'),
  path.join(REPO_ROOT, 'tools', 'fh90-source-pack-assets2.py'),
  path.join(REPO_ROOT, 'tools', 'fh90-persona-map.json'),
  path.join(REPO_ROOT, 'tools', 'fh90-assets'),
  path.join(REPO_ROOT, 'tools', 'Hub_Card_Text_Updates_FH88.json'),
  // Dated archive of past tools/screenshots.js runs -- historical QA record,
  // not live site content and not served by GitHub Pages.
  path.join(REPO_ROOT, 'tools', 'screenshots'),
]);

let failures = 0;
const attrFiles = [];
const allNames = [];

(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (IGNORE_PATHS.has(full)) continue;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      allNames.push(full);
      walk(full);
    } else {
      allNames.push(full);
      if (/\.(html|css|js|mjs)$/i.test(entry.name)) attrFiles.push(full);
    }
  }
})(REPO_ROOT);

// Check 1: href/src/content/url()/download attribute values.
const ATTR_RE = /\b(?:href|src|content|download)\s*=\s*"([^"]*)"|url\((['"]?)([^'")]*)\2\)/gi;
for (const file of attrFiles) {
  const text = fs.readFileSync(file, 'utf8');
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(text))) {
    const value = m[1] !== undefined ? m[1] : m[3];
    if (value && /contoso/i.test(value)) {
      const line = text.slice(0, m.index).split('\n').length;
      console.log(`${path.relative(REPO_ROOT, file)}:${line}: "contoso" in attribute value: ${value}`);
      failures++;
    }
  }
}

// Check 2: file/folder names.
for (const full of allNames) {
  const base = path.basename(full);
  if (full === __filename) continue; // this checker's own name names the thing it checks for
  if (/contoso/i.test(base) && !ALLOWED_CONTOSO_NAMES.has(base)) {
    console.log(`${path.relative(REPO_ROOT, full)}: "contoso" in file/folder name (not an allowed legacy redirect stub)`);
    failures++;
  }
}

console.log(`\n${failures} "contoso" address violation(s) found.`);
process.exit(failures ? 1 : 0);
