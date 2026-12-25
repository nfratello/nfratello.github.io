"""FH172 item 2: before/after sheet, demo at 1024x768 for Hospitality + Professional Services."""
import os
from PIL import Image, ImageDraw

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = r"C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\From Scout\FH172_item2_demo_before_after.jpg"
cells = []
for ind in ("Hospitality", "ProfessionalServices"):
    cells.append((ind + " BEFORE (clipped, not scrollable)", os.path.join(REPO, "tools", "tmp_before", ind + "_1024x768_bottom.png")))
    cells.append((ind + " AFTER (scrolled to bottom)", os.path.join(REPO, "tools", "tmp_shots", ind + "_1024x768_bottom.png")))
W, H, P, T = 1024, 768, 16, 30
sheet = Image.new("RGB", (2 * W + 3 * P, 2 * (H + T) + 3 * P), "white")
d = ImageDraw.Draw(sheet)
for i, (label, path) in enumerate(cells):
    x = P + (i % 2) * (W + P)
    y = P + (i // 2) * (H + T + P)
    d.text((x, y + 8), label, fill="black")
    sheet.paste(Image.open(path).convert("RGB"), (x, y + T))
sheet.save(OUT, quality=85)
print(OUT)
