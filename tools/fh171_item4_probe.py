"""FH171 item 4: probe crop windows of professionalservices-ss-card2-photo.webp
at the live card's aspect ratio (190:150) to find an object-position that
either excludes the wall-sign text entirely or keeps it fully legible,
while keeping the handshake in frame. Writes numbered candidate crops to
Handoff/From Scout/FH171_item4_candidate_<n>.jpg plus the full source with
a pixel ruler overlay for reference.
Usage: python tools/fh171_item4_probe.py
"""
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
print(f'source {W}x{H}, crop window width at full height = {crop_w:.1f}px')

# Ruler overlay: vertical line every 100px, labelled, so pixel positions
# of the handshake and the sign text can be read directly from the image.
ruler = im.copy()
dr = ImageDraw.Draw(ruler)
for x in range(0, W, 100):
    dr.line([(x, 0), (x, H)], fill=(255, 255, 0), width=1)
    dr.text((x + 2, 2), str(x), fill=(255, 255, 0))
ruler.save(os.path.join(DEST, 'FH171_item4_ruler.jpg'), quality=90)

# Candidate center-x positions to try (object-position x in source px).
candidates = {
    'A_default_center': W / 2,
    'B_left_of_text_300': 300,
    'C_left_of_text_450': 450,
    'D_handshake_1060': 1060,
}
for name, cx in candidates.items():
    left = max(0, min(W - crop_w, cx - crop_w / 2))
    box = (int(left), 0, int(left + crop_w), H)
    crop = im.crop(box).resize((BOX_W * 3, BOX_H * 3), Image.LANCZOS)
    crop.save(os.path.join(DEST, f'FH171_item4_candidate_{name}.jpg'), quality=92)
    print(f'{name}: crop x [{box[0]},{box[2]}]')
