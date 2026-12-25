#!/usr/bin/env python3
"""FH174: write each story-card photo's manifest object-position into its
page(s) as CSS variables (--op, and --opn for <=860px heroes) so the real
render matches what image_qa_gate.py measures. Idempotent."""
import json, os, re, sys
REPO = os.path.join(os.path.dirname(__file__), '..')
M = os.path.join(REPO, 'next', 'assets', 'img', 'image-manifest.json')
m = json.load(open(M, encoding='utf-8'))
touched = {}
missing = []
for e in m['images']:
    if e['slot'] != 'story-card':
        continue
    style = f"--op:{e.get('objectPosition', '50% 50%')}"
    if e.get('objectPositionNarrow'):
        style += f";--opn:{e['objectPositionNarrow']}"
    for page in e['pages']:
        p = os.path.join(REPO, 'next', page, 'index.html')
        if not os.path.exists(p):
            missing.append((e['file'], page)); continue
        html = open(p, encoding='utf-8', newline='').read()
        pat = re.compile(r'(class="ss-(?:him|dim)"><img src="[^"]*/' + re.escape(e['file']) + r'(?:\?[^"]*)?" alt="" loading="lazy")(?: style="[^"]*")?>')
        new, n = pat.subn(lambda mo: f'{mo.group(1)} style="{style}">', html)
        if n == 0:
            missing.append((e['file'], page)); continue
        if new != html:
            open(p, 'w', encoding='utf-8', newline='').write(new)
            touched[p] = touched.get(p, 0) + 1
print('pages touched:', {os.path.basename(os.path.dirname(k)): v for k, v in touched.items()})
print('not found:', missing)
