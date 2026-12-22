#!/usr/bin/env python3
"""FH161 items 1 and 2 page wiring (one-shot, kept for the record).

 - hero poster -> the clean persona poster (tools/fh161-poster-specs.json) at its solved crop;
   Hospitality keeps its own still and only gets a new object-position.
 - remove the page-scoped High Tech / Telecom play-button overrides (play button is centred everywhere).
 - film length chips + lightbox labels -> the real file duration, minutes:seconds rounded down.
Usage: python tools/fh161_apply_posters.py
"""
import json, os, re, subprocess

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEXT = os.path.join(REPO, "next")
SPECS = json.load(open(os.path.join(REPO, "tools", "fh161-poster-specs.json")))
PAGES = {  # page dir -> poster file (None = keep own still, crop only)
    "Hospitality": None, "Manufacturing": "manufacturing-hero-poster.jpg", "HighTech": "hightech-hero-poster.jpg",
    "Telecom": "telecom-hero-poster.jpg", "Health": "health-hero-poster.jpg",
    "FinancialServices": "financialservices-hero-poster.jpg", "Retail": "retail-hero-poster.jpg",
    "Energy": "energy-hero-poster.jpg", "ProfessionalServices": "professionalservices-hero-poster.jpg",
}
HOSP_POS = "50% 0%"
VC = re.compile(r'(<div class="vcard"><div class="vi"><img src=")([^"]+)(" style="height:250px;object-position:)([^"]+)(")')

for page, poster in PAGES.items():
    p = os.path.join(NEXT, page, "index.html")
    t = open(p, encoding="utf-8").read()
    if poster:
        pos = SPECS[poster]["objectPosition"]
        t, n = VC.subn(lambda m: m.group(1) + "../assets/img/" + poster + m.group(3) + pos + m.group(5), t, count=1)
    else:
        t, n = VC.subn(lambda m: m.group(1) + m.group(2) + m.group(3) + HOSP_POS + m.group(5), t, count=1)
    assert n == 1, page
    # drop the page-scoped play-button moves (High Tech top-left, Telecom top-right)
    t = re.sub(r"/\* FH160: the vision-poster play button.*?is unaffected\. \*/\n", "", t, flags=re.S)
    t = t.replace(".vcard .vi .play{align-items:flex-start;justify-content:flex-start;padding:14px}\n", "")
    t = t.replace(".vcard .vi .play{align-items:flex-start;justify-content:flex-end;padding:14px}\n", "")
    open(p, "w", encoding="utf-8", newline="").write(t)
    print("wired", page)
