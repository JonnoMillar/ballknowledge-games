"""The bobblehead (job 5545eb15) in two pictures: the head, and the body with its spring carried up behind the chin.
python design-drafts/room-v2/bobble.py <bob.png>"""
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)
H, W = a.shape[:2]
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
hole = 766 - 0.0006 * (x - 664) ** 2                      # the chin's edge where the spring goes in
k = np.where((x > 612) & (x < 718), np.clip(hole - y + 0.5, 0, 1), (y < 800).astype(np.float32))  # 1: the head
head, body = a.copy(), a.copy()
head[..., 3] *= k
body[..., 3] *= 1 - k
P = 34.0                                                 # one turn of the spring
for yy in range(690, 772):
    n = int(np.ceil((772 - yy) / P)); s = yy + P * max(n, 0); s0 = int(s); f = s - s0
    row = a[s0, 606:726] * (1 - f) + a[s0 + 1, 606:726] * f
    m = k[yy, 606:726, None]
    body[yy, 606:726] = body[yy, 606:726] * (1 - m) + row * m
for n, p in (('head', head), ('body', body)):
    im = Image.fromarray(p.clip(0, 255).astype(np.uint8), 'RGBA').crop((247, 0, 1069, H)).resize((411, 1024), Image.LANCZOS)
    im.save(f'public/journey/room/bob-{n}.webp', quality=90, method=6)
