#!/usr/bin/env node
/* tools/fh115-vision-card.js — FH115 step 3 (markup+CSS): rebuild the Vision
 * film card per Reference_Vision_Film_Card.png on every industry page that
 * has a `film` section. Wraps the existing `.vw` (video + "Watch the film"
 * pill, untouched/FH113-safe) in a new `.vwframe` that adds:
 *   - 3px 4-colour rounded frame (red/green/blue/yellow) with a soft cyan glow
 *   - a muted, looping preview <video> (`.vwpreview`, IntersectionObserver-
 *     gated by assets/js/vision-card.js) laid over the poster
 *   - top-left Copilot + Dynamics 365 icon chips
 *   - top-right "Preview, no sound" pill with a red dot
 *   - a big white-circle play button (72px desktop / 60px phone) with a blue
 *     triangle and halo rings
 *   - a bottom bar: "Watch the vision" + tap-to-play subline + duration pill
 *   - a thin cyan progress line that fills while the preview plays
 * For the 3 industries with no `film` section at all (Education, Government,
 * Mobility) there is nothing to retrofit — logged separately, not touched.
 * Usage: node tools/fh115-vision-card.js [--write] [Industry ...]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./lib');

const HUB = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub');
const FILMED = ['Hospitality', 'AEC', 'Manufacturing', 'Retail', 'Health', 'FinancialServices',
  'Energy', 'HighTech', 'ProfessionalServices', 'Telecom'];

const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const only = args.filter((a) => a !== '--write');
const industries = only.length ? only : FILMED;

const CARD_CSS = `
.vwframe{position:relative;width:100%;border-radius:19px;padding:3px;margin-inline:auto;max-width:100%;background:linear-gradient(135deg,#f25022 0%,#7fba00 33%,#00a4ef 66%,#ffb900 100%);box-shadow:0 0 0 1px rgba(255,255,255,.08),0 0 28px rgba(103,232,249,.45)}
.vwframe .vw{border-radius:16px}
.vwframe .vw .play{display:none}
.vwframe .vw video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}
.vwframe .vw .vwpreview{z-index:1;opacity:0;transition:opacity .25s ease;background:#000}
.vwframe.vwplaying .vw .vwpreview{opacity:1}
.vwframe.vwfullplaying .vw .vwpreview{opacity:0;pointer-events:none}
.vwchips{position:absolute;top:14px;left:14px;z-index:3;display:flex;gap:6px}
.vwchips span{width:28px;height:28px;border-radius:50%;background:rgba(8,22,40,.72);display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)}
.vwchips img{width:16px;height:16px;display:block}
.vwpill{position:absolute;top:14px;right:14px;z-index:3;display:inline-flex;align-items:center;gap:6px;background:rgba(8,22,40,.72);color:#fff;font:600 12px "Segoe UI",Carlito,Arial,sans-serif;padding:5px 12px 5px 10px;border-radius:999px;backdrop-filter:blur(4px)}
.vwpill i{width:7px;height:7px;border-radius:50%;background:#ff4d4f;display:inline-block;flex:none}
.vwplaybtn{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:72px;height:72px;border:0;background:none;cursor:pointer;z-index:4;padding:0}
.vwcircle{position:absolute;inset:0;border-radius:50%;background:#fff;box-shadow:0 8px 28px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center}
.vwring{position:absolute;inset:-10px;border-radius:50%;border:2px solid rgba(255,255,255,.55);animation:vwring 2.4s ease-out infinite}
.vwring2{animation-delay:1.2s}
@keyframes vwring{0%{transform:scale(.82);opacity:.85}100%{transform:scale(1.4);opacity:0}}
.vwframe.vwfullplaying .vwring,.vwframe.vwfullplaying .vwplaybtn{opacity:0;pointer-events:none}
.vwbottom{position:absolute;left:14px;right:14px;bottom:14px;z-index:3;display:flex;align-items:flex-end;justify-content:space-between;gap:10px;color:#fff;pointer-events:none}
.vwcaption b{display:block;font:600 15px "Segoe UI",Carlito,Arial,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.5)}
.vwcaption small{display:block;font:400 12px "Segoe UI",Carlito,Arial,sans-serif;opacity:.9;margin-top:2px;text-shadow:0 1px 4px rgba(0,0,0,.5)}
.vwdur{flex:none;background:rgba(8,22,40,.72);padding:5px 12px;border-radius:999px;font:600 12px "Segoe UI",Carlito,Arial,sans-serif;backdrop-filter:blur(4px)}
.vwframe.vwfullplaying .vwbottom,.vwframe.vwfullplaying .vwchips,.vwframe.vwfullplaying .vwpill{display:none}
.vwprogress{position:absolute;left:3px;right:3px;bottom:3px;height:2px;background:rgba(255,255,255,.2);z-index:3;border-radius:0 0 16px 16px;overflow:hidden}
.vwprogress i{display:block;height:100%;width:0;background:#67e8f9}
@media (max-width:767px){.vwplaybtn{width:60px;height:60px}}
`.trim();

function extractDuration(vwBlock) {
  const m = /<em>([^<]+)<\/em>/.exec(vwBlock);
  return m ? m[1] : '';
}
function extractAriaLabel(vwBlock) {
  const m = /aria-label="([^"]*)"/.exec(vwBlock);
  return m ? m[1] : 'Watch the film';
}
function extractPoster(vwBlock) {
  const m = /<video[^>]*\bposter="([^"]+)"/.exec(vwBlock);
  return m ? m[1] : null;
}
function extractSrc(vwBlock) {
  const m = /<source[^>]*\bsrc="([^"]+)"/.exec(vwBlock);
  return m ? m[1] : null;
}

function buildCard(industry, vwBlock) {
  const dur = extractDuration(vwBlock) || '';
  const ariaLabel = extractAriaLabel(vwBlock);
  const poster = extractPoster(vwBlock) || `${industry}_Vision_Poster.jpg`;
  const newPoster = `${industry}_Vision_Poster.jpg`;
  const previewFile = `${industry}_Vision_Preview.mp4`;
  let vw = vwBlock.replace(`poster="${poster}"`, `poster="${newPoster}"`);
  // Insert the muted preview <video> right after the full-film <video>'s own
  // closing tag (NOT as the first child of .vw) — the page's own inline
  // script does `document.querySelector('.vw video')` (first DOM match) to
  // find the full-film video for its "Watch the film" button; if the preview
  // video were inserted first, that selector would grab the wrong video.
  // Stacking order is controlled by explicit z-index in CARD_CSS, so DOM
  // order here doesn't affect the visual layering.
  vw = vw.replace('</video>', '</video><video class="vwpreview" muted loop playsinline preload="none" aria-hidden="true"></video>');

  return `<div class="vwframe" data-industry="${industry}" data-preview="${previewFile}">${vw}` +
    `<div class="vwchips" aria-hidden="true"><span><img src="../../icons/MicrosoftCopilot.png" alt="" width="16" height="16"></span>` +
    `<span><img src="../../icons/Dynamics365-ProductFamily.png" alt="" width="16" height="16"></span></div>` +
    `<div class="vwpill"><i aria-hidden="true"></i>Preview, no sound</div>` +
    `<button class="vwplaybtn" type="button" aria-label="${ariaLabel}">` +
    `<span class="vwring vwring1" aria-hidden="true"></span><span class="vwring vwring2" aria-hidden="true"></span>` +
    `<span class="vwcircle" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="#00a4ef" d="M8 5v14l11-7z"/></svg></span></button>` +
    `<div class="vwbottom"><div class="vwcaption"><b>Watch the vision</b><small>Tap to play the full film with sound</small></div>` +
    (dur ? `<div class="vwdur">${dur}</div>` : '') + `</div>` +
    `<div class="vwprogress" aria-hidden="true"><i></i></div></div>`;
}

function processIndustry(industry) {
  const file = path.join(HUB, industry, 'index.html');
  if (!fs.existsSync(file)) { console.log(`${industry}: SKIP (no index.html)`); return; }
  let content = fs.readFileSync(file, 'utf8');
  const orig = content;

  const vwMatch = /<div class="vw">[\s\S]*?<\/div><\/div><\/section>/.exec(content);
  // Fall back to a narrower match: the .vw block ends at its own </div>,
  // immediately followed by the closing </div></section> of the film panel.
  const m = /<div class="vw">[\s\S]*?<\/video><\/div>|<div class="vw">[\s\S]*?<\/button><\/div>/.exec(content);
  if (!m) { console.log(`${industry}: SKIP (no .vw film block found — no film section)`); return; }
  const vwBlock = m[0];

  if (/vwframe/.test(content)) { console.log(`${industry}: NOCHANGE (already has .vwframe)`); return; }

  const card = buildCard(industry, vwBlock);
  content = content.replace(vwBlock, card);

  // Inject the card CSS once, right after the existing `.vw{...}` rule.
  content = content.replace(/(\.vw\{[^}]*\})/, `$1${CARD_CSS}`);

  // Add the shared vision-card.js script if not already present.
  if (!/vision-card\.js/.test(content)) {
    content = content.replace('</body>', '<script src="/assets/js/vision-card.js" defer></script></body>');
  }

  if (content === orig) { console.log(`${industry}: NOCHANGE`); return; }

  if (WRITE) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`${industry}: WROTE ${file}`);
  } else {
    console.log(`${industry}: OK (dry run) dur="${extractDuration(vwBlock)}"`);
  }
}

for (const ind of industries) processIndustry(ind);
