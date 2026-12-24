import sys, numpy as np
from PIL import Image

path = sys.argv[1]
im = Image.open(path).convert('RGBA')
arr = np.array(im)
alpha = arr[:, :, 3]
print('alpha min/max:', alpha.min(), alpha.max())
for t in [5, 50, 100, 150, 200, 240]:
    print(f'  alpha < {t}: {(alpha < t).sum()} px ({(alpha < t).sum()/alpha.size*100:.2f}%)')
