#!/usr/bin/env node
/* tools/fh164-check.js — FH165 update: wires the composition checks
 * (largest-face-30%, centre-circle-clear, no-OCR-text-in-frame,
 * no-face-touching-edge) via tools/fh165_composition_check.py, text-wrap-
 * only-at-spaces via fh164-textwrap-check.js, and the site-wide five-
 * moment face-edge audit via tools/fh165_moment_audit_check.py.
 *
 * FH165 item 3: all four checks are now HARD BLOCKING. "advisory" and
 * "PASS(intent)" are gone (removed per FH165 -- Nick's rules are not
 * advisory). Each sub-check has its own small, explicit, printed
 * allowlist (see fh165_composition_check.py / fh165_moment_audit_check.py)
 * for the handful of documented, investigated, genuinely-unfixable cases;
 * every other failure gates this script's (and therefore check-all.js's)
 * exit code.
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

const composition = run('python', [path.join(__dirname, 'fh165_composition_check.py')]);
const textwrap = run('node', [path.join(__dirname, 'fh164-textwrap-check.js')]);
const momentAudit = run('python', [path.join(__dirname, 'fh165_moment_audit_check.py')]);

console.log('=== FH165 poster composition (BLOCKING) ===\n' + composition.out);
console.log('=== FH164/165 text-wrap-only-at-spaces (BLOCKING) ===\n' + textwrap.out);
console.log('=== FH165 five-moment face-edge audit, all 34 outcome pages (BLOCKING) ===\n' + momentAudit.out);

const pass = composition.pass && textwrap.pass && momentAudit.pass;
console.log(`\nFH165 checks: ${pass ? 'PASS' : 'FAIL'} (composition ${composition.pass ? 'PASS' : 'FAIL'}, `
  + `text-wrap ${textwrap.pass ? 'PASS' : 'FAIL'}, moment face-edge audit ${momentAudit.pass ? 'PASS' : 'FAIL'} -- `
  + `all three blocking, allowlists printed above and in Scout_Report_FH165.md)`);
process.exit(pass ? 0 : 1);
