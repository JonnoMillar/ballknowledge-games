"""The coin sheet, cut from the painted coin (art/coin.webp). 24 frames of a half turn by three rows: gold, silver, lit.
   A frame squashes the face to its tilt and stands it on a reeded edge in the rim's own colours. Run from this folder: python coins.py"""
import cv2, numpy as np
from PIL import Image
CELL, FR, SS, TH = 160, 24, 4, 0.15
src = np.asarray(Image.open('../art/coin.webp').convert('RGBA')).astype(np.float32) / 255
a = src[..., 3] > .5; ys, xs = np.where(a); cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2; rx, ry = (xs.max() - xs.min() + 1) / 2, (ys.max() - ys.min() + 1) / 2

def silver(rgb):
    """Dull metal: the coin's own light and shade, cool, the field well under the pound so it still reads at 18 px."""
    v = np.clip((rgb @ np.array([.42, .5, .08], np.float32) - .22) / .66, 0, 1) ** 1.05
    lo, mid, hi = (np.array(c, np.float32) / 255 for c in ([44, 58, 84], [128, 142, 165], [226, 232, 240])); v = v[..., None]
    return np.where(v < .5, lo + (mid - lo) * v * 2, mid + (hi - mid) * (v * 2 - 1))
def gold(rgb):
    """The painted gold with a little more between pound and field."""
    v = (rgb @ np.array([.3, .6, .1], np.float32))[..., None]; k = np.clip((v - .5) * 2.2, -1, 1)
    return np.clip(rgb * (1 + .13 * k) + np.clip(k, 0, 1) * np.array([.02, .05, .03], np.float32), 0, 1)

n = CELL * SS; r = n / 2 / 1.06; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); X, Y = (xx + .5 - n / 2) / r, (yy + .5 - n / 2) / r
def frame(i, face):
    th = i / FR * np.pi; c, s = abs(np.cos(th)), np.sin(th); up = 1 if i < FR / 2 else -1; off = -up * TH / 2 * s   # the face leans up, then its back leans down
    c = max(c, .012); fy = (Y - off) / c
    got = cv2.remap(face, (X * rx + cx - .5).astype(np.float32), (fy * ry + cy - .5).astype(np.float32), cv2.INTER_AREA if c == 1 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    half = np.sqrt(np.clip(1 - X ** 2, 0, 1)); inside = np.abs(X) < 1
    # the edge: between the near rim and the far one
    lo, hi = np.minimum(off, -off) - half * c, np.maximum(off, -off) + half * c
    body = inside & (Y >= lo) & (Y <= hi)
    ang = np.arcsin(np.clip(X, -1, 1)); ridge = .5 + .5 * np.cos(ang * 46); lit = np.exp(-((X + .45) / .28) ** 2) * .5 + np.exp(-((X - .62) / .1) ** 2) * .22
    tone = (.42 + .3 * ridge + lit) * (.92 if up > 0 else .74)
    base = np.array([1, .72, .22], np.float32) if face is G else np.array([.78, .83, .92], np.float32)
    out = np.zeros((n, n, 4), np.float32); out[body, :3] = np.clip(base * tone[..., None], 0, 1)[body]; out[body, 3] = 1
    # the face takes light as it leans to it, loses it as it leans away, and a sheen crosses it
    k = 1 + (.2 if up > 0 else -.38) * s; f = got[..., :3] * k
    pos = -1.3 + 2.6 * i / FR; sheen = np.exp(-(((X + fy * .55) - pos * 1.4) / .3) ** 2) * .34 * np.sin(th)
    f = np.clip(f + sheen[..., None] * np.array([1, .9, .62], np.float32), 0, 1); al = got[..., 3:]
    out[..., :3] = out[..., :3] * (1 - al) + f * al; out[..., 3:] = np.maximum(out[..., 3:], al)
    out[..., :3] *= out[..., 3:]; out = cv2.resize(out, (CELL, CELL), interpolation=cv2.INTER_AREA); out[..., :3] /= np.maximum(out[..., 3:], 1e-4)
    return np.clip(out, 0, 1)

G = np.dstack([gold(src[..., :3]), src[..., 3]]).astype(np.float32); S = np.dstack([silver(src[..., :3]), src[..., 3]]).astype(np.float32)
sheet = np.zeros((CELL * 3, CELL * FR, 4), np.float32)
for i in range(FR):
    g, d = frame(i, G), frame(i, S); l = g.copy(); l[..., :3] = 1 - (1 - np.clip(g[..., :3] * 1.25, 0, 1)) * np.array([.55, .6, .72], np.float32)
    for row, m in enumerate((g, d, l)): sheet[row * CELL:(row + 1) * CELL, i * CELL:(i + 1) * CELL] = m
save = lambda m, p, q=90: Image.fromarray((np.clip(m, 0, 1) * 255 + .5).astype(np.uint8)).save(p, quality=q, method=6)
save(sheet, '../art/coins.webp')
for m, name in ((G, 'coin'), (S, 'coin-silver')):   # the Report's two, still
    p = m.copy(); p[..., :3] *= p[..., 3:]; p = cv2.resize(p[int(cy - ry):int(cy + ry) + 1, int(cx - rx):int(cx + rx) + 1], (96, 96), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:], 1e-4); save(p, f'../../../../public/journey/report/{name}.webp', 92)
