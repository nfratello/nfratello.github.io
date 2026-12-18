#!/usr/bin/env node
/* FH95 — builds the Hospitality & Travel industry page from
   data/industries/hospitality.json. Pattern follows tools/fh93/build-page.mjs:
   a small Node script assembles one static HTML file from a template plus a
   JSON data file, so a later prompt (FH100) can point this same builder at a
   new industry's JSON file. Run: node tools/fh95/build-hospitality.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..', '..');

const data = JSON.parse(readFileSync(path.join(root, 'Intelligent_Business_Process_Hub/data/industries/hospitality.json'), 'utf8'));
const globalChrome = readFileSync(path.join(root, 'tools/fh93/global-chrome.css'), 'utf8');
const icons = readFileSync(path.join(root, 'tools/fh95/icons.css'), 'utf8');

// Subscriber count is read live from the Brief repo's own data file at build
// time (per spec: "don't hardcode") — never typed in by hand.
// FH102 design-standards.md rule 44: round down to the nearest 500, shown as "N+".
const subsPath = path.resolve(root, '..', 'microsoft-brief', 'assets', 'data', 'subscribers.json');
const subs = JSON.parse(readFileSync(subsPath, 'utf8'));
const subsRounded = Math.floor(subs.linkedin_subscribers / 500) * 500;
const subsText = subsRounded.toLocaleString('en-US') + '+';

function esc(s) {
  return String(s).replace(/&(?!amp;|nbsp;|#)/g, '&amp;');
}

const lockupPill = `<div class="lockup pill" aria-label="Microsoft Copilot plus Dynamics 365"><span class="pi pi-copilot" aria-hidden="true"></span><b>Copilot</b><span class="plus" aria-hidden="true">+</span><span class="pi pi-d365" aria-hidden="true"></span><b>Dynamics&nbsp;365</b></div>`;
const lockupSm = `<span class="lockup sm" aria-label="Microsoft Copilot plus Dynamics 365"><span class="pi pi-copilot" aria-hidden="true"></span><b>Copilot</b><span class="plus" aria-hidden="true">+</span><span class="pi pi-d365" aria-hidden="true"></span><b>Dynamics&nbsp;365</b></span>`;

const header = `<header class="gh"><div class="ghr"><a aria-label="Becoming Frontier home" class="lock" href="../../Frontier_Home.html"><img alt="Microsoft" class="mslogo" height="20" src="https://nfratello.github.io/icons/microsoft-logo-full.svg" style="aspect-ratio:4.6889" /><span aria-hidden="true" class="ldiv"></span><span class="site">Becoming Frontier</span></a><nav aria-label="Frontier sites" class="gnav"><a href="https://nfratello.github.io/microsoft-brief/">The Brief</a><a aria-current="page" class="on" href="../">The Hub</a><a href="https://nfratello.github.io/microsoft-brief/coach/">The Coach</a><a class="cta" href="https://nfratello.github.io/microsoft-brief/#join">Subscribe</a><span class="fw-bar"><span aria-hidden="true" class="fwdiv"></span><span class="fwt">Built with Copilot <img alt="" height="14" src="../../icons/MicrosoftCopilot.png" width="14"/></span><span aria-hidden="true">|</span><button aria-label="Copy link https://aka.ms/BusinessProcessHub/Hospitality" class="aka" data-url="https://aka.ms/BusinessProcessHub/Hospitality" title="https://aka.ms/BusinessProcessHub/Hospitality" type="button"><svg aria-hidden="true" class="akl-i" fill="none" focusable="false" height="14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="14"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg><span aria-live="polite" class="akl">aka.ms/BusinessProcessHub/Hospitality</span></button></span></nav><details class="gmenu"><summary aria-label="Menu">Menu</summary><nav aria-label="Frontier sites"><span class="fw-bar"><span aria-hidden="true" class="fwdiv"></span><span class="fwt">Built with Copilot <img alt="" height="14" src="../../icons/MicrosoftCopilot.png" width="14"/></span><span aria-hidden="true">|</span><button aria-label="Copy link https://aka.ms/BusinessProcessHub/Hospitality" class="aka" data-url="https://aka.ms/BusinessProcessHub/Hospitality" title="https://aka.ms/BusinessProcessHub/Hospitality" type="button"><svg aria-hidden="true" class="akl-i" fill="none" focusable="false" height="14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="14"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg><span aria-live="polite" class="akl">aka.ms/BusinessProcessHub/Hospitality</span></button></span><a href="https://nfratello.github.io/microsoft-brief/">The Brief</a><a aria-current="page" class="on" href="../">The Hub</a><a href="https://nfratello.github.io/microsoft-brief/coach/">The Coach</a><a class="cta" href="https://nfratello.github.io/microsoft-brief/#join">Subscribe</a></nav></details></div><nav aria-label="Hospitality &amp; Travel sections" class="lb"><div class="lbw"><a class="lbt" href="../#${data.hubAnchor}">The Hub</a><span aria-hidden="true" class="sl">/</span><b class="cur">Hospitality &amp; Travel</b><a href="#together">Better together</a><a href="#film">The film</a><a href="#outcomes">Outcomes</a><a href="#stories">Customer stories</a><a href="#why">Why Microsoft</a><a href="#brief">Get The Brief</a></div><div class="rule"></div></nav><span aria-hidden="true" class="mstrip"></span></header>`;

const togetherLayers = data.together.layers.map(l => `<div class="layer" style="--c:${l.color}"><div class="lh"><span aria-hidden="true" class="pi ${l.pi}"></span><b style="color:${l.color}">${esc(l.label)}</b></div><p>${esc(l.body)}</p></div>`).join('');

const filmFacts = data.film.facts.map(f => `<li>${f}</li>`).join('');

const outcomeCards = data.outcomes.cards.map((c, i) => {
  const accentColors = ['#0e7490', '#7c3aed', '#c2410c'];
  const acc = accentColors[i % accentColors.length];
  return `<a class="oc" href="${data.outcomesPath}#${c.anchor}" style="--acc:${acc}"><div class="ph"><img class="cv" src="${c.cardPhoto}" alt=""><div class="fd"></div><div class="cg"><span class="big"><span class="ic" aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16"><path fill="#fff" d="M3 6v9h2v-2h10v2h2v-5a2 2 0 0 0-2-2H9v3H5V6z"/></svg></span>HOSPITALITY</span><span class="pp">${esc(c.process)}</span></div></div><div class="bd">${lockupSm}<h4>${esc(c.cardHeadline)}</h4><div class="who"><img class="pc" src="${c.persona}" alt=""><span><b>${esc(c.personaName)}</b><span class="role">${esc(c.personaRole)}</span></span></div><span class="go">Open the storyboard</span></div></a>`;
}).join('');

const storyCards = data.stories.cards.map(s => {
  const logo = s.logo ? `<img src="${s.logo}" alt="${esc(s.company)} logo">` : `<span class="txt">${esc(s.company)}</span>`;
  const products = s.products.map(p => `<span>${esc(p)}</span>`).join('');
  return `<div class="st"><div class="lg">${logo}</div><div class="n">${esc(s.stat)}</div><div class="w">${esc(s.who)}</div><h4>${esc(s.h4)}</h4><p>${esc(s.body)}</p><div class="pr">${products}</div><a href="${s.url}" rel="noopener" target="_blank">Read the story</a></div>`;
}).join('');

const whyMoves = data.why.moves.map(m => `<div class="it"><i aria-hidden="true" class="pi pi-copilot"></i><div><b>${esc(m.title)}</b><span>${esc(m.body)}</span><a href="${m.url}" rel="noopener" target="_blank">${esc(m.linkText)}</a></div></div>`).join('');

const footer = `<footer><div class="flinks"><a href="https://nfratello.github.io/Frontier_Home.html">Frontier with Microsoft</a><a href="https://nfratello.github.io/design-standards.md">Design standards</a></div>Illustrative scenarios. Contoso Hospitality and all people shown are fictional. Figures in the Outcomes and film sections are examples, not customer results. Figures in Customer stories are drawn from each company's own public Microsoft customer story, linked above. Product names were checked against Microsoft Learn in December 2026.<span class="fw-bar"><span aria-hidden="true" class="fwdiv"></span><span class="fwt">Built with Copilot <img alt="" height="14" src="../../icons/MicrosoftCopilot.png" width="14"/></span><span aria-hidden="true">|</span><button aria-label="Copy link https://aka.ms/BusinessProcessHub/Hospitality" class="aka" data-url="https://aka.ms/BusinessProcessHub/Hospitality" title="https://aka.ms/BusinessProcessHub/Hospitality" type="button"><svg aria-hidden="true" class="akl-i" fill="none" focusable="false" height="14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="14"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg><span aria-live="polite" class="akl">aka.ms/BusinessProcessHub/Hospitality</span></button><span aria-hidden="true" class="fwdiv"></span><span class="fwt">Orchestrated by <a href="https://linkedin.com/in/nickfratello" rel="noopener" target="_blank">Nick Fratello</a></span></span></footer>`;

const style = `
:root{--page-max:1240px;--page-pad:28px;--navy:#081628;--teal:#0e7490;--teal-l:#67e8f9;--ink:#242424;--muted:#6b7280;--off:#f8fafc}
*{box-sizing:border-box}
body{margin:0;font-family:"Segoe UI",Carlito,Arial,sans-serif;color:var(--ink);background:#fff;line-height:1.5}
h1,h2,h3,h4{font-family:"Segoe UI Semibold","Segoe UI",Carlito,Arial,sans-serif;margin:0}
img{max-width:100%}
a{color:inherit}
.eyebrow{font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--teal)}
.lede{font-size:18px;color:var(--muted);max-width:640px;margin:10px 0 0}
section{scroll-margin-top:calc(var(--stick-top, 104px) + 16px)}
.wrap{max-width:var(--page-max);margin:0 auto;padding-inline:var(--page-pad)}
@media (max-width:760px){.wrap{padding-inline:16px}}
${globalChrome}
.gh .lb b.cur{color:#242424;font-weight:700;font-size:15px;white-space:nowrap}
.gh .lb .sl{color:#9ca3af;font-weight:400;margin-inline:-6px 0}
${icons}
.pi{display:inline-block;width:18px;height:18px;background-size:contain;background-repeat:no-repeat;background-position:center;flex:none}
.lockup{display:inline-flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:12px 20px}
.lockup .pi{width:32px;height:32px}
.lockup b{font-size:20px;font-weight:600;color:#0f172a}
.lockup .plus{color:#94a3b8;font-weight:600;font-size:20px}
.lockup.sm{padding:0;background:none;gap:6px}
.lockup.sm .pi{width:22px;height:22px}
.lockup.sm b{font-size:14px;font-weight:600;color:var(--ink)}
.lockup.sm .plus{font-size:14px}
.lockup.pill{background:#ffffff;border-radius:999px;padding:10px 22px;border:0;margin-block-start:28px;white-space:nowrap}
.lockup.pill .pi{width:22px;height:22px;flex:none}
.lockup.pill b{font-size:18px;font-weight:600;color:#242424}
.lockup.pill .plus{color:#9ca3af;font-weight:600}

/* Hero — photo scoped to img.ph only so pill icons above are never stretched
   by a generic ".hero img" rule (FH95 known-bug fix). */
