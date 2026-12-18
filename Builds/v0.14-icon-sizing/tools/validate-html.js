#!/usr/bin/env node
/* tools/validate-html.js — parses every HTML file in the repo with Python's
 * html.parser (same method used manually throughout this project) and
 * reports any file that fails to parse. Usage: node tools/validate-html.js
 *
 * FH143: validated with an 8-way concurrency pool instead of one file at a
 * time — each file spawns its own python interpreter, and that per-file
 * startup cost dominates a serial loop across ~85 files. */
'use strict';
const path = require('path');
const { listHtmlFiles, validateHtmlFileAsync, runPool, REPO_ROOT } = require('./lib');

async function main() {
  const files = listHtmlFiles();
  let failures = 0;
  const results = await runPool(files, 8, async (file) => validateHtmlFileAsync(file));
  for (let i = 0; i < files.length; i++) {
    const result = results[i];
    if (!result.ok) {
      failures++;
      console.log(`FAIL ${path.relative(REPO_ROOT, files[i])}: ${result.error}`);
    }
  }
  console.log(`\n${files.length - failures}/${files.length} files parsed cleanly.`);
  process.exit(failures ? 1 : 0);
}
main();
