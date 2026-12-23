#!/usr/bin/env python3
"""FH167: quick visual-verification contact sheet for the 9 new hero-thumb
story scenes + 2 new hero-banner persona photos, with face boxes (red) and
head boxes (green) drawn from tools/fh167-poster-specs.json. Scout-only
verification aid before committing to the measured boxes; the real report
contact sheet (FH167_heroes_1735.jpg) is built separately from the live
rendered pages."""
import json, os
from PIL import Image, ImageDraw

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
SPECS = json.load(open(os.path.join(REPO, 'tools', 'fh167-poster-specs.json')))

THUMB_W = 360
rows = []
for name, spec in SPECS.items():
    im = Image.open(os.path.join(IMG, name)).convert('RGB')
    w, h = im.size
    scale = THUMB_W / w
    im = im.resize((THUMB_W, round(h * scale)))
    draw = ImageDraw.Draw(im)
    for face in spec.get('faces', [spec['face']]):
        box = [face[0] * THUMB_W, face[1] * im.height, face[2] * THUMB_W, face[3] * im.height]
        draw.rectangle(box, outline=(255, 0, 0), width=2)
    hb = spec['head']
    draw.rectangle([hb[0] * THUMB_W, hb[1] * im.height, hb[2] * THUMB_W, hb[3] * im.height], outline=(0, 200, 0), width=2)
    draw.text((4, 4), name, fill=(255, 255, 0))
    rows.append(im)

sheet_h = sum(r.height for r in rows) + 4 * len(rows)
sheet = Image.new('RGB', (THUMB_W, sheet_h), (20, 20, 20))
y = 0
for r in rows:
    sheet.paste(r, (0, y))
    y += r.height + 4
sheet.save(os.path.join(REPO, 'tools', 'fh167_face_verify.jpg'), quality=85)
print('wrote tools/fh167_face_verify.jpg', sheet.size)
