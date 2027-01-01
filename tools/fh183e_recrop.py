"""FH183e: re-crop an approved outcome hero photo into <slug>-hero-bg.jpg so the persona's head sits in the clear
zone right of the film card at every desktop width (right-anchored 1800x1160 canvas, head box 190px wide, 22% from the top).
The scaled photo is pasted bottom/right, the rest of the canvas is a blurred, darkened extension of the same photo
(never mirrored). Registers the new head box in tools/fh183e-face-boxes.json and the page in tools/fh183e-positions.json.
Usage: python tools/fh183e_recrop.py slug [slug ...]"""
import cv2, json, re, glob, os, sys
import numpy as np
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
imgdir = os.path.join(root, 'next', 'assets', 'img')
CW, CH, HEAD_W, TOP, RIGHT_M = 1800, 1160, 190, 0.22, 12
faces = json.load(open(os.path.join(root, 'tools', 'fh183e-face-boxes.json')))
posf = os.path.join(root, 'tools', 'fh183e-positions.json')
pos = json.load(open(posf)) if os.path.exists(posf) else {}
for slug in sys.argv[1:]:
    page = glob.glob(os.path.join(root, 'next', '*', 'Outcomes', slug, 'index.html'))[0]
    t = open(page, encoding='utf8', newline='').read()
    m = re.search(r'class="ph" style="background-image:url\(\.\./\.\./\.\./assets/img/([^)]+)\)', t)
    src = pos.get(slug, {}).get('orig') or m.group(1)
    if src.endswith('-hero-bg.jpg'): src = pos[slug]['orig']
    d = faces[src]; boxes = d['boxes']
    im = cv2.imread(os.path.join(imgdir, src)); h, w = im.shape[:2]
    big = max(boxes, key=lambda b: (b[2] - b[0]) * (b[3] - b[1]))
    bw = (big[2] - big[0]) * w
    k = HEAD_W / bw
    sw, sh = int(round(w * k)), int(round(h * k))
    sc = cv2.resize(im, (sw, sh), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
    hx1 = big[2] * sw; hy0 = big[1] * sh
    ox = int(round(CW - RIGHT_M - hx1)); oy = int(round(TOP * CH - hy0))
    # blurred extension of the same photo behind it
    cov = max(CW / w, CH / h)
    bg = cv2.resize(im, (int(w * cov) + 1, int(h * cov) + 1))
    bg = bg[:CH, bg.shape[1] - CW:] if bg.shape[1] >= CW else cv2.resize(bg, (CW, CH))
    bg = cv2.GaussianBlur(bg, (0, 0), 38)
    bg = (bg.astype(np.float32) * 0.55 + np.array([40, 22, 8], np.float32) * 0.45)
    canvas = bg.copy()
    # paste with feathered edges where the photo ends inside the canvas
    mask = np.ones((CH, CW), np.float32)
    x0, y0, x1, y1 = ox, oy, ox + sw, oy + sh
    F = 90
    yy, xx = np.mgrid[0:CH, 0:CW]
    a = np.ones((CH, CW), np.float32)
    if x0 > 0: a *= np.clip((xx - x0) / F, 0, 1)
    if y0 > 0: a *= np.clip((yy - y0) / F, 0, 1)
    if y1 < CH: a *= np.clip((y1 - yy) / F, 0, 1)
    if x1 < CW: a *= np.clip((x1 - xx) / F, 0, 1)
    cx0, cy0, cx1, cy1 = max(0, x0), max(0, y0), min(CW, x1), min(CH, y1)
    patch = sc[cy0 - y0:cy1 - y0, cx0 - x0:cx1 - x0].astype(np.float32)
    al = a[cy0:cy1, cx0:cx1, None]
    canvas[cy0:cy1, cx0:cx1] = patch * al + canvas[cy0:cy1, cx0:cx1] * (1 - al)
    name = slug.replace('/', '-') + '-hero-bg.jpg'
    # file name keeps the industry so slugs stay unique on disk
    ind = os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(page)))).lower()
    name = f'{ind}-{slug}-hero-bg.jpg'
    cv2.imwrite(os.path.join(imgdir, name), np.clip(canvas, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
    faces[name] = {'boxes': [[round((ox + big[0] * sw) / CW, 4), round((oy + big[1] * sh) / CH, 4), round((ox + big[2] * sw) / CW, 4), round((oy + big[3] * sh) / CH, 4)]], 'size': [CW, CH], 'orig': src}
    pos.setdefault(slug, {}).update({'img': name, 'orig': src, 'bpd': '100% 50%'})
    pos[slug].setdefault('bpn', '100% 30%')
    t2 = t.replace('assets/img/' + m.group(1), 'assets/img/' + name, 1)
    t2 = re.sub(r'(class="ph" style="[^"]*--bpd:)[^;]*;--bpn:[^"]*"', r'\g<1>100% 50%;--bpn:100% 30%"', t2, 1)
    open(page, 'w', encoding='utf8', newline='').write(t2)
    print(slug, '->', name)
json.dump(faces, open(os.path.join(root, 'tools', 'fh183e-face-boxes.json'), 'w'), indent=1)
json.dump(pos, open(posf, 'w'), indent=1)
