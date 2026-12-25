#!/usr/bin/env node
// One-off: print N characters of HTML around a given needle string, to
// inspect markup for a specific logo entry without scrolling a 37KB
// single-line match. Usage: node tools/find-context.js <file> <needle> [radius]
const fs = require('fs');
const [, , file, needle, radiusArg] = process.argv;
const radius = Number(radiusArg) || 400;
const html = fs.readFileSync(file, 'utf8');
const i = html.indexOf(needle);
if (i === -1) {
  console.log('not found');
  process.exit(1);
}
console.log(html.slice(Math.max(0, i - radius), i + needle.length + radius));
