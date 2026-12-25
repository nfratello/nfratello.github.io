"""FH172 item 4: make next/logos/pamarco.png transparent (the official lockup shipped on a
light-grey opaque canvas, #F6F7F7 with slight noise). No redrawing: every pixel keeps its
original colour, only the near-white canvas is turned into alpha (soft ramp so the
anti-aliased edges stay smooth on a white wall).
Usage: python tools/fh172_item4_pamarco.py [--write]"""
import os, sys
import numpy as np
from PIL import Image

PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'next', 'logos', 'pamarco.png')
LO, HI = 190, 230  # min-channel <=LO fully opaque, >=HI fully transparent

im = Image.open(PATH).convert('RGBA')
a = np.array(im).astype(np.float32)
m = a[..., :3].min(axis=2)
alpha = np.clip((HI - m) / (HI - LO), 0, 1)
alpha = np.where(m >= HI, 0, alpha)
out = a.copy()
out[..., 3] = alpha * 255
# canvas pixels that became transparent: set to white so no grey fringe on resampling
out[alpha == 0, :3] = 255
res = Image.fromarray(out.astype(np.uint8), 'RGBA')
bb = res.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
print('before size', im.size, 'ink bbox', bb, 'transparent frac', round(float((alpha == 0).mean()), 3))
if '--write' in sys.argv:
    res.save(PATH, optimize=True)
    print('wrote', os.path.abspath(PATH))
