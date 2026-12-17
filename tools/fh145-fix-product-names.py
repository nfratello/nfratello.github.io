#!/usr/bin/env python3
"""tools/fh145-fix-product-names.py — FH145: apply the site's "product
names stay on one line" convention (see product-name-check.js's NAMES
list) across every next/*.html file, replacing the plain space inside each
protected product name with a non-breaking space. Run once after content
is finalized; safe to re-run (idempotent — already-nbsp'd names won't
match the plain-space pattern a second time).
"""
import os
import re

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEXT = os.path.join(REPO, "next")

NAMES = [
    'Dynamics 365', 'Microsoft 365', 'Microsoft Copilot', 'Copilot Studio',
    'Copilot Cowork', 'Agent 365', 'Power Platform', 'Power Apps', 'Power Automate',
    'Power BI', 'Microsoft Teams', 'Microsoft Fabric', 'Business Central',
    'Contact Center', 'Customer Service', 'Supply Chain Management', 'Field Service',
    'Telecom & Media', 'Telecommunications & Media', 'Microsoft Foundry',
]
# longest first so multi-word overlaps (e.g. "Supply Chain Management" vs a
# hypothetical shorter match) don't get partially consumed out of order.
NAMES.sort(key=len, reverse=True)

total_subs = 0
files_touched = 0
for root, dirs, files in os.walk(NEXT):
    for fn in files:
        if not fn.endswith(".html"):
            continue
        path = os.path.join(root, fn)
        with open(path, "r", encoding="utf-8") as f:
            txt = f.read()
        orig = txt
        for name in NAMES:
            nbsp_name = name.replace(" ", "&nbsp;")
            # Replace a plain-space occurrence of this name with the nbsp
            # version — only where it's not already nbsp'd (regex on the
            # literal plain-space phrase naturally skips already-fixed ones
            # since those no longer contain a literal space there).
            pattern = re.escape(name)
            txt, n = re.subn(pattern, nbsp_name, txt)
            total_subs += n
        if txt != orig:
            files_touched += 1
            with open(path, "w", encoding="utf-8") as f:
                f.write(txt)

print(f"Fixed {total_subs} product-name split(s) across {files_touched} file(s).")
