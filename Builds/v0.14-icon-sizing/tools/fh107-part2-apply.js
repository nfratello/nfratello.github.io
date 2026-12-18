#!/usr/bin/env node
/* tools/fh107-part2-apply.js — FH107 Part 2: replace the flat white
 * "Why Microsoft" chapter (<section id="vision" class="why">) with a
 * Brief-style blue glass panel on all 14 real industry pages. Content
 * (eyebrow/title/lede, the 3 move tiles, the demo/outcomes blurb) is
 * parsed out of each page's EXISTING markup and re-emitted in the new
 * layout — no new copy is invented. Per-move icon is derived from each
 * move's existing <a href> (dynamics-365 / security / copilot) because
 * every page currently (incorrectly) hard-codes pi-copilot on all three.
 * Run with --dry to preview per-file parse results without writing.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HUB = path.join(ROOT, 'Intelligent_Business_Process_Hub');

const INDUSTRY_DIRS = [
  'AEC', 'Education', 'Energy', 'FinancialServices', 'Government', 'Health',
  'HighTech', 'Hospitality', 'LegalServices', 'Manufacturing', 'Mobility',
  'ProfessionalServices', 'Retail', 'Telecom',
];

const DEMO_INDUSTRIES = new Set([
  'Hospitality', 'AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech',
  'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom',
]);

// photo asset location differs per industry (pre-existing convention)
const PHOTO_REL = {
  AEC: 'photos/why-microsoft.jpg',
  Education: 'photos/why-microsoft.jpg',
  Energy: 'photos/why-microsoft.jpg',
  FinancialServices: 'photos/why-microsoft.jpg',
  Government: 'photos/why-microsoft.jpg',
  Health: 'photos/why-microsoft.jpg',
  HighTech: 'assets/photos/why-microsoft.jpg',
  Hospitality: 'assets/photos/why-microsoft.jpg',
  LegalServices: 'photos/why-microsoft.jpg',
  Manufacturing: 'assets/photos/why-microsoft.jpg',
  Mobility: 'photos/why-microsoft.jpg',
  ProfessionalServices: 'photos/why-microsoft.jpg',
  Retail: 'photos/why-microsoft.jpg',
  Telecom: 'assets/photos/why-microsoft.jpg',
};

// object-position tuned per photo so every person is fully visible,
// head to waist, verified with Playwright screenshots (see report).
const PHOTO_POS = {
  AEC: '50% 38%',
  Education: '50% 30%',
  Energy: '50% 30%',
  FinancialServices: '50% 25%',
  Government: '50% 30%',
  Health: '50% 25%',
  HighTech: '50% 28%',
  Hospitality: '50% 15%',
  LegalServices: '50% 25%',
  Manufacturing: '50% 28%',
  Mobility: '50% 30%',
  ProfessionalServices: '50% 28%',
  Retail: '50% 28%',
  Telecom: '50% 28%',
};

const ICON_FILES = {
  copilot: '../../icons/MicrosoftCopilot.png',
  d365: '../../icons/Dynamics365-ProductFamily.png',
  security: '../../icons/MicrosoftSecurity.png',
};
function iconFor(href) {
  if (/dynamics-365/i.test(href)) return { key: 'd365', alt: 'Dynamics 365' };
  if (/security/i.test(href)) return { key: 'security', alt: 'Microsoft Security' };
  return { key: 'copilot', alt: 'Microsoft 365 Copilot' };
}

const OLD_WHY_CSS = `/* Why Microsoft */
.why{background:var(--off)}
.why .sec{display:grid;grid-template-columns:1.3fr 1fr;gap:48px;align-items:start}
.why .it{display:flex;gap:12px;margin-block-start:16px}
.why .it i{width:36px;height:36px;border-radius:50%;background:#e0f2fe;display:flex;align-items:center;justify-content:center;flex:none}
.why .it .pi{width:20px;height:20px}
.why .it b{display:block;font-size:16px}
.why .it span{display:block;font-size:14px;color:var(--muted);margin-block:4px 6px}
.why .it a{font-size:13px;font-weight:600;color:#0f6cbd;text-decoration:none}
.why .it a:hover{text-decoration:underline}
.pic{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:4/3}
.pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pic .ov{position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,22,40,.88),rgba(8,22,40,.1));display:flex;flex-direction:column;justify-content:flex-end;padding:20px;color:#fff;text-decoration:none}
.pic .ov span:first-child{font-size:12px;font-weight:700;letter-spacing:.1em;color:var(--teal-l)}
.pic .ov h4{font-size:19px;margin-block:6px 4px}
@media (max-width:900px){.why .sec{grid-template-columns:1fr}}
`;

function newWhyCss(photoPos) {
  return `/* Why Microsoft — FH107 Part 2: Brief-style blue glass panel */
#vision.why{background:radial-gradient(900px 500px at 85% 0%,#0f4c75 0%,#0b2545 55%,#081a33 100%);border-radius:24px;margin-inline:var(--page-pad);margin-block:36px 28px;color:#fff}
#vision.why .sec{max-width:var(--page-max);margin:0 auto;padding:34px 38px;display:grid;grid-template-columns:1.25fr 1fr;gap:32px;align-items:stretch}
#vision.why .eyebrow{color:#7dd3fc}
#vision.why h2{color:#fff;margin-block:4px 6px;font-size:clamp(26px,1.4vw + 1rem,32px)}
#vision.why .lede{color:rgba(255,255,255,.8);font-size:15px;margin-block-start:4px}
#vision.why .mvl{display:flex;flex-direction:column;gap:10px;margin-block-start:16px}
#vision.why .mv{display:flex;gap:14px;align-items:flex-start;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:12px 16px}
#vision.why .mv .ic{width:44px;height:44px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 4px 12px rgba(0,0,0,.25)}
#vision.why .mv .ic img{width:26px;height:26px;object-fit:contain}
#vision.why .mv b{display:block;font-size:15px;color:#fff}
#vision.why .mv span{display:block;font-size:13px;line-height:1.35;color:rgba(255,255,255,.72);margin-block:4px 6px}
#vision.why .mv a{font-size:13px;font-weight:600;color:#7dd3fc;text-decoration:none}
#vision.why .mv a:hover{text-decoration:underline}
#vision.why .phpanel{position:relative;border-radius:18px;overflow:hidden;min-height:100%;box-shadow:0 18px 40px rgba(0,0,0,.35)}
#vision.why .phpanel img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${photoPos}}
#vision.why .phpanel .ov{position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,22,40,.92),rgba(8,22,40,0) 60%);display:flex;flex-direction:column;justify-content:flex-end;padding:22px;color:#fff;text-decoration:none}
#vision.why .phpanel .pill{display:inline-block;align-self:flex-start;font-size:11px;font-weight:700;letter-spacing:.08em;color:#0b2545;background:#7dd3fc;border-radius:999px;padding:4px 11px;margin-block-end:10px}
#vision.why .phpanel h4{font-size:19px;margin-block:0 4px;color:#fff}
#vision.why .phpanel p{font-size:13px;line-height:1.35;color:rgba(255,255,255,.82);margin:0 0 10px;max-width:34ch}
#vision.why .phpanel .go2{font-size:13px;font-weight:700;color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
#vision.why .phpanel .go2:hover{text-decoration:underline}
@media (max-width:900px){#vision.why .sec{grid-template-columns:1fr;padding:26px 22px}#vision.why{margin-inline:16px}#vision.why .phpanel{aspect-ratio:16/10;min-height:0}}
`;
}

function extractSection(html, id, cls) {
  const re = new RegExp(`<section id="${id}" class="${cls}">([\\s\\S]*?)</section>`);
  const m = html.match(re);
  return m ? m[0] : null;
}

function parseVision(html) {
  const visionRe = /<span class="secsentinel"[^>]*data-sec="vision"><\/span><section id="vision" class="why">([\s\S]*?)<\/section>/;
  const m = html.match(visionRe);
  if (!m) return null;
  const whole = m[0];
  const inner = m[1];

  const eyebrowM = inner.match(/<span class="eyebrow">VISION &middot; WHY MICROSOFT FOR ([^<]*)<\/span>/);
  const h2M = inner.match(/<h2>([\s\S]*?)<\/h2>/);
  const ledeM = inner.match(/<p class="lede">([\s\S]*?)<\/p>/);

  const itRe = /<div class="it"><i[^>]*><\/i><div><b>([\s\S]*?)<\/b><span>([\s\S]*?)<\/span><a href="([^"]*)"[^>]*>([\s\S]*?)<\/a><\/div><\/div>/g;
  const moves = [];
  let im;
  while ((im = itRe.exec(inner))) {
    moves.push({ title: im[1], desc: im[2], href: im[3], linkText: im[4] });
  }

  const picM = inner.match(/<h4>A day at (.*?)<\/h4>/);

  return {
    whole,
    eyebrow: eyebrowM ? eyebrowM[1] : null,
    h2: h2M ? h2M[1] : null,
    lede: ledeM ? ledeM[1] : null,
    moves,
    company: picM ? picM[1] : null,
  };
}

function parseLede(html, id, cls) {
  const sec = extractSection(html, id, cls);
  if (!sec) return null;
  const m = sec.match(/<p class="lede">([\s\S]*?)<\/p>/);
  return m ? m[1] : null;
}

function parseH1(html) {
  const m = html.match(/<h1>([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/&amp;/g, '&') : null;
}

function buildMoveTile(move) {
  const icon = iconFor(move.href);
  return `<div class="mv"><span class="ic"><img src="${ICON_FILES[icon.key]}" alt="${icon.alt}"></span><div><b>${move.title}</b><span>${move.desc}</span><a href="${move.href}" rel="noopener" target="_blank">${move.linkText}</a></div></div>`;
}

function buildPhPanel(dir, data, demoLede, outcomesLede, h1) {
  const photoSrc = PHOTO_REL[dir];
  if (DEMO_INDUSTRIES.has(dir)) {
    const company = data.company || dir;
    const blurb = demoLede || 'See the moment-by-moment walk-through in the live demo.';
    return `<a class="phpanel" href="../Demo/${dir}/"><img src="${photoSrc}" alt=""><div class="ov"><span class="pill">DEMO &middot; A DAY IN THE LIFE</span><h4>See it run at ${company}</h4><p>${blurb}</p><span class="go2">Open the demo &rarr;</span></div></a>`;
  }
  const industryName = h1 || dir;
  const blurb = outcomesLede || 'See the outcomes end to end on this page.';
  return `<a class="phpanel" href="#outcomes"><img src="${photoSrc}" alt=""><div class="ov"><span class="pill">THE HUB</span><h4>See every ${industryName} outcome</h4><p>${blurb}</p><span class="go2">See the outcomes &rarr;</span></div></a>`;
}

function applyToFile(dir, dry) {
  const file = path.join(HUB, dir, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  const report = [];

  const data = parseVision(html);
  if (!data) { report.push('MISS: vision section not found'); return report; }
  if (!data.eyebrow || !data.h2 || !data.lede || data.moves.length !== 3 || !data.company) {
    report.push(`PARTIAL PARSE: eyebrow=${!!data.eyebrow} h2=${!!data.h2} lede=${!!data.lede} moves=${data.moves.length} company=${!!data.company}`);
  }

  const demoLede = parseLede(html, 'demo', 'sec daysec');
  const outcomesLede = parseLede(html, 'outcomes', 'sec');
  const h1 = parseH1(html);

  const moveTiles = data.moves.map(buildMoveTile).join('');
  const phPanel = buildPhPanel(dir, data, demoLede, outcomesLede, h1);

  const newSection = `<span class="secsentinel" aria-hidden="true" data-sec="vision"></span><section id="vision" class="why"><div class="sec"><div><span class="eyebrow">WHY MICROSOFT FOR ${data.eyebrow}</span><h2>${data.h2}</h2><p class="lede">${data.lede}</p><div class="mvl">${moveTiles}</div></div>${phPanel}</div></section>`;

  const crlf = html.includes('\r\n');
  const oldCss = crlf ? OLD_WHY_CSS.replace(/\n/g, '\r\n') : OLD_WHY_CSS;

  if (!dry) {
    html = html.replace(data.whole, newSection);
    const cssCount = html.split(oldCss).length - 1;
    if (cssCount === 0) { report.push('MISS: old Why Microsoft CSS block not found'); }
    else {
      const nc = newWhyCss(PHOTO_POS[dir]);
      html = html.split(oldCss).join(crlf ? nc.replace(/\n/g, '\r\n') : nc);
      report.push(`ok: CSS block replaced x${cssCount}`);
    }
    fs.writeFileSync(file, html);
  } else {
    const cssCount = html.split(oldCss).length - 1;
    report.push(`[dry] would replace section (len ${data.whole.length}) + CSS x${cssCount}`);
    report.push(`[dry] eyebrow="${data.eyebrow}" company="${data.company}" demo=${DEMO_INDUSTRIES.has(dir)} photo=${PHOTO_REL[dir]}`);
    data.moves.forEach((mv, i) => report.push(`[dry] move${i + 1}: icon=${iconFor(mv.href).key} title="${mv.title}"`));
  }
  return report;
}

function main() {
  const dry = process.argv.includes('--dry');
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const only = onlyArg ? onlyArg.replace('--only=', '').split(',') : INDUSTRY_DIRS;
  for (const dir of only) {
    const report = applyToFile(dir, dry);
    console.log(`\n=== ${dir} ===`);
    report.forEach((r) => console.log(r));
  }
}
main();
