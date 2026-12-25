import os
from PIL import Image, ImageDraw

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(REPO, 'next', 'assets', 'img', 'professionalservices-ss-card2-photo.webp')
DEST = os.path.join(os.path.dirname(REPO), 'Handoff', 'From Scout')
BOX_W, BOX_H = 190, 150
RATIO = BOX_W / BOX_H
im = Image.open(SRC).convert('RGB')
W, H = im.size
crop_w = RATIO * H
left = 207  # same as candidate G
box = (left, 0, int(left + crop_w), H)
crop = im.crop(box).resize((BOX_W * 4, BOX_H * 4), Image.LANCZOS)
dr = ImageDraw.Draw(crop)
for y in range(0, crop.height, 40):
    dr.line([(0, y), (crop.width, y)], fill=(0, 255, 0), width=1)
    dr.text((2, y + 1), str(y), fill=(0, 255, 0))
crop.save(os.path.join(DEST, 'FH171_item4_candidate_G_ruler.jpg'), quality=92)
print('box', box, 'crop size', crop.size)
