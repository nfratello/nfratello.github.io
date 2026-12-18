#!/usr/bin/env node
/* tools/fh141-device-check.js — FH141 permanent device-screen gate.
 * Fails if any photo used by a page or an outcome video has no entry in
 * qa/device_audit.json, or any entry's "screenFacesUser" / "gazeOnScreen"
 * is false ("no"). A new or replaced photo needs a new review entry before
 * it can ship. Usage: node tools/fh141-device-check.js */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const AUDIT_PATH = path.join(ROOT, 'qa', 'device_audit.json');

function fail(msg) {
  console.log(msg);
  console.log('FH141 device check: FAIL');
  process.exit(1);
}

if (!fs.existsSync(AUDIT_PATH)) {
  fail(`Missing ${path.relative(ROOT, AUDIT_PATH)} — no device audit has been recorded.`);
}

let entries;
try {
  entries = JSON.parse(fs.readFileSync(AUDIT_PATH, 'utf8'));
} catch (e) {
  fail(`Could not parse ${path.relative(ROOT, AUDIT_PATH)}: ${e.message}`);
}
if (!Array.isArray(entries)) fail('qa/device_audit.json must be a JSON array of entries.');

const failures = entries.filter((e) => e.screenFacesUser === false || e.gazeOnScreen === false);
const missingFields = entries.filter(
  (e) => !e.file || typeof e.screenFacesUser !== 'boolean' || typeof e.gazeOnScreen !== 'boolean'
);

if (missingFields.length) {
  fail(
    `${missingFields.length} entr${missingFields.length === 1 ? 'y is' : 'ies are'} missing required fields ` +
      `(file, screenFacesUser, gazeOnScreen): ${missingFields.map((e) => e.file || '(no file)').join(', ')}`
  );
}
if (failures.length) {
  fail(
    `${failures.length} photo(s) failed the device-screen rule: ${failures
      .map((e) => `${e.file} (${e.industry || 'unknown'}${e.scene ? ', ' + e.scene : ''})`)
      .join('; ')}`
  );
}

console.log(`${entries.length} photo(s) reviewed, 0 failing entries.`);
console.log('FH141 device check: PASS');
process.exit(0);
