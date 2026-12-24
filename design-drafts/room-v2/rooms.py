"""The room's pictures, from the two approved plates (job ids in games/journey/HANDOFF.md).
python design-drafts/room-v2/rooms.py <folder with desk.png, desk-wide.png, phone.png> [scratch folder for previews]
Units (u) are room-layout.ts's: laptop 2 px per u, phone 2480/1179.4 px per u."""
import os, sys
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import watch
SRC, OUT = sys.argv[1] + '/', 'public/journey/room/'
PREV = sys.argv[2] if len(sys.argv) > 2 else None
load = lambda n: np.asarray(Image.open(SRC + n).convert('RGB')).astype(np.float32)

def walnut(a, y0, y1, edge=2):
    """The beam and the desk's front take a dark walnut stain: the logo and the words are painted on them."""
    b = a[y0:y1]
    l = b.mean(2, keepdims=True) / 255
    st = np.clip(l ** 1.12 * np.array([[[0.80, 0.445, 0.29]]]) * 255 + np.array([[[10, 2, 0]]]), 0, 255)
    st = st * 0.90 + b * 0.05
    a[y0:y1] = st
    for i in range(edge):  # one clean pixel step at the edge, not a hard cut
        k = (i + 1) / (edge + 1)
        if y0 > 0: a[y0 + i] = a[y0 + i] * k + a[y0 - 1] * (1 - k)

def deeper(a, n, clear=None):
    """More of the desk's front below the picture's own. `clear`: (x0, x1, dx) takes that band from dx away, where something hangs in front."""
    m = a[-150:-1].copy()
    if clear:
        x0, x1, dx = clear; f = np.clip(np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1]) / 60, 0, 1)[None, :, None]
        m[:, x0:x1] = m[:, x0:x1] * (1 - f) + m[:, x0 + dx:x1 + dx] * f
    m = np.concatenate([m[::-1], m, m[::-1], m], 0)[:n]
    return np.concatenate([a, m], 0)

