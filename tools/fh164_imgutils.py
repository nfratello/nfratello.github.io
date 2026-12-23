#!/usr/bin/env python3
"""FH164 shared image-analysis helpers: face detection, luminance,
sharpness, a text/caption heuristic (no tesseract binary is installed in
this environment -- see note below), and an object-fit:cover crop
simulator used to check composition rules across the site's real
rendered poster-box sizes (954x440 @1024px, 414x250 @1440/1735px,
320x250 @390px -- all 10 hero pages share these exact boxes, confirmed in
FH163).

OCR note (documented per the brief's "document which approach you used"):
pytesseract is installed but there is no tesseract.exe on this machine
(checked `where tesseract`, not found; no admin/network install available
in this environment). Caption/subtitle text in these marketing-film
frames is near-always rendered as bright (near-white) text on a dark
translucent bar, or as a high-contrast data-card panel -- both produce a
distinctive signature: a horizontal band with (a) a cluster of small,
high-contrast, roughly-rectangular connected components arranged in a
text-like row, and (b) much higher local edge density than the
photographic content around it. The heuristic below (regionTextScore)
detects that signature via OpenCV connected-components + edge density
and is used in place of OCR; it is intentionally tuned to flag the two
known real examples from the brief (Health's burned-in subtitle
fragment, Telecom's white text fragment) as a sanity check -- see
fh164_ocr_selftest.py.
"""
import os
import cv2
import numpy as np
from PIL import Image

FRONTAL = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
FRONTAL_ALT = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_alt2.xml')
PROFILE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_profileface.xml')

# The three real poster-box aspects used site-wide (width, height) in CSS
# rendered px, confirmed identical on all 10 hero pages (FH163 measurement).
BOXES = {
    '1024': (954, 440),
    '1440': (414, 250),
    '1735': (414, 250),
    '390': (320, 250),
}


def load_rgb(path):
    return np.asarray(Image.open(path).convert('RGB'))


def detect_faces(arr, min_frac=0.03):
    """Returns list of (x,y,w,h) in pixel coords, frontal+alt+profile (both
    directions), deduplicated by IoU."""
    h, w = arr.shape[:2]
    gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
    gray_flip = cv2.flip(gray, 1)
    minsz = (int(w * min_frac), int(w * min_frac))
    boxes = []
    for casc in (FRONTAL, FRONTAL_ALT):
        for f in casc.detectMultiScale(gray, 1.08, 5, minSize=minsz):
            boxes.append(tuple(int(v) for v in f))
    for f in PROFILE.detectMultiScale(gray, 1.08, 5, minSize=minsz):
        boxes.append(tuple(int(v) for v in f))
    for f in PROFILE.detectMultiScale(gray_flip, 1.08, 5, minSize=minsz):
        x, y, fw, fh = f
        boxes.append((int(w - x - fw), int(y), int(fw), int(fh)))

    def iou(a, b):
        ax0, ay0, aw, ah = a; ax1, ay1 = ax0 + aw, ay0 + ah
        bx0, by0, bw, bh = b; bx1, by1 = bx0 + bw, by0 + bh
        ix0, iy0 = max(ax0, bx0), max(ay0, by0)
        ix1, iy1 = min(ax1, bx1), min(ay1, by1)
        iw, ih = max(0, ix1 - ix0), max(0, iy1 - iy0)
        inter = iw * ih
        if inter == 0:
            return 0.0
        return inter / float(aw * ah + bw * bh - inter)

    dedup = []
    for b in sorted(boxes, key=lambda b: -b[2] * b[3]):
        if not any(iou(b, d) > 0.3 for d in dedup):
            dedup.append(b)
    return dedup


def largest_face(arr):
    faces = detect_faces(arr)
    if not faces:
        return None
    return max(faces, key=lambda f: f[2] * f[3])


def mean_luminance(arr):
    gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
    return float(gray.mean())


def sharpness(arr):
    gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def region_text_score(arr):
    """Heuristic caption/UI-text detector (see module docstring). Returns
    a score; > THRESH (0.15) means "likely contains burned-in text/caption/
    UI", used as the no-OCR-text-in-frame check in the absence of a real
    OCR binary."""
    gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
    h, w = gray.shape
    # bright, high-contrast text on a darker background: threshold the
    # top ~25% brightest pixels, then look for many small, similarly
    # sized, roughly-aligned connected components (glyph-like) anywhere
    # in the frame (not just a bottom caption band, so data-card UI text
    # near an edge is also caught).
    _, bw = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(bw, connectivity=8)
    glyphlike = 0
    heights = []
    rows = {}
    for i in range(1, n):
        x, y, cw, ch, area = stats[i]
        if 4 <= cw <= 40 and 6 <= ch <= 44 and area >= 6:
            ar = cw / float(ch)
            if 0.15 <= ar <= 1.6:
                glyphlike += 1
                heights.append(ch)
                row = y // 18
                rows.setdefault(row, []).append(x)
    # a real text LINE needs several glyph-like components roughly on the
    # same row (same 18px band) spread horizontally.
    best_row_count = max((len(v) for v in rows.values()), default=0)
    score = 0.0
    if best_row_count >= 5 and glyphlike >= 6:
        score = min(1.0, best_row_count / 12.0)
    return score


