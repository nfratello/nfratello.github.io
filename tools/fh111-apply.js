#!/usr/bin/env node
/* FH111 — inject the shared analytics.js <script> tag, page tags
 * (data-site/data-industry/data-page-type on <html>), and the footer
 * privacy line into every real page. Skips legacy Contoso redirect stubs
 * (simple location.replace pages, design-standards rule 36) and anything
 * that already has the tag (idempotent / safe to re-run).
 *
 * Usage: node tools/fh111-apply.js [--dry]
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const dry = process.argv.includes('--dry');

const SKIP_DIRS = new Set(['node_modules', '.git', '.github', 'tools']);
const SCRIPT_TAG = '<script src="/assets/js/analytics.js" async></script>';
const PRIVACY_LINE =
  '<p class="clarity-note" style="margin:10px 0 0;font-size:12px;color:#8a8f98">This site uses Microsoft Clarity to understand how pages are used. <a href="https://privacy.microsoft.com/privacystatement" rel="noopener" target="_blank">Privacy statement</a>.</p>';

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(path.join(dir, entry.name), out);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function isRedirectStub(html) {
  // Legacy Contoso-named pages and the intelligent-business-process/ stub:
  // tiny files whose only job is location.replace(...). Never add analytics
  // (they never render real content, just bounce the visitor onward).
  return /location\.replace\s*\(/.test(html) && html.length < 4000;
}

function computePageTags(relPath) {
  const parts = relPath.split(path.sep);
  const lower = relPath.toLowerCase();
  let site = 'home';
  let industry = 'none';
  let pageType = 'other';

  if (lower.includes('intelligent_business_process_hub' + path.sep + 'demo')) {
    site = 'demo';
    const i = parts.findIndex((p) => p === 'Demo');
    const next = i >= 0 ? parts[i + 1] : null;
    if (next && next.toLowerCase() !== 'index.html' && !next.toLowerCase().endsWith('.html')) {
      industry = next;
      pageType = 'demo';
    } else {
      pageType = 'home';
    }
  } else if (lower.includes('intelligent_business_process_hub' + path.sep + 'day-engine')) {
    site = 'demo';
    pageType = 'demo';
  } else if (lower.startsWith('intelligent_business_process_hub' + path.sep)) {
    site = 'hub';
    const i = parts.findIndex((p) => p === 'Intelligent_Business_Process_Hub');
    const next = i >= 0 ? parts[i + 1] : null;
    if (next && next.toLowerCase() !== 'index.html' && !next.toLowerCase().endsWith('.html') && next.toLowerCase() !== 'data') {
      industry = next;
      const tail = parts.slice(i + 2).join('/').toLowerCase();
      pageType = tail.startsWith('outcomes') ? 'outcomes' : 'industry';
    } else {
      pageType = 'home';
    }
  } else if (lower === 'intelligent_business_process_hub.html') {
    site = 'hub';
    pageType = 'home';
  } else {
    site = 'home';
    pageType = relPath.toLowerCase() === 'index.html' ? 'home' : 'other';
  }
  return { site, industry, pageType };
}

function addHtmlAttrs(html, tags) {
  return html.replace(/<html([^>]*)>/i, (m, attrs) => {
    if (/data-site=/.test(attrs)) return m; // already tagged
    return `<html${attrs} data-site="${tags.site}" data-industry="${tags.industry}" data-page-type="${tags.pageType}">`;
  });
}

function addScriptTag(html) {
  if (html.includes('/assets/js/analytics.js')) return html;
  // Insert right after the opening <head> tag (with or without attributes).
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head([^>]*)>/i, (m) => `${m}${SCRIPT_TAG}`);
  }
  return html;
}

function addFooterPrivacyLine(html) {
  if (html.includes('clarity-note')) return html; // idempotent
  const footerIdx = html.search(/<footer[^>]*>/i);
  if (footerIdx === -1) return html;
  // Insert right before the first <span class="fw-bar"> after <footer>, or
  // just before </footer> if there's no fw-bar on this page.
  const afterFooter = html.slice(footerIdx);
  const fwBarIdx = afterFooter.search(/<span class="fw-bar">/i);
  if (fwBarIdx !== -1) {
    const insertAt = footerIdx + fwBarIdx;
    return html.slice(0, insertAt) + PRIVACY_LINE + html.slice(insertAt);
  }
  const closeIdx = afterFooter.search(/<\/footer>/i);
  if (closeIdx !== -1) {
    const insertAt = footerIdx + closeIdx;
    return html.slice(0, insertAt) + PRIVACY_LINE + html.slice(insertAt);
  }
  return html;
}

const files = walk(root, []);
const report = { tagged: [], skippedStub: [], skippedAlready: [], footerAdded: [], noFooter: [] };

for (const file of files) {
  const rel = path.relative(root, file);
  let html;
  try {
    html = fs.readFileSync(file, 'utf8');
  } catch (e) {
    continue;
  }
  if (isRedirectStub(html)) {
    report.skippedStub.push(rel);
    continue;
  }
  const hadScript = html.includes('/assets/js/analytics.js');
  const tags = computePageTags(rel);
  let out = addHtmlAttrs(html, tags);
  out = addScriptTag(out);
  const beforeFooter = out;
  out = addFooterPrivacyLine(out);
  if (out.length === beforeFooter.length && !beforeFooter.includes('clarity-note')) {
    if (!/<footer[^>]*>/i.test(out)) report.noFooter.push(rel);
  } else if (out !== beforeFooter) {
    report.footerAdded.push(rel);
  }

  if (hadScript) {
    report.skippedAlready.push(rel);
    if (!dry && out !== html) fs.writeFileSync(file, out, 'utf8');
    continue;
  }
  report.tagged.push(`${rel}  [${tags.site}/${tags.industry}/${tags.pageType}]`);
  if (!dry) fs.writeFileSync(file, out, 'utf8');
}

console.log('Tagged (new):', report.tagged.length);
report.tagged.forEach((l) => console.log('  +', l));
console.log('Already tagged (re-run, footer-only refresh):', report.skippedAlready.length);
console.log('Skipped as redirect stub:', report.skippedStub.length);
report.skippedStub.forEach((l) => console.log('  -', l));
console.log('Footer privacy line added:', report.footerAdded.length);
console.log('No <footer> found (no privacy line added):', report.noFooter.length);
report.noFooter.forEach((l) => console.log('  ?', l));
if (dry) console.log('\nDRY RUN — no files written.');
