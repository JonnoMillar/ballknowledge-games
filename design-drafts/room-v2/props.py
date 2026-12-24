"""The things hung over the laptop's plate: the ID card (job 5d92b3d2) and the tactics board's magnets (job ad11bc2f).
python design-drafts/room-v2/props.py <folder with card.png, mags.png>"""
import sys
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1] + '/', 'public/journey/room/'
c = Image.open(SRC + 'card.png').convert('RGBA').crop((300, 8, 1056, 2040))
c.save(OUT + 'id-card.webp', quality=88, method=6)
m = Image.open(SRC + 'mags.png').convert('RGBA'); a = np.asarray(m.getchannel('A')) > 128
xs = np.flatnonzero(a.sum(0) > 20); cuts = np.split(xs, np.flatnonzero(np.diff(xs) > 20) + 1)
for n, x in zip(('red', 'gold', 'cream'), cuts):
    ys = np.flatnonzero(a[:, x[0]:x[-1]].any(1)); box = (x[0] - 2, ys[0] - 2, x[-1] + 3, ys[-1] + 3); print(n, box)
    m.crop(tuple(map(int, box))).resize((96, 96), Image.LANCZOS).save(f'{OUT}magnet-{n}.webp', quality=90, method=6)
