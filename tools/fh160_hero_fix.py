#!/usr/bin/env python3
"""tools/fh160_hero_fix.py -- FH160: one-shot rewrite of the hero photo
layer on all 10 next/<Industry>/index.html pages (Hospitality included).

Replaces the pair of absolutely-positioned background-image divs (photo +
gradient fade) with a real <img class="herophoto"> + <div class="herofade">,
moved to AFTER the .wrap text content and the persona pill in source order.
This fixes three FH156/156b regressions at once:
  1. z-index/layering (handled in hub.css: .wrap/.heropill get z-index:2,
     herophoto/herofade get z-index:0/1) so the fade can never paint over
     text/strip/buttons again, at any width;
  2. background-size zoom-crop hacks per page (the ones that pushed faces
     out of frame) are deleted outright, replaced by object-fit:cover with
     a single sane object-position per breakpoint;
  3. background-size repeat seams (Energy/ProfessionalServices) -- object-fit
     images never tile.
Also deletes each page's old page-scoped <style>#heroPhoto{...}</style>
narrow-width override block, replacing it (where a distinct narrow-width
crop is needed) with a new page-scoped <style> block only setting
.herophoto's object-position/height under max-width:899px.
Desktop (>=1200px) object-position/width are left byte-identical to each
page's existing value -- Hospitality is untouched in that range by design.
Run once: `python tools/fh160_hero_fix.py`. Idempotent-unsafe (do not
re-run against an already-converted file).
"""
import re
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'next'

# name -> (src, desktop_pos, width, narrow_pos, narrow_height, has_heropage_style)
PAGES = {
    'Hospitality': dict(src='hubhome-80d3b09a3c121fa4.jpg', pos='80% 22%', width='46%', narrow_pos='78% 15%', narrow_h='230px'),
    'Manufacturing': dict(src='manufacturing-hero-wide.png', pos='50% 30%', width='46%', narrow_pos='48% 35%', narrow_h='230px'),
    'HighTech': dict(src='hightech-hero-wide.png', pos='60% 15%', width='46%', narrow_pos='72% 45%', narrow_h='230px'),
    'Telecom': dict(src='telecom-hero.png', pos='55% 25%', width='46%', narrow_pos='60% 18%', narrow_h='230px'),
    'Health': dict(src='health-hero-wide.png', pos='45% 20%', width='46%', narrow_pos='42% 15%', narrow_h='230px'),
    'FinancialServices': dict(src='financialservices-hero-wide.png', pos='100% 30%', width='46%', narrow_pos='75% 25%', narrow_h='230px'),
    'Retail': dict(src='retail-hero-wide.png', pos='100% 25%', width='46%', narrow_pos='55% 18%', narrow_h='230px'),
    'Education': dict(src='education-hero-wide.png', pos='100% 25%', width='46%', narrow_pos='68% 28%', narrow_h='230px'),
    'Energy': dict(src='energy-hero-wide.png', pos='100% 25%', width='46%', narrow_pos='80% 28%', narrow_h='230px'),
    'ProfessionalServices': dict(src='professionalservices-hero-wide.png', pos='100% 25%', width='46%', narrow_pos='65% 26%', narrow_h='230px'),
}

OLD_STYLE_RE = re.compile(r'<style>\s*(?:/\*.*?\*/\s*)?@media \(max-width:1200px\)\{\s*#heroPhoto\{[^}]*\}\s*\}\s*</style>\n?', re.DOTALL)

for name, cfg in PAGES.items():
    path = ROOT / name / 'index.html'
    html = path.read_text(encoding='utf-8')
    orig = html

    # 1) remove the old page-scoped narrow-width #heroPhoto zoom override
    html, n_removed = OLD_STYLE_RE.subn('', html)

    # 2) remove the two hero background divs (photo then gradient), capture
    #    nothing -- we already know src/pos/width from PAGES.
    photo_div_re = re.compile(
        r'<div class="hd"><div(?: id="heroPhoto")? style="position:absolute;right:0;top:0;bottom:0;width:46%;background:url\([^)]*\) [^/]*/cover"></div>\n'
        r'<div style="position:absolute;right:0;top:0;bottom:0;width:46%;background:linear-gradient\(90deg,#081628 0%,rgba\(8,22,40,\.85\) 35%,rgba\(8,22,40,\.2\) 75%,rgba\(8,22,40,0\)\)"></div>\n'
    )
    html, n_photo = photo_div_re.subn('<div class="hd">', html, count=1)
    if n_photo != 1:
        raise SystemExit(f'{name}: photo-div pattern not matched (expected exactly 1, got {n_photo})')

    # 3) find the persona pill div (last absolute-positioned div with
    #    right:24px before the closing </div> of .hd) and: (a) add
    #    class="heropill", (b) insert the new <img>/<div class="herofade">
    #    immediately after it.
    pill_re = re.compile(
        r'<div style="position:absolute;right:24px;bottom:16px;background:rgba\(8,22,40,\.75\);border:1px solid rgba\(255,255,255,\.18\);border-radius:999px;padding:5px 13px;font-size:13px;color:#e2e8f0">([^<]*)</div></div>\n'
    )
    m = pill_re.search(html)
    if not m:
        raise SystemExit(f'{name}: persona-pill pattern not matched')
    pill_text = m.group(1)
    new_pill_block = (
        f'<div class="heropill" style="position:absolute;right:24px;bottom:16px;background:rgba(8,22,40,.75);'
        f'border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:5px 13px;font-size:13px;color:#e2e8f0">{pill_text}</div>'
        f'<img class="herophoto" src="../assets/img/{cfg["src"]}" alt="" style="width:{cfg["width"]};object-position:{cfg["pos"]}">'
        f'<div class="herofade" style="width:{cfg["width"]}"></div></div>\n'
    )
    html = pill_re.sub(new_pill_block, html, count=1)

    # 4) insert a new page-scoped <style> block (narrow-width crop only) in
    #    <head>, right before </head>.
    style_block = (
        '<style>\n'
        f'/* FH160: narrow-width (<900px) stacked hero photo band crop, tuned to keep the whole face in frame. */\n'
        f'@media (max-width:899px){{\n'
        f'  .herophoto{{object-position:{cfg["narrow_pos"]}}}\n'
        '}\n'
        '</style>\n'
    )
    if '</head>' not in html:
        raise SystemExit(f'{name}: no </head> found')
    html = html.replace('</head>', style_block + '</head>', 1)

    if html == orig:
        raise SystemExit(f'{name}: no changes made (unexpected)')
    path.write_text(html, encoding='utf-8')
    print(f'{name}: OK (removed {n_removed} old style block(s))')
