#!/usr/bin/env python3
"""FH167 report assets:
  - FH167_heroes_1735.jpg: all 10 live heroes, right-half crop (thumbnail +
    persona), side by side 2 rows x 5 cols, labelled, matching the mockup's
    own "All 10 side by side" page (page 14).
  - FH167_heroes_390.jpg: same 10, narrow (390px) full-width screenshots,
    2 rows x 5 cols.
  - FH167_sidebyside_<Industry>.jpg (combined into one multi-page contact
    sheet FH167_mockup_vs_live.jpg): each live 1735px hero next to its
    mockup page.
Reads tools/fh167_shots/<Page>_<width>.png (tools/fh167_report_shots.js)
and tools/fh167_mockup_pages/page*.png (tools/fh167_render_mockup.py).
"""
import os
from PIL import Image, ImageDraw, ImageFont

import sys
REPO = os.path.join(os.path.dirname(__file__), '..')
SHOTS = os.path.join(REPO, 'tools', 'fh167_shots')
MOCKUP = os.path.join(REPO, 'tools', 'fh167_mockup_pages')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, 'tools', 'fh167_report_out')
os.makedirs(OUT, exist_ok=True)

PAGES = [
    ('Hospitality', 'Hospitality'),
    ('Manufacturing', 'Manufacturing'),
    ('HighTech', 'High Tech'),
    ('Telecom', 'Telecom'),
    ('Health', 'Health'),
    ('FinancialServices', 'Financial Services'),
    ('Retail', 'Retail'),
    ('Energy', 'Energy'),
    ('ProfessionalServices', 'Professional Services'),
    ('Education', 'Education'),
]

try:
    FONT = ImageFont.truetype("arialbd.ttf", 20)
    FONT_SM = ImageFont.truetype("arial.ttf", 16)
except Exception:
    FONT = ImageFont.load_default()
    FONT_SM = ImageFont.load_default()


def build_grid(width_key, right_frac, label_h, cell_w, cell_h, out_name):
    cols, rows = 5, 2
    pad = 16
    sheet_w = cols * cell_w + (cols + 1) * pad
    sheet_h = rows * (cell_h + label_h) + (rows + 1) * pad
    sheet = Image.new('RGB', (sheet_w, sheet_h), (15, 23, 42))
    draw = ImageDraw.Draw(sheet)
    for i, (slug, label) in enumerate(PAGES):
        im = Image.open(os.path.join(SHOTS, f'{slug}_{width_key}.png')).convert('RGB')
        w, h = im.size
        if right_frac:
            crop = im.crop((int(w * (1 - right_frac)), 0, w, h))
        else:
            crop = im
        crop = crop.resize((cell_w, cell_h))
        col, row = i % cols, i // cols
        x = pad + col * (cell_w + pad)
        y = pad + row * (cell_h + label_h + pad)
        sheet.paste(crop, (x, y))
        draw.rectangle([x, y, x + cell_w, y + cell_h], outline=(100, 116, 139), width=1)
        draw.text((x, y + cell_h + 4), label, font=FONT, fill=(255, 255, 255))
    sheet.save(os.path.join(OUT, out_name), quality=90)
    print('wrote', out_name, sheet.size)


# 1735px sheet: right ~46% crop (thumbnail + persona), matches mockup page 14
build_grid('1735', 0.50, 28, 320, 200, 'FH167_heroes_1735.jpg')
# 390px sheet: full narrow screenshot (stacked mobile layout), smaller cells
build_grid('390', None, 28, 180, 420, 'FH167_heroes_390.jpg')

# Side-by-side: live hero (1735) next to its mockup page
MOCKUP_PAGE_FOR = {
    'Hospitality': 'page02.png', 'Manufacturing': 'page03.png', 'HighTech': 'page04.png',
    'Telecom': 'page05.png', 'Health': 'page06.png', 'FinancialServices': 'page07.png',
    'Retail': 'page08.png', 'Energy': 'page09.png', 'ProfessionalServices': 'page11.png',
    'Education': 'page13.png',
}
rows_out = []
for slug, label in PAGES:
    live = Image.open(os.path.join(SHOTS, f'{slug}_1735.png')).convert('RGB')
    mock_path = os.path.join(MOCKUP, MOCKUP_PAGE_FOR[slug])
    mock = Image.open(mock_path).convert('RGB')
    target_w = 1100
    live_r = live.resize((target_w, round(live.height * target_w / live.width)))
    mock_r = mock.resize((target_w, round(mock.height * target_w / mock.width)))
    row_h = max(live_r.height, mock_r.height) + 40
    row = Image.new('RGB', (target_w * 2 + 24, row_h), (255, 255, 255))
    d = ImageDraw.Draw(row)
    d.text((8, 4), f'{label} -- LIVE (cache-busted)', font=FONT, fill=(15, 23, 42))
    d.text((target_w + 16 + 8, 4), f'{label} -- MOCKUP', font=FONT, fill=(15, 23, 42))
    row.paste(live_r, (0, 32))
    row.paste(mock_r, (target_w + 24, 32))
    rows_out.append(row)

sheet_w = max(r.width for r in rows_out)
sheet_h = sum(r.height for r in rows_out) + 10 * (len(rows_out) + 1)
sheet = Image.new('RGB', (sheet_w, sheet_h), (226, 232, 240))
y = 10
for r in rows_out:
    sheet.paste(r, (0, y))
    y += r.height + 10
sheet.save(os.path.join(OUT, 'FH167_mockup_vs_live.jpg'), quality=88)
print('wrote FH167_mockup_vs_live.jpg', sheet.size)