.hero{position:relative;min-height:540px;background:var(--navy);color:#fff;overflow:hidden}
.hero .phwrap{position:absolute;inset-block:0;inset-inline-start:calc(max(0px,(100% - var(--page-max)) / 2) + var(--page-pad) + 560px + 40px);inset-inline-end:0;width:auto;max-width:none;height:100%;overflow:hidden}
.hero img.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:100% 30%}
.hero .fade{position:absolute;inset:0;background:linear-gradient(90deg,#081628 0%,rgba(8,22,40,.85) 6%,rgba(8,22,40,0) 14%)}
.hero .in{position:relative;max-width:var(--page-max);margin:0 auto;padding-block:72px 64px;padding-inline:var(--page-pad)}
.hero h1{font-size:clamp(34px,2.6vw + 1rem,46px);line-height:1.1;margin-block:14px 18px;max-width:600px;text-wrap:balance}
@media (max-width:1099px){
  .hero{display:flex;flex-direction:column}
  .hero .phwrap{position:static;order:-1;width:100%;max-width:none;height:auto;aspect-ratio:16/9}
  .hero img.ph{position:static;width:100%;height:100%;object-position:68% 30%}
  .hero .fade{display:none}
}
@media (max-width:760px){.hero .in{padding-inline:16px}}

.sec{max-width:var(--page-max);margin:0 auto;padding-block:64px 24px;padding-inline:var(--page-pad)}
@media (max-width:760px){.sec{padding-inline:16px}}
.sec h2{font-size:clamp(26px,1.6vw + 1rem,34px);margin-block:8px 10px;text-wrap:balance}

/* Better together triad */
.tri{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-block-start:32px}
.layer{border:1px solid #e5e7eb;border-block-start:4px solid var(--c);background:#fff;border-radius:12px;padding:22px}
.layer .lh{display:flex;align-items:center;gap:10px}
.layer .lh .pi{width:28px;height:28px}
.layer p{margin-block:12px 0 0;color:var(--muted)}
@media (max-width:900px){.tri{grid-template-columns:1fr}}

/* Film panel */
.filmpanel{background:var(--navy);color:#fff}
.filmpanel .sec{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}
.filmpanel .eyebrow{color:var(--teal-l)}
.filmpanel h2{font-size:clamp(26px,1.6vw + 1rem,34px)}
.filmpanel .lede{color:#cbd5e1}
.fl{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-direction:column;gap:8px;font-size:15px;color:#e2e8f0}
.fl b{color:#fff}
.fn{font-size:13px;color:#94a3b8;margin-block-start:18px}
.vw{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:#000}
.vw video{display:block;width:100%;height:100%;object-fit:cover}
.vw .play{position:absolute;left:22px;bottom:20px;display:inline-flex;align-items:center;gap:10px;border:0;border-radius:999px;background:rgba(255,255,255,.96);padding:6px 18px 6px 6px;font:600 15px "Segoe UI",Carlito,Arial;color:#081628;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;transition:transform .15s}
.vw .play:hover{transform:translateY(-2px)}
.vw .play .pc{width:40px;height:40px;border-radius:50%;background:#67e8f9;display:flex;align-items:center;justify-content:center;flex:none}
@media (max-width:900px){.filmpanel .sec{grid-template-columns:1fr}}

/* Outcomes — FH94 compact card family (custom class names, same visual spec:
   2:1 photo, industry badge + process pill on a navy fade, small Copilot+D365
   lockup, compact body, whole card clickable). */
.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-block-start:28px}
@media (max-width:980px){.row3{grid-template-columns:1fr}}
.oc{display:flex;flex-direction:column;text-decoration:none;color:inherit;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;transition:transform .15s ease,box-shadow .15s ease}
.oc:hover,.oc:focus-visible{transform:translateY(-3px);box-shadow:0 12px 28px rgba(15,23,42,.14)}
.oc .ph{position:relative;aspect-ratio:2/1;overflow:hidden;background:var(--navy)}
.oc .ph img.cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;margin:0}
.oc .ph .fd{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,22,40,.92) 0%,rgba(8,22,40,.75) 30%,rgba(8,22,40,0) 58%)}
.oc .ph .cg{position:absolute;left:16px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px;max-width:70%;z-index:1}
.oc .ph .big{display:flex;align-items:center;gap:8px;color:#fff;font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;text-shadow:0 1px 3px rgba(0,0,0,.3)}
.oc .ph .ic{width:30px;height:30px;border-radius:50%;background:var(--acc,#0e7490);display:flex;align-items:center;justify-content:center;flex:none}
.oc .ph .pp{color:#fff;font-size:13px;font-weight:600;padding:6px 12px;border-radius:999px;background:var(--acc,#0e7490);display:inline-block;width:fit-content}
.oc .bd{padding:18px;display:flex;flex-direction:column;gap:10px;flex:1}
.oc h4{font-size:18px;line-height:1.3;text-wrap:balance}
.oc .who{display:flex;align-items:center;gap:10px}
.oc .who img.pc{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none}
.oc .who b{display:block;font-size:14px}
.oc .who .role{font-size:12px;color:var(--teal)}
.oc .go{margin-top:auto;padding-top:6px;color:#0f6cbd;font-weight:600;font-size:13px;display:inline-flex;align-items:center;gap:4px}
.oc .go::after{content:"";width:12px;height:12px;background:currentColor;mask:url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>') center/contain no-repeat}

/* Customer stories */
.cs{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-block-start:28px}
@media (max-width:980px){.cs{grid-template-columns:1fr}}
.st{border:1px solid #e2e8f0;border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:10px}
.st .lg{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 18px;display:flex;align-items:center;justify-content:center;min-height:52px}
.st .lg img{max-height:32px;max-width:160px;object-fit:contain}
.st .lg .txt{font-weight:700;font-size:16px;color:var(--ink)}
.st .n{font-size:30px;font-weight:700;color:var(--teal)}
.st .w{font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--muted)}
.st h4{font-size:17px;line-height:1.35;text-wrap:balance}
.st p{font-size:14px;color:var(--muted);margin:0}
.st .pr{display:flex;gap:6px;flex-wrap:wrap}
.st .pr span{font-size:11px;font-weight:600;color:#242424;background:var(--off);border-radius:999px;padding:4px 10px}
.st a{margin-top:auto;padding-top:6px;color:#0f6cbd;font-weight:600;font-size:13px;text-decoration:none}
.st a:hover{text-decoration:underline}
.more{margin:18px 0 0;text-align:right}
.more a{font-size:15px;font-weight:600;color:#0f6cbd;text-decoration:none}
.more a:hover{text-decoration:underline}
.more a::after{content:" \\2197";font-size:13px}

/* Why Microsoft */
.why{background:var(--off)}
.why .sec{display:grid;grid-template-columns:1.3fr 1fr;gap:48px;align-items:start}
.why .it{display:flex;gap:14px;margin-block-start:22px}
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

/* Get The Brief */
.brief{background:var(--navy);color:#fff}
.brief .sec{display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;padding-block:48px}
.brief h3{font-size:24px}
.brief p{color:#cbd5e1;max-width:520px;margin:8px 0 0}
.brief .cta{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.brief .jn{font-size:15px;color:#e2e8f0}
.brief .jn b{color:#fff}
.brief .li{background:#0a66c2;color:#fff;border-radius:8px;padding:10px 20px;font-weight:600;font-size:14px;text-decoration:none;display:inline-block}
.brief .li:hover{background:#004182}

footer{background:var(--navy);color:#94a3b8;font-size:13px;padding:32px var(--page-pad) 40px;max-width:none}
footer .flinks{display:flex;gap:16px;flex-wrap:wrap;margin-block-end:10px}
footer .flinks a{color:#e2e8f0;text-decoration:none}
footer .flinks a:hover{text-decoration:underline}
`;

const videoSrc = encodeURI(data.film.video);
const posterSrc = encodeURI(data.film.poster);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hospitality &amp; Travel — Copilot and Dynamics&nbsp;365 | The Hub</title>
<meta name="description" content="${esc(data.hero.lede)}">
<style>${style}</style>
</head>
<body>
${header}
<main>
<section class="hero" id="hero"><div class="phwrap"><img class="ph" src="${data.hero.photo}" alt=""></div><div class="fade"></div><div class="in"><div class="eyebrow">${data.hero.eyebrow}</div><h1>${data.hero.h1}</h1><p class="lede" style="color:#cbd5e1">${data.hero.lede}</p>${lockupPill}</div></section>

<section id="together" class="sec"><span class="eyebrow">${data.together.eyebrow}</span><h2>${esc(data.together.h2)}</h2><p class="lede">${esc(data.together.lede)}</p><div class="tri">${togetherLayers}</div></section>

<section id="film" class="filmpanel"><div class="sec"><div><span class="eyebrow">${data.film.eyebrow}</span><h2>${esc(data.film.h2)}</h2><p class="lede">${esc(data.film.lede)}</p><ul class="fl">${filmFacts}</ul><p class="fn">${esc(data.film.disclaimer)}</p></div><div class="vw"><video preload="none" playsinline poster="${posterSrc}"><source src="${videoSrc}" type="video/mp4"></video><button class="play" type="button" aria-label="Watch the film, 1 minute 36 seconds"><span class="pc" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="#081628" d="M8 5v14l11-7z"/></svg></span>Watch the film <em>${data.film.duration}</em></button></div></div></section>

<section id="outcomes" class="sec"><span class="eyebrow">${data.outcomes.eyebrow}</span><h2>${esc(data.outcomes.h2)}</h2><p class="lede">${esc(data.outcomes.lede)}</p><div class="row3">${outcomeCards}</div></section>

<section id="stories" class="sec"><span class="eyebrow">${data.stories.eyebrow}</span><h2>${esc(data.stories.h2)}</h2><p class="lede">${esc(data.stories.lede)}</p><div class="cs">${storyCards}</div><p class="more"><a href="${data.stories.seeMoreUrl}" rel="noopener" target="_blank">See more customer stories on Microsoft.com</a></p></section>

<section id="why" class="why"><div class="sec"><div><span class="eyebrow">${data.why.eyebrow}</span><h2>${esc(data.why.h2)}</h2><p class="lede">${esc(data.why.lede)}</p>${whyMoves}</div><a class="pic" href="${data.why.picLink}"><img src="${data.outcomes.cards[0].cardPhoto}" alt=""><div class="ov"><span>INTERACTIVE STORYBOARD</span><h4>${esc(data.why.picCaption)}</h4><span>Open the full storyboard</span></div></a></div></section>

<section id="brief" class="brief"><div class="sec"><div><span class="eyebrow">${data.brief.eyebrow}</span><h3>${data.brief.h3}</h3><p>${esc(data.brief.body)}</p></div><div class="cta"><span class="jn" id="brief-count">Join <b>${subsText}</b> readers</span><a class="li" href="https://nfratello.github.io/microsoft-brief/#join" target="_blank" rel="noopener">Subscribe on LinkedIn</a></div></div></section>
</main>
${footer}
<script>
/* Old storyboard anchors (s1/s2/s3/choose/how/real — the Outcomes page's own
   section ids) forward to the Outcomes page so links shared before FH95
   keep working. Industry-page anchors (hero/together/film/outcomes/stories/
   why/brief) are this page's own sections and are left alone. */
(function () {
  var ownAnchors = ['hero', 'together', 'film', 'outcomes', 'stories', 'why', 'brief'];
  var hash = location.hash ? location.hash.slice(1) : '';
  if (hash && ownAnchors.indexOf(hash) === -1) {
    location.replace('${data.outcomesPath}' + location.hash);
  }
})();
</script>
<script>
/* Film player: pill before play; click removes the pill, turns on native
   controls, plays inline. No default captions track (burned into the video);
   the .vtt file ships alongside for LinkedIn/YouTube upload only. */
(function () {
  var btn = document.querySelector('.vw .play');
  var video = document.querySelector('.vw video');
  if (!btn || !video) return;
  btn.addEventListener('click', function () {
    btn.remove();
    video.controls = true;
    video.play();
  });
})();
</script>
<script defer src="../../share-line.js"></script>
</body>
</html>
`;

writeFileSync(path.join(root, 'Intelligent_Business_Process_Hub/Hospitality/index.html'), html, 'utf8');
console.log('Built Intelligent_Business_Process_Hub/Hospitality/index.html (' + html.length + ' bytes)');
