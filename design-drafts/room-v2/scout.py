"""The reveal's chalk scout (job ced860a2): three poses into public/journey/reveal/scout-{hop,land,cheer}.webp, one scale, and the
chalk grain the reveal's own lines are cut with (grain.webp). python -I design-drafts/room-v2/scout.py <scout.png>
The drawing came with slate between its lines: that goes, and the body gets the board's navy instead, so the hill never shows through him."""
import sys, site; sys.path.append(site.getusersitepackages())
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32) / 255
rgb, a = src[..., :3], src[..., 3]
H, W = a.shape
solid = nd.binary_fill_holes(a > 0.5)
# slate is dark and colourless; ink is bright or coloured
hi, lo = rgb.max(2), rgb.min(2)
ink = np.clip((hi - 0.5) / 0.28, 0, 1) * a
i = nd.distance_transform_edt(ink < 0.9, return_distances=False, return_indices=True)
col = rgb[i[0], i[1]]
# the outline's own outer edge: the slate rim outside the white goes entirely
line = ink > 0.45
body = nd.binary_fill_holes(nd.binary_closing(line, iterations=6))
body = nd.binary_erosion(body, iterations=2)
navy = np.array([6, 38, 80], np.float32) / 255
under = nd.gaussian_filter(body.astype(np.float32), 1.2) * 0.94
al = ink + under * (1 - ink)
out = (col * ink[..., None] + navy * (under * (1 - ink))[..., None]) / np.maximum(al, 1e-3)[..., None]
lab, n = nd.label(nd.binary_dilation(al > 0.3, iterations=14))
boxes = sorted((s for s, k in zip(nd.find_objects(lab), nd.sum(al > 0.3, lab, range(1, n + 1))) if k > 20000), key=lambda s: s[1].start)
assert len(boxes) == 3
k = 440 / (boxes[2][0].stop - boxes[2][0].start)
for name, (ys, xs) in zip(['hop', 'land', 'cheer'], boxes):
    im = Image.fromarray((np.dstack([out, al])[ys, xs] * 255).clip(0, 255).round().astype(np.uint8), 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(f'public/journey/reveal/scout-{name}.webp', quality=88, method=6)
    print(name, im.size)
# Grain: the board's tooth. Tiles; white, alpha is how much chalk took.
rng = np.random.default_rng(7); N = 512
f = lambda s: nd.gaussian_filter(rng.standard_normal((N, N)), s, mode='wrap')
g = sum(w * x / x.std() for w, x in ((1.0, f(0.7)), (0.45, f((0.7, 2.2)))))
g = 0.62 + 0.38 * np.clip((g / g.std() + 1.5) / 0.9, 0, 1)
t = np.zeros((N, N, 4), np.uint8); t[..., :3] = 255; t[..., 3] = (g * 255).round()
Image.fromarray(t, 'RGBA').save('public/journey/reveal/grain.webp', quality=80, method=6)
print('grain', g.mean())
