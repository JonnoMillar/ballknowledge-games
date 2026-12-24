"""The bobblehead (job c00641ae) in two pictures: the head, and the body with its spring carried up behind the chin.
python design-drafts/room-v2/bobble.py <bobble.png>"""
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)
H, W = a.shape[:2]
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
chin = 957.0 - 0.0011 * (x - 690) ** 2
k = np.clip(chin - y + 0.5, 0, 1)                       # 1 above the chin's edge
k = np.where((x > 600) & (x < 765), k, (y < 990).astype(np.float32))
head, body = a.copy(), a.copy()
head[..., 3] *= k
# shoulders start below 1020; nothing of the head is left in the body
body[..., 3] *= 1 - k
body[..., 3] *= ~((y < 985) & ((x < 612) | (x > 750)))
P = 31.4
for yy in range(890, 975):
    n = int(np.ceil((968 - yy) / P)); s = yy + P * max(n, 0); s0 = int(s); f = s - s0
    row = a[s0, 612:752] * (1 - f) + a[s0 + 1, 612:752] * f
    m = k[yy, 612:752, None]
    body[yy, 612:752] = body[yy, 612:752] * (1 - m) + row * m
for n, p in (('head', head), ('body', body)):
    im = Image.fromarray(p.clip(0, 255).astype(np.uint8), 'RGBA').crop((268, 0, 1090, H)).resize((411, 1024), Image.LANCZOS)
    im.save(f'public/journey/room/bob-{n}.webp', quality=88, method=6)
