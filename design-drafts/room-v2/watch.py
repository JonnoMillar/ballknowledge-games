"""The stopwatch, lifted off the two approved plates so it can hang smaller and swing: the watch as its own picture, and
the board painted in where it hung. rooms.py calls clean(); python design-drafts/room-v2/watch.py <folder with desk.png> cuts the watch."""
import sys
import cv2
import numpy as np
from PIL import Image

def clean(a, body, frame, donor, screw):
    """a: the plate (float32). body: polygon round the watch and its shadow on the board. frame: the box of frame rail the cord
    crossed, repaired from the rail `donor` px along. The light is carried across the hole, the board's own grain laid over it."""
    a, was = a.copy(), a
    x0, y0, x1, y1 = frame
    p = a[y0:y1, x0 + donor:x1 + donor]
    f = np.clip(np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1]) / 26, 0, 1)[None, :, None]
    mine = a[y0:y1, x0:x1]
    a[y0:y1, x0:x1] = mine * (1 - f) + (p + (np.median(mine[:, :26], (0, 1)) - np.median(p[:, :26], (0, 1))) * .6) * f
    m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(body)], 1)
    bx, by, bw, bh = cv2.boundingRect(np.int32(body)); g = 150
    X0, Y0, X1, Y1 = bx, by, bx + bw + g, by + bh + g
    c, k = a[Y0:Y1, X0:X1], m[Y0:Y1, X0:X1].astype(np.float32)
    # the light: what surrounds the hole, spread over it from coarse to fine
    low = np.zeros_like(c); w = np.zeros(k.shape, np.float32)
    for s in (90, 45, 22, 11):
        n = cv2.GaussianBlur(c * (1 - k)[..., None], (0, 0), s); d = cv2.GaussianBlur(1 - k, (0, 0), s)
        t = np.clip(d * 3 - .25, 0, 1) if s < 90 else np.ones_like(d)
        low = low * (1 - t)[..., None] + (n / np.maximum(d, 1e-3)[..., None]) * t[..., None]
    low = cv2.GaussianBlur(low, (0, 0), 14)
    q = a[Y0 + 40:Y1 + 40, X0 + bw + g:X1 + bw + g]; grain = q - cv2.GaussianBlur(q, (0, 0), 9)
    e = cv2.GaussianBlur(cv2.dilate(k, np.ones((9, 9))), (0, 0), 7)[..., None]
    a[Y0:Y1, X0:X1] = c * (1 - e) + (low + grain) * e
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; t = np.clip((screw[2] + 5 - np.hypot(xx - screw[0], yy - screw[1])) / 5, 0, 1)[..., None]  # the board's own corner screw stays
    return a * (1 - t) + was * t

DESK = dict(body=[(437, 418), (560, 414), (660, 414), (700, 530), (800, 540), (880, 640), (905, 760), (905, 930), (860, 985), (700, 1000), (560, 980), (437, 880)], frame=(555, 352, 660, 414), donor=170, screw=(476, 446, 19))
PHONE = dict(body=[(532, 497), (640, 493), (720, 493), (770, 620), (850, 690), (925, 760), (930, 960), (880, 1000), (690, 1000), (600, 960), (532, 880)], frame=(626, 434, 722, 493), donor=170, screw=(570, 530, 20))

def cut(P):
    k, X0, Y0 = 520 / 700, 380, 180
    body = [(94,640),(100,610),(125,592),(103,545),(180,497),(212,540),(228,540),(236,500),(275,494),(273,408),(276,402),(262,300),(262,275),(272,257),(294,251),(320,257),(333,275),(333,300),(334,402),(352,408),(351,494),(400,498),(413,520),(411,541),(436,545),(455,497),(545,543),(523,587),(553,620),(560,657),(576,660),(576,815),(566,822),(560,860),(520,905),(490,922),(390,936),(275,936),(178,925),(120,890),(92,830),(80,820),(78,665),(92,660)]
    c = P[Y0:Y0 + 720, X0:X0 + 520].astype(np.float32); h, w = c.shape[:2]
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(np.float32(body) * k)], 1)
    inside = cv2.erode(m, np.ones((25, 25))); near = cv2.dilate(m, np.ones((5, 5)))
    s = cv2.GaussianBlur(c, (0, 0), 1.0); r, g, b = s[..., 0], s[..., 1], s[..., 2]
    blue = (b - r > 24) & (b > 40); wood = (r - b > 42)
    yy, xx = np.mgrid[0:h, 0:w]; screw = (xx - 294 * k) ** 2 + (yy - 277 * k) ** 2 < 17.5 ** 2
    on = (near > 0) & ~blue & (~wood | (yy > 560 * k))
    gap = np.zeros((h, w), np.uint8)
    for q in ([(288,297),(300,304),(314,300),(318,330),(315,402),(297,402)], [(244,519),(290,517),(290,541),(236,543)], [(343,517),(388,517),(395,543),(343,541)]): cv2.fillPoly(gap, [np.int32(np.float32(q) * k)], 1)
    caps = np.zeros((h, w), np.uint8)
    for q in ([(108,547),(180,502),(205,540),(130,585)], [(458,502),(540,545),(518,580),(440,540)]): cv2.fillPoly(caps, [np.int32(np.float32(q) * k)], 1)
    on = (on | (caps > 0)) & ~((gap > 0) & (b - r > 6))
    on = (on | (inside > 0) & (yy > 545 * k) | screw).astype(np.uint8)
    on = cv2.morphologyEx(on, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(on); on = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    al = np.clip((cv2.GaussianBlur(on.astype(np.float32), (0, 0), 1.3) - .42) / .4, 0, 1)
    return np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8)

if __name__ == '__main__':
    P = np.asarray(Image.open(sys.argv[1] + '/desk.png').convert('RGB'))
    im = Image.fromarray(cut(P), 'RGBA'); box = im.getbbox(); print('watch box in desk.png', box[0] + 380, box[1] + 180, box[2] + 380, box[3] + 180)
    im.crop(box).save('public/journey/room/watch.webp', quality=90, method=6)
