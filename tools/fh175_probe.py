#!/usr/bin/env python3
"""FH175 probe: Haar face union (padded) for education card1; crop widths for health card2 nudge."""
import os, sys, json
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import image_qa_gate as g

im = Image.open(os.path.join(g.IMG, 'education-ss-card1-photo.webp')).convert('RGB')
arr = np.array(im)
sw, sh = im.size
faces = g.detect_faces(cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY))
print('edu size', sw, sh, 'faces', [tuple(int(v) for v in f) for f in faces])
x0, y0, x1, y1 = g.cover_crop_box(sw, sh, 190 / 150, 0.75, 0.5)
print('edu crop at 75%', int(x0), int(y0), int(x1), int(y1))
im2 = Image.open(os.path.join(g.IMG, 'health-ss-card2-photo.webp')).convert('RGB')
print('bms size', im2.size)
for p in (0.5, 0.49, 0.48):
    c = g.cover_crop_box(im2.width, im2.height, 190 / 150, p, 0.5)
    print(p, [int(v) for v in c])
b = [t for t in g.ocr_boxes(os.path.join(g.IMG, 'health-ss-card2-photo.webp'), np.array(im2))]
print('ocr', ascii([(tuple(int(v) for v in t[:4]), t[4]) for t in b]))
