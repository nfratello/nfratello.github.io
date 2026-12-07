#!/usr/bin/env node
/* tools/broken-image-check.js — flags every <img src="..."> across the site
 * whose target does not actually exist: local/relative paths are checked
 * against the filesystem; any absolute http(s) src (including
 * nfratello.github.io URLs, which may point at a sibling repo such as
 * microsoft-brief that isn't checked out here) gets a live HEAD request.
 * Added for FH104 after Nick found broken outcome card/persona images on
 * the Hub home caused by a stale relative path. Static/source-based plus a
 * small number of live requests for absolute URLs.
 * Usage: node tools/broken-image-check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');
const { listHtmlFiles, REPO_ROOT } = require('./lib');

// A real <img src="..."> file path/URL only ever contains these characters.
// This also filters out JS template-literal false positives like
// src="' + d.posterSrc + '" that regex-match <img ...> inside inline <script>.
const VALID_SRC = /^[A-Za-z0-9_./:%&=\- ]+$/;

function headOk(url) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: 'HEAD', timeout: 8000 }, (res) => {
      resolve(res.statusCode >= 200 && res.statusCode < 400);
      res.resume();
    });
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
    req.end();
  });
}

async function main() {
  const failures = [];
  const remoteChecks = new Map(); // url -> [{file, line}]

  for (const file of listHtmlFiles()) {
    const html = fs.readFileSync(file, 'utf8');
    const re = /<img\b[^>]*\bsrc="([^"]+)"/g;
    let m;
    while ((m = re.exec(html))) {
      const src = m[1];
      if (src.startsWith('data:')) continue;
      if (!VALID_SRC.test(src)) continue; // not a real attribute value (JS string concat, etc.)
      const line = html.slice(0, m.index).split('\n').length;
      const clean = src.split('#')[0].split('?')[0];

      if (/^https?:\/\//i.test(clean)) {
        // Absolute URL: always verify live, even for nfratello.github.io —
        // some paths (e.g. /microsoft-brief/) belong to a sibling repo not
        // checked out here, so filesystem resolution can't be trusted.
        const list = remoteChecks.get(clean) || [];
        list.push({ file, line });
        remoteChecks.set(clean, list);
        continue;
      }
      const resolved = path.resolve(path.dirname(file), clean);
      if (!fs.existsSync(resolved)) {
        failures.push({ file, line, src, reason: 'local file missing' });
      }
    }
  }

  for (const [url, refs] of remoteChecks) {
    const ok = await headOk(url);
    if (ok === false) {
      for (const r of refs) failures.push({ file: r.file, line: r.line, src: url, reason: 'HTTP error' });
    } else if (ok === null) {
      for (const r of refs) failures.push({ file: r.file, line: r.line, src: url, reason: 'request failed/timed out' });
    }
  }

  for (const f of failures) {
    console.log(`${path.relative(REPO_ROOT, f.file)}:${f.line}: broken <img src="${f.src}"> (${f.reason})`);
  }
  console.log(`\n${failures.length} broken image reference(s) found.`);
  process.exit(failures.length ? 1 : 0);
}

main();
