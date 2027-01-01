"""FH183e: detect the main face in every outcome hero image (the -card.jpg files used as .oh .ph backgrounds).
Writes tools/fh183e-face-boxes.json {file: {box:[x0,y0,x1,y1] fraction, n:int}} and a contact sheet with boxes drawn.
Existing manual boxes in fh160-face-boxes.json win (they were visually calibrated)."""
import cv2, json, re, glob, os, sys
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
imgdir = os.path.join(root, 'next', 'assets', 'img')
files = set()
for p in glob.glob(os.path.join(root, 'next', '**', 'Outcomes', '*', 'index.html'), recursive=True):
    t = open(p, encoding='utf8').read()
    m = re.search(r'class="ph" style="background-image:url\(\.\./\.\./\.\./assets/img/([^)]+)\)', t)
    if m: files.add(m.group(1))
det = cv2.FaceDetectorYN.create(os.path.join(root, 'tools', 'yunet-face.onnx'), '', (320, 320), 0.6, 0.3, 5000)
out = {}
for f in sorted(files):
    path = os.path.join(imgdir, f)
    if not os.path.exists(path):
        out[f] = {'missing': True}; continue
    im = cv2.imread(path); h, w = im.shape[:2]
    det.setInputSize((w, h))
    _, r = det.detect(im)
    boxes = []
    for row in (r if r is not None else []):
        x, y, fw, fh = [float(v) for v in row[:4]]
        x0 = max(0, x - .12 * fw); x1 = min(w, x + 1.12 * fw); y0 = max(0, y - .25 * fh); y1 = min(h, y + 1.1 * fh)
        boxes.append([round(x0 / w, 4), round(y0 / h, 4), round(x1 / w, 4), round(y1 / h, 4)])
    out[f] = {'boxes': boxes, 'size': [w, h]}
json.dump(out, open(os.path.join(root, 'tools', 'fh183e-face-boxes.json'), 'w'), indent=1)
# contact sheet
thumbs = []
for f, d in sorted(out.items()):
    if d.get('missing'): continue
    im = cv2.imread(os.path.join(imgdir, f)); h, w = im.shape[:2]
    for b in d['boxes']:
        if 1: cv2.rectangle(im, (int(b[0] * w), int(b[1] * h)), (int(b[2] * w), int(b[3] * h)), (0, 255, 0), max(3, w // 200))
    im = cv2.resize(im, (480, int(480 * h / w)))
    cv2.putText(im, f.replace('-card.jpg', ''), (6, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (255, 255, 255), 2)
    thumbs.append(im)
cols = 5; rows = (len(thumbs) + cols - 1) // cols
H = max(t.shape[0] for t in thumbs)
sheet = 255 * __import__('numpy').ones((rows * H, cols * 480, 3), 'uint8')
for i, t in enumerate(thumbs):
    r, c = divmod(i, cols); sheet[r * H:r * H + t.shape[0], c * 480:c * 480 + 480] = t
os.makedirs(sys.argv[1], exist_ok=True)
cv2.imwrite(os.path.join(sys.argv[1], 'face-detect-sheet.jpg'), sheet)
print(len(out), sum(1 for d in out.values() if d.get('box')), 'detected')





