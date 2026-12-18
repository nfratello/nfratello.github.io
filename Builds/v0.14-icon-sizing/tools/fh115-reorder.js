#!/usr/bin/env node
/* tools/fh115-reorder.js — FH115 step 1: reorder industry-page sections to
 * Header, Hero, Better together, Vision film (film), Outcomes, Demo day-in-
 * the-life (day/demo), Customer stories (stories), Why Microsoft (why,
 * renamed from the legacy id="vision"), Get The Brief (brief). Also fixes
 * the Outcomes-menu count/list bug (selector only matched the first card on
 * pages where the markup mixes `.oc.ocd` and plain `.oc` cards) and keeps
 * the nav "Vision" link + scrollspy working after the id rename.
 * Usage: node tools/fh115-reorder.js [--write] [Industry ...] */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const HUB = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub');
const ALL = ['Hospitality', 'AEC', 'Manufacturing', 'Retail', 'Health', 'FinancialServices',
  'Energy', 'HighTech', 'ProfessionalServices', 'Education', 'Government', 'Mobility', 'Telecom'];

const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const only = args.filter((a) => a !== '--write');
const industries = only.length ? only : ALL;

function matchTag(content, re) {
  const m = re.exec(content);
  return m ? m : null;
}

function findSectionBlock(content, idAttrRe) {
  const m = idAttrRe.exec(content);
  if (!m) return null;
  const tagStart = m.index;
  const closeIdx = content.indexOf('</section>', tagStart);
  if (closeIdx === -1) return null;
  const end = closeIdx + '</section>'.length;
  // Walk backwards over any immediately-adjacent prefix spans (secsentinel, #day marker).
  let start = tagStart;
  while (true) {
    const before = content.slice(0, start);
    const sentinel = /<span class="secsentinel"[^>]*><\/span>$/.exec(before);
    if (sentinel) { start = sentinel.index; continue; }
    const dayspan = /<span id="day"><\/span>$/.exec(before);
    if (dayspan) { start = dayspan.index; continue; }
    break;
  }
  return { start, end, text: content.slice(start, end) };
}

