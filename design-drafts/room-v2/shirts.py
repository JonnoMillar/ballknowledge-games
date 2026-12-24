"""The cult shirts (job ids in the README): the faint haze round each is dropped, saved at 1200 px like the first twelve.
python design-drafts/room-v2/shirts.py <folder of png>"""
import glob, os, sys
import numpy as np
from PIL import Image
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    a = np.asarray(Image.open(f).convert('RGBA')).copy()
    k = a[..., 3].astype(float); a[..., 3] = np.clip((k - 24) / (255 - 24) * 255, 0, 255).astype('uint8')
    im = Image.fromarray(a).resize((1200, 1200), Image.LANCZOS); n = os.path.basename(f)[:-4]
    im.save(f'public/journey/room/shirts/{n}.webp', quality=88, method=6); print(n, Image.open(f).size, im.getbbox())
