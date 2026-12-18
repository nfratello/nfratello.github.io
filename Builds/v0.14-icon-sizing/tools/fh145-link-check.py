#!/usr/bin/env python3
"""tools/fh145-link-check.py — FH145: verify every real navigation link
added to the next/ preview pages resolves to a file that actually exists
on disk (industry/function tiles, outcome-table rows, breadcrumbs,
Previous/Next pagination, next-outcome footer tiles, "Back to" links).
Usage: python tools/fh145-link-check.py
"""
import os
import re
import sys
import pathlib
import urllib.parse

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEXT = os.path.join(REPO, "next")

PAGES = []
for root, dirs, files in os.walk(NEXT):
    for fn in files:
        if fn == "index.html":
            PAGES.append(os.path.join(root, fn))

HREF_RE = re.compile(r'href="([^"]+)"')
ONCLICK_RE = re.compile(r"onclick=\"location\.href='([^']+)'\"")

total = 0
failures = []
for page in PAGES:
    with open(page, "r", encoding="utf-8") as f:
        txt = f.read()
    page_dir = os.path.dirname(page)
    hrefs = HREF_RE.findall(txt) + ONCLICK_RE.findall(txt)
    for href in hrefs:
        if href.startswith(("http://", "https://", "#", "mailto:")):
            continue
        total += 1
        page_uri = pathlib.Path(page).as_uri()
        target_uri = urllib.parse.urljoin(page_uri, href)
        target = urllib.parse.unquote(urllib.parse.urlparse(target_uri).path)
        if os.name == "nt" and target.startswith("/"):
            target = target[1:]
        # resolve to filesystem path; trailing "/" means a directory -> index.html
        if target.endswith("/"):
            target_path = target + "index.html"
        else:
            target_path = target
        target_path = os.path.normpath(target_path)
        if not os.path.isfile(target_path):
            failures.append((os.path.relpath(page, REPO), href, os.path.relpath(target_path, REPO)))

print(f"\nChecked {total} real (non-external) link(s) across {len(PAGES)} next/ page(s).")
if failures:
    print(f"{len(failures)} BROKEN LINK(S):")
    for page, href, target in failures:
        print(f"  {page}: href=\"{href}\" -> missing {target}")
    sys.exit(1)
print("0 broken links. PASS")
sys.exit(0)
