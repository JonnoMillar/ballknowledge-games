"""The six chalk drawings, cut off their navy ground (job 9d68297d) into public/journey/room/chalk-*.webp.
python design-drafts/room-v2/chalk.py <chalk.png>"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
H, W = src.shape[:2]
names = [['rumours', 'link', 'shot'], ['mole', 'order', 'season']]
for r in range(2):
    for c in range(3):
        a = src[r * H // 2:(r + 1) * H // 2, c * W // 3:(c + 1) * W // 3]
        g = np.median(np.concatenate([a[:20].reshape(-1, 3), a[-20:].reshape(-1, 3)]), axis=0)
        # colour to alpha: the least ink that gives this pixel over the ground, so the board shows through the grain
        d = a - g
        al = np.where(d > 0, d / (1 - g), -d / np.maximum(g, 1e-3) * 0.35).max(2)
        al = np.clip((al - 0.07) / 0.80, 0, 1)
        col = np.clip(g + d / np.maximum(al, 0.05)[..., None], 0, 1)
        solid = al > 0.6   # thin ink takes the colour of the solid ink beside it, never a dirty mix
        i = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        w = np.clip((al - 0.35) / 0.4, 0, 1)[..., None]
        col = col * w + col[i[0], i[1]] * (1 - w)
        lab, n = nd.label(nd.binary_dilation(al > 0.2, iterations=8))
        big = np.isin(lab, [k + 1 for k, s in enumerate(nd.sum(al > 0.2, lab, range(1, n + 1))) if s > 60])
        al = al * big
        ys, xs = np.where(al > 0.1)
        box = (xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5)
        im = Image.fromarray((np.dstack([col, al]) * 255).round().astype(np.uint8), 'RGBA').crop(box)
        w0, h0 = im.size
        k = 460 / max(w0, h0 * 1.3)
        im = im.resize((round(w0 * k), round(h0 * k)), Image.LANCZOS)
        im.save(f'public/journey/room/chalk-{names[r][c]}.webp', quality=88, method=6)
        print(names[r][c], im.size, g * 255)
