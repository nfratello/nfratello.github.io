#!/usr/bin/env python3
"""FH162 helper: build a numbered contact sheet from extracted frames so
Scout can pick a clean candidate still visually. Not shipped / not a check."""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont

def main(industry, cols=8, thumb_w=220):
    frame_dir = os.path.join('tools', 'fh162_frames', industry)
    files = sorted(glob.glob(os.path.join(frame_dir, 'f_*.jpg')))
    if not files:
        print('no frames for', industry); return
    im0 = Image.open(files[0])
    ratio = im0.height / im0.width
    thumb_h = int(thumb_w * ratio)
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * thumb_w, rows * (thumb_h + 18)), 'white')
    draw = ImageDraw.Draw(sheet)
    for i, f in enumerate(files):
        im = Image.open(f).resize((thumb_w, thumb_h))
        r, c = divmod(i, cols)
        x, y = c * thumb_w, r * (thumb_h + 18)
        sheet.paste(im, (x, y))
        sec = i + 1  # fps=1, frame i+1 == second i+1 roughly
        draw.rectangle([x, y + thumb_h, x + thumb_w, y + thumb_h + 18], fill='black')
        draw.text((x + 4, y + thumb_h + 3), f"{sec}s #{i+1:03d}", fill='white')
    out = os.path.join(frame_dir, '_contact.jpg')
    sheet.save(out, quality=85)
    print('wrote', out, sheet.size)

if __name__ == '__main__':
    main(sys.argv[1])
