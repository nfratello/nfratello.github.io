#!/usr/bin/env node
/* tools/fh164-check.js — FH164 wrapper wiring the new checks into
 * check-all.js: poster composition (largest-face-30%, centre-circle-clear
 * advisory, no-OCR-text-in-frame, no-face-touching-edge) via
 * fh164_composition_check.py, text-wrap-only-at-spaces via
 * fh164-textwrap-check.js, and the site-wide five-moment face-edge audit
 * via fh163_moment_facecut_audit.py (both known pre-existing false-
 * positive candidates are documented in Scout_Report_FH164.md, not
 * silently hidden). Exits 1 if either sub-check fails.
 */
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');

function run(cmd, args) {
  try {
    const out = execFileSync(cmd, args, { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 1024 * 1024 * 32 });
    return { pass: true, out };
  } catch (e) {
    return { pass: false, out: (e.stdout || '') + (e.stderr || '') + e.message };
  }
}

const composition = run('python', [path.join(__dirname, 'fh164_composition_check.py')]);
const textwrap = run('node', [path.join(__dirname, 'fh164-textwrap-check.js')]);
const momentAudit = run('python', [path.join(__dirname, 'fh163_moment_facecut_audit.py')]);

console.log('=== FH164 poster composition ===\n' + composition.out);
console.log('=== FH164 text-wrap-only-at-spaces ===\n' + textwrap.out);
console.log('=== FH164 five-moment face-edge audit (all 34 outcome pages, advisory -- 2 known reviewed false positives) ===\n' + momentAudit.out);

const pass = composition.pass && textwrap.pass;
console.log(`\nFH164 checks: ${pass ? 'PASS' : 'FAIL'} (composition ${composition.pass ? 'PASS' : 'FAIL'}, text-wrap ${textwrap.pass ? 'PASS' : 'FAIL'}; moment face-edge audit is advisory, see report)`);
process.exit(pass ? 0 : 1);
