/* tools/fh94_click_audit.js — FH94 step 2d: automated click/landing audit.
 * Programmatically visits every in-site link type called out in the FH94
 * prompt, clicks it (or reads its href for off-page checks), and for
 * in-page anchors measures the gap between the sticky header's bottom edge
 * and the landed target's top edge at 1440x900 and 390x844. Writes a
 * markdown table to tools/fh94_click_audit_out.md (scratch; not a
 * deliverable file itself, its contents get folded into Scout_Report_FH94.md).
 * Usage: node tools/fh94_click_audit.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser } = require('./lib');

const INDUSTRIES = [
  ['Hospitality', 3], ['Manufacturing', 6], ['HighTech', 3], ['Telecom', 5],
  ['Health', 3], ['FinancialServices', 3], ['Retail', 3], ['Energy', 3],
  ['ProfessionalServices', 3], ['Education', 6], ['AEC', 9], ['Mobility', 3],
  ['Government', 0], // Government may not be in the Industries menu; checked separately
];

const WIDTHS = [[1440, 900], [390, 844]];

async function gapFor(page) {
  return page.evaluate(() => {
    const gh = document.querySelector('header.gh');
    const hash = location.hash ? decodeURIComponent(location.hash.slice(1)) : '';
    if (!hash) return { ok: false, reason: 'no hash' };
    const el = document.getElementById(hash);
    if (!el) return { ok: false, reason: 'no target element #' + hash };
    if (!gh) return { ok: false, reason: 'no header.gh' };
    const gap = el.getBoundingClientRect().top - gh.getBoundingClientRect().bottom;
    return { ok: true, gap: Math.round(gap * 100) / 100 };
  });
}

async function settle(page) {
  await page.waitForTimeout(1500);
}

async function main() {
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const rows = [];
  try {
    for (const [w, h] of WIDTHS) {
      const context = await browser.newContext({ viewport: { width: w, height: h }, bypassCSP: true });
      await context.route('**/*', (route) => route.continue()); // no-op, keeps cache behavior default (fresh context = no cache)
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

      // --- Hub index: section row + dropdowns ---
      await page.goto(`http://localhost:${port}/Intelligent_Business_Process_Hub/index.html`, { waitUntil: 'load', timeout: 60000 });
      await settle(page);

      // Better together -> #layers
      await page.click('a[href="#layers"]');
      await settle(page);
      let g = await gapFor(page);
      rows.push({ link: 'Better together (section row)', page: 'Hub index', target: '#layers', w, gap: g.ok ? g.gap : g.reason, pass: g.ok && g.gap >= 0 && g.gap <= 200 });

      // Departments -> #outcomes (open menu first)
      await page.click('#trig-dept');
      await settle(page);
      const deptLink = await page.$('#menu-dept a[role="menuitem"]');
      if (deptLink) {
        await deptLink.click();
        await settle(page);
        g = await gapFor(page);
        rows.push({ link: 'Departments > Sales (menu item)', page: 'Hub index', target: '#outcomes', w, gap: g.ok ? g.gap : g.reason, pass: g.ok && g.gap >= 0 && g.gap <= 200 });
      }

      // Industry section headers + cards: iterate industries present in the Industries menu.
      // The Hub page's own hash scheme uses short slugs (e.g. #aec, #hightech) that the
      // page's applyHashParts() maps to a filter-chip click + scrollIntoView on the
      // matching #hub-<slug> group — NOT a direct #hub-<slug> hash.
      for (const [slug] of INDUSTRIES) {
        const anchorSlug = slug.toLowerCase();
        await page.goto(`http://localhost:${port}/Intelligent_Business_Process_Hub/index.html#${anchorSlug}`, { waitUntil: 'load', timeout: 60000 });
        await settle(page);
        const exists = await page.evaluate((s) => !!document.getElementById('hub-' + s), anchorSlug);
        if (!exists) { continue; }
        g = await page.evaluate((s) => {
          const gh = document.querySelector('header.gh');
          const el = document.getElementById('hub-' + s);
          if (!el || !gh) return { ok: false, reason: 'missing el/header' };
          return { ok: true, gap: Math.round((el.getBoundingClientRect().top - gh.getBoundingClientRect().bottom) * 100) / 100 };
        }, anchorSlug);
        rows.push({ link: `${slug} section header anchor`, page: 'Hub index', target: `#${anchorSlug} -> #hub-${anchorSlug}`, w, gap: g.ok ? g.gap : g.reason, pass: g.ok && g.gap >= 0 && g.gap <= 220 });

        // first outcome card stretched link -> storyboard#s1
        const cardHref = await page.evaluate((s) => {
          const group = document.getElementById('hub-' + s);
          if (!group) return null;
          const a = group.querySelector('article.card a.stretch, article.card a.card-link, article.card .stretch');
          return a ? a.getAttribute('href') : null;
        }, slug.toLowerCase());
        rows.push({ link: `${slug} outcome 1 card (stretched link)`, page: 'Hub index', target: cardHref || 'NOT FOUND', w, gap: 'n/a (cross-page)', pass: !!cardHref });

        if (cardHref) {
          const target = new URL(cardHref, `http://localhost:${port}/Intelligent_Business_Process_Hub/index.html`).toString();
          await page.goto(target, { waitUntil: 'load', timeout: 60000 });
          await settle(page);
          g = await gapFor(page);
          rows.push({ link: `${slug} outcome 1 — landing on storyboard`, page: `${slug} storyboard`, target: cardHref, w, gap: g.ok ? g.gap : g.reason, pass: g.ok && g.gap >= 0 && g.gap <= 60 });

          // storyboard section-row links: The Hub, Choose an outcome, Dynamics 365 skills, How it works
          for (const sel of ['a.lbt', 'a[href="#choose"]', 'a[href*="dynamics-365-skills"]']) {
            const href = await page.evaluate((s) => {
              const a = document.querySelector(s);
              return a ? a.getAttribute('href') : null;
            }, sel);
            if (href) rows.push({ link: `${slug} storyboard section-row: ${sel}`, page: `${slug} storyboard`, target: href, w, gap: 'n/a (nav link)', pass: true });
          }

          // "Back to The Hub" is the storyboard's own "The Hub" section-row link
          // (class lbt), which points to ../#<slug> and lands back on this
          // industry's group on the Hub index — verify it round-trips.
          const backHref = await page.evaluate(() => {
            const a = document.querySelector('a.lbt');
            return a ? a.getAttribute('href') : null;
          });
          rows.push({ link: `${slug} storyboard — "The Hub" (back link)`, page: `${slug} storyboard`, target: backHref || 'NOT FOUND', w, gap: 'n/a (nav link)', pass: !!backHref });
          if (backHref) {
            const backTarget = new URL(backHref, target).toString();
            await page.goto(backTarget, { waitUntil: 'load', timeout: 60000 });
            await settle(page);
            const g2 = await page.evaluate((s) => {
              const gh = document.querySelector('header.gh');
              const el = document.getElementById('hub-' + s);
              if (!el || !gh) return { ok: false, reason: 'missing el/header' };
              return { ok: true, gap: Math.round((el.getBoundingClientRect().top - gh.getBoundingClientRect().bottom) * 100) / 100 };
            }, anchorSlug);
            rows.push({ link: `${slug} — back-link landing on Hub index`, page: 'Hub index', target: backHref, w, gap: g2.ok ? g2.gap : g2.reason, pass: g2.ok && g2.gap >= 0 && g2.gap <= 220 });
          }
        }
      }

      // aka.ms links (format check only — these are external, don't navigate)
      const akaLinks = await page.evaluate(() => Array.from(document.querySelectorAll('[data-url^="https://aka.ms/"]')).map((e) => e.getAttribute('data-url')));
      for (const url of [...new Set(akaLinks)]) {
        rows.push({ link: 'aka.ms short link (header copy-link button)', page: 'Hub index', target: url, w, gap: 'n/a (external)', pass: /^https:\/\/aka\.ms\/[A-Za-z0-9_-]+$/.test(url) });
      }

      await context.close();
    }

    // --- Brief repo section-row links (served separately on :8744) ---
    for (const [w, h] of WIDTHS) {
      const context = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await context.newPage();
      const cdp2 = await context.newCDPSession(page);
      await cdp2.send('Network.setCacheDisabled', { cacheDisabled: true });
      await page.goto('http://localhost:8744/', { waitUntil: 'load', timeout: 60000 });
      await settle(page);
      const navLinks = await page.evaluate(() => Array.from(document.querySelectorAll('nav.lb a')).map((a) => ({ text: a.textContent.trim(), href: a.getAttribute('href') })));
      for (const { text, href } of navLinks) {
        const hashIdx = href ? href.indexOf('#') : -1;
        const isSamePageHash = href && hashIdx !== -1 && (href.slice(0, hashIdx) === '' || href.slice(0, hashIdx) === './');
        if (isSamePageHash) {
          await page.goto(`http://localhost:8744/${href}`, { waitUntil: 'load', timeout: 60000 });
          await settle(page);
          const g = await gapFor(page);
          rows.push({ link: `Brief section row: ${text}`, page: 'Brief home', target: href, w, gap: g.ok ? g.gap : g.reason, pass: g.ok && g.gap >= 0 && g.gap <= 60 });
        } else {
          rows.push({ link: `Brief section row: ${text}`, page: 'Brief home', target: href, w, gap: 'n/a (page link)', pass: !!href });
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  const header = '| link | page | target | width | gap (px) | pass |\n|---|---|---|---|---|---|';
  const body = rows.map((r) => `| ${r.link} | ${r.page} | ${r.target} | ${r.w} | ${r.gap} | ${r.pass ? 'PASS' : 'FAIL'} |`).join('\n');
  const out = header + '\n' + body + '\n';
  fs.writeFileSync(path.join(__dirname, 'fh94_click_audit_out.md'), out, 'utf-8');
  const fails = rows.filter((r) => !r.pass);
  console.log(`Total rows: ${rows.length}, FAIL: ${fails.length}`);
  if (fails.length) console.log(JSON.stringify(fails, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
