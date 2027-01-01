"""FH183e: top-pad industry hero photos whose persona head sits at the very top edge (headroom < 8%).
Pads 16% of the height with a blurred replicate of the top row, writes <industry>-hero-bg.jpg, registers the
shifted face box in tools/fh183e-face-boxes.json and points the page's .herophoto src at it.
Usage: python tools/fh183e_pad_industry.py Industry [Industry ...]"""
import cv2, json, re, os, sys
import numpy as np
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
imgdir = os.path.join(root, 'next', 'assets', 'img')
ff = os.path.join(root, 'tools', 'fh183e-face-boxes.json')
f183 = json.load(open(ff))
f160 = json.load(open(os.path.join(root, 'tools', 'fh160-face-boxes.json')))
for ind in sys.argv[1:]:
    page = os.path.join(root, 'next', ind, 'index.html')
    t = open(page, encoding='utf8', newline='').read()
    m = re.search(r'(<img class="herophoto" src="\.\./assets/img/)([^"]+)"', t)
    src = m.group(2)
    box = f183[src]['boxes'][0] if src in f183 and f183[src].get('boxes') else f160[src]['box']
    im = cv2.imread(os.path.join(imgdir, src)); h, w = im.shape[:2]
    pad = int(round(h * 0.16))
    top = cv2.copyMakeBorder(im, pad, 0, 0, 0, cv2.BORDER_REPLICATE)
    blur = cv2.GaussianBlur(top, (0, 0), 30)
    out = top.copy(); out[:pad] = blur[:pad]
    for i in range(24):  # feather the seam
        a = i / 24.0; r = pad + i - 12
        if 0 <= r < h + pad: out[r] = (blur[r] * (1 - a) + top[r] * a).astype(np.uint8)
    name = ind.lower() + '-hero-bg.jpg'
    cv2.imwrite(os.path.join(imgdir, name), out, [cv2.IMWRITE_JPEG_QUALITY, 90])
    H = h + pad
    f183[name] = {'boxes': [[box[0], (box[1] * h + pad) / H, box[2], (box[3] * h + pad) / H]]}
    open(page, 'w', encoding='utf8', newline='').write(t.replace(m.group(0), m.group(1) + name + '"'))
    print(ind, name, f183[name])
json.dump(f183, open(ff, 'w'), indent=1)
