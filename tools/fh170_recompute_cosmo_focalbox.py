#!/usr/bin/env python3
"""tools/fh170_recompute_cosmo_focalbox.py -- FH170 item 5: recompute the
focalBox for professionalservices-ss-hero-photo.webp after changing its
objectPosition from the default 50% 50% to 20% 50% (shifts the visible
crop left so the crowd's own natural diagonal edge bounds the crop,
instead of the box's own left edge slicing through people -- see
Scout_Report_FH170.md item 5). Reuses the exact same geometry and face
detection as tools/fh169_compute_focalboxes.py, scoped to one file.
Usage: python tools/fh170_recompute_cosmo_focalbox.py [--write]
"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from image_qa_gate import WIDTHS, box_for_width, cover_crop_box, focal_box_visible_fraction, FRONTAL, PROFILE
from fh169_compute_focalboxes import common_visible_box, detect_faces_full

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
MANIFEST = os.path.join(IMG, 'image-manifest.json')
FNAME = 'professionalservices-ss-hero-photo.webp'
NEW_OBJECT_POSITION = '20% 50%'


def main():
    write = '--write' in sys.argv
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    entry = next(e for e in manifest['images'] if e['file'] == FNAME)
    path_ = os.path.join(IMG, FNAME)
    im = Image.open(path_).convert('RGB')
    arr = np.array(im)
    sw, sh = im.size
    pos = NEW_OBJECT_POSITION.split()
    px = float(pos[0].rstrip('%')) / 100
    py = float(pos[1].rstrip('%')) / 100
    box_type = entry.get('box', 'card')
    cx0, cy0, cx1, cy1 = common_visible_box(sw, sh, box_type, px, py)

    gray_full = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
    faces = detect_faces_full(gray_full)
    faces_in = []
    for (fx, fy, fw, fh) in faces:
        ix0, iy0 = max(fx, cx0), max(fy, cy0)
        ix1, iy1 = min(fx + fw, cx1), min(fy + fh, cy1)
        inter = max(0, ix1 - ix0) * max(0, iy1 - iy0)
        if inter >= 0.6 * fw * fh:
            faces_in.append((fx, fy, fw, fh))

    if faces_in:
        fx0 = min(f[0] for f in faces_in)
        fy0 = min(f[1] for f in faces_in)
        fx1 = max(f[0] + f[2] for f in faces_in)
        fy1 = max(f[1] + f[3] for f in faces_in)
        padx, pady = (fx1 - fx0) * 0.12, (fy1 - fy0) * 0.12
        bx0, by0, bx1, by1 = fx0 - padx, fy0 - pady, fx1 + padx, fy1 + pady
        bx0, by0 = max(bx0, cx0), max(by0, cy0)
        bx1, by1 = min(bx1, cx1), min(by1, cy1)
    else:
        insetx, insety = (cx1 - cx0) * 0.04, (cy1 - cy0) * 0.04
        bx0, by0, bx1, by1 = cx0 + insetx, cy0 + insety, cx1 - insetx, cy1 - insety

    focal_frac = [bx0 / sw, by0 / sh, (bx1 - bx0) / sw, (by1 - by0) / sh]
    face_fracs = [[f[0] / sw, f[1] / sh, f[2] / sw, f[3] / sh] for f in faces_in]

    worst = 1.0
    for width in WIDTHS:
        bw, bh, visible = box_for_width(box_type, width)
        if not visible:
            continue
        ratio = bw / bh
        crop = cover_crop_box(sw, sh, ratio, px, py)
        frac = focal_box_visible_fraction(crop, (bx0, by0, bx1, by1))
        worst = min(worst, frac)

    print(f'{FNAME}: {len(faces_in)} faces in common-visible region, worst-visible {worst*100:.1f}%')
    print(f'focalBox = {[round(v,4) for v in focal_frac]}')
    ok = worst >= 0.90
    print('PASS rule4 >=90%' if ok else 'FAIL rule4 -- do not write')

    if write and ok:
        entry['objectPosition'] = NEW_OBJECT_POSITION
        entry['focalBox'] = [round(v, 4) for v in focal_frac]
        entry['faceBoxes'] = [[round(v, 4) for v in fb] for fb in face_fracs]
        entry['notes'] = ('FH170 item 5: objectPosition shifted 50%->20% (x) so the crop\'s own left '
                           'edge falls outside the crowd\'s diagonal boundary instead of slicing through '
                           'people -- the FH169 auto-computed focalBox/50%-centered crop cut several faces '
                           'at the left edge of the visible crop at every width. Crowd photo + world map + '
                           'logo lockup, whole.')
        entry['focalBoxSource'] = (
            'computed-fh170 (tools/fh170_recompute_cosmo_focalbox.py: same method as '
            'fh169_compute_focalboxes.py -- intersection of the real cover-crop at every rendered '
            'width under the new objectPosition, Haar face union clamped to it if any detected, else '
            'inset 4%); verified >=90% visible at all 4 widths via image_qa_gate.py\'s own rule4 '
            'function before being written.'
        )
        with open(MANIFEST, 'w', encoding='utf-8') as f:
            json.dump(manifest, f, indent=1)
            f.write('\n')
        print(f'\nWrote updated entry to {MANIFEST}')
    elif write:
        print('\nNOT written -- fix failures first.')


if __name__ == '__main__':
    main()
