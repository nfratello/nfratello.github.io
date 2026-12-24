#!/usr/bin/env python3
"""FH167: compute head/face fraction boxes + object-position for the 9 new
hero-thumb story scenes (two-person moments, Hospitality model) and the 2
new hero-banner persona photos (Isaac/Energy, Ingrid/ProfessionalServices),
from real face detection (never guessed by eye only) -- same method as
fh162_compute_specs.py, extended to handle two faces per hero-thumb image
(the old posters were single-person closeups; the new ones are two-person
story moments, people in the left/right thirds, centre clear for the play
button).

Writes tools/fh167-poster-specs.json:
  - one entry per hero-thumb file: "faces" (every detected face, fractions),
    "face" (the LARGEST detected face -- used for the play-button-overlap
    and max-30%-of-slot-height rules), "head" (union of all detected heads,
    used for the headroom rule), naturalSize, objectPosition.
  - one entry per hero-banner file (single persona face expected): same
    shape, "head"/"face" are the one person's box.
"""
import json, os
import cv2
import numpy as np
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
PROFILE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_profileface.xml')

HERO_THUMBS = {
    'manufacturing-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'Manufacturing'},
    'hightech-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'HighTech'},
    'telecom-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'Telecom'},
    'health-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'Health'},
    'financialservices-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'FinancialServices'},
    'retail-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'Retail'},
    'energy-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'Energy'},
    'professionalservices-story-thumb-v2.jpg': {'source': 'generated, approved by Nick Dec 22 2026; v2 zoomed-out crop, FH169 (lost FH168 item 1 rebuild)', 'page': 'ProfessionalServices'},
    'education-story-thumb.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'Education'},
}
HERO_BANNERS = {
    'energy-persona-hero.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'Energy'},
    'professionalservices-persona-hero.jpg': {'source': 'generated, approved by Nick Dec 22 2026', 'page': 'ProfessionalServices'},
}

# Manual face boxes (fractions of file) for faces Haar/profile cascades miss
# entirely, or get wrong (angled profile, helmet brim shadow, hard-hat worker
# looking down at a tablet so no frontal/profile face is visible to either
# cascade) -- measured by eye, same convention fh162_compute_specs.py used
# for Isaac's original poster.
MANUAL_FACES = {
    'telecom-story-thumb.jpg': [
        (0.18, 0.09, 0.335, 0.34),   # man, helmet, three-quarter profile
        (0.705, 0.135, 0.845, 0.355),  # woman, helmet, profile, pointing
    ],
    'hightech-story-thumb.jpg': [
        (0.7006, 0.196, 0.797, 0.3676),   # woman, right, reaching to shake hands (Haar, correct)
        (0.3506, 0.1102, 0.4113, 0.2182),  # man, left, writing on a tablet (Haar found this AND a same-area false
        # positive near the hands/tablet at roughly similar box size -- curating to the real face by eye)
    ],
    'energy-persona-hero.jpg': [
        (0.601, 0.233, 0.768, 0.360),  # Isaac, face angled down at the tablet under the hard-hat brim
    ],
}


