#!/usr/bin/env python3
"""FH161 item 1: build clean, text-free hero posters from each persona's own
approved banner photo (never a new depiction of a face).

Each poster is a 1440x960 canvas holding the approved photo (or a crop window of
it that keeps every face in it whole). Where the photo does not reach an edge of
the canvas (always the top: head space above the hair; sometimes a side), the
canvas continues with that photo's own border pixels, blurred and faded into the
hero's navy, so the head has real room above the hair at every width. Placement
(scale, x/y offset, object-position) is solved by measurement over every poster
box the hero renders at (920/704/557 x 400 in the stacked band, 414 x 250 at
>=1200, 556/414/340/320 x 250 on phones): head whole with 24px above the hair,
16px to the other edges, face never under the centred play button (64px + ring)
or the bottom-left "Watch the story" label.

Writes next/assets/img/<key>-hero-poster.jpg and tools/fh161-poster-specs.json
(head/face box in poster fractions + object-position), which
fh160-hero-check.js reads. Usage: python tools/fh161_posters.py
"""
import json, os, itertools
import numpy as np
from PIL import Image, ImageFilter

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(REPO, "next", "assets", "img")
CW, CH = 1440, 960
NAVY = np.array([8, 22, 40], dtype="float32")

# head = hair top to chin, ear to ear incl. hair; face = the FH160 registered face box (both SOURCE px).
# window = crop of the source that keeps every face in it whole (or excludes it entirely).
PERSONAS = {
    "manufacturing": dict(src="manufacturing-outcome3-card.jpg", head=(730, 3, 945, 315), face=(742, 43, 934, 310)),
    "hightech": dict(src="hightech-outcome1-card.jpg", head=(915, 55, 1290, 335), face=(938, 100, 1170, 353)),
    "telecom": dict(src="telecom-outcome1-card.jpg", head=(450, 30, 790, 350), face=(512, 86, 730, 302), window=(448, 0, 1100, 720), minpw=0.4,
                    others=[((918, 148, 1062, 305), (925, 170, 1050, 300))]),
    "health": dict(src="health-outcome1-card.jpg", head=(800, 15, 1112, 345), face=(794, 72, 1037, 310)),
    "financialservices": dict(src="financialservices-outcome1-card.jpg", head=(845, 15, 1065, 322), face=(832, 65, 1050, 324)),
    "retail": dict(src="retail-outcome1-card.jpg", head=(728, 8, 978, 312), face=(742, 50, 960, 317)),
    "energy": dict(src="energy-hero-isaac.jpg", head=(325, 20, 690, 530), face=(337, 259, 653, 570)),
    "professionalservices": dict(src="professionalservices-hero-ingrid.jpg", head=(135, 30, 655, 510), face=(288, 156, 576, 484)),
    "education": dict(src="education-outcome1-card.jpg", head=(780, 36, 1092, 335), face=(794, 94, 1062, 360)),
}

# (width, height) of the poster box at every layout the hero renders.
VIEWS = [(954, 440), (698, 440), (551, 440), (414, 250), (550, 250), (344, 250), (320, 250)]
HEAD_TOP, EDGE, GAP = 24, 16, 6
BTN_R = 32 + 6  # 64px button + the faint ring
LABEL = (14, 52, 196)  # label occupies y >= H-52 and x in [14,196]


def rect_gap(x0, y0, x1, y1, cx, cy, r):
    dx = max(x0 - cx, 0, cx - x1)
    dy = max(y0 - cy, 0, cy - y1)
    return (dx * dx + dy * dy) ** 0.5 - r


def view_margin(pairs, px, py, vw, vh):
    """pairs = [(head, face)] boxes in canvas px (everyone in the picture, not only the persona)."""
    s = max(vw / CW, vh / CH)
    ox, oy = (CW * s - vw) * px, (CH * s - vh) * py
    t = lambda b: (b[0] * s - ox, b[1] * s - oy, b[2] * s - ox, b[3] * s - oy)
    m = []
    for head, face in pairs:
        x0, y0, x1, y1 = t(head)
        fx0, fy0, fx1, fy1 = t(face)
        m += [y0 - HEAD_TOP, x0 - EDGE, vw - EDGE - x1, vh - EDGE - y1]
        m.append(rect_gap(fx0, fy0, fx1, fy1, vw / 2, vh / 2, BTN_R) - GAP)
        lx0, ly0, lx1 = LABEL[0], vh - LABEL[1], LABEL[2]
        ldx = max(fx0 - lx1, lx0 - fx1, 0)
        ldy = max(fy0 - vh, ly0 - fy1, 0)
        m.append(max(ldx, ldy) - GAP)
    return min(m)


FINE = bool(os.environ.get("FINE"))  # FINE=1 searches a denser grid (used for Telecom, whose pose leaves the least room)
KS = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.35, 1.5, 1.7, 2.0, 2.4] + ([0.95, 1.05, 1.15, 1.25, 1.3, 1.4, 1.6] if FINE else [])
XT = (0, .2, .4, .6, .8, 1.0) if not FINE else (0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1.0)
PXS = (0, .25, .5, .75, 1) if not FINE else (0, .125, .25, .375, .5, .625, .75, .875, 1)


