"""FH143: composite the Nick-approved fixed Sara photo back into the full
1920x1080 scene04 frame of Manufacturing_5_Installed_Equipment_Service, so
the headline/Dynamics 365 Field Service card/footer/lockup overlay (which
sits outside the photo-only crop region) is preserved exactly, with a
feathered seam at the crop boundary for safety.
"""
from PIL import Image, ImageFilter, ImageDraw

W, H = 1920, 1080
CROP_BOX = (870, 0, 1920, 1000)  # must match the box used to cut Manufacturing_5_the-fix_SOURCE.png

old_frame = Image.open('qa/device_audit/_mfg5_scene04_fullres.png').convert('RGB')
assert old_frame.size == (W, H), old_frame.size

fixed_path = r"C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\To Scout\FH141_fixed\Manufacturing_5_the-fix.png"
fixed_crop = Image.open(fixed_path).convert('RGB')
assert fixed_crop.size == (CROP_BOX[2] - CROP_BOX[0], CROP_BOX[3] - CROP_BOX[1]), fixed_crop.size

# Start from the old frame (keeps the overlay card/headline/footer/lockup exactly
# where they are) and paste the new photo crop into the same region it came from.
new_frame = old_frame.copy()
new_frame.paste(fixed_crop, (CROP_BOX[0], CROP_BOX[1]))

# Feather the paste seam (a few px band around the crop rectangle) so any tiny
# tone/compression mismatch at the boundary isn't a hard edge.
mask = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(mask)
d.rectangle(CROP_BOX, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(6))
out = Image.composite(new_frame, old_frame, mask)
out.save('qa/device_audit/Manufacturing_5_the-fix_FIXED_composite.png')
print('saved', out.size)
