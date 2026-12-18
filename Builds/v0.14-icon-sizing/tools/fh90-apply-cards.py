#!/usr/bin/env python3
"""FH90: transform Hub outcome cards to the Variant B photo/persona design, one industry at a time.

For each industry, rewrites every <article class="card" ...data-ind="IND"...> block:
  - wraps the existing <img class="cv"> in a .pphoto div with navy fade + centred
    industry callout + process pill group
  - inserts the Copilot + Dynamics 365 pill before the headline
  - replaces the old <p class="muted"><b>Name</b>, Role, Company</p> line with a
    .prow persona row (circle image + name + role/company)
Commits after each industry so the Hub is never left in a half-converted state
within an industry (other industries may still be old-style until their turn).
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HUB = ROOT / "Intelligent_Business_Process_Hub.html"

ICONS = {
    "Hospitality": '<rect x="3" y="11" width="18" height="7" rx="1"/><rect x="3" y="8" width="7" height="4" rx="1"/><rect x="14" y="8" width="7" height="4" rx="1"/>',
    "Manufacturing": '<circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" stroke-width="2"/><rect x="11" y="2" width="2" height="4"/><rect x="11" y="18" width="2" height="4"/><rect x="2" y="11" width="4" height="2"/><rect x="18" y="11" width="4" height="2"/>',
    "High Tech": '<rect x="7" y="7" width="10" height="10" rx="1" fill="none" stroke="#fff" stroke-width="1.6"/><rect x="10" y="10" width="4" height="4"/><rect x="10" y="2" width="1.6" height="4"/><rect x="13.4" y="2" width="1.6" height="4"/><rect x="10" y="18" width="1.6" height="4"/><rect x="13.4" y="18" width="1.6" height="4"/><rect x="2" y="10" width="4" height="1.6"/><rect x="2" y="13.4" width="4" height="1.6"/><rect x="18" y="10" width="4" height="1.6"/><rect x="18" y="13.4" width="4" height="1.6"/>',
    "Telecom": '<rect x="4" y="14" width="3" height="6"/><rect x="10" y="9" width="3" height="11"/><rect x="16" y="4" width="3" height="16"/>',
    "Healthcare": '<rect x="9" y="3" width="6" height="18" rx="1"/><rect x="3" y="9" width="18" height="6" rx="1"/>',
    "Financial Services": '<polygon points="3,9 12,3 21,9"/><rect x="4" y="10" width="2.2" height="8"/><rect x="8.8" y="10" width="2.2" height="8"/><rect x="13" y="10" width="2.2" height="8"/><rect x="17.2" y="10" width="2.2" height="8"/><rect x="3" y="18.5" width="18" height="2"/>',
    "Retail": '<path d="M6.2 7.5h11.6l1.1 12.5H5.1z"/><path d="M9 8a3 3 0 0 1 6 0" fill="none" stroke="#fff" stroke-width="1.6"/>',
    "Energy": '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    "Professional Services": '<rect x="3" y="8" width="18" height="12" rx="1.5" fill="none" stroke="#fff" stroke-width="1.6"/><rect x="8.5" y="5" width="7" height="4" rx="1" fill="none" stroke="#fff" stroke-width="1.6"/>',
    "State, Local and Education": '<path d="M12 3 2 8.2l10 4.8 10-4.8z"/><path d="M6 11.2v3.8c0 1.6 2.8 3 6 3s6-1.4 6-3v-3.8l-6 2.9z"/>',
    "AEC": '<path d="M3.5 16a8.5 8.5 0 0 1 17 0z"/><rect x="2" y="16" width="20" height="2.2" rx="1"/>',
    "Mobility": '<path d="M5.3 11.5 6.8 7.6A2 2 0 0 1 8.7 6.3h6.6a2 2 0 0 1 1.9 1.3l1.5 3.9" fill="none" stroke="#fff" stroke-width="1.6"/><rect x="3" y="11.5" width="18" height="5" rx="1.6"/><circle cx="7.3" cy="18.2" r="1.6"/><circle cx="16.7" cy="18.2" r="1.6"/>',
}

SHORT_LABEL = {
    "Hospitality": "HOSPITALITY",
    "Manufacturing": "MANUFACTURING",
    "High Tech": "HIGH TECH",
    "Telecom": "TELECOM & MEDIA",
    "Healthcare": "HEALTH & LIFE SCI.",
    "Financial Services": "FINANCIAL SERVICES",
    "Retail": "RETAIL",
    "Energy": "ENERGY",
    "Professional Services": "PRO. SERVICES",
    "State, Local and Education": "STATE, LOCAL & EDU.",
    "AEC": "AEC",
    "Mobility": "MOBILITY",
}

ARTICLE_RE = re.compile(r'<article class="card"[^>]*>.*?</article>', re.S)


def sentence_case(s: str) -> str:
    s = s.strip()
    if not s:
        return s
    if s == s.upper():
        s = s.capitalize()
    return s


def transform_article(art_html: str, persona_images: dict) -> str | None:
    ind_m = re.search(r'data-ind="([^"]+)"', art_html)
    if not ind_m:
        return None
    ind = ind_m.group(1)
    color_m = re.search(r'class="rule" style="background:(#[0-9a-fA-F]{3,6})"', art_html)
    color = color_m.group(1) if color_m else "#0e7490"

    # Skip if already converted (idempotent re-run safety)
    if 'class="pphoto"' in art_html:
        return None

    img_m = re.search(r'<img alt="[^"]*" class="cv"(?: loading="lazy")? src="([^"]+)"/>', art_html)
    if not img_m:
        return None
    img_src = img_m.group(1)

    eb_m = re.search(r'<span class="eb" style="color:#[0-9a-fA-F]{3,6}">([^<]+)</span>', art_html)
    eb_text = eb_m.group(1) if eb_m else ""
    proc_text = sentence_case(eb_text)

    bio_m = re.search(r'<p class="muted"><b>([^<]+)</b>, ([^<]+)</p>', art_html)
    if not bio_m:
        return None
    name = bio_m.group(1)
    role = bio_m.group(2)

    key = name.strip().lower().replace(" ", "_")
    persona_src = persona_images.get(key)
    if not persona_src:
        return None

    icon = ICONS.get(ind, '<circle cx="12" cy="12" r="6"/>')
    short = SHORT_LABEL.get(ind, ind.upper())
    sm_class = " sm" if len(short) > 13 else ""

    new_photo = (
        f'<div class="pphoto"><img alt="" class="cv" loading="lazy" src="{img_src}"/>'
        f'<div class="pfade"></div><div class="pgroup">'
        f'<div class="pind{sm_class}"><i style="background:{color}">'
        f'<svg aria-hidden="true" fill="#fff" viewBox="0 0 24 24">{icon}</svg></i>'
        f'<span>{short}</span></div>'
        f'<span class="pproc" style="background:{color}">{proc_text}</span>'
        f'</div></div>'
        f'<div class="ctp"><span aria-hidden="true" class="pi pi-copilot"></span>Copilot'
        f'<span class="ctpp">+</span><span aria-hidden="true" class="pi pi-d365"></span>Dynamics&nbsp;365</div>'
    )

    out = re.sub(r'<img alt="[^"]*" class="cv"(?: loading="lazy")? src="[^"]+"/>', lambda m: new_photo, art_html, count=1)

    new_prow = (
        f'<div class="prow"><img alt="{name}, {role}, illustrative persona" class="pcircle" '
        f'loading="lazy" src="{persona_src}"/><div class="pid"><span class="pname">{name}</span>'
        f'<span class="prole">{role}</span></div></div>'
    )
    out = re.sub(r'<p class="muted"><b>[^<]+</b>, [^<]+</p>', lambda m: new_prow, out, count=1)
    return out


def run(industry: str, persona_images: dict, commit_msg: str):
    html = HUB.read_text(encoding="utf-8")
    count = 0

    def repl(m):
        nonlocal count
        art = m.group(0)
        ind_m = re.search(r'data-ind="([^"]+)"', art)
        if not ind_m or ind_m.group(1) != industry:
            return art
        new_art = transform_article(art, persona_images)
        if new_art is None:
            return art
        count += 1
        return new_art

    new_html = ARTICLE_RE.sub(repl, html)
    if count == 0:
        print(f"[{industry}] no cards converted (already done or no match)")
        return
    HUB.write_text(new_html, encoding="utf-8")
    print(f"[{industry}] converted {count} card(s)")
    subprocess.run(["git", "add", "--", str(HUB.relative_to(ROOT))], cwd=ROOT, check=True)
    subprocess.run(["git", "commit", "-m", commit_msg, "-q"], cwd=ROOT, check=True)


if __name__ == "__main__":
    import json
    industry = sys.argv[1]
    persona_map_path = sys.argv[2]
    msg = sys.argv[3]
    persona_images = json.loads(Path(persona_map_path).read_text(encoding="utf-8"))
    run(industry, persona_images, msg)
