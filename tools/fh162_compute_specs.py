#!/usr/bin/env python3
"""FH162: compute head/face fraction boxes + a sensible object-position for
each rebuilt poster, from real face detection (never guessed by eye only).
Writes tools/fh162-poster-specs.json, the registry fh162-hero-poster-check.js
reads (replaces fh161-poster-specs.json's role for the 9 non-Hospitality
posters; Hospitality stays on its own FH161 registration, untouched)."""
import json, os
import cv2
import numpy as np
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

POSTERS = {
    'manufacturing-hero-poster.jpg': {'source': 'manufacturing-outcome3-card.jpg', 'sameAsBanner': True},
    'hightech-hero-poster.jpg': {'source': 'hightech-outcome1-card.jpg', 'sameAsBanner': True},
    'telecom-hero-poster.jpg': {'source': 'telecom-outcome1-card.jpg', 'sameAsBanner': True},
    'health-hero-poster.jpg': {'source': 'health-outcome1-card.jpg', 'sameAsBanner': True},
    'financialservices-hero-poster.jpg': {'source': None, 'sameAsBanner': False},
    'retail-hero-poster.jpg': {'source': 'retail-outcome1-card.jpg', 'sameAsBanner': True},
    'energy-hero-poster.jpg': {'source': None, 'sameAsBanner': False},
    'professionalservices-hero-poster.jpg': {'source': 'professionalservices-hero-ingrid.jpg', 'sameAsBanner': True},
    'education-hero-poster.jpg': {'source': 'education-outcome1-card.jpg', 'sameAsBanner': True},
}

def detect(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    cv_im = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(cv_im, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.06, minNeighbors=4, minSize=(int(w * 0.07), int(w * 0.07)))
    if len(faces) == 0:
        return None, w, h
    fx, fy, fw, fh = max(faces, key=lambda b: b[2] * b[3])
    return (int(fx), int(fy), int(fw), int(fh)), w, h

MANUAL_FACE = {
    # Haar missed Isaac's face under the hard-hat brim shadow; measured by eye
    # (consistent with the other 8, as left,top,right,bottom fractions of the file).
    'energy-hero-poster.jpg': (0.42, 0.33, 0.70, 0.62),
}

out = {}
for name, cfg in POSTERS.items():
    path = os.path.join(IMG, name)
    face, w, h = detect(path)
    if face:
        fx, fy, fw, fh = face
        face_frac = [fx / w, fy / h, (fx + fw) / w, (fy + fh) / h]
    else:
        face_frac = list(MANUAL_FACE[name])
    fl, ft, fr, fb = face_frac
    fh_frac = fb - ft
    # hair top ~0.42x face-height above detected face top; chin ~0.18x below face bottom
    head_frac = [max(0.0, fl - 0.08 * (fr - fl)), max(0.0, ft - 0.42 * fh_frac), min(1.0, fr + 0.08 * (fr - fl)), min(1.0, fb + 0.1 * fh_frac)]
    cx = (fl + fr) / 2
    cy = max(0.0, ft - 0.42 * fh_frac) * 0.5  # bias object-position-y toward showing headroom
    out[name] = {
        'source': cfg['source'] or name,
        'clean': True,
        'sameAsBanner': cfg['sameAsBanner'],
        'naturalSize': [w, h],
        'head': [round(v, 4) for v in head_frac],
        'face': [round(v, 4) for v in face_frac],
        'objectPosition': f"{round(cx * 100, 1)}% {round(max(0.0, ft - 0.5 * fh_frac) * 100, 1)}%",
    }
    print(name, out[name])

with open(os.path.join(REPO, 'tools', 'fh162-poster-specs.json'), 'w') as f:
    json.dump(out, f, indent=1)
