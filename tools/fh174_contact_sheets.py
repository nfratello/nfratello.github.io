#!/usr/bin/env python3
"""FH174: contact sheets into Handoff\\From Scout\\FH174\\.
 - before_after_<file>.png for Lifetime, Pamarco and every other fixed photo
   (before/after crop at 1024, 1440, 1920, plus 390 for heroes)
 - options_<file>.png for photos no crop can fix (Needs Nick)"""
import json, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import image_qa_gate as g

OUT = r'C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\From Scout\FH174'
os.makedirs(OUT, exist_ok=True)
REP = json.load(open(os.path.join(os.path.dirname(__file__), 'fh174-autofix-report.json')))
M = {e['file']: e for e in json.load(open(g.MANIFEST, encoding='utf-8'))['images'] if e['slot'] == 'story-card'}
BEFORE = {'manufacturing-ss-hero-photo.webp': ('50% 50%', '50% 50%'), 'manufacturing-ss-card1-photo.webp': ('50% 50%', None)}
for r in REP['fixed']:
    BEFORE[r['file']] = (r['from'] or '50% 50%', r.get('fromNarrow') or r['from'] or '50% 50%')
SCALE = 2


def tile(im, box, pos, label, rect=None):
    bw, bh = box
    x0, y0, x1, y1 = g.cover_crop_box(im.width, im.height, bw / bh, *g.parse_pos(pos))
    t = im.crop((int(x0), int(y0), int(x1), int(y1))).resize((int(bw * SCALE), int(bh * SCALE)), Image.LANCZOS)
    c = Image.new('RGB', (t.width, t.height + 22), 'white')
    c.paste(t, (0, 22))
    ImageDraw.Draw(c).text((4, 5), label, fill='black')
    return c


def sheet(fname, rows, title):
    im = Image.open(os.path.join(g.IMG, fname)).convert('RGB')
    entry = M[fname]
    hero = entry.get('box') == 'hero'
    rendered = []
    for label, pos_wide, pos_narrow in rows:
        row = []
        for w in (1024, 1440, 1920) + ((390,) if hero else ()):
            bw, bh, vis = g.box_for_width(entry.get('box', 'card'), w)
            pos = pos_narrow if w <= 860 else pos_wide
            row.append(tile(im, (bw, bh), pos or pos_wide, f'{label} @{w}px  {pos or pos_wide}'))
        rendered.append(row)
    W = max(sum(t.width + 8 for t in r) for r in rendered) + 8
    H = 26 + sum(max(t.height for t in r) + 8 for r in rendered)
    sheet_ = Image.new('RGB', (W, H), '#eeeeee')
    ImageDraw.Draw(sheet_).text((8, 6), title, fill='black')
    y = 26
    for r in rendered:
        x = 8
        for t in r:
            sheet_.paste(t, (x, y)); x += t.width + 8
        y += max(t.height for t in r) + 8
    return sheet_


made = []
for fname, (bw_pos, bn_pos) in BEFORE.items():
    e = M[fname]
    s = sheet(fname, [('BEFORE', bw_pos, bn_pos), ('AFTER', e['objectPosition'], e.get('objectPositionNarrow'))], fname)
    p = os.path.join(OUT, 'before_after_' + os.path.splitext(fname)[0] + '.png')
    s.save(p); made.append(p)
for r in REP['needsNick']:
    fname = r['file']
    e = M[fname]
    opts = [(f'x={v}%', f'{v}% 50%', f'{v}% 50%') for v in (0, 25, 50, 75, 100)]
    s = sheet(fname, opts[:5], 'NEEDS NICK options: ' + fname)
    p = os.path.join(OUT, 'options_' + os.path.splitext(fname)[0] + '.png')
    s.save(p); made.append(p)
print(len(made), 'sheets ->', OUT)
