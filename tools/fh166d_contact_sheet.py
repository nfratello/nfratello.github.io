#!/usr/bin/env python3
"""tools/fh166d_contact_sheet.py — builds
Handoff/From Scout/FH166d_story_cards_before_after.jpg: every changed
story-card image, before (from git HEAD~2, the commit before FH166d's
first image edit) and after, each rendered in its real slot."""
import io, os, subprocess
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
IMG = os.path.join(REPO, 'next', 'assets', 'img')
DEST = os.path.join(os.path.dirname(REPO), 'Handoff', 'From Scout', 'FH166d_story_cards_before_after.jpg')

# (file, label, box ratio used for the render crop, box px)
CARDS = [
    ('retail-ss-hero-photo.webp', 'Tiendas Cuadra (Retail hero)', 380 / 260),
    ('retail-ss-card2-photo.webp', 'LC Waikiki (Retail card)', 190 / 150),
    ('energy-ss-hero-photo.webp', 'ADNOC (Energy hero)', 380 / 260),
    ('energy-ss-card1-photo.webp', 'Regional Water Authority (Energy card)', 190 / 150),
    ('energy-ss-card2-photo.webp', 'E.ON UK (Energy card)', 190 / 150),
    ('financialservices-ss-card1-photo.webp', 'Zurich Insurance Group (FS card)', 190 / 150),
    ('financialservices-ss-card2-photo.webp', 'Virgin Money (FS card)', 190 / 150),
    ('hightech-ss-hero-photo.webp', 'HighTech hero (object-position fix)', 380 / 260),
]

# Commit before FH166d's first image change (part 1 parent).
BEFORE_REV = '9e71f9fce2930a279a6a41c826311d2c444a2968'


def center_crop(im, ratio):
    w, h = im.size
    if w / h > ratio:
        ww = h * ratio
        left = (w - ww) / 2
        box = (int(left), 0, int(left + ww), h)
    else:
        hh = w / ratio
        top = (h - hh) / 2
        box = (0, int(top), w, int(top + hh))
    return im.crop(box)


def git_show(rev, relpath):
    try:
        data = subprocess.check_output(['git', 'show', f'{rev}:{relpath}'], cwd=REPO)
        return Image.open(io.BytesIO(data)).convert('RGB')
    except subprocess.CalledProcessError:
        return None


def main():
    thumb_h = 200
    pad = 14
    rows = []
    font = ImageFont.load_default()
    for fname, label, ratio in CARDS:
        relpath = f'next/assets/img/{fname}'
        before = git_show(BEFORE_REV, relpath)
        after = Image.open(os.path.join(IMG, fname)).convert('RGB')
        b_crop = center_crop(before, ratio) if before else Image.new('RGB', (int(thumb_h * ratio), thumb_h), (200, 200, 200))
        a_crop = center_crop(after, ratio)
        bw = int(thumb_h * ratio)
        b_crop = b_crop.resize((bw, thumb_h))
        a_crop = a_crop.resize((bw, thumb_h))
        rows.append((label, b_crop, a_crop, bw))

    max_w = max(2 * bw + 3 * pad for _, _, _, bw in rows) + 260
    row_h = thumb_h + 40
    sheet = Image.new('RGB', (max_w, row_h * len(rows) + pad), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)
    y = pad
    for label, b, a, bw in rows:
        draw.text((pad, y), label, fill=(15, 23, 42), font=font)
        draw.text((pad, y + 16), 'BEFORE', fill=(190, 30, 30), font=font)
        draw.text((pad + bw + pad, y + 16), 'AFTER', fill=(20, 120, 40), font=font)
        sheet.paste(b, (pad, y + 30))
        sheet.paste(a, (pad + bw + pad, y + 30))
        y += row_h
    os.makedirs(os.path.dirname(DEST), exist_ok=True)
    sheet.save(DEST, quality=90)
    print(f'Wrote {DEST} ({sheet.size[0]}x{sheet.size[1]}, {len(rows)} rows)')


if __name__ == '__main__':
    main()
