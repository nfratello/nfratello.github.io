#!/usr/bin/env python3
"""FH175: before/after sheet at 1024, 1440, 1920 for the five photos Nick
decided on Dec 26 2026, into Handoff\\From Scout\\FH175\\."""
import json, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import image_qa_gate as g

OUT = r'C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\From Scout\FH175'
os.makedirs(OUT, exist_ok=True)
M = {e['file']: e for e in json.load(open(g.MANIFEST, encoding='utf-8'))['images'] if e['slot'] == 'story-card'}
BEFORE = {
    'telecom-ss-hero-photo.webp': '50% 50%',
    'health-ss-hero-photo.webp': '50% 50%',
    'health-ss-card2-photo.webp': '50% 50%',
    'professionalservices-ss-card2-photo.webp': '63% 50%',
    'education-ss-card1-photo.webp': '50% 50%',
}
SCALE = 2


def tile(im, box, pos, label):
    bw, bh = box
    x0, y0, x1, y1 = g.cover_crop_box(im.width, im.height, bw / bh, *g.parse_pos(pos))
    t = im.crop((int(x0), int(y0), int(x1), int(y1))).resize((int(bw * SCALE), int(bh * SCALE)), Image.LANCZOS)
    c = Image.new('RGB', (t.width, t.height + 22), 'white')
    c.paste(t, (0, 22))
    ImageDraw.Draw(c).text((4, 5), label, fill='black')
    return c


for fname, before in BEFORE.items():
    im = Image.open(os.path.join(g.IMG, fname)).convert('RGB')
    e = M[fname]
    after = e['objectPosition']
    rows = []
    for label, pos in (('BEFORE', before), ('AFTER', after)):
        row = []
        for w in (1024, 1440, 1920):
            bw, bh, _ = g.box_for_width(e['box'], w)
            row.append(tile(im, (bw, bh), pos, f'{label} @{w}px  {pos}'))
        rows.append(row)
    W = max(sum(t.width + 8 for t in r) for r in rows) + 8
    H = 26 + sum(max(t.height for t in r) + 8 for r in rows)
    s = Image.new('RGB', (W, H), '#eeeeee')
    ImageDraw.Draw(s).text((8, 6), fname, fill='black')
    y = 26
    for r in rows:
        x = 8
        for t in r:
            s.paste(t, (x, y)); x += t.width + 8
        y += max(t.height for t in r) + 8
    s.save(os.path.join(OUT, 'before_after_' + os.path.splitext(fname)[0] + '.png'))
print('done ->', OUT)
