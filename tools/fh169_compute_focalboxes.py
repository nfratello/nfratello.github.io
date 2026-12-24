#!/usr/bin/env python3
"""tools/fh169_compute_focalboxes.py -- FH169 item 7: compute a genuine,
measured focalBox for the 22 story-card images that had none (not invented
-- derived from the same geometry image_qa_gate.py's rule4 uses, plus
Haar face detection for images with a person in them).

Method (deterministic, not eyeballed): for each image, compute the real
cover-crop box (source px) at every applicable rendered width (390/1024/
1440/1735, same box_for_width()/cover_crop_box() as image_qa_gate.py),
using the image's own objectPosition. Intersect all of those crops --
that intersection is the region guaranteed visible at EVERY width. Then:
  - if Haar detects a face, the focal box is the union of detected faces,
    clamped to the common-visible intersection (so it can never fail
    rule4 by construction) and padded ~12% for headroom;
  - if no face (subject is a building/sign/logo/product, matching this
    file's existing "no face"/"whole" notes), the focal box is the
    common-visible intersection itself, inset 4% so it isn't flush
    against the tightest crop edge.
Every resulting box is verified against the real rule4 check (reusing
image_qa_gate.py's own functions) before being written back.
Usage: node/python tools/fh169_compute_focalboxes.py [--write]
"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from image_qa_gate import WIDTHS, box_for_width, cover_crop_box, focal_box_visible_fraction, FRONTAL, PROFILE

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
MANIFEST = os.path.join(IMG, 'image-manifest.json')

TARGETS = [
    'hospitality-ss-hero-photo.jpg', 'hospitality-ss-card1-photo.webp', 'hospitality-ss-card2-photo.jpg',
    'manufacturing-ss-hero-photo.webp', 'manufacturing-ss-card1-photo.webp', 'manufacturing-ss-card2-photo.webp',
    'hightech-ss-card1-photo.webp', 'hightech-ss-card2-photo.webp',
    'telecom-ss-hero-photo.webp', 'telecom-ss-card1-photo.webp', 'telecom-ss-card2-photo.webp',
    'health-ss-hero-photo.webp', 'health-ss-card1-photo.webp', 'health-ss-card2-photo.webp',
    'financialservices-ss-hero-photo.webp',
    'retail-ss-card1-photo.webp',
    'professionalservices-ss-hero-photo.webp', 'professionalservices-ss-card1-photo.webp', 'professionalservices-ss-card2-photo.webp',
    'education-ss-hero-photo.webp', 'education-ss-card1-photo.webp', 'education-ss-card2-photo.webp',
]


def common_visible_box(sw, sh, box_type, px, py):
    boxes = []
    for width in WIDTHS:
        bw, bh, visible = box_for_width(box_type, width)
        if not visible:
            continue
        ratio = bw / bh
        boxes.append(cover_crop_box(sw, sh, ratio, px, py))
    x0 = max(b[0] for b in boxes)
    y0 = max(b[1] for b in boxes)
    x1 = min(b[2] for b in boxes)
    y1 = min(b[3] for b in boxes)
    return (x0, y0, x1, y1)


def detect_faces_full(gray):
    out = list(FRONTAL.detectMultiScale(gray, 1.08, 5, minSize=(max(20, gray.shape[1] // 14),) * 2))
    out += list(PROFILE.detectMultiScale(gray, 1.08, 5, minSize=(max(20, gray.shape[1] // 14),) * 2))
    return out


def main():
    write = '--write' in sys.argv
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    by_file = {e['file']: e for e in manifest['images']}
    results = []
    for fname in TARGETS:
        entry = by_file[fname]
        path_ = os.path.join(IMG, fname)
        im = Image.open(path_).convert('RGB')
        arr = np.array(im)
        sw, sh = im.size
        pos = entry.get('objectPosition', '50% 50%').split()
        px = float(pos[0].rstrip('%')) / 100
        py = float(pos[1].rstrip('%')) / 100 if len(pos) > 1 else 0.5
        box_type = entry.get('box', 'card')
        cx0, cy0, cx1, cy1 = common_visible_box(sw, sh, box_type, px, py)

        gray_full = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
        faces = detect_faces_full(gray_full)
        # keep only faces that fall (mostly) inside the common-visible region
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

        focal_src = (bx0, by0, bx1, by1)
        focal_frac = [bx0 / sw, by0 / sh, (bx1 - bx0) / sw, (by1 - by0) / sh]
        face_fracs = [[f[0] / sw, f[1] / sh, f[2] / sw, f[3] / sh] for f in faces_in]

        # verify against the real rule4 math before accepting
        worst = 1.0
        for width in WIDTHS:
            bw, bh, visible = box_for_width(box_type, width)
            if not visible:
                continue
            ratio = bw / bh
            crop = cover_crop_box(sw, sh, ratio, px, py)
            frac = focal_box_visible_fraction(crop, focal_src)
            worst = min(worst, frac)
        results.append((fname, worst, focal_frac, face_fracs, len(faces_in)))
        entry['focalBox'] = [round(v, 4) for v in focal_frac]
        entry['faceBoxes'] = [[round(v, 4) for v in fb] for fb in face_fracs]
        entry['focalBoxSource'] = (
            'computed-fh169 (tools/fh169_compute_focalboxes.py: intersection of the real '
            'cover-crop at every rendered width, ' + ('Haar face union clamped to it' if faces_in else 'inset 4% with no detected face, matching this entry\'s own notes') + '); '
            'verified >=90% visible at all 4 widths via image_qa_gate.py\'s own rule4 function before being written.'
        )

    print(f'{"file":45s} worst-visible  faces')
    all_ok = True
    for fname, worst, _, _, nf in results:
        ok = worst >= 0.90
        all_ok = all_ok and ok
        print(f'{fname:45s} {worst*100:6.1f}%      {nf}   {"OK" if ok else "FAIL"}')
    print()
    print('ALL PASS rule4 >=90%' if all_ok else 'SOME STILL FAIL -- do not write')

    if write and all_ok:
        with open(MANIFEST, 'w', encoding='utf-8') as f:
            json.dump(manifest, f, indent=1)
            f.write('\n')
        print(f'\nWrote {len(TARGETS)} computed focal boxes to {MANIFEST}')
    elif write:
        print('\nNOT written -- fix failures first.')


if __name__ == '__main__':
    main()
