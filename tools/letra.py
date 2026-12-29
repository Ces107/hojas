"""letra.py <folder with the Barlow Condensed ttf> : the three weights cut to the letters of Western Europe (for the page and for the PDF) and letra.js with their widths."""
import sys, json, pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent
CP = [c for c in range(32, 127)] + [ord(bytes([b]).decode('cp1252')) for b in range(128, 256) if b not in (0x81, 0x8d, 0x8f, 0x90, 0x9d)]
O = {}
for k, n in (('b', 'Bold'), ('s', 'SemiBold'), ('m', 'Medium')):
    f = TTFont(src / f'BarlowCondensed-{n}.ttf'); o = subset.Options(); o.layout_features = []; o.hinting = False; o.notdef_outline = True; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]; o.glyph_names = False; o.legacy_cmap = False
    s = subset.Subsetter(o); s.populate(unicodes=CP); s.subset(f); f.save(out / f'{k}.ttf'); g = TTFont(out / f'{k}.ttf'); u = g['head'].unitsPerEm; cm = g.getBestCmap(); hm = g['hmtx']; q = lambda v: round(v * 1000 / u)
    W = []
    for b in range(32, 256):
        try: c = ord(bytes([b]).decode('cp1252'))
        except UnicodeDecodeError: c = None
        W.append(q(hm[cm[c]][0]) if c in cm else 0)
    h = g['head']; O[k] = dict(w=W, box=[q(h.xMin), q(h.yMin), q(h.xMax), q(h.yMax)], up=q(g['hhea'].ascent), dn=q(g['hhea'].descent), cap=q(getattr(g['OS/2'], 'sCapHeight', 700)), name='BarlowCondensed-' + n)
    print(k, (out / f'{k}.ttf').stat().st_size, 'bytes', sum(1 for w in W if w), 'letters')
(out / 'letra.js').write_text('// widths of the letters, made by tools/letra.py\nwindow.LETRA=' + json.dumps(O, separators=(',', ':')) + ';\n', encoding='utf8', newline='\n')
