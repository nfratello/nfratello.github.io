// FH105: Compact the industry-page "Demo · A day in the life" section so the
// whole thing (eyebrow through moment buttons) fits one laptop screen with no
// scrolling once a visitor lands on #demo. Applied as a shared transform
// across all 10 industry pages that have a Demo section (FH99 built the
// original section, FH101 added the section-row nav above it).
import fs from 'fs';

const DIRS = ['Hospitality', 'AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];

// One-line intros, written from each industry's existing (longer) lede, in
// the same form as the Hospitality example in the FH105 prompt: "One <role>,
// one <day>, nine moments from the <first time> brief to the morning view."
const ONELINERS = {
  Hospitality: 'One duty manager, one storm night, nine moments from the 3:00&nbsp;PM brief to the morning view.',
  AEC: 'One project manager, one project day, nine moments from the 8:10&nbsp;AM brief to the morning view.',
  Energy: 'One operations director, one storm day, nine moments from the 5:00&nbsp;AM brief to the morning view.',
  FinancialServices: 'One relationship manager, one Monday, nine moments from the 8:00&nbsp;AM brief to the morning view.',
  Health: 'One supply chain director, one Monday, nine moments from the 7:05&nbsp;AM brief to the morning view.',
  HighTech: 'One account executive, one sales day, nine moments from the 7:40&nbsp;AM brief to the morning view.',
  Manufacturing: 'One plant manager, one production day, nine moments from the 7:00&nbsp;AM brief to the morning view.',
  ProfessionalServices: 'One engagement director, one month-end day, nine moments from the 7:40&nbsp;AM brief to the morning view.',
  Retail: 'One replenishment lead, one promotion week, nine moments from the 6:15&nbsp;AM brief to the morning view.',
  Telecom: 'One operations manager, one network day, nine moments from the 6:50&nbsp;AM brief to the morning view.',
};

const OLD_CSS_START = '/* FH99: A day in the life (live preview + full-screen link) */';
const OLD_CSS_END = '/* Why Microsoft */';

const NEW_CSS = `/* FH105: Demo section compacted — one-row header block, preview sized to
   the screen so eyebrow-through-moment-buttons fits one laptop window with
   no scroll once a visitor lands on #demo. */
.daysec{padding-block:20px 16px}
.daysec .dtop{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.daysec h2{font-size:30px;margin-block:4px 4px}
.daysec .lede{font-size:15.5px;margin-block-start:0;max-width:640px}
.daysec .dhead{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;margin-block-end:14px}
.daysec .dcol{flex:1;min-width:280px}
.dactions{display:flex;align-items:center;gap:12px;flex:none;flex-wrap:wrap}
.dlive{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#107c10;background:#dff6dd;border-radius:999px;padding:4px 10px 4px 8px}
.dlive i{width:7px;height:7px;border-radius:50%;background:#107c10;display:inline-block}
.dopen,.dstart{font:inherit;font-size:14px;font-weight:600;border-radius:999px;padding:10px 18px;cursor:pointer;white-space:nowrap}
.dopen{background:var(--navy,#081628);color:#fff;border:1px solid var(--navy,#081628)}
.dopen:hover{background:#0b1f3f}
.dstart{background:#fff;color:var(--navy,#081628);border:1px solid #cbd5e1}
.dstart:hover{border-color:var(--navy,#081628)}
.dall{font-size:13px;font-weight:600;color:#0f6cbd;text-decoration:none;white-space:nowrap}
.dall:hover{text-decoration:underline}
.dpv{position:relative;margin-block-start:0;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#06101f;border:1px solid rgba(15,23,42,.12);box-shadow:0 18px 40px rgba(8,22,40,.22);cursor:pointer}
.dpv iframe{position:absolute;inset:0;width:1600px;height:900px;transform-origin:0 0;border:0;pointer-events:none}
.dposter{position:absolute;inset:0}
.dposter img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dposebtn{position:absolute;inset:0;width:100%;height:100%;background:rgba(6,16,31,.28);border:0;color:#fff;font:inherit;font-weight:600;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.dex{position:absolute;right:14px;bottom:14px;z-index:2;background:#fff;color:#0b1f3f;border:0;border-radius:999px;font:inherit;font-size:13px;font-weight:700;padding:9px 16px;cursor:pointer;box-shadow:0 6px 18px rgba(8,22,40,.3)}
.dex:hover{background:#eef2f7}
.dch{display:grid;grid-template-columns:repeat(9,1fr);gap:8px;margin-block-start:10px}
.dch button{font:inherit;font-size:12px;line-height:1.3;text-align:center;border-radius:10px;border:1px solid #e2e8f0;background:#fff;color:var(--navy,#081628);padding:8px 4px;cursor:pointer}
.dch button b,.dch button br{display:inline}
.dch button.on{background:var(--navy,#081628);color:#fff;border-color:var(--navy,#081628);font-weight:700}
@media (min-width:761px){
  .dpv,.dch{width:min(100%,1240px,calc((100svh - var(--stick-top,104px) - var(--dchrome,230px)) * 1.77778));max-width:100%;margin-inline:auto}
  .dpv{min-width:560px}
}
@media (max-width:900px){.dch{grid-template-columns:repeat(5,1fr)}}
@media (max-width:760px){
  .daysec .dhead{flex-direction:column;align-items:flex-start}
  .dactions{align-items:flex-start;width:100%}
  .dopen,.dstart{width:100%}
  .dall{width:100%}
  .dex{display:none}
  .dch{display:flex;overflow-x:auto;gap:8px;padding-bottom:4px;scrollbar-width:thin}
  .dch button{flex:none;min-width:84px}
}

`;

let report = [];

for (const d of DIRS) {
  const p = `Intelligent_Business_Process_Hub/${d}/index.html`;
  let s = fs.readFileSync(p, 'utf8');
  const before = s;

  // --- 1. CSS swap ---
  const cssStart = s.indexOf(OLD_CSS_START);
  const cssEnd = s.indexOf(OLD_CSS_END);
  if (cssStart === -1 || cssEnd === -1 || cssEnd < cssStart) {
    throw new Error(`${d}: could not locate daysec CSS block`);
  }
  s = s.slice(0, cssStart) + NEW_CSS + s.slice(cssEnd);

  // --- 2. HTML swap ---
  const secStartMarker = '<section id="demo" class="sec daysec">';
  const secStart = s.indexOf(secStartMarker);
  if (secStart === -1) throw new Error(`${d}: could not locate demo section start`);
  const afterEyebrow = s.indexOf('<h2>', secStart) + 4;
  const h2End = s.indexOf('</h2>', afterEyebrow);
  if (afterEyebrow === 3 || h2End === -1) throw new Error(`${d}: could not locate h2`);
  const title = s.slice(afterEyebrow, h2End);

  const dstartMarker = '<button class="dstart" id="dStart" type="button">';
  const dstartStart = s.indexOf(dstartMarker, h2End) + dstartMarker.length;
  const dstartEnd = s.indexOf('</button>', dstartStart);
  if (dstartStart === dstartMarker.length - 1 || dstartEnd === -1) throw new Error(`${d}: could not locate dStart button`);
  const dstartText = s.slice(dstartStart, dstartEnd);

  const dpvMarker = '<div class="dpv" id="dPv"';
  const dpvStart = s.indexOf(dpvMarker, h2End);
  const dntMarker = '<p class="dnt">';
  const dntStart = s.indexOf(dntMarker, dpvStart);
  const sectionEnd = s.indexOf('</section>', dntStart) + '</section>'.length;
  if (dpvStart === -1 || dntStart === -1 || sectionEnd === -1) throw new Error(`${d}: could not locate dpv/dnt/section end`);
  const dpvAndDch = s.slice(dpvStart, dntStart).replace(/\s+$/, '');

  const oneliner = ONELINERS[d];
  if (!oneliner) throw new Error(`${d}: missing oneliner`);

  const newSection = `${secStartMarker}<div class="dhead"><div class="dcol"><div class="dtop"><span class="eyebrow">DEMO &middot; A DAY IN THE LIFE</span><span class="dlive"><i aria-hidden="true"></i>LIVE PREVIEW</span></div><h2>${title}</h2><p class="lede">${oneliner}</p></div><div class="dactions"><button class="dstart" id="dStart" type="button">${dstartText}</button><button class="dopen" id="dOpen" type="button">Open the demo</button><a class="dall" href="https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/">See all ten demos</a></div></div>\n${dpvAndDch}\n</section>`;

  s = s.slice(0, secStart) + newSection + s.slice(sectionEnd);

  // --- 3. JS: add --dchrome measurement next to the existing FH99 preview script ---
  const jsAnchor = "window.addEventListener('resize', fit);";
  const jsAnchorIdx = s.indexOf(jsAnchor);
  if (jsAnchorIdx === -1) throw new Error(`${d}: could not locate FH99 fit() resize listener`);
  const jsInsert = `${jsAnchor}\n\n  // FH105: measure the real header-block + moment-button height so the\n  // live preview's width (--dchrome, used by the .dpv/.dch CSS calc) is\n  // sized from the actual page, not a guessed constant.\n  function fitChrome() {\n    var hd = sec.querySelector('.dhead');\n    var ch = document.getElementById('dCh');\n    if (!hd || !ch) return;\n    var total = hd.getBoundingClientRect().height + ch.getBoundingClientRect().height + 60;\n    document.documentElement.style.setProperty('--dchrome', Math.ceil(total) + 'px');\n  }\n  fitChrome();\n  window.addEventListener('resize', fitChrome);`;
  s = s.slice(0, jsAnchorIdx) + jsInsert + s.slice(jsAnchorIdx + jsAnchor.length);

  if (s === before) throw new Error(`${d}: no changes made (unexpected)`);
  fs.writeFileSync(p, s);
  report.push(`${d}: OK`);
}

console.log(report.join('\n'));
