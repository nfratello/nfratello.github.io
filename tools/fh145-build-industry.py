#!/usr/bin/env python3
"""tools/fh145-build-industry.py — FH145: build
next/Hospitality/index.html from REF_Industry_Page_Hospitality.html:
substitute images, remove review notes, wire the three outcome-table rows
to their own outcome pages (row click, not the table markup itself, to
keep the table HTML identical to the reference), wire each row's "1:00"
chip and the Vision play button to the shared in-place video lightbox,
add noindex + stylesheet + the shared next.js script.
"""
import json
import re
import sys

REPO = sys.argv[1]
MAP_PATH = sys.argv[2]

SRC = r"C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\To Scout\FH145_assets\REF_Industry_Page_Hospitality.html"

REVIEW_NOTE_RE = re.compile(
    r'<div style="color:#(?:94a3b8|64748b);font-size:13px;margin-top:10px">'
    r'Kept as it is today[^<]*</div>'
)

with open(SRC, "r", encoding="utf-8") as f:
    txt = f.read()
with open(MAP_PATH, "r", encoding="utf-8") as f:
    full_map = json.load(f)
mapping = full_map[SRC]

m = re.search(r"<body>(.*)</body>", txt, re.S)
body = m.group(1)

for original in sorted(mapping.keys(), key=len, reverse=True):
    body = body.replace(original, mapping[original])

body = REVIEW_NOTE_RE.sub("", body)

# --- Outcome table rows: make each <tr class=""> clickable to its own
# outcome page, and give each row's "1:00" chip an in-place play action.
ROWS = [
    ("disruption-recovery", "Outcomes/disruption-recovery/", "outcome1"),
    ("group-events-sales", "Outcomes/group-events-sales/", "outcome2"),
    ("procure-to-pay", "Outcomes/procure-to-pay/", "outcome3"),
]
parts = body.split('<tr class="">')
assert len(parts) == 4, len(parts)
rebuilt = [parts[0]]
for i, chunk in enumerate(parts[1:]):
    slug, href, vid = ROWS[i]
    tr_open = (
        f'<tr class="" style="cursor:pointer" '
        f'onclick="location.href=\'{href}\'" data-outcome="{slug}">'
    )
    # the chip's play svg+"1:00" text: stop the row navigation and open the
    # lightbox for this outcome's film instead.
    chunk = chunk.replace(
        '<span class="chip" style="border:2px solid transparent;'
        'background:linear-gradient(#fff,#fff) padding-box,'
        'linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box;'
        'font-weight:600">',
        '<span class="chip" style="border:2px solid transparent;'
        'background:linear-gradient(#fff,#fff) padding-box,'
        'linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box;'
        f'font-weight:600;cursor:pointer" onclick="event.stopPropagation();'
        f'playFilm(\'{vid}\')">',
        1,
    )
    rebuilt.append(tr_open + chunk)
body = "".join(rebuilt)

# --- Vision section play button: open the lightbox for the 90-second film.
body = body.replace(
    '<div class="vframe"><div class="vi"><img src="assets/img',
    '<div class="vframe" style="cursor:pointer" onclick="playFilm(\'vision\')">'
    '<div class="vi"><img src="assets/img',
    1,
)

body = body.replace("{{IMG}}", "../assets/img")

HEAD = '''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hospitality and travel (preview) | The Hub</title>
<link rel="stylesheet" href="../hub.css">
</head><body>'''
SCRIPT = '<script src="../next.js" data-industry="Hospitality"></script>'
FOOT = SCRIPT + "</body></html>"

out_path = REPO + r"\next\Hospitality\index.html"
with open(out_path, "w", encoding="utf-8") as f:
    f.write(HEAD + body + FOOT)
print("wrote", out_path, len(body))
