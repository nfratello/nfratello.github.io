#!/usr/bin/env python3
"""FH162 report asset: one contact sheet with every hero's poster next to
its banner, Energy/ProfessionalServices/Education first (the three Nick
and Copilot called out worst), the rest after, Hospitality last (unchanged
reference)."""
import os
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')

ORDER = [
    ('Energy', 'energy-hero-isaac.jpg', 'energy-hero-poster.jpg'),
    ('ProfessionalServices', 'professionalservices-hero-ingrid.jpg', 'professionalservices-hero-poster.jpg'),
    ('Education', 'education-outcome1-card.jpg', 'education-hero-poster.jpg'),
    ('Manufacturing', 'manufacturing-outcome3-card.jpg', 'manufacturing-hero-poster.jpg'),
    ('HighTech', 'hightech-outcome1-card.jpg', 'hightech-hero-poster.jpg'),
    ('Telecom', 'telecom-outcome1-card.jpg', 'telecom-hero-poster.jpg'),
    ('Health', 'health-outcome1-card.jpg', 'health-hero-poster.jpg'),
    ('FinancialServices', 'financialservices-outcome1-card.jpg', 'financialservices-hero-poster.jpg'),
    ('Retail', 'retail-outcome1-card.jpg', 'retail-hero-poster.jpg'),
    ('Hospitality', 'hubhome-80d3b09a3c121fa4.jpg', 'herounified-6b3c2b6ee5ea1eda.jpg'),
]

CELL_W, CELL_H = 320, 260
PAD = 14
LABEL_H = 26

sheet_w = CELL_W * 2 + PAD * 3
sheet_h = (CELL_H + LABEL_H + PAD) * len(ORDER) + PAD
sheet = Image.new('RGB', (sheet_w, sheet_h), '#0b1324')
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype('arialbd.ttf', 16)
    small = ImageFont.truetype('arial.ttf', 13)
except Exception:
    font = ImageFont.load_default()
    small = font

y = PAD
for industry, banner, poster in ORDER:
    draw.text((PAD, y), industry + ('  (unchanged reference)' if industry == 'Hospitality' else ''), fill='white', font=font)
    y += LABEL_H
    for col, (name, fname) in enumerate([('Banner', banner), ('Poster', poster)]):
        x = PAD + col * (CELL_W + PAD)
        im = Image.open(os.path.join(IMG, fname)).convert('RGB')
        # cover-fit into the cell
        scale = max(CELL_W / im.width, CELL_H / im.height)
        im2 = im.resize((int(im.width * scale), int(im.height * scale)))
        left = (im2.width - CELL_W) // 2
        top = (im2.height - CELL_H) // 2
        im2 = im2.crop((left, top, left + CELL_W, top + CELL_H))
        sheet.paste(im2, (x, y))
        draw.text((x + 6, y + CELL_H - 20), col and 'Poster' or 'Banner', fill='yellow', font=small)
    y += CELL_H + PAD

out = os.path.join(REPO, 'tools', 'fh162_shots', 'contact_sheet_banner_vs_poster.jpg')
sheet.save(out, quality=90)
print('wrote', out, sheet.size)
