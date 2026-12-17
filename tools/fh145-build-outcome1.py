#!/usr/bin/env python3
"""tools/fh145-build-outcome1.py — FH145: build
next/Hospitality/Outcomes/disruption-recovery/index.html from
REF_Outcome_Page_Hospitality_DisruptionRecovery.html: substitute images,
wire breadcrumb/Previous/Next and the "next outcome" footer tile, wire the
header video to the in-place lightbox, add noindex + stylesheet + script.
Content is otherwise exactly as the reference (no reinterpretation).
"""
import json
import re
import sys

REPO = sys.argv[1]
MAP_PATH = sys.argv[2]

SRC = r"C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\To Scout\FH145_assets\REF_Outcome_Page_Hospitality_DisruptionRecovery.html"

with open(SRC, "r", encoding="utf-8") as f:
    txt = f.read()
with open(MAP_PATH, "r", encoding="utf-8") as f:
    full_map = json.load(f)
mapping = full_map[SRC]

m = re.search(r"<body>(.*)</body>", txt, re.S)
body = m.group(1)

for original in sorted(mapping.keys(), key=len, reverse=True):
    body = body.replace(original, mapping[original])

# --- Breadcrumb + pagination: wire to real hrefs.
body = body.replace(
    '<div class="crumb"><a>The Hub</a><span>/</span><a>Hospitality and travel</a>'
    '<span>/</span><b>Disruption recovery</b>',
    '<div class="crumb"><a href="../../../">The Hub</a><span>/</span>'
    '<a href="../../">Hospitality and travel</a><span>/</span>'
    '<b>Disruption recovery</b>',
    1,
)
body = body.replace(
    '<div class="pn"><span>Outcome 1 of 3</span><a>Previous</a>'
    '<a>Next: Group and events sales</a></div>',
    '<div class="pn"><span>Outcome 1 of 3</span>'
    '<a href="../../">Previous</a>'
    '<a href="../group-events-sales/">Next: Group and events sales</a></div>',
    1,
)

# --- Header video frame: play in place instead of a dead play button.
body = body.replace(
    '<div class="vframe"><div class="vi"><img src="assets/img',
    '<div class="vframe" style="cursor:pointer" onclick="playFilm(\'outcome1\')">'
    '<div class="vi"><img src="assets/img',
    1,
)

# --- Footer "next outcome" tile: make it a real link.
body = body.replace(
    '<div class="tile" style="background:#0d1f3a;border-color:#23395c;'
    'color:#fff;flex:1;max-width:560px">',
    '<a class="tile" href="../group-events-sales/" '
    'style="background:#0d1f3a;border-color:#23395c;color:#fff;'
    'flex:1;max-width:560px;text-decoration:none">',
    1,
)
# that tile's own closing </div> (right before the "Back to Hospitality"
# link; there may be a newline between them in the source) — use a regex
# so whitespace doesn't break a literal match.
body = re.sub(
    r'</div>(\s*)<a class="link" style="margin-left:auto;color:#7dd3fc">'
    r'Back to Hospitality and travel</a>',
    r'</a>\1<a class="link" href="../../" style="margin-left:auto;color:#7dd3fc">'
    r'Back to Hospitality and travel</a>',
    body,
    count=1,
)

body = body.replace("{{IMG}}", "../../../assets/img")

HEAD = '''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Disruption recovery (preview) | Hospitality and travel | The Hub</title>
<link rel="stylesheet" href="../../../hub.css">
</head><body>'''
FOOT = '<script src="../../../next.js"></script></body></html>'

out_path = REPO + r"\next\Hospitality\Outcomes\disruption-recovery\index.html"
with open(out_path, "w", encoding="utf-8") as f:
    f.write(HEAD + body + FOOT)
print("wrote", out_path, len(body))
