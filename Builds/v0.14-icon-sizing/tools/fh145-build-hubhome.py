#!/usr/bin/env python3
"""tools/fh145-build-hubhome.py — FH145: build next/index.html from
REF_Hub_Home.html: substitute extracted images, wrap industry/function
tiles in real links, add noindex + stylesheet, write final file.
"""
import json
import re
import sys

REPO = sys.argv[1]  # repo root
MAP_PATH = sys.argv[2]

SRC = r"C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\To Scout\FH145_assets\REF_Hub_Home.html"

with open(SRC, "r", encoding="utf-8") as f:
    txt = f.read()
with open(MAP_PATH, "r", encoding="utf-8") as f:
    full_map = json.load(f)
mapping = full_map[SRC]

m = re.search(r"<body>(.*)</body>", txt, re.S)
body = m.group(1)

for original in sorted(mapping.keys(), key=len, reverse=True):
    body = body.replace(original, mapping[original])

# Industry tiles: in site tile order. Hospitality -> new next/ page; every
# other industry -> its current live page (FH145 decision: only
# Hospitality is rebuilt this round).
INDUSTRY_HREFS = [
    "Hospitality/",
    "../Intelligent_Business_Process_Hub/Manufacturing/",
    "../Intelligent_Business_Process_Hub/HighTech/",
    "../Intelligent_Business_Process_Hub/Telecom/",
    "../Intelligent_Business_Process_Hub/Health/",
    "../Intelligent_Business_Process_Hub/FinancialServices/",
    "../Intelligent_Business_Process_Hub/Retail/",
    "../Intelligent_Business_Process_Hub/Energy/",
    "../Intelligent_Business_Process_Hub/ProfessionalServices/",
    "../Intelligent_Business_Process_Hub/AEC/",
]
FUNCTION_HREFS = [
    "functions/sales/",
    "functions/customer-service/",
    "functions/field-service/",
    "functions/finance/",
    "functions/supply-chain-and-operations/",
    "functions/projects/",
]


def wrap_tiles(body_text, open_tag, hrefs):
    parts = body_text.split(open_tag)
    # parts[0] is everything before the first tile; parts[1:] are tile
    # bodies, each still containing its own trailing "</div>" that closed
    # the original div — swap that div for an <a>.
    out = [parts[0]]
    for i, chunk in enumerate(parts[1:]):
        href = hrefs[i]
        # swap the tag itself: div -> a, and change exactly the ONE closing
        # </div> that matches this opening tag (the last </div> before the
        # next tile starts, or end of this chunk run) — done by the caller
        # via a sentinel marker inserted just before closing, see below.
        out.append((href, chunk))
    return out


def rewrap(body_text, open_tag, close_marker, hrefs, a_class):
    # Replace <div class="X"> ... </div> (the LAST </div> that appears
    # right before the next open_tag, or before close_marker at the end)
    # with <a class="X" href="..."> ... </a>.
    pieces = body_text.split(open_tag)
    rebuilt = [pieces[0]]
    for i in range(1, len(pieces)):
        chunk = pieces[i]
        href = hrefs[i - 1]
        is_last = i == len(pieces) - 1
        if is_last:
            # this chunk runs up to close_marker, whose own leading </div>
            # closes this tile, followed immediately by the grid row's own
            # closing </div> (tile-close then grid-close, in that order),
            # then a trailing newline before close_marker starts.
            idx = chunk.index(close_marker)
            inner, rest = chunk[:idx], chunk[idx:]
            trailing_ws = ""
            while inner and inner[-1] in "\r\n":
                trailing_ws = inner[-1] + trailing_ws
                inner = inner[:-1]
            assert inner.endswith("</div></div>"), inner[-40:]
            inner = inner[: -len("</div></div>")]
            rebuilt.append(f'<a class="{a_class}" href="{href}">' + inner + "</a></div>" + trailing_ws + rest)
            continue
        else:
            # the chunk ends right at the next "<div class=\"tile\">" (already
            # split off); its own trailing </div> is the last 6 chars
            inner, rest = chunk, ""
        assert inner.endswith("</div>"), inner[-40:]
        inner = inner[: -len("</div>")]
        rebuilt.append(f'<a class="{a_class}" href="{href}">' + inner + "</a>" + rest)
    return "".join(rebuilt)


body = rewrap(body, '<div class="tile">', '<div class="eyebrow" style="margin-top:30px">', INDUSTRY_HREFS, "tile")
body = rewrap(body, '<div class="card ftile">', '</div>\n<div style="margin-top:34px', FUNCTION_HREFS, "card ftile")

body = body.replace("{{IMG}}", "assets/img")

HEAD = '''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Hub (preview) | Becoming Frontier</title>
<link rel="stylesheet" href="hub.css">
</head><body>'''
FOOT = "</body></html>"

out_path = REPO + r"\next\index.html"
with open(out_path, "w", encoding="utf-8") as f:
    f.write(HEAD + body + FOOT)
print("wrote", out_path, len(body))
