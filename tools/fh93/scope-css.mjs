// tools/fh93/scope-css.mjs
// Scopes a raw (unscoped) CSS string under ".pk " the same way FH89's fh-pack did,
// so a pack's own original styles never leak onto other pages on the site.
import fs from 'fs';
import path from 'path';

function splitTopLevelRules(src) {
  const rules = [];
  let depth = 0, start = 0;
  for (let p = 0; p < src.length; p++) {
    const ch = src[p];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) { rules.push(src.substring(start, p + 1)); start = p + 1; }
    }
  }
  return rules;
}

function scopeSelectorList(selText) {
  return selText.split(',').map(s => {
    s = s.trim();
    if (!s) return s;
    if (s.startsWith(':root')) return s; // leave custom-property root alone
    if (s.startsWith('.pk')) return s; // already scoped
    if (s.startsWith('@')) return s;
    return '.pk ' + s;
  }).join(',');
}

export function scopeCss(rawCss) {
  const rules = splitTopLevelRules(rawCss);
  const out = [];
  for (const rule of rules) {
    const braceIdx = rule.indexOf('{');
    const sel = rule.substring(0, braceIdx).trim();
    const body = rule.substring(braceIdx);
    if (sel.startsWith('@media') || sel.startsWith('@supports')) {
      // recurse one level into the at-rule body
      const innerStart = body.indexOf('{') + 1;
      const innerEnd = body.lastIndexOf('}');
      const inner = body.substring(innerStart, innerEnd);
      const scopedInner = scopeCss(inner);
      out.push(`${sel}{${scopedInner}}`);
    } else if (sel.startsWith('@font-face') || sel.startsWith('@keyframes') || sel.startsWith('@-webkit-keyframes')) {
      out.push(rule); // leave as-is, these are global by nature
    } else if (sel === ':root') {
      out.push(rule); // leave custom props global
    } else {
      out.push(scopeSelectorList(sel) + body);
    }
  }
  return out.join('\n');
}

export function buildPkCss(rawCss, iconCssBlock) {
  const reset = `/* FH93 pack styles. Generated; do not hand-edit. */
/* reset: neutralise generic page styles that leaked in from the template */
.pk{display:block;font-family:"Segoe Sans","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif}
.pk section,.pk header{max-width:none;margin:0;padding:0;min-height:0}
.pk .hero{min-height:0}
.pk h2,.pk h3,.pk h4{display:block;margin:0}
.pk figure{min-height:0}.pk figure img{position:static;inset:auto;height:auto}
.pk .ask span{padding:0;max-width:none}
.pk .chips span{border:0;padding:0;font-weight:inherit}
.pk td:last-child{text-align:left}
.pk,.pk *{box-sizing:border-box}
`;
  const scoped = scopeCss(rawCss);
  return reset + scoped + '\n' + iconCssBlock;
}

// CLI self-test
if (process.argv[1] && process.argv[1].endsWith('scope-css.mjs') && process.argv[2]) {
  const raw = fs.readFileSync(process.argv[2], 'utf8');
  console.log(scopeCss(raw).substring(0, 500));
}
