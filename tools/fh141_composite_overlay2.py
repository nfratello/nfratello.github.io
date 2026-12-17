import numpy as np
from PIL import Image, ImageFilter, ImageDraw

W, H = 1920, 1080
old_frame = Image.open('qa/device_audit/_mfg5_scene02_fullres.png').convert('RGB')
new_clean_path = r"C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\To Scout\FH141_fixed\Manufacturing_5_the-plan.png"
new_clean = Image.open(new_clean_path).convert('RGB')
assert old_frame.size == (W, H) and new_clean.size == (W, H)

# Build a soft alpha mask: 255 = use old_frame (overlay), 0 = use new_clean (photo).
mask = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(mask)
d.rectangle([0, 0, 870, 800], fill=255)     # headline + Cowork card
d.rectangle([0, 1005, 985, 1080], fill=255)  # footer credit line
d.rectangle([1500, 1000, 1920, 1080], fill=255)  # Copilot + Dynamics 365 lockup
mask = mask.filter(ImageFilter.GaussianBlur(28))

out = Image.composite(old_frame, new_clean, mask)
out.save('qa/device_audit/_mfg5_composited_test.png')
print('saved feathered composite')
