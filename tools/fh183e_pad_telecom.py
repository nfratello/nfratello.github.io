"""FH183e: left-pad the Telecom industry hero so the persona's face sits clear of the film card (blurred replicate, 14% of width)."""
import cv2, json, re, os
import numpy as np
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
imgdir = os.path.join(root, 'next', 'assets', 'img')
ff = os.path.join(root, 'tools', 'fh183e-face-boxes.json')
f183 = json.load(open(ff))
page = os.path.join(root, 'next', 'Telecom', 'index.html')
t = open(page, encoding='utf8', newline='').read()
m = re.search(r'(<img class="herophoto" src="\.\./assets/img/)([^"]+)"', t)
src = m.group(2)
box = f183[src]['boxes'][0] if src in f183 and f183[src].get('boxes') else json.load(open(os.path.join(root, 'tools', 'fh160-face-boxes.json')))[src]['box']
im = cv2.imread(os.path.join(imgdir, src)); h, w = im.shape[:2]
pad = int(round(w * 0.14))
ext = cv2.copyMakeBorder(im, 0, 0, pad, 0, cv2.BORDER_REPLICATE)
blur = cv2.GaussianBlur(ext, (0, 0), 30)
out = ext.copy(); out[:, :pad] = blur[:, :pad]
for i in range(24):
    a = i / 24.0; c = pad + i - 12
    out[:, c] = (blur[:, c] * (1 - a) + ext[:, c] * a).astype(np.uint8)
name = 'telecom-hero-bg.jpg'
cv2.imwrite(os.path.join(imgdir, name), out, [cv2.IMWRITE_JPEG_QUALITY, 90])
W = w + pad
f183[name] = {'boxes': [[(box[0] * w + pad) / W, box[1], (box[2] * w + pad) / W, box[3]]]}
open(page, 'w', encoding='utf8', newline='').write(t.replace(m.group(0), m.group(1) + name + '"'))
json.dump(f183, open(ff, 'w'), indent=1)
print(f183[name])
