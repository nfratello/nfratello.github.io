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
for name, left in {'F_text_left_aligned_904': 904}.items():
    left = max(0, min(W - crop_w, left))
    box = (int(left), 0, int(left + crop_w), H)
    crop = im.crop(box).resize((BOX_W * 3, BOX_H * 3), Image.LANCZOS)
    crop.save(os.path.join(DEST, f'FH171_item4_candidate_{name}.jpg'), quality=92)
    print(name, box)
