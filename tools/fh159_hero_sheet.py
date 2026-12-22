"""FH159 hero sheet: stacks the ten per-industry hero screenshots (banner, poster, pill all visible
in each) captured by tools/fh159-hero-capture.js into one labelled image, two per row.
Usage: python tools/fh159_hero_sheet.py <capture-dir> <output.png>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

ORDER = ['Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'FinancialServices', 'Retail', 'Energy', 'ProfessionalServices', 'Education']
src, out = sys.argv[1], sys.argv[2]
shots = [(n, Image.open(os.path.join(src, n + '.png')).convert('RGB')) for n in ORDER if os.path.exists(os.path.join(src, n + '.png'))]
W = 960
font = ImageFont.truetype('segoeuib.ttf', 22)
cells = []
for n, im in shots:
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    cell = Image.new('RGB', (W, im.height + 36), (255, 255, 255))
    ImageDraw.Draw(cell).text((10, 6), n, fill=(8, 22, 40), font=font)
    cell.paste(im, (0, 36))
    cells.append(cell)
rows = [cells[i:i + 2] for i in range(0, len(cells), 2)]
heights = [max(c.height for c in r) for r in rows]
sheet = Image.new('RGB', (2 * W + 30, sum(heights) + 10 * (len(rows) + 1)), (225, 230, 236))
y = 10
for r, h in zip(rows, heights):
    for i, c in enumerate(r):
        sheet.paste(c, (10 + i * (W + 10), y))
    y += h + 10
sheet.save(out)
print('saved', out, sheet.size)
