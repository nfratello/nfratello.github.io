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
left = 904 - crop_w  # window ending exactly at text start
box = (int(max(0, left)), 0, int(max(0, left) + crop_w), H)
crop = im.crop(box).resize((BOX_W * 3, BOX_H * 3), Image.LANCZOS)
crop.save(os.path.join(DEST, 'FH171_item4_candidate_G_text_right_aligned.jpg'), quality=92)
print(box)
