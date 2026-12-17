#!/usr/bin/env python3
"""tools/fh145-build-body.py — FH145: apply the image-placeholder
substitution map (from fh145-extract-images.py's JSON output) to a source
reference's <body>...</body> content, strip the two known
"Kept as it is today" review-note divs, and write the result so a
following manual/script pass can wire up links and resolve the {{IMG}}
placeholder to the right relative depth for the final page location.
Usage: python tools/fh145-build-body.py <source.html> <imgmap.json> <out.html>
"""
import json
import re
import sys

REVIEW_NOTE_RE = re.compile(
    r'<div style="color:#(?:94a3b8|64748b);font-size:13px;margin-top:10px">'
    r'Kept as it is today[^<]*</div>'
)


def main():
    src_path, map_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
    with open(src_path, "r", encoding="utf-8") as f:
        txt = f.read()
    with open(map_path, "r", encoding="utf-8") as f:
        full_map = json.load(f)
    mapping = full_map.get(src_path) or next(iter(full_map.values()))

    # body only
    m = re.search(r"<body>(.*)</body>", txt, re.S)
    body = m.group(1) if m else txt

    # apply longest-first to avoid partial-substring collisions
    for original in sorted(mapping.keys(), key=len, reverse=True):
        body = body.replace(original, mapping[original])

    before = len(body)
    body = REVIEW_NOTE_RE.sub("", body)
    removed = before - len(body)

    with open(out_path, "w", encoding="utf-8") as f:
        f.write(body)
    print(f"{src_path}: wrote {out_path}, {len(body)} bytes, removed {removed} review-note bytes")


if __name__ == "__main__":
    main()
