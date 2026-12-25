#!/usr/bin/env python3
"""FH172 item 1: BDO story card crop check. Renders the real cover-crop of
professionalservices-ss-card2-photo.webp at 390/1024/1440/1735 for a given
object-position (argv[1], e.g. "63% 50%") and writes a contact sheet to
Handoff/From Scout/FH172_item1_bdo_<tag>.jpg (tag = argv[2]).
Prints the source window (x0..x1 px) per width."""
import os, sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from image_qa_gate import WIDTHS, box_for_width, cover_crop_box

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(REPO, 'next', 'assets', 'img', 'professionalservices-ss-card2-photo.webp')
DEST = r'C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\From Scout'

pos = (sys.argv[1] if len(sys.argv) > 1 else '63% 50%').split()
tag = sys.argv[2] if len(sys.argv) > 2 else 'after'
px, py = float(pos[0].rstrip('%')) / 100, float(pos[1].rstrip('%')) / 100
im = Image.open(SRC).convert('RGB')
sw, sh = im.size
print('source', sw, sh)
tiles = []
for w in WIDTHS:
    bw, bh, vis = box_for_width('card', w)
    if not vis:
        continue
    x0, y0, x1, y1 = cover_crop_box(sw, sh, bw / bh, px, py)
    print(f'{w}px box {bw}x{bh} window x {x0:.0f}-{x1:.0f} ({x0/sw:.3f}-{x1/sw:.3f}) y {y0:.0f}-{y1:.0f}')
    t = im.crop((round(x0), round(y0), round(x1), round(y1))).resize((int(bw * 2), int(bh * 2)))
    tiles.append((w, t))
W = sum(t.width for _, t in tiles) + 20 * (len(tiles) + 1)
H = max(t.height for _, t in tiles) + 60
sheet = Image.new('RGB', (W, H), (20, 38, 78))
d = ImageDraw.Draw(sheet)
x = 20
for w, t in tiles:
    sheet.paste(t, (x, 20))
    d.text((x, t.height + 30), f'{w}px  object-position {pos[0]} {pos[1]}', fill=(255, 255, 255))
    x += t.width + 20
out = os.path.join(DEST, f'FH172_item1_bdo_{tag}.jpg')
sheet.save(out, quality=92)
print('wrote', out)
