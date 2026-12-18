"""Build a persona contact sheet from every sourced Contoso_*_Persona.png file,
grouped alphabetically, for the FH90 report (one circle per real outcome card).
"""
import glob
from PIL import Image, ImageDraw, ImageFont

files = sorted(glob.glob('Contoso_*_Persona.png'))
print(f'{len(files)} persona files found')

CELL = 140
IMG_SIZE = 96
COLS = 10
ROWS = (len(files) + COLS - 1) // COLS
PAD = 10

sheet_w = COLS * CELL
sheet_h = ROWS * CELL
sheet = Image.new('RGB', (sheet_w, sheet_h), '#ffffff')
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype('arial.ttf', 11)
except Exception:
    font = ImageFont.load_default()

for i, f in enumerate(files):
    col = i % COLS
    row = i // COLS
    x0 = col * CELL
    y0 = row * CELL
    im = Image.open(f).convert('RGB')
    # center-crop to square then resize
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    im = im.crop((left, top, left + side, top + side)).resize((IMG_SIZE, IMG_SIZE), Image.LANCZOS)
    # circular mask
    mask = Image.new('L', (IMG_SIZE, IMG_SIZE), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.ellipse((0, 0, IMG_SIZE, IMG_SIZE), fill=255)
    cx = x0 + (CELL - IMG_SIZE) // 2
    cy = y0 + PAD
    sheet.paste(im, (cx, cy), mask)
    # label: short industry/card tag
    label = f.replace('Contoso_', '').replace('_Persona.png', '')
    label = label[:18]
    draw.text((x0 + 4, cy + IMG_SIZE + 4), label, fill='#1a1a1a', font=font)

sheet.save('tools/screenshots/fh90/persona-contact-sheet.jpg', quality=90)
print('saved tools/screenshots/fh90/persona-contact-sheet.jpg', sheet.size)
