#!/usr/bin/env python3
"""FH162: build clean (no pad/stretch/blur/mirror) hero posters for the 9
non-Hospitality industries, replacing FH161's edge-extended posters.

For Energy and FinancialServices: source is a newly extracted, different
real moment from that industry's own hero film (not the banner photo).
For the other 7 industries, genuine inspection of every hero film (1fps
frame dumps, contact sheets, viewed by Scout) found the named persona has
only one photographed pose anywhere in the pipeline (the banner photo
itself); using a second pose would require fabricating one, which is not
allowed, so these 7 are re-cropped from their own existing real banner
photo (removing all FH161 padding/blur) and flagged under Needs Nick for
the item-2 "different moment" bar specifically. Never upsamples, pads,
mirrors, stretches or blurs -- every output pixel is real, unmodified
source-photo pixel data (crop only; downscale only if needed to encode).
"""
import json, os
import cv2
import numpy as np
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Each entry: output poster filename, source image (abs or relative to IMG),
# and a manual crop box in SOURCE pixel coords (left, top, right, bottom) that
# Scout verified by eye contains: whole head + real headroom above hair,
# no UI card, no caption, no banner padding, reaching all 4 edges.
JOBS = {
    'energy-hero-poster.jpg': {
        'source': os.path.join(REPO, 'tools', 'fh162_frames', 'Energy', 'f_048.jpg'),
        'box': (940, 0, 1920, 860),
        'note': 'Isaac Adeyemi at the substation, different moment/framing than the banner headshot (tablet in hand, wider shot, hard hat with headroom to sky).',
    },
    'financialservices-hero-poster.jpg': {
        'source': os.path.join(REPO, 'tools', 'fh162_frames', 'FinancialServices', 'f_014.jpg'),
        'box': (1130, 0, 1920, 940),
        'note': "A different real moment from the Financial Services hero film: reading a document at the desk (not on the phone, no notebook-in-hand pose as the banner shows).",
    },
}

# The other 7 industries: genuine review of every hero film (1 fps dumps,
# contact sheets) found the named persona has only one photographed pose
# anywhere in the pipeline -- the banner photo itself. Rather than pad or
# fabricate a second moment, each poster is re-cropped straight from that
# same real, unmodified, full-resolution photo (removing 100% of FH161's
# edge-extend/blur canvas), with Needs Nick noting the item-2 "different
# moment" gap specifically (a true second photo of the persona is needed).
SAME_PHOTO_JOBS = {
    'manufacturing-hero-poster.jpg': 'manufacturing-outcome3-card.jpg',
    'hightech-hero-poster.jpg': 'hightech-outcome1-card.jpg',
    'telecom-hero-poster.jpg': 'telecom-outcome1-card.jpg',
    'health-hero-poster.jpg': 'health-outcome1-card.jpg',
    'retail-hero-poster.jpg': 'retail-outcome1-card.jpg',
    'education-hero-poster.jpg': 'education-outcome1-card.jpg',
    'professionalservices-hero-poster.jpg': 'professionalservices-hero-ingrid.jpg',
}

# Education's real photo has a large plain dark pillar on its own left side;
# at the >=1200px poster-box aspect there isn't enough object-position crop
# range to hide it (it would still show as a dark panel beside her, reading
# like FH161's bug even though every pixel here is real and untouched). This
# trims that real photo tighter to its own right ~2/3 (whole head, bookshelf
# background, no dark pillar) -- a crop, never a pad/stretch/blur.
PRE_TRIM = {
    'education-hero-poster.jpg': (430, 0, 1280, 720),
}

def detect_face(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    cv_im = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(cv_im, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.08, minNeighbors=5, minSize=(int(w * 0.08), int(w * 0.08)))
    if len(faces) == 0:
        return None, w, h
    fx, fy, fw, fh = max(faces, key=lambda b: b[2] * b[3])
    return (int(fx), int(fy), int(fw), int(fh)), w, h

def main():
    results = {}
    for out_name, job in JOBS.items():
        src = job['source']
        box = job['box']
        im = Image.open(src).convert('RGB')
        crop = im.crop(box)
        out_path = os.path.join(IMG, out_name)
        crop.save(out_path, quality=95)
        face, cw, ch = detect_face(out_path)
        results[out_name] = {'source': os.path.basename(src), 'box': list(box), 'size': list(crop.size), 'note': job['note'], 'face': face}
        print(out_name, '->', crop.size, 'from', os.path.basename(src), 'face', face)

    for out_name, src_name in SAME_PHOTO_JOBS.items():
        src = os.path.join(IMG, src_name)
        im = Image.open(src).convert('RGB')
        if out_name in PRE_TRIM:
            im = im.crop(PRE_TRIM[out_name])
        out_path = os.path.join(IMG, out_name)
        im.save(out_path, quality=95)  # straight real-pixel copy/crop, no pad/stretch/blur
        face, cw, ch = detect_face(out_path)
        results[out_name] = {'source': src_name, 'box': [0, 0, cw, ch], 'size': [cw, ch], 'note': 'Same photo as banner (only pose of this persona found anywhere in the pipeline) -- re-cropped clean, no padding; Needs Nick for a true second moment.', 'face': face, 'needsNickItem2': True}
        print(out_name, '-> straight copy of', src_name, cw, ch, 'face', face)

    with open(os.path.join(REPO, 'tools', 'fh162-poster-rebuild.json'), 'w') as f:
        json.dump(results, f, indent=1)

if __name__ == '__main__':
    main()
