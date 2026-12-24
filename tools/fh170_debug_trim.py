import sys, numpy as np
from PIL import Image

path = sys.argv[1]
im = Image.open(path).convert('RGBA')
arr = np.array(im)
alpha = arr[:, :, 3]
print('alpha min:', alpha.min())
rgb = arr[:, :, :3].astype(int)
ring = np.concatenate([rgb[:2, :].reshape(-1, 3), rgb[-2:, :].reshape(-1, 3),
                        rgb[:, :2].reshape(-1, 3), rgb[:, -2:].reshape(-1, 3)])
bg = np.median(ring, axis=0)
print('bg (ring median):', bg)
dist = np.abs(rgb - bg).sum(axis=2)
mask = dist > 24
print('mask.sum():', mask.sum(), 'threshold 2%% of size:', 0.02 * mask.size, 'mask.size:', mask.size)
print('max dist:', dist.max(), 'dist>24 count at threshold variants:')
for t in [5, 10, 24, 40, 60]:
    print(' thresh', t, '->', (dist > t).sum())
