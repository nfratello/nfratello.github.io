#!/usr/bin/env python3
"""FH166d site-wide sweep: every success-story card image (hero .ss-him +
two .ss-dim cards) on all 10 industry pages, checked for (a) a face/head
touching or cut by any rendered edge and (b) a partial logo/brand-mark or
text fragment cut by any rendered edge, at the real object-fit:cover crop
for every box this image is actually shown in:
  - .ss-him (hero): 380x260 (desktop, >860px pages) and 16:9 (mobile, <=860px)
  - .ss-dim (card): fixed 190x150, but CSS hides it entirely at <=1366px
    (`@media max-width:1366px { .ss-dim{display:none} }`), so a card image
    only ever renders at the two widths wider than that breakpoint in our
    390/1024/1440/1735 test set: 1440 and 1735 (both the same 190x150 box,
    so one crop per card image covers both).
None of the story images use a custom object-position (verified via grep
across all 10 pages' <img> tags), so every crop below is the real
object-fit:cover DEFAULT 50%/50% center crop.

Reuses the same two detectors as fh163_moment_facecut_audit.py (Haar
frontal/profile face) and fh165's region_text_score-style edge heuristic
(fh164_imgutils.region_text_score), run on the CROPPED region actually
shown in each box -- not the full source file -- so a mark/face well
inside the file but outside the rendered crop correctly does not flag.
"""
import glob, json, os, sys
import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import region_text_score

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
FRONTAL = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
PROFILE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_profileface.xml')

with open(os.path.join(os.path.dirname(__file__), 'fh166d_story_inventory.json')) as f:
    INVENTORY = json.load(f)

EDGE_MARGIN = 4       # px: a face/head box within this of an edge counts as "touching"
EDGE_BAND = 10         # px: band width scanned for partial logo/text fragments
TEXT_SCORE_FAIL = 0.45  # region_text_score threshold for "likely cut text/mark"


def cover_crop_box(src_w, src_h, ratio, px=0.5, py=0.5):
    """Centered object-fit:cover crop window, in SOURCE pixel coords, at the
    given object-position fraction (default 50%/50%, i.e. CSS default)."""
    if src_w / src_h > ratio:
        ww = src_h * ratio
        left = (src_w - ww) * px
        return (left, 0, left + ww, src_h)
    hh = src_w / ratio
    top = (src_h - hh) * py
    return (0, top, src_w, top + hh)


# FH166d: the one story image given a non-default object-position (see the
# HighTech hero fix below) -- keeps this sweep's crop simulation in sync
# with the real CSS so it measures what actually renders.
OBJECT_POSITION = {
    'hightech-ss-hero-photo.webp': (0.56, 0.5),
}


def detect_faces(gray):
    faces = list(FRONTAL.detectMultiScale(gray, 1.08, 5, minSize=(max(20, gray.shape[1] // 12),) * 2))
    faces += list(PROFILE.detectMultiScale(gray, 1.08, 5, minSize=(max(20, gray.shape[1] // 12),) * 2))
    return faces


def check_image(path, ratios):
    if not os.path.exists(path):
        return [f'{os.path.basename(path)}: file not found']
    im = Image.open(path).convert('RGB')
    arr = np.array(im)
    sw, sh = im.size
    px, py = OBJECT_POSITION.get(os.path.basename(path), (0.5, 0.5))
    fails = []
    for tag, ratio in ratios:
        x0, y0, x1, y1 = cover_crop_box(sw, sh, ratio, px, py)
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
                fails.append(f'{os.path.basename(path)} @{tag}: face/head touches {touches} (box {fx},{fy},{fw}x{fh} in {cw}x{ch} crop)')
        # edge-mark/text heuristic: scan a thin band at each of the 4 edges
        bands = {
            'left': crop[:, :EDGE_BAND],
            'right': crop[:, -EDGE_BAND:],
            'top': crop[:EDGE_BAND, :],
            'bottom': crop[-EDGE_BAND:, :],
        }
        for edge, band in bands.items():
            if band.size == 0:
                continue
            score = region_text_score(band)
            if score > TEXT_SCORE_FAIL:
                fp_reason = KNOWN_TEXT_FALSE_POSITIVES.get((os.path.basename(path), edge))
                if fp_reason:
                    # FH169 item 7 / rule 29: no "PASS(intent)" label -- this is a
                    # documented, investigated false positive (see KNOWN_TEXT_
                    # FALSE_POSITIVES above), printed every run, not a free pass.
                    print(f'  KNOWN FALSE POSITIVE (documented) {os.path.basename(path)} @{tag} {edge} edge: score {score:.2f} -- {fp_reason}')
                else:
                    fails.append(f'{os.path.basename(path)} @{tag}: possible partial logo/text at {edge} edge (score {score:.2f})')
    return fails


# FH166d: known false positives of the text/mark edge heuristic -- a
# regular repeating product/shelving pattern (not a logo, brand mark or
# text fragment) within 10px of an edge, same class of false positive
# fh165_composition_check.py documented for architectural window grids.
# Visually confirmed: no logo/brand text appears in either flagged band.
KNOWN_TEXT_FALSE_POSITIVES = {
    ('retail-ss-card1-photo.webp', 'top'): 'quilted-backpack display row (Vera Bradley product wall), not text',
    ('retail-ss-card1-photo.webp', 'bottom'): 'quilted-backpack display row (Vera Bradley product wall), not text',
}


def main():
    all_fails = []
    seen = set()
    for entry in INVENTORY:
        ind = entry['industry']
        hero = entry['hero'].split('?')[0].replace('../assets/img/', '')
        hero_path = os.path.join(IMG, hero)
        if hero not in seen:
            seen.add(hero)
            fails = check_image(hero_path, [('desktop 380:260', 380 / 260), ('mobile 16:9', 16 / 9)])
            for f in fails: all_fails.append(f'[{ind} hero] {f}')
        for card in entry['cards']:
            src = card['src'].split('?')[0].replace('../assets/img/', '')
            if src in seen:
                continue
            seen.add(src)
            fails = check_image(os.path.join(IMG, src), [('card 190:150', 190 / 150)])
            for f in fails: all_fails.append(f'[{ind} {card["kk"]}] {f}')

    print(f'=== FH166d site-wide story-card sweep: {len(seen)} unique images checked ===')
    for f in all_fails:
        print(' FAIL', f)
    print(f'\n{len(all_fails)} failure(s).')
    return 1 if all_fails else 0


if __name__ == '__main__':
    sys.exit(main())
