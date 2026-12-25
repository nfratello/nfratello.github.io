"""Scan professionalservices-ss-card2-photo.webp column-by-column for the
orange sign-text color to find the exact pixel x-range where it's visible,
so a crop boundary can be chosen that falls outside it (or at a real word
gap), rather than guessed from a downscaled preview."""
import os
from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(REPO, 'next', 'assets', 'img', 'professionalservices-ss-card2-photo.webp')
im = Image.open(SRC).convert('RGB')
W, H = im.size
px = im.load()


def is_orange(r, g, b):
    return r > 180 and 60 < g < 140 and b < 90


cols_with_orange = []
for x in range(W):
    hit = False
    for y in range(0, H, 2):
        r, g, b = px[x, y]
        if is_orange(r, g, b):
            hit = True
            break
    if hit:
        cols_with_orange.append(x)

if cols_with_orange:
    print('orange text spans x =', min(cols_with_orange), 'to', max(cols_with_orange))
    # find gaps (word breaks) wider than 20px within the span
    gaps = []
    prev = cols_with_orange[0]
    for x in cols_with_orange[1:]:
        if x - prev > 20:
            gaps.append((prev, x))
        prev = x
    print('gaps (word breaks) wider than 20px:', gaps)
else:
    print('no orange text pixels detected')
