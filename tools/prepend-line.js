#!/usr/bin/env node
// Prepends a line (plus a trailing blank line) to the top of a text file.
// Used for STATUS.md's running RUNNING/OVER TIME/done line (standing rule
// 16) and similar "newest line at the top" files, without resorting to an
// inline node -e/-c one-liner (standing rule 34).
// Usage: node tools/prepend-line.js <file> "<line text>"
const fs = require('fs');

const [, , file, line] = process.argv;
if (!file || line === undefined) {
  console.error('Usage: node tools/prepend-line.js <file> "<line text>"');
  process.exit(1);
}

const existing = fs.readFileSync(file, 'utf8');
fs.writeFileSync(file, `${line}\n\n${existing}`);
console.log(`Prepended to ${file}: ${line}`);