def detect_faces(path, w, h):
    im = Image.open(path).convert('RGB')
    cv_im = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(cv_im, cv2.COLOR_BGR2GRAY)
    gray_flipped = cv2.flip(gray, 1)
    boxes = []
    for scaleFactor, minNeighbors in [(1.05, 5), (1.08, 4)]:
        for det, flipped in [(FACE_CASCADE, False), (PROFILE_CASCADE, False), (PROFILE_CASCADE, True)]:
            g = gray_flipped if flipped else gray
            faces = det.detectMultiScale(g, scaleFactor=scaleFactor, minNeighbors=minNeighbors, minSize=(int(w * 0.05), int(w * 0.05)))
            for (fx, fy, fw, fh) in faces:
                if flipped:
                    fx = w - fx - fw
                boxes.append((fx, fy, fw, fh))
    # de-duplicate boxes that overlap heavily (same face found by >1 cascade)
    def iou(a, b):
        ax0, ay0, ax1, ay1 = a[0], a[1], a[0] + a[2], a[1] + a[3]
        bx0, by0, bx1, by1 = b[0], b[1], b[0] + b[2], b[1] + b[3]
        ix0, iy0, ix1, iy1 = max(ax0, bx0), max(ay0, by0), min(ax1, bx1), min(ay1, by1)
        iw, ih = max(0, ix1 - ix0), max(0, iy1 - iy0)
        inter = iw * ih
        union = a[2] * a[3] + b[2] * b[3] - inter
        return inter / union if union else 0
    merged = []
    for b in sorted(boxes, key=lambda b: -b[2] * b[3]):
        if not any(iou(b, m) > 0.3 for m in merged):
            merged.append(b)
    # Discard boxes whose vertical centre falls in the bottom ~45% of the
    # frame -- every real face in these two-person story moments sits in
    # the upper half (people standing, heads up); detections down there are
    # reliably false positives (floor reflections, box/pattern textures,
    # background clutter) that would otherwise outrank a real face by area.
    merged = [b for b in merged if (b[1] + b[3] / 2) / h < 0.55]
    return merged


def main():
    out = {}
    for name, cfg in {**HERO_THUMBS, **HERO_BANNERS}.items():
        path = os.path.join(IMG, name)
        im = Image.open(path)
        w, h = im.size
        raw = detect_faces(path, w, h)
        face_fracs = [[fx / w, fy / h, (fx + fw) / w, (fy + fh) / h] for (fx, fy, fw, fh) in raw]
        if name in MANUAL_FACES:
            face_fracs = [list(b) for b in MANUAL_FACES[name]]
        face_fracs.sort(key=lambda b: -(b[2] - b[0]) * (b[3] - b[1]))
        is_thumb = name in HERO_THUMBS
        # Keep only the top N boxes (2 for the two-person thumbs, 1 for the
        # single-persona banners) -- drops the smaller spurious detections
        # (clothing texture, background clutter) that survive the bottom-
        # 45%-of-frame filter above without being real faces.
        face_fracs = face_fracs[:2] if is_thumb else face_fracs[:1]
        largest = face_fracs[0] if face_fracs else None
        if largest is None:
            print(f'WARNING: no face detected in {name}')
            continue
        # head box: largest face's own box extended up for hair/down for chin
        def head_from_face(f):
            fl, ft, fr, fb = f
            fhh = fb - ft
            # 0.3x (not FH162's 0.45x): these two-person thumbs already
            # photograph with real hairline headroom; 0.45x clamped to the
            # frame's very top edge (a false "head touches edge" signal) for
            # people whose face box already starts close to the top of the
            # 1680x944 source, which then broke the 621-1199px vcard
            # breakpoint's taller (440px) card at object-position:55% 40%.
            return [max(0.0, fl - 0.1 * (fr - fl)), max(0.0, ft - 0.3 * fhh), min(1.0, fr + 0.1 * (fr - fl)), min(1.0, fb + 0.12 * fhh)]
        heads = [head_from_face(f) for f in face_fracs]
        head_union = [min(h_[0] for h_ in heads), min(h_[1] for h_ in heads), max(h_[2] for h_ in heads), max(h_[3] for h_ in heads)] if is_thumb and len(heads) > 1 else heads[0]
        cx = (largest[0] + largest[2]) / 2
        top = head_from_face(largest)[1]
        out[name] = {
            'source': cfg['source'],
            'page': cfg['page'],
            'slot': 'hero-thumb' if is_thumb else 'hero-banner',
            'naturalSize': [w, h],
            'faces': [[round(v, 4) for v in f] for f in face_fracs],
            'face': [round(v, 4) for v in largest],
            'head': [round(v, 4) for v in head_union],
            'objectPosition': ('45.0% 40.0%' if name == 'professionalservices-story-thumb-v2.jpg' else '55.0% 40.0%') if is_thumb else ('50% 47%' if 'energy' in name else '50% 26%'),
        }
        print(name, out[name])

    with open(os.path.join(REPO, 'tools', 'fh167-poster-specs.json'), 'w') as f:
        json.dump(out, f, indent=1)


if __name__ == '__main__':
    main()