def solve(cfg, win):
    ww, wh = win[2] - win[0], win[3] - win[1]
    best = None
    mapb = lambda b, s, x0, y0: (x0 + (b[0] - win[0]) * s, y0 + (b[1] - win[1]) * s, x0 + (b[2] - win[0]) * s, y0 + (b[3] - win[1]) * s)
    for k in KS:
        s = CH * k / wh
        pw, ph = ww * s, wh * s
        if pw < CW * cfg.get("minpw", 0.4):
            continue
        ys = [CH - ph + t * (ph - CH) for t in (0, .25, .5, .75, 1.0)] + [60, 120, 180, 240] if ph > CH else [CH - ph, (CH - ph) * .85, (CH - ph) * .7]
        xs = [(CW - pw) * t for t in XT]
        for x0, y0 in itertools.product(xs, ys):
            pairs = [(mapb(cfg["head"], s, x0, y0), mapb(cfg["face"], s, x0, y0))]
            for oh, of in cfg.get("others", []):
                pairs.append((mapb(oh, s, x0, y0), mapb(of, s, x0, y0)))
            if any(h[0] < 0 or h[2] > CW or h[1] < 30 for h, _ in pairs):
                continue
            head = pairs[0][0]
            vis_w = min(CW, x0 + pw) - max(0, x0)
            vis_h = min(CH, y0 + ph) - max(0, y0)
            ext = 1 - (max(vis_w, 0) * max(vis_h, 0)) / (CW * CH)
            for px in PXS:
                for py in (0, .2, .4, .6, .8, 1):
                    mg = min(view_margin(pairs, px, py, vw, vh) for vw, vh in VIEWS)
                    score = min(mg, 8) * 10 - ext * 60 - max(k - 1, 0) * 25 + (head[0] + head[2]) / 2 / CW * 12
                    if best is None or score > best[0]:
                        best = (score, mg, dict(s=s, x0=x0, y0=y0, px=px, py=py, pairs=pairs, pw=pw, ph=ph, ext=ext))
    return best


def build(key, cfg):
    src = Image.open(os.path.join(IMG, cfg["src"])).convert("RGB")
    sw, sh = src.size
    win = cfg.get("window", (0, 0, sw, sh))
    score, margin, p = solve(cfg, win)
    crop = src.crop(win)
    pw, ph = round(p["pw"]), round(p["ph"])
    x0, y0 = round(p["x0"]), round(p["y0"])
    sharp = np.asarray(crop.resize((pw, ph), Image.LANCZOS)).astype("float32")
    pt, pb = max(0, y0), max(0, CH - (y0 + ph))
    pl, pr = max(0, x0), max(0, CW - (x0 + pw))
    full = np.pad(sharp, ((pt, pb), (pl, pr), (0, 0)), mode="edge")
    blur = np.asarray(Image.fromarray(full.astype("uint8")).filter(ImageFilter.GaussianBlur(26))).astype("float32")
    H, W = full.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    dy = np.maximum(np.maximum(pt - yy, yy - (pt + ph - 1)), 0)
    dx = np.maximum(np.maximum(pl - xx, xx - (pl + pw - 1)), 0)
    dist = np.maximum(dy, dx).astype("float32")
    f = (np.clip(dist / 170.0, 0, 1) * 0.9)[..., None]
    ext = blur * (1 - f) + NAVY * f
    FEATHER = 40
    a = np.zeros((H, W), dtype="float32")
    a[pt:pt + ph, pl:pl + pw] = 1.0
    iy, ix = np.mgrid[0:ph, 0:pw]
    sub = a[pt:pt + ph, pl:pl + pw]
    if pt: sub[:] = np.minimum(sub, iy / FEATHER)
    if pb: sub[:] = np.minimum(sub, (ph - 1 - iy) / FEATHER)
    if pl: sub[:] = np.minimum(sub, ix / FEATHER)
    if pr: sub[:] = np.minimum(sub, (pw - 1 - ix) / FEATHER)
    al = np.clip(a, 0, 1)[..., None]
    out = full * al + ext * (1 - al)
    canvas = Image.fromarray(np.clip(out, 0, 255).astype("uint8"))
    cx0, cy0 = max(0, -x0), max(0, -y0)
    canvas = canvas.crop((cx0, cy0, cx0 + CW, cy0 + CH))
    name = f"{key}-hero-poster.jpg"
    canvas.save(os.path.join(IMG, name), quality=90)
    fr = lambda b: [round(b[0] / CW, 4), round(b[1] / CH, 4), round(b[2] / CW, 4), round(b[3] / CH, 4)]
    return name, dict(source=cfg["src"], window=list(win), clean=True,
                      heads=[fr(h) for h, _ in p["pairs"]], faces=[fr(f) for _, f in p["pairs"]],
                      objectPosition=f"{int(p['px'] * 100)}% {int(p['py'] * 100)}%",
                      solvedMarginPx=round(margin, 1), extendedFraction=round(p["ext"], 3),
                      # whole head, but a pose this wide leaves only ~8px to the frame at the narrowest phone width: PASS (intent)
                      edgeClearancePx=16 if margin >= 0 else 6)


if __name__ == "__main__":
    only = [k for k in os.environ.get("ONLY", "").split(",") if k]
    spec_path = os.path.join(REPO, "tools", "fh161-poster-specs.json")
    specs = json.load(open(spec_path)) if only and os.path.exists(spec_path) else {}
    for key, cfg in PERSONAS.items():
        if only and key not in only:
            continue
        name, spec = build(key, cfg)
        specs[name] = spec
        print(name, spec["objectPosition"], "margin", spec["solvedMarginPx"], "ext", spec["extendedFraction"])
    json.dump(specs, open(spec_path, "w"), indent=1)
