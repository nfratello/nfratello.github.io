#!/usr/bin/env python3
"""FH166 report artifact: a 1735px-scale contact sheet of all 10 hero
posters (banner source photo alongside poster) with face boxes and the
~112px centre circle drawn on top, for Scout_Report_FH166.md. Same method
as fh164_contact_sheet.py / FH165_contact_sheet.jpg -- rebuilt for FH166
since 5 of the 10 poster files changed (new Nick-approved scene photos)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces, cover_crop_window
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')

BOX_W, BOX_H = 414, 250  # 1735px breakpoint rendered poster frame

PAGES = [
    ('Hospitality', 'hubhome-80d3b09a3c121fa4.jpg', 'herounified-6b3c2b6ee5ea1eda.jpg', '50% 0%'),
    ('Manufacturing', 'manufacturing-outcome3-card.jpg', 'manufacturing-hero-poster.jpg', '50% 15%'),
    ('HighTech', 'hightech-outcome1-card.jpg', 'hightech-hero-poster.jpg', '50% 0%'),
    ('Telecom', 'telecom-outcome1-card.jpg', 'telecom-hero-poster.jpg', '50% 0%'),
    ('Health', 'health-outcome1-card.jpg', 'health-hero-poster.jpg', '50% 0%'),
    ('FinancialServices', 'financialservices-outcome1-card.jpg', 'financialservices-hero-poster.jpg', '50% 0%'),
    ('Retail', 'retail-outcome1-card.jpg', 'retail-hero-poster.jpg', '50% 0%'),
    ('Energy', 'energy-hero-isaac.jpg', 'energy-hero-poster.jpg', '50% 0%'),
    ('ProfessionalServices', 'professionalservices-hero-ingrid.jpg', 'professionalservices-hero-poster.jpg', '50% 0%'),
    ('Education', 'education-outcome1-card.jpg', 'education-hero-poster.jpg', '50% 0%'),
]
NEW_FH166 = {'HighTech', 'Health', 'Energy', 'ProfessionalServices', 'Education'}


def render_box(path, pos):
    im = Image.open(path).convert('RGB')
    sw, sh = im.size
    pos_x, pos_y = [float(v.strip('%')) for v in pos.split()]
    (cx0, cy0, cx1, cy1), scale = cover_crop_window(sw, sh, BOX_W, BOX_H, pos_x, pos_y)
    crop = im.crop((int(cx0), int(cy0), int(cx1), int(cy1))).resize((BOX_W, BOX_H), Image.LANCZOS)
    draw = ImageDraw.Draw(crop)
    arr = load_rgb(path)
    faces = detect_faces(arr, min_frac=0.06)
    for (fx, fy, fw, fh) in faces:
        rx0 = (fx - cx0) * scale; ry0 = (fy - cy0) * scale
        rx1 = (fx + fw - cx0) * scale; ry1 = (fy + fh - cy0) * scale
        draw.rectangle([rx0, ry0, rx1, ry1], outline=(255, 60, 60), width=2)
    ccx, ccy, ccr = BOX_W / 2, BOX_H / 2, 56
    draw.ellipse([ccx - ccr, ccy - ccr, ccx + ccr, ccy + ccr], outline=(60, 160, 255), width=2)
    return crop


def main():
    try:
        font = ImageFont.truetype('arial.ttf', 14)
    except Exception:
        font = ImageFont.load_default()
    rows = []
    for industry, banner, poster, pos in PAGES:
        b = render_box(os.path.join(IMG, banner), '50% 0%')
        p = render_box(os.path.join(IMG, poster), pos)
        label_h = 20
        row = Image.new('RGB', (BOX_W * 2 + 20, BOX_H + label_h), (20, 24, 40))
        row.paste(b, (0, label_h))
        row.paste(p, (BOX_W + 20, label_h))
        d = ImageDraw.Draw(row)
        tag = '  [FH166: new poster]' if industry in NEW_FH166 else '  [unchanged]'
        d.text((4, 2), f'{industry}  (left: banner source photo  |  right: hero poster, face boxes + 112px centre circle){tag}', fill=(255, 255, 255), font=font)
        rows.append(row)
    total_h = sum(r.height for r in rows) + 10 * len(rows)
    sheet = Image.new('RGB', (BOX_W * 2 + 20, total_h), (10, 12, 20))
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height + 10
    out_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, 'tools', 'FH166_contact_sheet.jpg')
    sheet.save(out_path, quality=90)
    print('wrote', out_path, sheet.size)


if __name__ == '__main__':
    main()
