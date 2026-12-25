#!/usr/bin/env python3
"""tools/fh169_logo_fit.py -- FH169 items FH168b#2 (new logos) and FH168#3
(logo visual-weight evening). Measures a logo PNG's real visible artwork
bounding box (trims transparent / near-white padding, or treats a solid-
colour full-bleed lockup like TMF Group's as 100% artwork -- no padding to
trim), computes its aspect ratio, classifies it into this page's existing
three optical-size classes (lg-w wide wordmark / lg-m medium / lg-s square
or crest -- same thresholds already observed in the live, passing
tools/fh161-logo-check.js measurements: ar>=2.8 wordmark, 1.3<=ar<2.8
medium, ar<1.3 square/crest), and computes the exact width%/height%/left%/
top% needed on the <img> so the box (sized by aspect-ratio:var(--ar) +
the class's fixed width or height) shows ONLY the trimmed artwork -- same
math the existing site-wide values already use (verified by re-deriving
frp-advisory.png's live values below and matching them to within 0.01%).
Usage: python tools/fh169_logo_fit.py <file.png> [--verify W H L T AR]"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

IMG_DIR = os.path.join(os.path.dirname(__file__), '..', 'next', 'logos')


def _is_edge_strip(bbox, w, h):
    """A component flush against a canvas edge that is either a thin,
    near-full-width/height scan-line (e.g. azerbaijan-airlines.png has a
    ~4px-tall near-full-width line along its very bottom edge) or a tiny
    isolated speck (e.g. pamarco.png has a single stray pixel touching the
    top edge) is a compression/border artifact, not real ink -- exclude it
    so it can't drag the bbox out to the canvas edge."""
    x0, y0, x1, y1 = bbox
    bw, bh = x1 - x0, y1 - y0
    touches_edge = x0 <= 1 or y0 <= 1 or x1 >= w - 1 or y1 >= h - 1
    if not touches_edge:
        return False
    thin_strip = min(bw, bh) <= 6 and max(bw, bh) >= 0.5 * max(w, h)
    tiny_speck = (bw * bh) < max(20, 0.0005 * w * h)
    return thin_strip or tiny_speck


def trimmed_bbox(path):
    im = Image.open(path).convert('RGBA')
    arr = np.array(im)
    alpha = arr[:, :, 3]
    h, w = alpha.shape
    # FH170 fix (two bugs found auditing real logos):
    #  1. A few % of anti-aliased edge pixels with alpha 150-249 (never
    #     genuinely transparent) used to be misread as "this file has a
    #     transparent background"; alpha>10 then matched almost the WHOLE
    #     opaque canvas, producing a bogus full-image "trim" (peter-hahn.png,
    #     waterbedrijf-groningen.png, caledonian-sleeper.png).
    #  2. Files that use alpha only to pad a transparent MARGIN around an
    #     otherwise fully-opaque white interior (vera-bradley.png) passed
    #     the transparency check correctly, but the alpha-only mask then
    #     stopped at the margin and never found the real ink *inside* that
    #     opaque interior (alpha doesn't vary there at all).
    # Fix: always flatten onto white using alpha first (so a transparent
    # margin reads exactly like the common white-canvas case), THEN do the
    # SAME real-ink-vs-background colour trim on the flattened image --
    # one unified method instead of two separate, individually-fragile paths.
    rgb = arr[:, :, :3].astype(float)
    a = (alpha.astype(float) / 255.0)[:, :, None]
    flat = (rgb * a + 255.0 * (1 - a)).astype(int)
    ring = np.concatenate([flat[:2, :].reshape(-1, 3), flat[-2:, :].reshape(-1, 3),
                            flat[:, :2].reshape(-1, 3), flat[:, -2:].reshape(-1, 3)])
    bg = np.median(ring, axis=0)
    dist = np.abs(flat - bg).sum(axis=2)
    mask = dist > 24
    if mask.sum() < 0.02 * mask.size:
        # solid full-bleed lockup (background fills the whole canvas, e.g.
        # a brand-colour square tile) -- nothing to trim, artwork = full canvas
        return (0, 0, w, h)
    # FH170 fix (3rd bug found auditing real logos): a thin scan-line/
    # border artifact flush against one edge of the canvas (e.g. a ~4px
    # near-full-width line along the very bottom of azerbaijan-airlines.png)
    # can sit far from the real ink and still get swept into a single
    # global min/max bbox, inflating the "trim" to include a huge blank
    # margin and pushing the real logo off-centre once that bbox is
    # scaled to fill the on-page box. Label connected components and drop
    # any that look like an edge strip (touches a canvas edge, thin, spans
    # most of that edge) before taking the union bbox of what's left.
    labeled, n = ndimage.label(mask, structure=np.ones((3, 3)))
    keep = np.zeros_like(mask)
    for i in range(1, n + 1):
        comp = labeled == i
        ys_i, xs_i = np.where(comp)
        bbox_i = (int(xs_i.min()), int(ys_i.min()), int(xs_i.max()) + 1, int(ys_i.max()) + 1)
        if _is_edge_strip(bbox_i, w, h):
            continue
        keep |= comp
    if keep.sum() == 0:
        # every component looked like an edge artifact (shouldn't happen in
        # practice) -- fall back to the unfiltered mask rather than return
        # an empty box
        keep = mask
    ys, xs = np.where(keep)
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def classify(ar):
    if ar >= 2.8:
        return 'lg-w'
    if ar >= 1.3:
        return 'lg-m'
    return 'lg-s'


def fit(path):
    im = Image.open(path)
    W, H = im.size
    x0, y0, x1, y1 = trimmed_bbox(path)
    aw, ah = x1 - x0, y1 - y0
    ar = aw / ah
    cls = classify(ar)
    width_pct = W / aw * 100
    height_pct = H / ah * 100
    left_pct = -x0 / aw * 100
    top_pct = -y0 / ah * 100
    return {
        'file': os.path.basename(path), 'naturalSize': (W, H), 'artworkBox': (x0, y0, x1, y1),
        'ar': round(ar, 4), 'class': cls,
        'width_pct': round(width_pct, 4), 'height_pct': round(height_pct, 4),
        'left_pct': round(left_pct, 4), 'top_pct': round(top_pct, 4),
    }


def main():
    path = sys.argv[1]
    if not os.path.isabs(path):
        path = os.path.join(IMG_DIR, path)
    r = fit(path)
    print(f"{r['file']}: natural={r['naturalSize']} artworkBox={r['artworkBox']} ar={r['ar']} class={r['class']}")
    print(f"  --ar:{r['ar']}")
    print(f"  style=\"width:{r['width_pct']:.4f}%;height:{r['height_pct']:.4f}%;left:{r['left_pct']:.4f}%;top:{r['top_pct']:.4f}%\"")
    if '--verify' in sys.argv:
        i = sys.argv.index('--verify')
        vw, vh, vl, vt, var = [float(x) for x in sys.argv[i + 1:i + 6]]
        ok = (abs(r['width_pct'] - vw) < 0.05 and abs(r['height_pct'] - vh) < 0.05
              and abs(r['left_pct'] - vl) < 0.05 and abs(r['top_pct'] - vt) < 0.05 and abs(r['ar'] - var) < 0.01)
        print('VERIFY:', 'MATCH' if ok else 'MISMATCH (method does not reproduce the live value)')


if __name__ == '__main__':
    main()
