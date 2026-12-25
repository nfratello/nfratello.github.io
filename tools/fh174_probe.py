#!/usr/bin/env python3
"""FH174 helper: print detected person and text regions (source px) for the
given image files in next/assets/img, using image_qa_gate's detectors."""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import image_qa_gate as g

for f in sys.argv[1:]:
    p = os.path.join(g.IMG, f)
    arr = np.array(Image.open(p).convert('RGB'))
    print(f, arr.shape[1], 'x', arr.shape[0])
    for b in g.person_boxes(p, arr):
        print('  person', b[4], [int(v) for v in b[:4]])
    for b in g.ocr_boxes(p, arr):
        print('  text', repr(b[4]), [int(v) for v in b[:4]])