function processIndustry(industry) {
  const file = path.join(HUB, industry, 'index.html');
  if (!fs.existsSync(file)) {
    console.log(`${industry}: SKIP (no index.html)`);
    return;
  }
  let content = fs.readFileSync(file, 'utf8');
  const orig = content;

  // Global CSS/id rename: the "Why Microsoft" section is literally id="vision"
  // today (a leftover mislabel — the page's own comment already lists the
  // canonical anchor set as hero/together/film/outcomes/stories/why/brief).
  // Rename the CSS id-selector first (only ever used for this section).
  content = content.replace(/#vision\b/g, '#why');

  const hero = findSectionBlock(content, /<section class="hero" id="hero">/);
  const why = findSectionBlock(content, /<section id="vision" class="why">/);
  const together = findSectionBlock(content, /<section id="together" class="sec">/);
  const film = findSectionBlock(content, /<section id="film" class="filmpanel">/);
  const outcomes = findSectionBlock(content, /<section id="outcomes" class="sec">/);
  const stories = findSectionBlock(content, /<section id="stories" class="sec">/);
  const demo = findSectionBlock(content, /<section id="demo" class="sec daysec">/);
  const brief = findSectionBlock(content, /<section id="brief" class="brief">/);

  if (!hero || !why || !together || !outcomes || !stories || !brief) {
    console.log(`${industry}: FAIL — missing a required section block (hero/why/together/outcomes/stories/brief)`);
    return;
  }

  // Sanity: the whole section run must be contiguous (no stray markup between
  // blocks) so a straight slice-and-reassemble is safe.
  const present = [hero, why, together, film, outcomes, stories, demo, brief].filter(Boolean);
  present.sort((a, b) => a.start - b.start);
  const spanStart = present[0].start;
  const spanEnd = present[present.length - 1].end;
  // Gaps between blocks are allowed, but only if whitespace-only (observed:
  // "\r\n\r\n" between adjacent sections on some pages). Record each gap's
  // text so it can be preserved when the blocks are reassembled in the new
  // order (using the gap that preceded hero as the generic inter-section
  // separator, falling back to the first gap found).
  let cursor = spanStart;
  let contiguous = true;
  const gapAfter = new Map(); // block -> whitespace text that followed it originally
  for (const b of present) {
    if (b.start !== cursor) {
      const gap = content.slice(cursor, b.start);
      if (!/^\s*$/.test(gap)) { contiguous = false; break; }
    }
    cursor = b.end;
  }
  if (cursor !== spanEnd && /^\s*$/.test(content.slice(cursor, spanEnd))) {
    // trailing whitespace-only gap: fine, ignore.
  } else if (cursor !== spanEnd) {
    contiguous = false;
  }
  if (!contiguous) {
    console.log(`${industry}: FAIL — section run is not contiguous, skipping (needs manual review)`);
    return;
  }
  // Pick a representative separator (first observed inter-block gap, or a
  // sane default) to re-insert between blocks when reassembling.
  let SEP = '\r\n\r\n';
  {
    let c2 = spanStart;
    for (const b of present) {
      if (b.start !== c2) { SEP = content.slice(c2, b.start); break; }
      c2 = b.end;
    }
  }

  // Rename the why section's own id + strip its old leading sentinel, we
  // rebuild a fresh one at its new position.
  let whyText = why.text.replace(/^<span class="secsentinel"[^>]*><\/span>/, '');
  whyText = whyText.replace('<section id="vision" class="why">', '<section id="why" class="why">');
  whyText = '<span class="secsentinel" aria-hidden="true" data-sec="why"></span>' + whyText;

  // "together" becomes the first section of the Vision cluster (together +
  // film) — give it the sentinel the old (mislabeled) vision section used to
  // own, so the nav "Vision" tab keeps highlighting correctly via the
  // existing SECTION_GROUP = {vision: ...} mapping (unchanged).
  let togetherText = together.text.replace(/^<span class="secsentinel"[^>]*><\/span>/, '');
  togetherText = '<span class="secsentinel" aria-hidden="true" data-sec="vision"></span>' + togetherText;

  const orderedBlocks = [hero.text, togetherText];
  if (film) orderedBlocks.push(film.text);
  orderedBlocks.push(outcomes.text);
  if (demo) orderedBlocks.push(demo.text);
  orderedBlocks.push(stories.text);
  orderedBlocks.push(whyText);
  orderedBlocks.push(brief.text);

  content = content.slice(0, spanStart) + orderedBlocks.join(SEP) + content.slice(spanEnd);

  // Nav "Vision" link must point at a real id now that #vision no longer
  // exists — point it at #together, the new first section of the cluster.
  // (Note: the blanket #vision->#why rename above already clobbered the
  // original href="#vision" text to href="#why" on every page, so fix the
  // resulting href rather than matching the pre-rename string.)
  content = content.replace(
    /(<a data-s="vision" href="#)why(">Vision<\/a>)/,
    '$1together$2'
  );

  // Keep the anchor allow-list (redirect-to-Outcomes-page guard) working:
  // add 'why', keep 'vision' for harmless backward compatibility.
  content = content.replace(
    /var ownAnchors = \[([^\]]*)\];/,
    (m0, inner) => {
      if (/'why'/.test(inner)) return m0;
      return `var ownAnchors = [${inner.trim().replace(/,\s*$/, '')}, 'why'];`;
    }
  );

  // Outcomes dropdown: the count/list must reflect every outcome card, not
  // just ones with the extra ".ocd" class (bug: first card only on pages
  // that mix the div.oc.ocd wrapper with plain a.oc anchors).
  content = content.replace(
    "var items = Array.prototype.slice.call(document.querySelectorAll('#outcomes .oc.ocd'));",
    "var items = Array.prototype.slice.call(document.querySelectorAll('#outcomes .oc'));"
  );
  content = content.replace(
    "var link = it.querySelector('a.ocx');",
    "var link = it.matches('a') ? it : (it.querySelector('a.ocx') || it.querySelector('a'));"
  );

  if (content === orig) {
    console.log(`${industry}: NOCHANGE (already matches? check manually)`);
    return;
  }

  if (WRITE) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`${industry}: WROTE ${file}`);
  } else {
    console.log(`${industry}: OK (dry run) — film=${!!film} demo=${!!demo}`);
  }
}

for (const ind of industries) processIndustry(ind);
