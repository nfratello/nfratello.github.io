#!/usr/bin/env python3
"""tools/fh145-extract-images.py — FH145: extract every embedded base64
data URI (quoted attribute or CSS url()) from the three FH145 reference
files plus the live Hospitality Outcomes page's #s2/#s3 sections, decode
each to bytes, hash-dedupe, and write one real image file per unique
image under next/assets/img/. Prints a JSON map of {original_data_uri:
relative_path} per source file so the page-builder script can do a
straight string replacement.
"""
import base64
import hashlib
import json
import os
import re
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(REPO, "next", "assets", "img")
os.makedirs(OUT_DIR, exist_ok=True)

EXT_MAP = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/svg+xml": "svg",
    "image/webp": "webp",
}

# pattern for "data:mime;base64,XXXX" inside a quoted attribute
PAT_QUOTED = re.compile(r'"data:([a-zA-Z0-9/+.-]+);base64,([^"]+)"')
# pattern for url(data:mime;base64,XXXX) in inline style/CSS (unquoted)
PAT_URL = re.compile(r'url\(data:([a-zA-Z0-9/+.-]+);base64,([^)]+)\)')

_hash_to_path = {}


def slug_for(prefix, mime, raw_bytes):
    ext = EXT_MAP.get(mime, "bin")
    h = hashlib.sha256(raw_bytes).hexdigest()[:16]
    if h in _hash_to_path:
        return _hash_to_path[h]
    rel = f"{prefix}-{h}.{ext}"
    out_path = os.path.join(OUT_DIR, rel)
    if not os.path.exists(out_path):
        with open(out_path, "wb") as f:
            f.write(raw_bytes)
    _hash_to_path[h] = rel
    return rel


def process(src_path, prefix):
    with open(src_path, "r", encoding="utf-8") as f:
        txt = f.read()
    mapping = {}

    def repl_quoted(m):
        mime, b64 = m.group(1), m.group(2)
        raw = base64.b64decode(b64)
        rel = slug_for(prefix, mime, raw)
        mapping[m.group(0)] = f'"{{{{IMG}}}}/{rel}"'
        return m.group(0)

    def repl_url(m):
        mime, b64 = m.group(1), m.group(2)
        raw = base64.b64decode(b64)
        rel = slug_for(prefix, mime, raw)
        mapping[m.group(0)] = f'url({{{{IMG}}}}/{rel})'
        return m.group(0)

    for m in PAT_QUOTED.finditer(txt):
        repl_quoted(m)
    for m in PAT_URL.finditer(txt):
        repl_url(m)
    return mapping


def main():
    args = sys.argv[1:]
    results = {}
    for i in range(0, len(args), 2):
        path, prefix = args[i], args[i + 1]
        results[path] = process(path, prefix)
    print(json.dumps(results))


if __name__ == "__main__":
    main()
