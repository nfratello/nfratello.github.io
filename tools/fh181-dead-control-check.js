#!/usr/bin/env node
/* tools/fh181-dead-control-check.js (FH181)
 * Fails on any /next/ element that looks like a button or link (cursor:pointer, class link/btn/button/chip-as-control,
 * or underlined span/div) but does nothing: no href, no click handler (attribute or listener), no form role.
 * Rendered in the shared browser; click listeners are read through CDP so script-attached handlers count.
 * Usage: node tools/fh181-dead-control-check.js [--verbose] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, startStaticServer, launchBrowser, runPool } = require('./lib');

const NEXT = path.join(REPO_ROOT, 'next');
const VERBOSE = process.argv.includes('--verbose');

function pages(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) pages(p, out); else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

// Runs in the page. Marks candidates with data-fh181 so the Node side can ask CDP about listeners.
function markCandidates() {
  const NATIVE = new Set(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY', 'LABEL', 'OPTION']);
  const CTRL_CLASS = /(^|\s)(link|btn|button)(\s|$)/;
  const out = [];
  let i = 0;
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    if (NATIVE.has(el.tagName)) {
      if (el.tagName === 'A' && !el.hasAttribute('href') && !el.hasAttribute('onclick') && !el.hasAttribute('role')) {
        el.setAttribute('data-fh181', String(i++));
        out.push({ id: el.getAttribute('data-fh181'), kind: 'a-no-href' });
      }
      continue;
    }
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const cls = typeof el.className === 'string' ? el.className : '';
    const CTRL_CHIP = /(^|\s)chip(\s|$)/.test(cls) && /^(replay|default order|sort|all\b|see all|show|hide|more|filter|reset|clear)/i.test((el.textContent || '').trim());
    const looks = cs.cursor === 'pointer' || CTRL_CLASS.test(cls) || CTRL_CHIP ||
      (['SPAN', 'DIV'].includes(el.tagName) && cs.textDecorationLine.includes('underline') && el.children.length === 0);
    if (!looks) continue;
    // Anything inside a real control or carrying a role/onclick is fine.
    if (el.closest('a[href],button,summary,label,[role],[onclick],select,input')) continue;
    el.setAttribute('data-fh181', String(i++));
    out.push({ id: el.getAttribute('data-fh181'), kind: 'looks-clickable' });
  }
  return out;
}

async function checkPage(browser, base, file) {
  const rel = path.relative(NEXT, path.dirname(file)).replace(/\\/g, '/');
  const url = base + '/next/' + (rel ? rel + '/' : '');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const bad = [];
  try {
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const cands = await page.evaluate(markCandidates);
    if (cands.length) {
      const cdp = await ctx.newCDPSession(page);
      for (const c of cands) {
        const info = await page.evaluate((id) => {
          const el = document.querySelector('[data-fh181="' + id + '"]');
          const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
          const hasRow = !!el.closest('tr[onclick],[onclick]');
          return { text, tag: el.tagName.toLowerCase(), cls: String(el.className || ''), hasRow };
        }, c.id);
        // Walk self + ancestors (below body); any click-type listener counts.
        const handled = await (async () => {
          const { result } = await cdp.send('Runtime.evaluate', {
            expression: `document.querySelector('[data-fh181="${c.id}"]')`,
          });
          let objId = result.objectId;
          for (let depth = 0; objId && depth < 12; depth++) {
            const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: objId });
            if (listeners.some((l) => ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'keydown', 'touchstart'].includes(l.type))) return true;
            const parent = await cdp.send('Runtime.callFunctionOn', {
              objectId: objId,
              functionDeclaration: 'function(){var p=this.parentElement;return (p&&p!==document.body)?p:null}',
            });
            objId = parent.result && parent.result.objectId;
          }
          return false;
        })();
        if (c.kind === 'a-no-href' || !handled) bad.push(`${info.tag}.${info.cls.trim().replace(/\s+/g, '.')} "${info.text}"`);
      }
    }
  } finally { await ctx.close(); }
  return { rel: rel || '(Hub home)', bad };
}

(async () => {
  const files = pages(NEXT, []);
  const { server, port } = await startStaticServer(REPO_ROOT);
  const browser = await launchBrowser();
  const results = [];
  await runPool(files, 4, async (f) => { results.push(await checkPage(browser, 'http://127.0.0.1:' + port, f)); });
  await browser.close();
  server.close();
  let total = 0;
  for (const r of results.sort((a, b) => a.rel.localeCompare(b.rel))) {
    total += r.bad.length;
    if (r.bad.length && (VERBOSE || true)) { console.log('FAIL ' + r.rel); r.bad.forEach((b) => console.log('   dead control: ' + b)); }
  }
  console.log(total ? `FAIL: ${total} dead control(s) on /next/` : `PASS: no dead controls on ${files.length} /next/ pages`);
  process.exit(total ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
