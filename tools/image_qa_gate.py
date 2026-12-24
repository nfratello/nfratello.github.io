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

WIDTHS = [390, 1024, 1440, 1735]
EDGE_MARGIN = 4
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


def main():
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    rows = []
    failures = []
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
        pos = entry.get('objectPosition', '50% 50%').split()
        px = float(pos[0].rstrip('%')) / 100
        py = float(pos[1].rstrip('%')) / 100 if len(pos) > 1 else 0.5
        focal = entry.get('focalBox')
        focal_src = None
        if focal:
            focal_src = (focal[0] * sw, focal[1] * sh, (focal[0] + focal[2]) * sw, (focal[1] + focal[3]) * sh)

        box_type = entry.get('box', 'card')
        for width in WIDTHS:
            bw, bh, visible = box_for_width(box_type, width)
            if not visible:
                rows.append((fname, width, 'n/a (hidden <=1366px)', True))
                continue
            ratio = bw / bh
            x0, y0, x1, y1 = cover_crop_box(sw, sh, ratio, px, py)
            crop = arr[int(y0):int(y1), int(x0):int(x1)]
            ch, cw = crop.shape[:2]
            ok = True
            detail = []
            # rule 1: face/head whole
            gray = cv2.cvtColor(crop, cv2.COLOR_RGB2GRAY)
            for (fx, fy, fw, fh) in detect_faces(gray):
                touches = []
                if fx <= EDGE_MARGIN: touches.append('left')
                if fy <= EDGE_MARGIN: touches.append('top')
                if fx + fw >= cw - EDGE_MARGIN: touches.append('right')
                if fy + fh >= ch - EDGE_MARGIN: touches.append('bottom')
                if touches:
                    ok = False
                    detail.append(f'rule1 face touches {touches}')
            # rule 5: no partial logo/text at any edge
            bands = {'left': crop[:, :EDGE_BAND], 'right': crop[:, -EDGE_BAND:], 'top': crop[:EDGE_BAND, :], 'bottom': crop[-EDGE_BAND:, :]}
            for edge, band in bands.items():
                if band.size == 0:
                    continue
                score = region_text_score(band)
                if score > TEXT_SCORE_FAIL and (fname, edge) not in KNOWN_TEXT_FALSE_POSITIVES:
                    ok = False
                    detail.append(f'rule5 possible mark/text at {edge} (score {score:.2f})')
            # rule 4: >=90% of focal box visible
            if focal_src:
                frac = focal_box_visible_fraction((x0, y0, x1, y1), focal_src)
                if frac < 0.90:
                    ok = False
                    detail.append(f'rule4 focal box only {frac*100:.0f}% visible (<90%)')
            # rule 9: source >= 2x rendered box at the largest width (1735, same crop as 1440)
            if width == 1735:
                native_px_per_css_px = min((x1 - x0) / bw, (y1 - y0) / bh)
                if native_px_per_css_px < 2.0 - 0.02:
                    ok = False
                    detail.append(f'rule9 only {native_px_per_css_px:.2f}x native pixels for a 2x render ({sw}x{sh} source)')
            if not ok:
                failures.append(f'{fname} @{width}px: ' + '; '.join(detail))
            rows.append((fname, width, '; '.join(detail) if detail else 'PASS', ok))

    print(f'=== Image QA gate: story-card slot, {len(set(r[0] for r in rows))} images x {len(WIDTHS)} widths ===')
    for fname, width, detail, ok in rows:
        if not ok:
            print(f' FAIL {fname} @{width}px: {detail}')
    print(f'\n{len(failures)} genuine story-card failure(s).')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
