#!/usr/bin/env python3
"""FH165 item 2: re-crop Manufacturing predictive-maintenance moment2 and
moment3 so Marcus Bell's whole head shows with real headroom, matching
moment1's standard. Root cause: the FH150-era crops started the
vertical window at the exact top of his hair (0px headroom). Fix: use
the full 1920x1080 source frame for each scene (re-extracted from
Manufacturing_3_Predictive_Maintenance.mp4 at the scene's own timestamp
-- t=25s "The plan", t=29s "The work order"/"The booking" -- since the
previously committed crops did not retain any source margin above the
hairline) and crop with >=40px of real headroom above the detected face
box, excluding the left-side headline/data-card column and the
bottom-right name-pill text, same technique as item 1.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
WORK = os.path.join(REPO, 'tools', 'fh164_work')
IMG = os.path.join(REPO, 'next', 'assets', 'img')

JOBS = [
    # (source png, output moment file, crop box (x0,y0,x1,y1))
    ('mfg3_25.png', 'manufacturing-predictive-maintenance-moment2.jpg', (955, 0, 1920, 940)),
    ('mfg3_z29.png', 'manufacturing-predictive-maintenance-moment3.jpg', (1020, 0, 1920, 940)),
]

for srcfile, outfile, box in JOBS:
    im = Image.open(os.path.join(WORK, srcfile)).convert('RGB')
    crop = im.crop(box)
    out_path = os.path.join(IMG, outfile)
    crop.save(out_path, quality=92)
    arr = load_rgb(out_path)
    h, w = arr.shape[:2]
    faces = detect_faces(arr, min_frac=0.1)
    if faces:
        fx, fy, fw, fh = max(faces, key=lambda f: f[2] * f[3])
        print(f'{outfile}: {w}x{h}, face box=({fx},{fy},{fw},{fh}), headroom={fy}px, '
              f'bottom-clear={h - (fy + fh)}px, edge-touch='
              f'{"left " if fx<=2 else ""}{"top " if fy<=2 else ""}{"right " if fx+fw>=w-2 else ""}{"bottom " if fy+fh>=h-2 else ""}'
              or 'none')
    else:
        print(f'{outfile}: {w}x{h}, NO FACE DETECTED -- check crop box manually')
