#!/usr/bin/env python3
"""tools/fh170_logo_resize.py -- FH170 item 1: resize every Activate-page
logo by VISIBLE INK AREA, not box size. For each logo: trim the
transparent/white margin to find the real artwork box (aw x ah, in file
px), then size its on-page box so sqrt(box_w * box_h) hits a single
shared target (70px), capped at max width 170px and max height 52px
(applied as a uniform shrink preserving aspect ratio once either cap is
hit -- a capped logo's own expected value becomes whatever the cap
leaves, not the original 70; tools/logo-weight-check.js re-derives the
same per-logo expected value, not a single flat number, so capped marks
aren't incorrectly flagged).
Usage:
  python tools/fh170_logo_resize.py                 # print computed values for every logo
  python tools/fh170_logo_resize.py --write          # write the computed box px + img % back into next/Activate/index.html
"""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from fh169_logo_fit import trimmed_bbox

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG_DIR = os.path.join(REPO, 'next', 'logos')
HTML_PATH = os.path.join(REPO, 'next', 'Activate', 'index.html')

TARGET = 70.0
MAX_W = 170.0
MAX_H = 52.0


def expected_box(ratio):
    """Given artwork aspect ratio (w/h), return the box (w,h) in px that
    hits sqrt(w*h)==TARGET, capped at MAX_W/MAX_H (uniform shrink)."""
    w = TARGET * math.sqrt(ratio)
    h = TARGET / math.sqrt(ratio)
    if w > MAX_W:
        s = MAX_W / w
        w, h = w * s, h * s
    if h > MAX_H:
        s = MAX_H / h
        w, h = w * s, h * s
    return w, h


def compute_for_file(fname):
    path = os.path.join(IMG_DIR, fname)
    im_w, im_h = None, None
    from PIL import Image
    with Image.open(path) as im:
        im_w, im_h = im.size
    x0, y0, x1, y1 = trimmed_bbox(path)
    aw, ah = x1 - x0, y1 - y0
    ratio = aw / ah
    box_w, box_h = expected_box(ratio)
    width_pct = im_w / aw * 100
    height_pct = im_h / ah * 100
    left_pct = -x0 / aw * 100
    top_pct = -y0 / ah * 100
    return {
        'file': fname, 'naturalSize': (im_w, im_h), 'artworkBox': (x0, y0, x1, y1),
        'ratio': round(ratio, 4), 'box_w': round(box_w, 2), 'box_h': round(box_h, 2),
        'expected_sqrt_area': round(math.sqrt(box_w * box_h), 2),
        'width_pct': round(width_pct, 4), 'height_pct': round(height_pct, 4),
        'left_pct': round(left_pct, 4), 'top_pct': round(top_pct, 4),
    }


def main():
    write = '--write' in sys.argv
    logos = json.load(open(os.path.join(os.path.dirname(__file__), 'fh170-logo-list.json')))
    computed = {}
    for entry in logos:
        fname = entry['file']
        if not os.path.exists(os.path.join(IMG_DIR, fname)):
            print(f'MISSING FILE: {fname}')
            continue
        c = compute_for_file(fname)
        computed[fname] = c
        print(f"{fname:45s} box={c['box_w']:6.2f}x{c['box_h']:6.2f}  sqrtArea={c['expected_sqrt_area']:6.2f}  ratio={c['ratio']:6.3f}")

    # merge, don't overwrite: fh170-logo-sizes.json also carries a manual
    # entry (cosmo-consult-wordmark.png -- item 2's swapped-in logo isn't
    # in fh170-logo-list.json's original extraction) that a blind
    # overwrite would silently drop every time this script re-runs.
    sizes_path = os.path.join(os.path.dirname(__file__), 'fh170-logo-sizes.json')
    existing = json.load(open(sizes_path)) if os.path.exists(sizes_path) else {}
    existing.update(computed)
    json.dump(existing, open(sizes_path, 'w'), indent=1)
    print(f'\n{len(computed)} logos computed. Written to tools/fh170-logo-sizes.json ({len(existing)} total entries)')

    if write:
        html = open(HTML_PATH, encoding='utf-8').read()

        def repl(m):
            cls, ar, fname, alt, w, h, l, t = m.groups()
            c = computed.get(fname)
            if not c:
                return m.group(0)
            new_span_style = f"--ar:{c['ratio']};width:{c['box_w']:.2f}px;height:{c['box_h']:.2f}px"
            new_img_style = f"width:{c['width_pct']:.4f}%;height:{c['height_pct']:.4f}%;left:{c['left_pct']:.4f}%;top:{c['top_pct']:.4f}%"
            return (f'<span class="{cls}" style="{new_span_style}">'
                    f'<img src="../logos/{fname}" alt="{alt}" loading="lazy" style="{new_img_style}">'
                    f'</span>')

        pat = re.compile(
            r'<span class="(lg lg-[wms])" style="--ar:([\d.]+)">'
            r'<img src="\.\./logos/([^"]+)" alt="([^"]*)" loading="lazy" '
            r'style="width:([\d.]+)%;height:([\d.]+)%;left:(-?[\d.]+)%;top:(-?[\d.]+)%">'
            r'</span>'
        )
        new_html, n = pat.subn(repl, html)
        with open(HTML_PATH, 'w', encoding='utf-8') as f:
            f.write(new_html)
        print(f'Wrote {n} replacements into {HTML_PATH}')


if __name__ == '__main__':
    main()
