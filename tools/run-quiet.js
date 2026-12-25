#!/usr/bin/env node
// Standing rule 35: long command output never goes into the chat.
// Usage: node tools/run-quiet.js [--tail=N] <command> [args...]
// Runs the command, saves the full output to a log file in the OS temp folder,
// and prints only: the command, exit code, duration, any FAIL/ERROR/WARN/PASS
// summary lines (max 40), the last N lines (default 25) and the log path.
// Exit code is the child's exit code, so it still gates a run.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
let tail = 25;
if (args[0] && args[0].startsWith('--tail=')) tail = parseInt(args.shift().slice(7), 10) || 25;
if (!args.length) {
  console.error('usage: node tools/run-quiet.js [--tail=N] <command> [args...]');
  process.exit(2);
}

const start = Date.now();
const r = spawnSync(args[0], args.slice(1), {
  shell: process.platform === 'win32',
  encoding: 'utf8',
  maxBuffer: 256 * 1024 * 1024,
  cwd: path.join(__dirname, '..'),
});
const secs = ((Date.now() - start) / 1000).toFixed(1);
const out = (r.stdout || '') + (r.stderr ? '\n--- stderr ---\n' + r.stderr : '') + (r.error ? '\n' + r.error.message : '');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const log = path.join(os.tmpdir(), `run-quiet-${stamp}.log`);
fs.writeFileSync(log, out);

const lines = out.split(/\r?\n/);
const code = r.status === null ? 1 : r.status;
console.log(`$ ${args.join(' ')}`);
console.log(`exit ${code} in ${secs}s, ${lines.length} lines, full log: ${log}`);
const key = lines.filter((l) => /\b(FAIL|FAILED|ERROR|WARN|PASS|PASSED)\b/.test(l)).slice(0, 40);
if (key.length) { console.log('--- summary lines ---'); key.forEach((l) => console.log(l.length > 300 ? l.slice(0, 300) + '...' : l)); }
console.log(`--- last ${Math.min(tail, lines.length)} lines ---`);
lines.slice(-tail).forEach((l) => console.log(l.length > 300 ? l.slice(0, 300) + '...' : l));
process.exit(code);
