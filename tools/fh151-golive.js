#!/usr/bin/env node
/* tools/fh151-golive.js (FH182)
 * Moves the /next/ preview tree onto the live Hub path (Intelligent_Business_Process_Hub/).
 *   node tools/fh151-golive.js            dry run (default): prints every step with counts, writes nothing
 *   node tools/fh151-golive.js --dry-run  same
 *   node tools/fh151-golive.js --apply    performs the move (Nick's go only)
 * Exits 1 if any live URL (every live index.html, plus every URL in Hub_Short_Links_Register.md) would end with no page,
 * if a moved file would overwrite a different non-twin file, or if a rewritten local link would point at nothing. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const APPLY = process.argv.includes('--apply');
const LIVE = 'Intelligent_Business_Process_Hub';
const SITE = 'https://nfratello.github.io';
const REGISTER = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\Hub_Short_Links_Register.md';
const TWIN_FILES = new Set(['hub.css', 'hub-nav.js', 'footer.js', 'icons.json', 'search-index-data.js']); // may overwrite same-named live files
const CLASSIC_COPIES = ['index.html', 'Education/index.html']; // live pages kept as classic.html before the move

const posix = (p) => p.split(path.sep).join('/');
const out = [];
const log = (s) => { out.push(s); console.log(s); };
const rd = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function walk(relDir, acc) {
  for (const e of fs.readdirSync(path.join(ROOT, relDir), { withFileTypes: true })) {
    const rel = posix(path.join(relDir, e.name));
    if (e.isDirectory()) walk(rel, acc); else acc.push(rel);
  }
  return acc;
}

// ---- state before
const tracked = new Set(execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split(/\r?\n/).filter(Boolean));
const nextFiles = walk('next', []).filter((f) => tracked.has(f) || fs.existsSync(path.join(ROOT, f)));
const pages = nextFiles.filter((f) => f.endsWith('/index.html'));
const post = new Set(tracked); // files that exist after go-live
const ops = { copy: [], move: [], rewrite: [], noindex: [], preview: [], canonical: [], redirect: [], skipIdentical: [], conflicts: [] };
const writes = []; // {to, content|from}
const removals = [];

// ---- 1. classic copies (before the move)
for (const c of CLASSIC_COPIES) {
  const from = `${LIVE}/${c}`;
  const to = from.replace(/index\.html$/, 'classic.html');
  if (!fs.existsSync(path.join(ROOT, from))) { ops.conflicts.push(`classic source missing: ${from}`); continue; }
  ops.copy.push(`${from} -> ${to}`);
  writes.push({ to, from });
  post.add(to);
}

// ---- 2. move every file under next/
const isText = (f) => /\.(html|js|css|json|txt|xml|svg)$/i.test(f);
function relLink(fromDirNew, targetPath, trailingSlash) {
  let r = path.posix.relative(fromDirNew || '.', targetPath);
  if (r === '') r = '.';
  if (trailingSlash && !r.endsWith('/')) r += '/';
  return r;
}
function transformHtml(rel, html) {
  const sub = rel.replace(/^next\/?/, '');
  const dirNew = sub.includes('/') ? sub.slice(0, sub.lastIndexOf('/')) : '';
  const notes = [];
  // a) data-golive="classic" anchors -> classic.html in the same folder
  html = html.replace(/<a ([^>]*?)href="([^"]*?)(#[^"]*)?"([^>]*?)\sdata-golive="classic"/g, (m, a, href, hash, b) => {
    if (dirNew !== '' && dirNew !== 'Education') throw new Error(`classic link on unexpected page ${rel}`);
    notes.push('classic link');
    return `<a ${a}href="classic.html${hash || ''}"${b}`;
  });
  html = html.replace(/<a ([^>]*?)data-golive="classic"([^>]*?)href="([^"]*?)(#[^"]*)?"/g, (m, a, b, href, hash) => {
    if (dirNew !== '' && dirNew !== 'Education') throw new Error(`classic link on unexpected page ${rel}`);
    notes.push('classic link');
    return `<a ${a}${b}href="classic.html${hash || ''}"`;
  });
  // b) CLASSIC var in the hash shim
  html = html.replace(/var CLASSIC='[^']*';\s*\/\*golive:classic\*\//g, () => { notes.push('hash shim target'); return "var CLASSIC='classic.html';"; });
  // c) relative links into the live folder become local links
  html = html.replace(/(href|src)="((?:\.\.\/)+)Intelligent_Business_Process_Hub\/([^"#?]*)([#?][^"]*)?"/g, (m, attr, ups, tail, rest) => {
    const target = tail;
    notes.push('live-relative link');
    return `${attr}="${relLink(dirNew, target.replace(/\/$/, '') || '.', target.endsWith('/') || target === '') + (rest || '')}"`;
  });
  // d) absolute and root-relative /next/ URLs
  html = html.replace(/https:\/\/nfratello\.github\.io\/next\//g, () => { notes.push('/next/ absolute'); return `${SITE}/${LIVE}/`; });
  html = html.replace(/(["'(=])\/next\//g, (m, q) => { notes.push('/next/ root-relative'); return `${q}/${LIVE}/`; });
  // e) unlock for search
  const before = html;
  html = html.replace(/<meta name="robots" content="noindex[^"]*">\s*/g, () => { ops.noindex.push(rel); return ''; });
  html = html.replace(/<title>([^<]*?) \(preview\)([^<]*)<\/title>/, (m, a, b) => { ops.preview.push(rel); return `<title>${a}${b}</title>`; });
  const url = `${SITE}/${LIVE}/${dirNew ? dirNew + '/' : ''}`;
  if (!/rel="canonical"/.test(html)) {
    html = html.replace(/<\/title>/, `</title>\n<link rel="canonical" href="${url}">`);
    ops.canonical.push(`${rel} -> ${url}`);
  }
  return { html, notes, url, dirNew };
}
function transformOther(rel, text) {
  const notes = [];
  text = text.replace(/https:\/\/nfratello\.github\.io\/next\//g, () => { notes.push('/next/ absolute'); return `${SITE}/${LIVE}/`; });
  text = text.replace(/(["'(=])\/next\//g, (m, q) => { notes.push('/next/ root-relative'); return `${q}/${LIVE}/`; });
  return { text, notes };
}

const moved = []; // {from,to}
for (const f of nextFiles) {
  const sub = f.replace(/^next\//, '');
  const to = `${LIVE}/${sub}`;
  const base = path.posix.basename(f);
  let content = null, buf = null, notes = [];
  if (f.endsWith('/index.html') || f === 'next/index.html') {
    const r = transformHtml(f, rd(f));
    content = r.html; notes = r.notes;
    if (notes.length) { ops.rewrite.push(`${to}: ${[...new Set(notes)].join(', ')} (x${notes.length})`); }
  } else if (isText(f) && !f.endsWith('.svg')) {
    const r = transformOther(f, rd(f));
    content = r.text; notes = r.notes;
    if (notes.length) ops.rewrite.push(`${to}: ${[...new Set(notes)].join(', ')} (x${notes.length})`);
  } else buf = true;
  const destExists = tracked.has(to);
  const twin = f.endsWith('index.html') || TWIN_FILES.has(sub);
  if (destExists && !twin) {
    const cur = fs.readFileSync(path.join(ROOT, to));
    const nxt = buf ? fs.readFileSync(path.join(ROOT, f)) : Buffer.from(content);
    if (Buffer.compare(cur, nxt) === 0) { ops.skipIdentical.push(to); removals.push(f); continue; }
    ops.conflicts.push(`would overwrite a different non-twin file: ${to}`);
    continue;
  }
  ops.move.push(`${f} -> ${to}${destExists ? '  (overwrites live twin)' : ''}`);
  writes.push(buf ? { to, from: f } : { to, content });
  moved.push({ from: f, to });
  post.add(to);
}

// ---- 3. /next/ redirect pages for every page, then remove the other moved files from next/
const newPageUrls = [];
for (const f of pages) {
  const sub = f.replace(/^next\//, '');
  const dirNew = sub === 'index.html' ? '' : sub.replace(/\/index\.html$/, '');
  const url = `${SITE}/${LIVE}/${dirNew ? dirNew + '/' : ''}`;
  newPageUrls.push(url);
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>This page moved | The Hub</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${url}">
<script>location.replace(${JSON.stringify(url)} + location.search + location.hash);</script>
</head><body><p>This page moved to <a href="${url}">${url}</a>.</p></body></html>
`;
  writes.push({ to: f, content: html, redirect: true });
  ops.redirect.push(`${f} -> ${url}`);
}
const redirectSet = new Set(pages);
const removeFromNext = moved.map((m) => m.from).filter((f) => !redirectSet.has(f)).concat(removals);

// ---- 4. sitemap
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${newPageUrls.sort().map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`;
writes.push({ to: 'sitemap.xml', content: sitemap });
const robotsExists = fs.existsSync(path.join(ROOT, 'robots.txt'));
if (robotsExists && /\/next\//.test(rd('robots.txt'))) ops.conflicts.push('robots.txt still lists /next/ (edit by hand)');

// ---- 5. live URL map: nothing may end with no page
const required = new Map(); // url path -> why
for (const f of tracked) if (f.startsWith(LIVE + '/') && f.endsWith('/index.html')) required.set(f, 'live page today');
required.set(`${LIVE}/index.html`, 'Hub home');
required.set(`${LIVE}/classic.html`, 'classic Hub (hash routes, departments)');
required.set(`${LIVE}/Education/classic.html`, 'classic Education (6 outcomes)');
if (fs.existsSync(REGISTER)) {
  for (const m of fs.readFileSync(REGISTER, 'utf8').matchAll(/https:\/\/nfratello\.github\.io\/Intelligent_Business_Process_Hub\/?([^\s|)#]*)(#[^\s|)]*)?/g)) {
    if (/\.html$/.test(m[1]) || m[0].endsWith('.html')) { required.set(m[0].replace('https://nfratello.github.io/', '') + (m[0].endsWith('.html') ? '' : ''), 'short link register: ' + m[0]); continue; }
    const p = m[1].replace(/\/?$/, '/');
    required.set(`${LIVE}/${p === '/' ? '' : p}index.html`, `short link register: ${m[0]}`);
  }
}
for (const u of ['Salesforce', 'Activate']) required.set(`${LIVE}/${u}/index.html`, 'new page');
const missing = [];
for (const [f, why] of required) if (!post.has(f) && !(f === `${LIVE}/Demos/index.html`)) missing.push(`${f} (${why})`);
for (const [f, why] of required) if (f.endsWith('Demos/index.html') && !post.has(f)) missing.push(`${f} (${why})`);

// ---- 6. rewritten local links must resolve after the move
const linkProblems = [];
const removalSet = new Set(removeFromNext);
const gone = (p) => removalSet.has(p);
for (const w of writes) {
  if (!w.content || w.redirect || !w.to.endsWith('.html') || !w.to.startsWith(LIVE + '/')) continue;
  const dir = path.posix.dirname(w.to);
  for (const m of w.content.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/|\/)/i.test(u) || u.includes('{') || /[+'\s]/.test(u)) continue;
    const clean = u.split('#')[0].split('?')[0];
    if (!clean) continue;
    let target = path.posix.normalize(path.posix.join(dir, clean));
    if (clean.endsWith('/') || path.posix.extname(target) === '') target = target.replace(/\/?$/, '/') + 'index.html';
    if (gone(target) || !(post.has(target) || fs.existsSync(path.join(ROOT, target)) && !gone(target))) linkProblems.push(`${w.to} -> ${u}`);
  }
}

// ---- report
log(`FH151 go-live ${APPLY ? 'APPLY' : 'DRY RUN'}  ${new Date().toISOString()}`);
log('');
log(`COPIES (live page kept as classic.html before the move): ${ops.copy.length}`);
ops.copy.forEach((s) => log('  copy  ' + s));
log('');
log(`MOVES next/ -> ${LIVE}/ : ${ops.move.length} files (${pages.length} pages, ${ops.move.length - pages.length} shared files and assets), ${ops.skipIdentical.length} identical files skipped`);
ops.move.forEach((s) => log('  move  ' + s));
ops.skipIdentical.forEach((s) => log('  same  ' + s + ' (identical, not copied)'));
log('');
log(`PATH REWRITES: ${ops.rewrite.length} files`);
ops.rewrite.forEach((s) => log('  rewrite  ' + s));
log('');
log(`noindex removed: ${ops.noindex.length}`);
ops.noindex.forEach((s) => log('  noindex  ' + s));
log(`"(preview)" removed from <title>: ${ops.preview.length}`);
ops.preview.forEach((s) => log('  title    ' + s));
log(`canonical tags added: ${ops.canonical.length}`);
ops.canonical.forEach((s) => log('  canonical  ' + s));
log('');
log(`/next/ REDIRECT PAGES (noindex, meta refresh + canonical + location.replace): ${ops.redirect.length}`);
ops.redirect.forEach((s) => log('  redirect  ' + s));
log(`sitemap.xml: ${newPageUrls.length} URLs ${robotsExists ? '(robots.txt exists)' : '(no robots.txt in repo; nothing to update)'}`);
log(`files removed from next/ after the move: ${removeFromNext.length}`);
log('');
log(`LIVE URL CHECK: ${required.size} required page URLs, ${post.size - tracked.size >= 0 ? 'post-move tree adds ' + (post.size - tracked.size) + ' files' : ''}`);
log(missing.length ? `  FAIL: ${missing.length} live URL(s) with no page:` : '  PASS: every live URL still has a page');
missing.forEach((s) => log('    MISSING ' + s));
log(`LOCAL LINK CHECK on moved pages: ${linkProblems.length ? 'FAIL ' + linkProblems.length + ' unresolved' : 'PASS'}`);
linkProblems.slice(0, 40).forEach((s) => log('    UNRESOLVED ' + s));
log(`CONFLICTS: ${ops.conflicts.length}`);
ops.conflicts.forEach((s) => log('    CONFLICT ' + s));
const fail = missing.length || linkProblems.length || ops.conflicts.length;
log('');
log(`SUMMARY copies=${ops.copy.length} moves=${ops.move.length} identicalSkipped=${ops.skipIdentical.length} rewrites=${ops.rewrite.length} noindexRemoved=${ops.noindex.length} previewRemoved=${ops.preview.length} canonical=${ops.canonical.length} redirects=${ops.redirect.length} sitemapUrls=${newPageUrls.length} missingUrls=${missing.length} linkProblems=${linkProblems.length} conflicts=${ops.conflicts.length}`);
log(fail ? 'RESULT: FAIL' : 'RESULT: OK' + (APPLY ? '' : ' (dry run, nothing written)'));

if (!APPLY) {
  if (process.env.FH151_OUT) fs.writeFileSync(process.env.FH151_OUT, out.join('\n') + '\n');
  process.exit(fail ? 1 : 0);
}
if (fail) { console.error('Refusing to apply: fix the failures above.'); process.exit(1); }
// apply: classic copies first, then moves, then redirects, then cleanup
for (const w of writes.filter((x) => !x.redirect)) {
  const dest = path.join(ROOT, w.to);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (w.content != null) fs.writeFileSync(dest, w.content); else fs.copyFileSync(path.join(ROOT, w.from), dest);
}
for (const f of removeFromNext) fs.rmSync(path.join(ROOT, f), { force: true });
for (const w of writes.filter((x) => x.redirect)) fs.writeFileSync(path.join(ROOT, w.to), w.content);
console.log('applied');
