#!/usr/bin/env python3
"""tools/fh169_focalbox_contact_sheet.py -- FH169 item 7: green focal-box /
red face-box contact sheet for the 22 story-card images that previously had
no measured focal box, per standing rule 30's own contact-sheet convention.
Usage: python tools/fh169_focalbox_contact_sheet.py <output.jpg>"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
MANIFEST = os.path.join(IMG, 'image-manifest.json')

TARGETS = [
    'hospitality-ss-hero-photo.jpg', 'hospitality-ss-card1-photo.webp', 'hospitality-ss-card2-photo.jpg',
    'manufacturing-ss-hero-photo.webp', 'manufacturing-ss-card1-photo.webp', 'manufacturing-ss-card2-photo.webp',
    'hightech-ss-card1-photo.webp', 'hightech-ss-card2-photo.webp',
    'telecom-ss-hero-photo.webp', 'telecom-ss-card1-photo.webp', 'telecom-ss-card2-photo.webp',
    'health-ss-hero-photo.webp', 'health-ss-card1-photo.webp', 'health-ss-card2-photo.webp',
    'financialservices-ss-hero-photo.webp',
    'retail-ss-card1-photo.webp',
    'professionalservices-ss-hero-photo.webp', 'professionalservices-ss-card1-photo.webp', 'professionalservices-ss-card2-photo.webp',
    'education-ss-hero-photo.webp', 'education-ss-card1-photo.webp', 'education-ss-card2-photo.webp',
]


def main():
    out_path = sys.argv[1] if len(sys.argv) > 1 else 'FH169_focalbox_contact_sheet.jpg'
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    by_file = {e['file']: e for e in manifest['images']}
    thumb_w = 260
    cols = 4
    rows = (len(TARGETS) + cols - 1) // cols
    pad = 10
    label_h = 18
    sheet = Image.new('RGB', (cols * (thumb_w + pad) + pad, rows * (int(thumb_w * 0.6) + label_h + pad) + pad), 'white')
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    cell_h = int(thumb_w * 0.6)
    for i, fname in enumerate(TARGETS):
        entry = by_file[fname]
        im = Image.open(os.path.join(IMG, fname)).convert('RGB')
        sw, sh = im.size
        scale = thumb_w / sw
        th = int(sh * scale)
        thumb = im.resize((thumb_w, th))
        col, row = i % cols, i // cols
        x0 = pad + col * (thumb_w + pad)
        y0 = pad + row * (cell_h + label_h + pad)
        canvas = Image.new('RGB', (thumb_w, cell_h), (30, 30, 30))
        paste_y = (cell_h - th) // 2
        canvas.paste(thumb, (0, paste_y))
        d2 = ImageDraw.Draw(canvas)
        fb = entry.get('focalBox')
        if fb:
            fx0, fy0, fw, fh = fb
            d2.rectangle([fx0 * thumb_w, paste_y + fy0 * th, (fx0 + fw) * thumb_w, paste_y + (fy0 + fh) * th], outline=(0, 200, 0), width=3)
        for fb2 in entry.get('faceBoxes', []):
            fx0, fy0, fw, fh = fb2
            d2.rectangle([fx0 * thumb_w, paste_y + fy0 * th, (fx0 + fw) * thumb_w, paste_y + (fy0 + fh) * th], outline=(220, 0, 0), width=2)
        sheet.paste(canvas, (x0, y0))
        draw.text((x0, y0 + cell_h + 2), fname, fill='black', font=font)
    sheet.save(out_path, quality=90)
    print(f'Wrote {out_path} ({len(TARGETS)} images, green=focalBox red=faceBoxes)')


if __name__ == '__main__':
    main()
