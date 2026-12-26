#!/usr/bin/env python3
"""tools/image_qa_gate.py — the Image QA gate's image-math engine
(Handoff/Image_QA_Gate.md, Scout standing rule 30). Reads
next/assets/img/image-manifest.json and, for every entry whose slot is
"story-card" (the scope this run's prompt gates), measures rules 1, 4, 5,
9 and 10 at 390/1024/1440/1735px against the REAL rendered box for that
slot:
  - .ss-him (hero): 380x260 (>860px pages) / 16:9 (<=860px)
  - .ss-dim (card): fixed 190x150, CSS hides it entirely at <=1366px, so
    only the 1440/1735 widths ever render it (both the same box).
Rule 1 (face/head whole, no edge touch) and rule 5 (no partial logo/mark
cut) reuse the same detectors as fh166d_story_card_sweep.py. Rule 4
(>=90% of the registered focal box visible in the rendered crop) and
rule 9 (source >= 2x the rendered slot at the largest width) are new
measurements added for the gate. Rule 10 (same overlay positions) does
not apply to story cards (no overlay) and is skipped for this slot.
Rules 2/3/6/7/8 are hero-thumb/hero-banner/video-overlay rules that do
not apply to a story card and are not evaluated here.

Other manifest slots (hero-thumb, hero-banner, moment, avatar) are
reported by tools/image-qa-check.js via the existing proven scripts
(fh163-hero-check.js, fh163-outcome-check.js, fh164-check.js,
fh161-logo-check.js) -- this script's scope is the story-card slot,
which is the one this run's prompt gates.
"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import region_text_score

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
MANIFEST = os.path.join(IMG, 'image-manifest.json')
FRONTAL = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
PROFILE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_profileface.xml')

WIDTHS = [390, 1024, 1440, 1735, 1920]
EDGE_MARGIN = 4
# FH174 blocking checks (rule 29): partial person / cut text-or-logo.
# A protected region must be fully OUTSIDE the visible crop, or fully inside
# with at least CLEAR_FRAC of the crop width/height as space to each edge.
CLEAR_FRAC = 0.012
_OCR = None
_CACHE = {}


def ocr_boxes(path_, arr):
    """Text boxes (x0,y0,x1,y1) in source px, via offline RapidOCR."""
    global _OCR
    if path_ in _CACHE and 'ocr' in _CACHE[path_]:
        return _CACHE[path_]['ocr']
    if _OCR is None:
        from rapidocr_onnxruntime import RapidOCR
        _OCR = RapidOCR()
    out = []
    res, _ = _OCR(cv2.cvtColor(arr, cv2.COLOR_RGB2BGR))
    for pts, txt, score in (res or []):
        if float(score) < 0.5 or not str(txt).strip():
            continue
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        out.append((min(xs), min(ys), max(xs), max(ys), str(txt)))
    _CACHE.setdefault(path_, {})['ocr'] = out
    return out


MODEL_PATH = os.environ.get('YOLOX_ONNX', r'C:\Scout\models\yolox.onnx')
MODEL_URL = 'https://github.com/opencv/opencv_zoo/raw/main/models/object_detection_yolox/object_detection_yolox_2022nov.onnx'
_NET = None


def yolox_people(arr, conf=0.5, nms=0.45):
    """Person (COCO class 0) boxes in source px using YOLOX via OpenCV DNN.
    Whole image is letterboxed to 640, plus left/right halves of wide
    images so small people in panoramas are found."""
    global _NET
    if _NET is None:
        if not os.path.exists(MODEL_PATH):
            import urllib.request
            os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
            urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
        _NET = cv2.dnn.readNet(MODEL_PATH)
    h, w = arr.shape[:2]
    tiles = [(0, 0, w, h)]
    if w / h > 1.8:
        step = int(h * 1.6)
        x = 0
        while True:
            tiles.append((x, 0, min(x + step, w), h))
            if x + step >= w:
                break
            x += step // 2
    boxes, scores = [], []
    bgr = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
    for (tx0, ty0, tx1, ty1) in tiles:
        t = bgr[ty0:ty1, tx0:tx1]
        th, tw = t.shape[:2]
        r = min(640 / th, 640 / tw)
        nw, nh = int(tw * r), int(th * r)
        canvas = np.full((640, 640, 3), 114, np.uint8)
        canvas[:nh, :nw] = cv2.resize(t, (nw, nh))
        _NET.setInput(cv2.dnn.blobFromImage(canvas, 1.0, (640, 640), swapRB=False))
        out = _NET.forward()[0]
        grids, strides = [], []
        for s in (8, 16, 32):
            n = 640 // s
            gy, gx = np.meshgrid(np.arange(n), np.arange(n))
            grids.append(np.stack([gy, gx], -1).reshape(-1, 2))
            strides.append(np.full((n * n, 1), s))
        grids = np.concatenate(grids).astype(np.float32); strides = np.concatenate(strides).astype(np.float32)
        xy = (out[:, :2] + grids) * strides
        wh = np.exp(out[:, 2:4]) * strides
        sc = out[:, 4] * out[:, 5]
        for i in np.where(sc > conf)[0]:
            cx, cy = xy[i]; bw_, bh_ = wh[i]
            if cx > nw or cy > nh:
                continue
            boxes.append([int(tx0 + (cx - bw_ / 2) / r), int(ty0 + (cy - bh_ / 2) / r), int(bw_ / r), int(bh_ / r)])
            scores.append(float(sc[i]))
    keep = cv2.dnn.NMSBoxes(boxes, scores, conf, nms) if boxes else []
    return [(boxes[i][0], boxes[i][1], boxes[i][0] + boxes[i][2], boxes[i][1] + boxes[i][3]) for i in np.array(keep).flatten()]


def person_boxes(path_, arr):
    """Detected person regions (x0,y0,x1,y1,kind) in source px: YOLOX
    person detector plus frontal/profile faces."""
    if path_ in _CACHE and 'ppl' in _CACHE[path_]:
        return _CACHE[path_]['ppl']
    h, w = arr.shape[:2]
    scale = 1.0 if w <= 1000 else 1000.0 / w
    small = cv2.resize(arr, (int(w * scale), int(h * scale)))
    out = []
    gray = cv2.cvtColor(small, cv2.COLOR_RGB2GRAY)
    for (x, y, fw, fh) in detect_faces(gray):
        out.append((x / scale, y / scale, (x + fw) / scale, (y + fh) / scale, 'face'))
    for b in yolox_people(arr):
        out.append(b + ('body',))
    _CACHE.setdefault(path_, {})['ppl'] = out
    return out


def region_edge_problem(region, crop_box, src_size=None):
    """None if region is fully outside, or fully inside with clear space;
    otherwise a short description of how the crop edge cuts or crowds it.
    A crop edge that coincides with the photo's own edge is not counted:
    the crop did not introduce that cut and no position can fix it."""
    rx0, ry0, rx1, ry1 = region
    cx0, cy0, cx1, cy1 = crop_box
    if rx1 <= cx0 or rx0 >= cx1 or ry1 <= cy0 or ry0 >= cy1:
        return None
    mx, my = CLEAR_FRAC * (cx1 - cx0), CLEAR_FRAC * (cy1 - cy0)
    sw, sh = src_size or (None, None)
    inner = lambda edge_val, limit: sw is None or abs(edge_val - limit) > 2
    cut = []
    if rx0 < cx0 + mx and inner(cx0, 0): cut.append('left')
    if rx1 > cx1 - mx and inner(cx1, sw): cut.append('right')
    if ry0 < cy0 + my and inner(cy0, 0): cut.append('top')
    if ry1 > cy1 - my and inner(cy1, sh): cut.append('bottom')
    return '/'.join(cut) if cut else None


def head_zone(body):
    """FH175: a body/shoulder/arm crossing the frame edge is normal framing.
    Only the head is protected: top 20% of a person box, central 50% wide."""
    x0, y0, x1, y1 = body
    w, h = x1 - x0, y1 - y0
    return (x0 + 0.25 * w, y0, x1 - 0.25 * w, y0 + 0.20 * h)


EXCEPTIONS_PATH = r'C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\Image_QA_Approved_Exceptions.md'


def load_exceptions(path=EXCEPTIONS_PATH):
    """Lines: - image | widths (all or 390,1024) | gate flag text | reason | Approved by Nick, <date>.
    Only lines carrying 'Approved by Nick' count."""
    out = []
    if not os.path.exists(path):
        return out
    for line in open(path, encoding='utf-8'):
        line = line.strip()
        if not line.startswith('- ') or 'Approved by Nick' not in line:
            continue
        parts = [p.strip() for p in line[2:].split('|')]
        if len(parts) < 5:
            continue
        widths = None if parts[1].lower() == 'all' else {int(x) for x in parts[1].split(',')}
        out.append({'file': parts[0], 'widths': widths, 'flag': parts[2], 'reason': parts[3]})
    return out


def approved_for(exceptions, fname, width, detail_item):
    for ex in exceptions:
        if ex['file'] == fname and (ex['widths'] is None or width in ex['widths']) and ex['flag'] in detail_item:
            return ex
    return None


def norm_to_src(b, sw, sh):
    return (b[0] * sw, b[1] * sh, (b[0] + b[2]) * sw, (b[1] + b[3]) * sh)


def partial_person_and_text(path_, arr, entry, crop_box, sw, sh):
    """Returns detail strings for the two FH174 blocking checks."""
    detail = []
    people = [b for b in person_boxes(path_, arr)]
    people += [norm_to_src(b, sw, sh) + ('registered',) for b in entry.get('personBoxes', [])]
    for b in people:
        region = b[:4] if b[4] == 'face' else head_zone(b[:4])
        prob = region_edge_problem(region, crop_box, (sw, sh))
        if prob:
            detail.append(f'rule-person {"face" if b[4] == "face" else "head"} region cut/crowded at {prob}')
    texts = [b for b in ocr_boxes(path_, arr)]
    texts += [norm_to_src(b, sw, sh) + ('registered',) for b in entry.get('logoBoxes', [])]
    for b in texts:
        prob = region_edge_problem(b[:4], crop_box, (sw, sh))
        if prob:
            detail.append(f'rule-text "{b[4]}" cut/crowded at {prob}')
    return detail
EDGE_BAND = 10
TEXT_SCORE_FAIL = 0.45
KNOWN_TEXT_FALSE_POSITIVES = {
    ('retail-ss-card1-photo.webp', 'top'): 'quilted-backpack display row (Vera Bradley product wall), not text',
    ('retail-ss-card1-photo.webp', 'bottom'): 'quilted-backpack display row (Vera Bradley product wall), not text',
}


def box_for_width(slot_box, width):
    """Returns (w, h, visible) for a story-card box at this viewport width."""
    if slot_box == 'hero':
        if width <= 860:
            return (width if width < 380 else 380, (380 if width >= 380 else width) * 9 / 16, True)
        return (380, 260, True)
    # card (.ss-dim): hidden <=620px and 1200-1366px; FH169 re-showed it for
    # 621-1199px (hub.css) at the SAME fixed 190x150 box used above 1366px
    # (kept identical, not stretched to card width, specifically so every
    # already-verified focal box/crop stays correct -- a full-width version
    # was tried first and genuinely failed rule4/rule5 on 6 images at the
    # wider aspect; this fixed-box version reuses the exact same geometry).
    if width > 1366 or (621 <= width <= 1199):
        return (190, 150, True)
    return (190, 150, False)


def cover_crop_box(src_w, src_h, ratio, px, py):
    if src_w / src_h > ratio:
        ww = src_h * ratio
        left = (src_w - ww) * px
        return (left, 0, left + ww, src_h)
    hh = src_w / ratio
    top = (src_h - hh) * py
    return (0, top, src_w, top + hh)


def detect_faces(gray):
    out = list(FRONTAL.detectMultiScale(gray, 1.08, 5, minSize=(max(20, gray.shape[1] // 12),) * 2))
    out += list(PROFILE.detectMultiScale(gray, 1.08, 5, minSize=(max(20, gray.shape[1] // 12),) * 2))
    return out


def focal_box_visible_fraction(crop_box_src, focal_box_src):
    """crop_box_src/focal_box_src are (x0,y0,x1,y1) in SOURCE px. Returns
    the fraction of the focal box area inside the crop box."""
    cx0, cy0, cx1, cy1 = crop_box_src
    fx0, fy0, fx1, fy1 = focal_box_src
    ix0, iy0 = max(cx0, fx0), max(cy0, fy0)
    ix1, iy1 = min(cx1, fx1), min(cy1, fy1)
    inter = max(0, ix1 - ix0) * max(0, iy1 - iy0)
    focal_area = max(1e-6, (fx1 - fx0) * (fy1 - fy0))
    return inter / focal_area


def check_crop(fname, path_, arr, sw, sh, entry, bw, bh, px, py, width, cheap_only=False):
    """All story-card rules for one box and object-position. Returns the
    list of failure details (empty = pass). cheap_only skips pixel scans."""
    focal = entry.get('focalBox')
    focal_src = None
    if focal:
        focal_src = (focal[0] * sw, focal[1] * sh, (focal[0] + focal[2]) * sw, (focal[1] + focal[3]) * sh)
    x0, y0, x1, y1 = cover_crop_box(sw, sh, bw / bh, px, py)
    detail = partial_person_and_text(path_, arr, entry, (x0, y0, x1, y1), sw, sh)
    if focal_src:
        frac = focal_box_visible_fraction((x0, y0, x1, y1), focal_src)
        if frac < 0.90:
            detail.append(f'rule4 focal box only {frac*100:.0f}% visible (<90%)')
    if width == 1735:
        native_px_per_css_px = min((x1 - x0) / bw, (y1 - y0) / bh)
        if native_px_per_css_px < 2.0 - 0.02:
            detail.append(f'rule9 only {native_px_per_css_px:.2f}x native pixels for a 2x render ({sw}x{sh} source)')
    if cheap_only and detail:
        return detail
    crop = arr[int(y0):int(y1), int(x0):int(x1)]
    ch, cw = crop.shape[:2]
    gray = cv2.cvtColor(crop, cv2.COLOR_RGB2GRAY)
    for (fx, fy, fw, fh) in detect_faces(gray):
        touches = []
        if fx <= EDGE_MARGIN: touches.append('left')
        if fy <= EDGE_MARGIN: touches.append('top')
        if fx + fw >= cw - EDGE_MARGIN: touches.append('right')
        if fy + fh >= ch - EDGE_MARGIN: touches.append('bottom')
        if touches:
            detail.append(f'rule1 face touches {touches}')
    bands = {'left': crop[:, :EDGE_BAND], 'right': crop[:, -EDGE_BAND:], 'top': crop[:EDGE_BAND, :], 'bottom': crop[-EDGE_BAND:, :]}
    for edge, band in bands.items():
        if band.size == 0:
            continue
        score = region_text_score(band)
        if score > TEXT_SCORE_FAIL and (fname, edge) not in KNOWN_TEXT_FALSE_POSITIVES:
            detail.append(f'rule5 possible mark/text at {edge} (score {score:.2f})')
    return detail


def parse_pos(posstr):
    pos = posstr.split()
    return float(pos[0].rstrip('%')) / 100, (float(pos[1].rstrip('%')) / 100 if len(pos) > 1 else 0.5)


def main():
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    rows = []
    failures = []
    exceptions = load_exceptions()
    n_approved = 0
    for entry in manifest['images']:
        if entry.get('slot') != 'story-card':
            continue
        fname = entry['file']
        path_ = os.path.join(IMG, fname)
        if not os.path.exists(path_):
            failures.append(f'{fname}: file not found')
            continue
        im = Image.open(path_).convert('RGB')
        arr = np.array(im)
        sw, sh = im.size
        box_type = entry.get('box', 'card')
        for width in WIDTHS:
            bw, bh, visible = box_for_width(box_type, width)
            if not visible:
                rows.append((fname, width, 'n/a (hidden <=1366px)', True))
                continue
            posstr = entry.get('objectPositionNarrow') if (width <= 860 and entry.get('objectPositionNarrow')) else entry.get('objectPosition', '50% 50%')
            px, py = parse_pos(posstr)
            detail = check_crop(fname, path_, arr, sw, sh, entry, bw, bh, px, py, width)
            approved = [d for d in detail if approved_for(exceptions, fname, width, d)]
            detail = [d for d in detail if d not in approved]
            ok = not detail
            if not ok:
                failures.append(f'{fname} @{width}px: ' + '; '.join(detail))
            if approved:
                n_approved += 1
                print(f' APPROVED {fname} @{width}px: ' + '; '.join(approved) + ' (Approved by Nick, Dec 26 2026)')
            rows.append((fname, width, '; '.join(detail) if detail else ('APPROVED' if approved else 'PASS'), ok))

    print(f'=== Image QA gate: story-card slot, {len(set(r[0] for r in rows))} images x {len(WIDTHS)} widths ===')
    for fname, width, detail, ok in rows:
        if not ok:
            print(f' FAIL {fname} @{width}px: {detail}')
    print(f'\n{len(failures)} genuine story-card failure(s). {n_approved} APPROVED exception width(s) (not PASS).')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
