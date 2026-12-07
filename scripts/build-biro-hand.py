"""Usage: python scripts/build-biro-hand.py <ReenieBeanie-Regular.ttf from Google Fonts> <out path without extension>
Biro Hand: Reenie Beanie (OFL, Typeco 2010) renamed, with the letters it lacks drawn from its own base letters and
spacing accents, subset to Latin and Latin Extended-A plus the Romanian comma letters, as woff2."""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools import subset

src, out = sys.argv[1], sys.argv[2]
f = TTFont(src)
gs = f.getGlyphSet(); glyf = f['glyf']; hmtx = f['hmtx']; cmap = f.getBestCmap()
name_of = lambda ch: cmap[ord(ch)]
def bounds(gn):
    p = BoundsPen(gs); gs[gn].draw(p); return p.bounds
# New letter = base + accent: (char, base char, accent glyph, 'above' | 'below')
NEW = [('Ğ', 'G', 'breve', 'above'), ('ğ', 'g', 'breve', 'above'), ('İ', 'I', 'dotaccent', 'above'),
       ('Ş', 'S', 'cedilla', 'below'), ('ş', 's', 'cedilla', 'below'), ('Ș', 'S', 'cedilla', 'below'), ('ș', 's', 'cedilla', 'below'),
       ('Ț', 'T', 'cedilla', 'below'), ('ț', 't', 'cedilla', 'below'), ('Ţ', 'T', 'cedilla', 'below'), ('ţ', 't', 'cedilla', 'below')]
order = f.getGlyphOrder()
for ch, base, mark, where in NEW:
    if ord(ch) in cmap: continue
    b = name_of(base); bx0, by0, bx1, by1 = bounds(b); mx0, my0, mx1, my1 = bounds(mark)
    dx = (bx0 + bx1) / 2 - (mx0 + mx1) / 2
    dy = (by1 + 40 - my0) if where == 'above' else (by0 + 70 - my1)
    if where == 'below': dx += 30
    pen = TTGlyphPen(gs)
    gs[b].draw(pen)
    gs[mark].draw(TransformPen(pen, (1, 0, 0, 1, dx, dy)))
    gn = 'uni%04X' % ord(ch)
    glyf[gn] = pen.glyph(); hmtx[gn] = hmtx[b]
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(ch)] = gn
f.setGlyphOrder(list(glyf.glyphOrder))
for rec in f['name'].names:
    if rec.nameID in (1, 4, 16): rec.string = 'Biro Hand'
    if rec.nameID == 6: rec.string = 'BiroHand-Regular'
    if rec.nameID == 3: rec.string = 'BiroHand-Regular-1.000'
for t in ('hdmx', 'LTSH', 'VDMX'):
    if t in f: del f[t]
f.save(out + '.ttf')
opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
ss = subset.Subsetter(opts)
ss.populate(unicodes=list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + [0x218, 0x219, 0x21A, 0x21B, 0x2018, 0x2019, 0x201C, 0x201D, 0x2013, 0x2014, 0x2026])
ff = TTFont(out + '.ttf'); ss.subset(ff); ff.flavor = 'woff2'; ff.save(out + '.woff2')
print('ok', len(ff.getBestCmap()))
