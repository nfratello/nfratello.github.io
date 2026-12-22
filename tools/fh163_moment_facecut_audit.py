#!/usr/bin/env python3
"""FH163 item 6 audit: scan every "<outcome>-moment{1-5}.jpg" still (all
industries, all outcomes) for a face that is cut by any image edge. Uses
OpenCV Haar frontal-face detection; a face box touching x=0, the right
edge, y=0, or the bottom edge is flagged. Advisory-only report (not wired
into check-all.js's pass/fail gate) since the Haar detector has false
negatives on profile/angled faces -- used here to find candidates for
Scout to inspect, same spirit as the rest of this file's pragmatic image
checks."""
import glob, json, os
import cv2
import numpy as np
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
CASC = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

flagged = []
files = sorted(glob.glob(os.path.join(IMG, '*-moment[1-5].jpg')))
for path in files:
    im = Image.open(path).convert('RGB')
    w, h = im.size
    gray = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2GRAY)
    faces = CASC.detectMultiScale(gray, 1.05, 4, minSize=(int(w * 0.12), int(w * 0.12)))
    for (x, y, fw, fh) in faces:
        margin = 4
        touches = []
        if x <= margin: touches.append('left')
        if y <= margin: touches.append('top')
        if x + fw >= w - margin: touches.append('right')
        if y + fh >= h - margin: touches.append('bottom')
        if touches:
            flagged.append({'file': os.path.basename(path), 'box': [int(x), int(y), int(fw), int(fh)], 'size': [w, h], 'touches': touches})

print(json.dumps(flagged, indent=1))
print(f'\n{len(flagged)} moment still(s) with a face touching an edge (candidates for review).')