def taller(a, d, y0, y1, left, top):
    """The board and the wall drawn d px taller (or shorter) between y0 and y1, eased so no straight line kinks. The bare wall
    left of the board (x < left) takes it evenly from `top` down, so the bars of light on it stay straight."""
    h = y1 - y0; t = np.linspace(0, 1, 4000); e = 30 * t**2 * (1 - t)**2; e /= e.mean()
    m = np.cumsum(1 + d / h * e); m = (m - m[0]) / (m[-1] - m[0])
    ho = a.shape[0] + d; y = np.arange(ho, dtype=np.float32); src = y.copy(); q = (y - y0) / (h + d)
    mid = (q > 0) & (q < 1); src[mid] = y0 + np.interp(q[mid], m, t) * h; src[q >= 1] = y[q >= 1] - d
    xs = np.tile(np.arange(a.shape[1], dtype=np.float32), (ho, 1))
    ys = np.tile(src[:, None].astype(np.float32), (1, a.shape[1]))
    even = y.copy(); q = (y - top) / (y1 - top + d); mid = (q > 0) & (q < 1); even[mid] = top + q[mid] * (y1 - top); even[q >= 1] = y[q >= 1] - d
    ys[:, :left] = even[:, None]
    return cv2.remap(a, xs, ys, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def save(a, name, widths):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    for f in os.listdir(OUT):
        if f.startswith(name + '-'): os.remove(OUT + f)
    for w in widths:
        fn = f'{OUT}{name}-{w}.webp'
        im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(fn, quality=82 if w < 2000 else 76, method=6)
        print(name, w, os.path.getsize(fn) // 1024, 'KB')
    if PREV: im.resize((1500, round(1500 * im.height / im.width)), Image.LANCZOS).save(f'{PREV}/p-{name}.jpg', quality=90)

def light(a, box, name, w):
    """How the window's light falls on the board, as a mask: chalk in the shade is a little fainter, and the board's grain shows in it."""
    x0, y0, x1, y1 = box
    l = a[y0:y1, x0:x1].mean(2)
    soft = cv2.GaussianBlur(l, (0, 0), 9)
    grain = l - cv2.GaussianBlur(l, (0, 0), 5)
    lo, hi = np.percentile(soft, 4), np.percentile(soft, 97)
    al = 0.80 + 0.20 * np.clip((soft - lo) / (hi - lo), 0, 1) + np.clip(grain / 60, -0.16, 0.06)
    al = cv2.resize(np.clip(al, 0, 1), (w, round(w * (y1 - y0) / (x1 - x0))), interpolation=cv2.INTER_AREA)
    z = np.full(al.shape + (4,), 255, np.uint8); z[..., 3] = (al * 255).astype(np.uint8)
    Image.fromarray(z, 'RGBA').save(f'{OUT}{name}.webp', quality=70, method=6)
    print(name, os.path.getsize(f'{OUT}{name}.webp') // 1024, 'KB')

# ---------- Laptop: the plate, with the widened picture's plain wall laid on both sides ----------
P, X = watch.clean(load('desk.png'), **watch.DESK), load('desk-wide.png')
# The binders are their own picture (each lifts under the pointer): below them, where one has left the desk, its shadow.
Image.fromarray(P[1376:1892, 2808:3648].clip(0, 255).astype(np.uint8)).save(OUT + 'binders.webp', quality=88, method=6)
for x0, x1 in ((2816, 2934), (2938, 3051), (3059, 3167), (3172, 3283), (3290, 3396), (3402, 3516), (3523, 3641)):
    w = P[1846:1887, 3668:3668 + x1 - x0]; f = np.linspace(.30, .5, 41)[:, None, None]
    P[1846:1887, x0:x1] = w * f
H, W = P.shape[:2]
g = lambda a: cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2GRAY)
half = cv2.resize(P, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
det = cv2.SIFT_create(6000); k1, d1 = det.detectAndCompute(g(X), None); k2, d2 = det.detectAndCompute(g(half), None)
m = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < 0.7 * b.distance]
A, inl = cv2.estimateAffinePartial2D(np.float32([k1[i.queryIdx].pt for i in m]), np.float32([k2[i.trainIdx].pt for i in m]) * 2, ransacReprojThreshold=4)
A[0, 1] = A[1, 0] = 0
SIDE = int(min(A[0, 2] * -1, X.shape[1] * A[0, 0] + A[0, 2] - W)) - 6
print('matched', int(inl.sum()), 'scale', round(float(A[0, 0]), 4), 'side', SIDE)
A[0, 2] += SIDE
wide = cv2.warpAffine(X, A, (W + 2 * SIDE, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
F = 56  # the join: matched in colour row by row, then faded over F px
for s in (0, 1):
    at = SIDE if s == 0 else SIDE + W - F
    mine, his = P[:, :F] if s == 0 else P[:, -F:], wide[:, at:at + F]
    diff = cv2.GaussianBlur((np.median(mine, 1) - np.median(his, 1))[:, None], (1, 0), sigmaX=0.1, sigmaY=14)
    n = SIDE + F
    fall = np.linspace(0, 1, n)[None, :, None] ** 1.5 if s == 0 else np.linspace(1, 0, n)[None, :, None] ** 1.5
    if s == 0: wide[:, :n] += diff * fall
    else: wide[:, -n:] += diff * fall
k = np.clip(np.minimum(np.arange(W), np.arange(W)[::-1]) / F, 0, 1)[None, :, None]; k = k * k * (3 - 2 * k)
wide[:, SIDE:SIDE + W] = wide[:, SIDE:SIDE + W] * (1 - k) + P * k
desk = deeper(wide, 400, (SIDE + 760, SIDE + 960, 260))
raw = desk.copy()
walnut(desk, 0, 219); walnut(desk, 1994, desk.shape[0])
# the plant's trailing leaves hang in front of the desk: they keep their own colour
hsv = cv2.cvtColor((np.clip(raw, 0, 255) / 255).astype(np.float32), cv2.COLOR_RGB2HSV)
leaf = ((hsv[..., 0] > 48) & (hsv[..., 0] < 150) & (hsv[..., 1] > 0.3)).astype(np.float32)
leaf[:1980] = 0; leaf[2160:] = 0; leaf[:, :SIDE + 700] = 0; leaf[:, SIDE + 1000:] = 0
leaf = cv2.GaussianBlur(cv2.morphologyEx(leaf, cv2.MORPH_CLOSE, np.ones((9, 9))), (0, 0), 1.2)[..., None]
desk = desk * (1 - leaf) + raw * leaf
save(desk, 'desk', (1600, 2400, 3600, 5000))
save(taller(desk, 260, 900, 1352, SIDE + 371, 222), 'square', (1600, 2400, 3600))
light(P, (438, 408, 2652, 1358), 'light-desk', 900)
print('desk pic u', -SIDE / 2, desk.shape[1] / 2, desk.shape[0] / 2)

# a sideways phone: the board alone, what stood in front of it on the shelf painted back to wall and frame
s = desk[:1470].copy(); q = lambda x: SIDE + x
def down(x0, x1, y, to):  # carry a clear strip of wall straight down
    r = s[y - 60:y, q(x0):q(x1)]; r = np.concatenate([r[::-1], r] * 6, 0); s[y:to, q(x0):q(x1)] = r[:to - y]
down(2790, 3660, 1370, 1470)
fr = desk[1350:1470]; s[1350:1470, q(2280):q(2600)] = fr[:, q(1880):q(2200)]
save(s, 'short', (1600, 2400, 3200))

# the desk's front on its own, for the strip under the board where there is no desk in view
Image.fromarray(np.clip(desk[2010:2400, q(1900):q(3700)], 0, 255).astype(np.uint8)).resize((1200, 260), Image.LANCZOS).save(OUT + 'walnut.webp', quality=80, method=6)

# ---------- Phone ----------
Q = watch.clean(load('phone.png'), **watch.PHONE); U = 2480 / 1179.4
Q = deeper(Q, round(150 * U))
walnut(Q, 0, 309); walnut(Q, 3066, Q.shape[0])
for name, d in (('phone', -130), ('mid', 0), ('tall', 130)):
    save(taller(Q, round(d * U), round(470 * U), round(1062 * U), 464, 312) if d else Q, name, (900, 1400, 1900, 2480))
light(watch.clean(load('phone.png'), **watch.PHONE), (532, 492, 1948, 2252), 'light-phone', 640)

# paint on that wood: the grain shows through the letters
b = raw[20:200, q(1500):q(3300)].mean(2); b = b - cv2.GaussianBlur(b, (0, 0), 14)
al = np.clip(1 + np.minimum(b, 0) / 90, 0.7, 1)
z = np.full(al.shape + (4,), 255, np.uint8); z[..., 3] = (al * 255).astype(np.uint8)
Image.fromarray(z, 'RGBA').resize((900, 90), Image.LANCZOS).save(OUT + 'paint.webp', quality=60, method=6)

# the opening's wall of planks: lengths of the same stained beam, clear of the window's light, one under another
H1, rows = 199, []
for i, (x, flip) in enumerate(((2050, 0), (2600, 1), (1750, 1), (2400, 0), (1900, 0), (2250, 1), (2660, 0))):
    b = desk[8:8 + H1, x:x + 2400].copy()
    if flip: b = b[:, ::-1]
    b = b * (np.array([.97, 1.05, .93, 1.02, .98, 1.06, .95])[i])
    e = np.ones(H1); e[:3] = (.45, .8, 1.12); e[-4:] = (.92, .7, .4, .25)
    rows.append(b * e[:, None, None])
Image.fromarray(np.concatenate(rows, 0).clip(0, 255).astype(np.uint8)).resize((1800, round(1800 * H1 * 7 / 2400)), Image.LANCZOS).save(OUT + 'planks.webp', quality=78, method=6)
