"""FH157 contact sheet: every logo with a logo_file in next/logos/logos.json, on white and on #081628 (the Hub navy).
Writes FH157_logo_sheet_white.png, FH157_logo_sheet_navy.png and the stacked FH157_logo_sheet.png.
Usage (from repo root): python tools/fh157_contact_sheet.py <output-dir> [<output-dir> ...]"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont

COLS, CW, CH, BOX = 8, 220, 160, (180, 110)
d = json.load(open('next/logos/logos.json', encoding='utf-8'))
files = [c['logo_file'] for c in d['customers'] if c.get('logo_file')]
font = None
for f in ('segoeui.ttf', 'arial.ttf'):
    try:
        font = ImageFont.truetype(f, 15); break
    except OSError:
        pass
font = font or ImageFont.load_default()

def sheet(bg, fg):
    rows = -(-len(files) // COLS)
    im = Image.new('RGB', (COLS * CW, rows * CH), bg)
    dr = ImageDraw.Draw(im)
    for i, fn in enumerate(files):
        x, y = (i % COLS) * CW, (i // COLS) * CH
        lg = Image.open('next/logos/' + fn).convert('RGBA')
        bb = lg.getchannel('A').getbbox()
        if bb: lg = lg.crop(bb)  # display crop only, files are untouched
        lg.thumbnail(BOX, Image.LANCZOS)
        im.paste(lg, (x + (CW - lg.width) // 2, y + 10 + (BOX[1] - lg.height) // 2), lg)
        label = os.path.splitext(fn)[0][:22]
        w = dr.textlength(label, font=font)
        dr.text((x + (CW - w) / 2, y + 10 + BOX[1] + 12), label, fill=fg, font=font)
    return im

white, navy = sheet('#ffffff', '#0f172a'), sheet('#081628', '#ffffff')
both = Image.new('RGB', (white.width, white.height + navy.height))
both.paste(white, (0, 0)); both.paste(navy, (0, white.height))
for out in sys.argv[1:]:
    os.makedirs(out, exist_ok=True)
    white.save(os.path.join(out, 'FH157_logo_sheet_white.png'))
    navy.save(os.path.join(out, 'FH157_logo_sheet_navy.png'))
    both.save(os.path.join(out, 'FH157_logo_sheet.png'))
print(len(files), 'logos;', both.size)