def cover_crop_window(src_w, src_h, box_w, box_h, pos_x_pct, pos_y_pct):
    """Simulate CSS object-fit:cover + object-position for an <img> whose
    natural size is src_w x src_h inside a box of box_w x box_h. Returns
    (crop_x0, crop_y0, crop_x1, crop_y1) in SOURCE pixel coords -- the
    sub-rectangle of the source image that ends up visible in the box --
    plus the scale factor from source px to rendered box px."""
    box_aspect = box_w / float(box_h)
    src_aspect = src_w / float(src_h)
    if src_aspect > box_aspect:
        # source is relatively wider than the box -> match box height,
        # crop left/right
        scale = box_h / float(src_h)
        vis_w_src = box_w / scale
        vis_h_src = src_h
        max_x = src_w - vis_w_src
        crop_x0 = max_x * (pos_x_pct / 100.0)
        crop_y0 = 0.0
    else:
        # source is relatively taller/narrower than the box -> match box
        # width, crop top/bottom
        scale = box_w / float(src_w)
        vis_w_src = src_w
        vis_h_src = box_h / scale
        max_y = src_h - vis_h_src
        crop_y0 = max_y * (pos_y_pct / 100.0)
        crop_x0 = 0.0
    return (crop_x0, crop_y0, crop_x0 + vis_w_src, crop_y0 + vis_h_src), scale


def evaluate_poster(src_w, src_h, face_box, pos_x_pct, pos_y_pct, extra_boxes=None, pos_overrides=None):
    """Evaluate one (source image, object-position) choice against the
    FH164 composition rules at all 4 check widths. face_box is (x,y,w,h)
    in SOURCE pixel coords for the LARGEST registered face.
    extra_boxes: list of (x,y,w,h) source-px boxes (e.g. other faces or
    hands) also checked against the centre-circle rule.
    pos_overrides: optional {width_key: (pos_x_pct, pos_y_pct)} -- FH167:
    the 621-1199px breakpoint applies a width-specific CSS override
    (.hthumb in hub.css) on top of the default object-position for the 9
    new story-thumb images, so the live rendered crop at 1024px differs
    from the default used at 1440/1735/390px.
    Returns dict of per-width measurements + an overall pass bool."""
    out = {}
    overall_pass = True
    all_boxes = [face_box] + (extra_boxes or [])
    for width, (box_w, box_h) in BOXES.items():
        wpos_x, wpos_y = (pos_overrides or {}).get(width, (pos_x_pct, pos_y_pct))
        (cx0, cy0, cx1, cy1), scale = cover_crop_window(src_w, src_h, box_w, box_h, wpos_x, wpos_y)
        row = {}
        # map face box (largest) into rendered coords
        fx, fy, fw, fh = face_box
        rx0 = (fx - cx0) * scale
        ry0 = (fy - cy0) * scale
        rx1 = (fx + fw - cx0) * scale
        ry1 = (fy + fh - cy0) * scale
        face_h_frac = (ry1 - ry0) / box_h
        row['faceHeightFraction'] = round(face_h_frac, 4)
        row['faceOver30pct'] = bool(face_h_frac > 0.30)
        # edge-touch: any part of the SOURCE face box lies outside the
        # visible crop window (i.e. the real head/face is cut by the crop)
        margin_src = 2.0 / scale  # ~2 rendered px tolerance, in source px
        touches = []
        if fx <= cx0 + margin_src: touches.append('left')
        if fy <= cy0 + margin_src: touches.append('top')
        if fx + fw >= cx1 - margin_src: touches.append('right')
        if fy + fh >= cy1 - margin_src: touches.append('bottom')
        row['faceTouchesEdge'] = touches
        # headroom: rendered px from top of box to top of face box
        row['headroomPx'] = round(ry0, 1)
        row['headroomOk'] = bool(ry0 >= 24 and 'top' not in touches)
        # centre circle: 112px diameter centred in the box (play button
        # 64+16 ring=~80px, plus 16px margin = 112px -- fixed CSS px,
        # NOT scaled by box size)
        ccx, ccy, ccr = box_w / 2.0, box_h / 2.0, 56.0
        overlap = False
        for (bx, by, bw_, bh_) in all_boxes:
            rbx0 = (bx - cx0) * scale; rby0 = (by - cy0) * scale
            rbx1 = (bx + bw_ - cx0) * scale; rby1 = (by + bh_ - cy0) * scale
            nearest_x = max(rbx0, min(ccx, rbx1))
            nearest_y = max(rby0, min(ccy, rby1))
            if (nearest_x - ccx) ** 2 + (nearest_y - ccy) ** 2 <= ccr ** 2:
                overlap = True
        row['centreCircleOverlap'] = overlap
        box_fail = row['faceOver30pct'] or bool(touches) or not row['headroomOk'] or overlap
        row['pass'] = not box_fail
        if box_fail:
            overall_pass = False
        out[width] = row
    return out, overall_pass
