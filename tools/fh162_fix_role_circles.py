#!/usr/bin/env python3
"""FH162: rebuild the 3 role-circle face crops measured with 0% headroom
(hair touching/over the ring edge) from their own wider -card.jpg photo,
at a square crop giving ~4-5% headroom and ~50% face-fraction (matching
Hospitality's own measured reference), by cropping only -- never padding,
stretching or inventing pixels."""
import os
import cv2
import numpy as np
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

JOBS = {
    'financialservices-outcome1-face.jpg': 'financialservices-outcome1-card.jpg',
    'manufacturing-outcome3-face.jpg': 'manufacturing-outcome3-card.jpg',
    'telecom-outcome4-face.jpg': 'telecom-outcome4-card.jpg',
}
TARGET_FACE_FRACTION = 0.50  # of the square crop's side
TARGET_HEADROOM_FRACTION = 0.045  # hair-top distance / crop side


def detect(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    cv_im = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(cv_im, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.05, minNeighbors=4, minSize=(int(w * 0.08), int(w * 0.08)))
    if len(faces) == 0:
        return None, w, h
    fx, fy, fw, fh = max(faces, key=lambda b: b[2] * b[3])
    return (fx, fy, fw, fh), w, h


for out_name, card_name in JOBS.items():
    card_path = os.path.join(IMG, card_name)
    face, w, h = detect(card_path)
    if not face:
        print('NO FACE DETECTED in', card_name, '-- skipped, left as-is')
        continue
    fx, fy, fw, fh = face
    side = fw / TARGET_FACE_FRACTION
    hair_top = fy - 0.42 * fh
    top = hair_top - TARGET_HEADROOM_FRACTION * side
    cx = fx + fw / 2
    left = cx - side / 2
    # clamp to the real image bounds (never pad past the edge)
    left = max(0, min(left, w - side))
    top = max(0, min(top, h - side))
    side = min(side, w - left, h - top)
    box = (int(left), int(top), int(left + side), int(top + side))
    im = Image.open(card_path).convert('RGB')
    crop = im.crop(box)
    crop.save(os.path.join(IMG, out_name), quality=95)
    print(out_name, '<- cropped from', card_name, 'box', box, 'size', crop.size)
