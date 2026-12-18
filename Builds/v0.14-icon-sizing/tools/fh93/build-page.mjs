// tools/fh93/build-page.mjs
// Builds one FH93 pack storyboard page (Legal or one of the five department packs)
// from its raw Sean Galliher source HTML, using the fh-pack (.pk-scoped CSS) technique
// and the site's current shared header/footer chrome.
import fs from 'fs';
import path from 'path';
import { buildPkCss } from './scope-css.mjs';

const ROOT = 'C:\\Users\\nifra\\source\\nfratello.github.io';
const SRC_BASE = 'C:\\Users\\nifra\\OneDrive - Microsoft\\FH93_Sean_Packs\\';

const headerTemplate = fs.readFileSync(path.join(ROOT, 'tools/fh93/header-template.html'), 'utf8');
const globalChromeTail = fs.readFileSync(path.join(ROOT, 'tools/fh93/global-chrome.css'), 'utf8');
const iconCssBlock = fs.readFileSync(path.join(ROOT, 'tools/fh93/icon-css-block.css'), 'utf8');

// ---- CI icon class map: product name (as it appears in chip/layer text) -> ci- class ----
const CI_MAP = {
  'Dynamics&nbsp;365': 'ci-d365',
  'Dynamics&nbsp;365 Sales': 'ci-sales',
  'Dynamics&nbsp;365 Finance': 'ci-fin',
  'Dynamics&nbsp;365 Customer&nbsp;Service': 'ci-csvc',
  'Dynamics&nbsp;365 Field&nbsp;Service': 'ci-fs',
  'Dynamics&nbsp;365 Supply&nbsp;Chain&nbsp;Management': 'ci-scm',
  'Dynamics&nbsp;365 Project&nbsp;Operations': 'ci-po',
  'Dynamics&nbsp;365 Contact&nbsp;Center': 'ci-cc',
  'Copilot&nbsp;Studio': 'ci-cs',
  'Cowork': 'ci-cowork',
  'Copilot': 'ci-cowork',
};

function applyChipIcons(html) {
  // Pack chips use: <i style="background:#HEX"></i>PRODUCT NAME
  // Replace with an icon class where the product is in the CI_MAP (library), otherwise
  // drop the swatch entirely and keep plain text (per "icons where available, plain text
  // where not" rule).
  return html.replace(/<i style="background:(#[0-9A-Fa-f]{6})"><\/i>([^<]*)/g, (m, color, text) => {
    const key = text.trim();
    const ci = CI_MAP[key];
    if (ci) return `<i aria-hidden="true" class="ci ${ci}"></i>${text}`;
    return `<i aria-hidden="true" style="background:${color}"></i>${text}`;
  });
}

function reorderTriad(html) {
  // Every three-layer block on the page (the "how it works" one AND each per-outcome one)
  // must read Copilot, Agents, Dynamics 365 in that order, first layer labelled "Copilot".
  // Blocks look like: <div class="layers">...</div> or <div id="how" class="layers">...</div>,
  // each containing exactly 3x <div class="layer" style="--c:#X"><div class="lh"><i></i>LABEL</div><p>...</p></div>
  const layersRe = /(<div(?: id="how")? class="layers">)([\s\S]*?)(<\/div>(?=\s*<p class="(?:tiny|take)">))/g;
  return html.replace(layersRe, (full, open, inner, close) => {
    // Each "layer" div is: <div class="layer" style="--c:#HEX"><div class="lh"><i[...]></i>LABEL</div><p>...</p></div>
    const singleLayerRe = /<div class="layer" style="--c:(#[0-9A-Fa-f]{6})"><div class="lh"><i[^>]*><\/i>([^<]*)<\/div><p>([\s\S]*?)<\/p><\/div>/g;
    const layers = [];
    let m;
    while ((m = singleLayerRe.exec(inner))) layers.push({ color: m[1], label: m[2], body: m[3] });
    if (layers.length !== 3) return full; // don't touch if shape doesn't match
    const norm = s => s.replace(/&nbsp;/g, ' ').trim();
    const copilotIdx = layers.findIndex(l => norm(l.label) === 'Cowork' || norm(l.label) === 'Copilot');
    const agentsIdx = layers.findIndex(l => norm(l.label) === 'Agents');
    if (copilotIdx === -1 || agentsIdx === -1) return full;
    const thirdIdx = layers.findIndex((_, i) => i !== copilotIdx && i !== agentsIdx);
    const copilot = { ...layers[copilotIdx], label: 'Copilot', ci: 'ci-cowork' };
    const agents = layers[agentsIdx];
    const third = { ...layers[thirdIdx], ci: CI_MAP[norm(layers[thirdIdx].label)] || null };
    const ordered = [copilot, agents, third];
    const html2 = ordered.map(l => {
      const iconClass = l.ci ? ` class="ci ${l.ci}"` : '';
      return `<div class="layer" style="--c:${l.color}"><div class="lh"><i${iconClass}></i>${l.label}</div><p>${l.body}</p></div>`;
    }).join('');
    return open + html2 + close;
  });
}

