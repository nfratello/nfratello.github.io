"""FH183f: persona hero backgrounds for Hospitality group-events-sales and procure-to-pay (replaces slide images).
Scales the persona photo, places it at the right, and fills the left and top with a blurred replicate."""
import cv2, json, os
import numpy as np
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
imgdir = os.path.join(root, 'next', 'assets', 'img')
ff = os.path.join(root, 'tools', 'fh183e-face-boxes.json')
reg = json.load(open(ff))
JOBS = {
    'hospitality-group-events-sales-hero-bg.jpg': ('outcome2-e0054278e4c0c32b.jpg', [0.592, 0.169, 0.743, 0.437]),
    'hospitality-procure-to-pay-hero-bg.jpg': ('outcome3-5a6e75405ef35a51.jpg', [0.556, 0.213, 0.679, 0.431]),
}
CH = 580
for out_name, (src, box) in JOBS.items():
    im = cv2.imread(os.path.join(imgdir, src)); h, w = im.shape[:2]
    ph = 500
    s = ph / h
    pw = int(round(w * s))
    sc = cv2.resize(im, (pw, ph), interpolation=cv2.INTER_CUBIC)
    cx = (box[0] + box[2]) / 2
    pad = int(round((0.94 * pw - cx * pw) / 0.06))
    W = pad + pw
    top = CH - ph
    ext = cv2.copyMakeBorder(sc, top, 0, pad, 0, cv2.BORDER_REPLICATE)
    small = cv2.resize(ext, (W // 8, CH // 8), interpolation=cv2.INTER_AREA)
    blur = cv2.GaussianBlur(small, (0, 0), 6)
    blur = cv2.resize(blur, (W, CH), interpolation=cv2.INTER_CUBIC)
    blur = (blur * 0.55).astype(np.uint8)
    out = ext.copy()
    mask = np.ones((CH, W), np.float32)
    mask[top:, pad:] = 0
    f = 20
    mask = cv2.GaussianBlur(mask, (0, 0), f)
    mask[top + f:, pad + f:] = mask[top + f:, pad + f:]
    out = (blur * mask[..., None] + ext * (1 - mask[..., None])).astype(np.uint8)
    cv2.imwrite(os.path.join(imgdir, out_name), out, [cv2.IMWRITE_JPEG_QUALITY, 86])
    reg[out_name] = {'boxes': [[(box[0] * pw + pad) / W, (box[1] * ph + top) / CH, (box[2] * pw + pad) / W, (box[3] * ph + top) / CH]], 'size': [W, CH], 'orig': src}
    print(out_name, W, CH, reg[out_name]['boxes'])
json.dump(reg, open(ff, 'w'), indent=1)
