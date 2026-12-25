import os
from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(REPO, 'next', 'assets', 'img', 'professionalservices-ss-card2-photo.webp')
DEST = os.path.join(os.path.dirname(REPO), 'Handoff', 'From Scout')
BOX_W, BOX_H = 190, 150
RATIO = BOX_W / BOX_H
im = Image.open(SRC).convert('RGB')
W, H = im.size
crop_w = RATIO * H
for cx in (1500, 1560, 1620, 1680, 1750):
    left = max(0, min(W - crop_w, cx - crop_w / 2))
    box = (int(left), 0, int(left + crop_w), H)
    crop = im.crop(box).resize((BOX_W * 3, BOX_H * 3), Image.LANCZOS)
    crop.save(os.path.join(DEST, f'FH171_item4_candidate_E_{cx}.jpg'), quality=92)
    print(cx, box)