function renameQuestions(html) {
  html = html.replace(/<h3 class="qh">[^<]*<\/h3>/g, '<h3 class="qh">Questions for your team</h3>');
  // Reword each <ul class="qs">...</ul> block from seller voice ("your/you") to
  // client self-reflective voice ("our/we/us").
  html = html.replace(/<ul class="qs">([\s\S]*?)<\/ul>/g, (full, inner) => {
    let t = inner;
    t = t.replace(/\byour own\b/gi, 'our own');
    t = t.replace(/\byour\b/gi, 'our');
    t = t.replace(/\byou're\b/gi, "we're");
    t = t.replace(/\byou\b/gi, 'we');
    t = t.replace(/\bDo we\b/g, 'Do we');
    return `<ul class="qs">${t}</ul>`;
  });
  return html;
}

function fixOrphanWraps(html) {
  // WRAP CHECK: "Thank-you or we-missed-you" wraps to a one-word orphan line at 390px.
  // Browsers treat a plain hyphen as a break point even with nbsp joining the words around
  // it, so use non-breaking hyphens (U+2011) as well, tying the whole phrase into one unit.
  return html.replace(/Thank-you or we-missed-you/g, 'Thank\u2011you\u00a0or\u00a0we\u2011missed\u2011you');
}

function patchAccessReviewAssistant(html) {
  // FH93 item 2d: check the current name on Microsoft Learn on the day of publish and use it.
  // Checked December 6, 2026: learn.microsoft.com/en-us/entra/security-copilot/entra-agents lists only the
  // Conditional Access Optimization Agent and the Identity Risk Management Agent (Preview) under "Available
  // Microsoft Entra agents" -- there is no separate access-review-named agent documented there yet, so the
  // name the pack shipped with ("Access Review Assistant", announced as "Access Review Agent") is still
  // unconfirmed on Learn. Update the checked date and say so plainly instead of inventing a confirmed name.
  return html.replace(
    /Name and status are changing on Learn; confirm both before a demo\./g,
    'Checked on Microsoft Learn December\u00a06, 2026: not yet listed under Microsoft Entra agents (only Conditional Access Optimization Agent and Identity Risk Management Agent appear there); name and status are still unconfirmed, so confirm both before a demo.'
  );
}

export function buildPage({ packKey, outDir, breadcrumbAnchor, breadcrumbLabel, footerCreditFrom, whatIsRealExtra }) {
  const srcFile = path.join(SRC_BASE, `Contoso_${packKey}_Pack`, `Contoso_${packKey}_Cowork_Dynamics365_Storyboard.html`);
  const raw = fs.readFileSync(srcFile, 'utf8');

  const titleM = raw.match(/<title>([\s\S]*?)<\/title>/);
  const descM = raw.match(/<meta name="description" content="([\s\S]*?)" ?\/?>/);
  const title = titleM[1];
  const desc = descM ? descM[1] : '';

  const styleStart = raw.indexOf('<style>');
  const styleEnd = raw.indexOf('</style>');
  const rawCss = raw.substring(styleStart + 7, styleEnd);
  const pkCss = buildPkCss(rawCss, iconCssBlock);

  const heroStart = raw.indexOf('<section class="hero"');
  const footerStart = raw.indexOf('<footer');
  let body = raw.substring(heroStart, footerStart).replace(/\n<\/section>\s*$/, '\n</section>\n');

  // content standards patches
  body = applyChipIcons(body);
  body = reorderTriad(body);
  body = renameQuestions(body);
  body = fixOrphanWraps(body);
  if (packKey === 'Security') body = patchAccessReviewAssistant(body);
  if (whatIsRealExtra) {
    body = body.replace(/<\/tbody><\/table>/, whatIsRealExtra + '</tbody></table>');
  }

  // old nav "sub" -> new lb nav items (reuse labels/hrefs from the source page's own nav)
  const subM = raw.match(/<nav class="sub"[^>]*><div class="subin">([\s\S]*?)<\/div>/);
  const subin = subM[1];
  const navLinks = [...subin.matchAll(/<a href="(#[a-z0-9-]+)">([^<]*)<\/a>/g)].map(m => `<a href="${m[1]}">${m[2]}</a>`).join('');

  let header = headerTemplate
    .replace('href="../#energy">The Hub', `href="../#${breadcrumbAnchor}">The Hub`)
    .replace('<b>Energy</b>', `<b>${breadcrumbLabel}</b>`);
  // replace the outcome nav links (everything between </b> and <div class="rule">)
  header = header.replace(/(<b>[^<]*<\/b>)[\s\S]*?(<div class="rule">)/, `$1${navLinks}$2`);

  // footer: reuse the pack's own disclaimer paragraph, swap the credit sentence
  const footerPM = raw.substring(footerStart).match(/<p>([\s\S]*?)<\/p>/);
  let footerP = footerPM ? footerPM[1] : '';
  footerP = footerP.replace(/Scenario pack contributed by Sean Galliher,?\s*GBB\.?/, 'Scenarios by Sean Galliher.');
  if (!/Scenarios by Sean Galliher\./.test(footerP)) footerP += ' Scenarios by Sean Galliher.';

  const footer = `<footer><div class="flinks"><a href="https://aka.ms/FrontierDesignStandards" rel="noopener" target="_blank">Design standards</a></div>${footerP}<span class="fw-bar"><span aria-hidden="true" class="fwdiv"></span><span class="fwt">Built with Copilot <img alt="" height="14" src="../../icons/MicrosoftCopilot.png" width="14"/></span><span aria-hidden="true">|</span><button aria-label="Copy link https://aka.ms/BusinessProcessHub" class="aka" data-url="https://aka.ms/BusinessProcessHub" title="https://aka.ms/BusinessProcessHub" type="button"><svg aria-hidden="true" class="akl-i" fill="none" focusable="false" height="14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewbox="0 0 24 24" width="14"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg><span aria-live="polite" class="akl">aka.ms/BusinessProcessHub</span></button><span aria-hidden="true" class="fwdiv"></span><span class="fwt">Orchestrated by <a href="https://linkedin.com/in/nickfratello" rel="noopener" target="_blank">Nick Fratello</a></span></span></footer>`;

  const page = `<!DOCTYPE html>

<html dir="ltr" lang="en-US"><head><meta charset="utf-8"/><meta content="width=device-width,initial-scale=1" name="viewport"/><meta content="light" name="color-scheme"/>
<title>${title}</title><meta content="${desc}" name="description"/>
<style>${globalChromeStyleBase()}</style><style>${pkCss}</style>
</head>
<body>
${header}
<div class="pk">
${body}
</div><!-- /pk -->
${footer}
<script defer="" src="../../share-line.js"></script>
</body></html>
`;

  fs.mkdirSync(path.join(ROOT, 'Intelligent_Business_Process_Hub', outDir), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'Intelligent_Business_Process_Hub', outDir, 'index.html'), page, 'utf8');
  console.log('wrote', outDir, 'bytes:', page.length);
}

function globalChromeStyleBase() {
  // The first <style> block on each live page carries the generic reset + the
  // shared .gh/.lb/footer/.fw-bar chrome. We reuse the exact tail captured from a
  // live page (Energy) which is common across the whole Hub.
  const rootVars = ':root{--page-max:1240px;--page-pad:28px}\n';
  return globalChromeTail.startsWith(':root') ? globalChromeTail : rootVars + globalChromeTail;
}
