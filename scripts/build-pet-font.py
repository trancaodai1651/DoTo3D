"""Build the Pet Clicker typeface. Run from repo root with fonttools and shapely 2.2."""
import unicodedata as ud

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely import LineString, Point, affinity, box, orient_polygons
from shapely.ops import unary_union


def line(*points, w=30):
    return LineString(points).buffer(w / 2, quad_segs=10)


def oval(x, y, rx, ry):
    return affinity.scale(Point(x, y).buffer(1, quad_segs=12), rx, ry)


def arc(cx, cy, rx, ry, start, stop, width):
    from math import cos, sin, radians
    return line(*[(cx + rx * cos(radians(a)), cy + ry * sin(radians(a)))
                  for a in range(start, stop + 1, 5)], w=width)


def bar(x, top=100, w=32):
    return line((x, w/2), (x, top-w/2), w=w)


# A design unit is one hundredth of cap height. The thick, short stems and
# low crossbars leave room for separate, printable tone marks.
O = oval(46, 50, 46, 50) - oval(46, 50, 15, 21)
D = (bar(16) | box(16, 0, 36, 100) | (oval(36, 50, 46, 50) & box(36, 0, 85, 100))) - oval(38, 50, 13, 24)
C = arc(47, 50, 31, 35, 50, 310, 30)
P = bar(16) | (oval(39, 63, 39, 37) - oval(39, 63, 12, 11))
U = line((16, 84), (16, 41), (18, 29), (24, 21), (34, 16),
         (46, 16), (56, 21), (62, 29), (64, 41), (64, 84), w=30)
V = line((15, 85), (39, 15), (64, 85))
M = line((14, 14), (17, 86), (48, 40), (79, 86), (82, 14), w=28)
N = line((15, 15), (15, 85), (66, 15), (66, 85))
S = line((61, 80), (47, 85), (33, 85), (22, 81), (16, 73), (16, 65),
         (21, 58), (31, 53), (53, 46), (61, 41), (65, 34), (64, 25),
         (57, 18), (45, 15), (29, 15), (15, 21), w=23)
caps = {
    'A': (line((15, 15), (41, 85), (67, 15)) | line((21, 32), (60, 32), w=21)) - oval(41, 53, 8, 11),
    'B': bar(15, w=30) | (oval(37, 71, 37, 29) - oval(36, 71, 9, 8))
         | (oval(38, 31, 41, 31) - oval(38, 31, 11, 9)),
    'C': C, 'D': D, 'Đ': D | line((-13, 49), (32, 49), w=19),
    'E': bar(15, w=30) | line((15, 86), (57, 86), w=28)
         | line((14, 50), (50, 50), w=22) | line((15, 14), (57, 14), w=28),
    'F': bar(16) | line((16, 86), (57, 86), w=28) | line((16, 47), (51, 47), w=24),
    'G': C | line((68, 22), (71, 45), (52, 45), w=19),
    'H': bar(17, w=34) | bar(63, w=34) | line((21, 50), (59, 50), w=25),
    'I': bar(16), 'J': line((15, 24), (23, 17), (34, 15), (45, 18), (52, 26), (54, 39), (54, 85)),
    'K': bar(16) | line((63, 85), (27, 50), (65, 15)),
    'L': bar(16) | line((16, 15), (55, 15)), 'M': M, 'N': N, 'O': O, 'P': P,
    'Q': O | line((58, 29), (80, 1), w=24), 'R': P | line((40, 45), (65, 15)),
    'S': S, 'T': bar(39) | line((15, 85), (63, 85)), 'U': U, 'V': V,
    'W': line((14, 86), (31, 14), (55, 59), (79, 14), (96, 86), w=28),
    'X': line((15, 85), (65, 15)) | line((65, 85), (15, 15)),
    'Y': line((15, 85), (39, 49), (63, 85)) | bar(39, 65),
    'Z': line((15, 86), (64, 86), (14, 14), (64, 14), w=28),
}
o = oval(37, 35, 37, 35) - oval(37, 35, 12, 12)
a = ((oval(30, 22, 30, 22) | bar(52, 59, 27)
      | line((16, 58), (29, 62), (42, 61), (51, 55), (55, 47), w=17))
     - oval(30, 22, 11, 8))
n = bar(15, 71, 30) | line((15, 31), (28, 47), (37, 55), (46, 55),
                            (55, 50), (60, 40), (60, 15))
g = (o | bar(61, 70, 27) | line((61, 34), (61, -7), (59, -17), (51, -25),
                                (39, -29), (26, -29), (16, -25), w=27))
d = o | bar(61, 100, 28)
l = bar(15, 100, 30)
i = bar(16, 70) | oval(16, 91, 16, 13)
small = {
    'a': a, 'b': o | l, 'c': arc(37, 35, 24, 22, 55, 305, 26), 'd': d,
    'đ': d | line((36, 83), (81, 83), w=15),
    'e': (oval(36, 35, 36, 35) - oval(37, 35, 14, 19) - box(35, 18, 80, 29))
         | line((20, 35), (65, 35), w=14) | line((38, 8), (56, 12), w=16),
    'f': line((25, 14), (25, 67), (30, 81), (43, 86), w=28) | line((10, 56), (41, 56), w=20),
    'g': g, 'h': n | l, 'i': i,
    'j': i | line((16, 20), (16, -10), (11, -21), (0, -24), w=27),
    'k': l | line((54, 58), (26, 36), (56, 13), w=26), 'l': l,
    'm': affinity.scale(n | affinity.translate(n, 45), .88, 1),
    'n': n, 'o': o, 'p': o | line((14, -25), (14, 56), w=28),
    'q': o | line((61, -25), (61, 56), w=28),
    'r': bar(15, 70, 30) | line((15, 34), (27, 50), (43, 56), w=27),
    's': affinity.scale(S, .78, .72, origin=(0, 0)),
    't': bar(25, 91, 28) | line((10, 58), (41, 58), w=20) | line((25, 15), (40, 12), w=23),
    'u': affinity.rotate(n, 180), 'v': affinity.scale(V, .9, .7, origin=(0, 0)),
    'w': affinity.scale(caps['W'], .91, .7, origin=(0, 0)),
    'x': line((13, 57), (54, 13), w=26) | line((54, 57), (13, 13), w=26),
    'y': affinity.rotate(n, 180) | line((61, 38), (61, -7), (56, -18), (44, -25),
                                            (30, -26), (17, -23), w=23),
    'z': affinity.scale(caps['Z'], .82, .7, origin=(0, 0)),
}
digits = {
    '0': O, '1': bar(34) | line((14, 72), (33, 86), w=28),
    '2': line((14, 72), (25, 83), (42, 86), (55, 81), (61, 69), (58, 56),
              (14, 14), (61, 14), w=28),
    '3': arc(33, 71, 25, 16, -90, 135, 26) | arc(33, 31, 27, 18, -135, 90, 26),
    '4': line((53, 14), (53, 86), (14, 35), (69, 35), w=26) - oval(39, 52, 7, 8),
    '5': line((60, 86), (20, 86), (17, 55), (40, 55), (54, 50), (62, 39),
              (60, 25), (51, 16), (34, 13), (14, 19), w=26),
    '6': (oval(38, 35, 38, 35) - oval(38, 35, 12, 11)) | arc(46, 44, 32, 43, 80, 180, 26),
    '7': line((14, 86), (62, 86), (26, 14), w=28),
    '8': (oval(38, 71, 34, 29) - oval(38, 71, 10, 8)) | (oval(38, 31, 38, 31) - oval(38, 31, 11, 9)),
    '.': oval(12, 12, 12, 12), '-': line((10, 36), (35, 36), w=20),
    "'": line((8, 83), (13, 99), w=15), '!': line((15, 44), (15, 85)) | oval(15, 12, 12, 12),
    '+': line((10, 45), (54, 45), w=20) | line((32, 23), (32, 67), w=20),
}
digits['9'] = affinity.rotate(digits['6'], 180)
marks = {
    '́': line((-8, 8), (10, 16), w=16),
    '̀': line((-10, 16), (8, 8), w=16),
    '̉': line((-10, 20), (-5, 24), (3, 24), (8, 21), (8, 15), (-1, 6), w=12),
    '̃': line((-15, 7), (-9, 12), (-4, 12), (4, 7), (10, 7), (15, 12), w=14),
    '̂': line((-14, 7), (0, 15), (14, 7), w=15),
    '̆': line((-13, 13), (-8, 9), (0, 7), (8, 9), (13, 13), w=16),
}
glyphs = caps | small | digits
for letter in 'aAeEiIoOuUyY':
    for modifier in ['', '̂', '̆', '̛']:
        for tone in ['', '́', '̀', '̉', '̃', '̣']:
            char = ud.normalize('NFC', letter + modifier + tone)
            if len(char) != 1 or char in glyphs:
                continue
            shape = bar(16, 70) if letter == 'i' else glyphs[letter]
            left, bottom, right, top = shape.bounds
            x = (left + right) / 2
            if modifier == '̛':
                shape |= line((right-10, top-15), (right+3, top-9), (right+6, top+2), w=15)
            elif modifier:
                shape |= affinity.translate(marks[modifier], x, top+8)
            if tone == '̣':
                shape |= oval(x, bottom-17, 10, 10)
            elif modifier == '̂' and tone in ('́', '̀'):
                # Nest the short tone beside the apex instead of adding
                # a full third tier above a lowercase vowel.
                mark = affinity.scale(marks[tone], .85, .88)
                shape |= affinity.translate(mark, x+22, top+32)
            elif tone:
                shape |= affinity.translate(marks[tone], x, shape.bounds[3]+8)
            glyphs[char] = shape


def outlines(shape):
    pen = TTGlyphPen(None)
    if shape is None:
        return pen.glyph(), (450, 0)
    # Round inside corners as well as terminals. Keep islands (dots, tones)
    # separate when softening a stem junction.
    shape = unary_union([s.buffer(-5).buffer(5).buffer(2).buffer(-2) for s in getattr(shape, 'geoms', [shape])])
    shape = orient_polygons(shape.simplify(.14), exterior_cw=True)
    assert shape.is_valid and not shape.is_empty
    left, _, right, _ = shape.bounds
    for part in getattr(shape, 'geoms', [shape]):
        for ring in [part.exterior, *part.interiors]:
            pts = [(round((x-left)*10)+50, round(y*10)) for x, y in ring.coords[:-1]]
            pen.moveTo(pts[0])
            for pt in pts[1:]:
                pen.lineTo(pt)
            pen.closePath()
    return pen.glyph(), (round((right-left)*10)+100, 50)


fb = FontBuilder(1600, isTTF=True)
mapping = {ord(c): f'uni{ord(c):04X}' for c in glyphs}
out = {'.notdef': outlines(None), 'space': outlines(None)}
out.update({mapping[ord(c)]: outlines(g) for c, g in glyphs.items()})
fb.setupGlyphOrder(list(out))
fb.setupCharacterMap(mapping | {32: 'space'})
fb.setupGlyf({k: v[0] for k, v in out.items()})
fb.setupHorizontalMetrics({k: v[1] for k, v in out.items()})
fb.setupHorizontalHeader(ascent=1700, descent=-460)
fb.setupNameTable(dict(familyName='DoTo Round', styleName='Regular', fullName='DoTo Round',
                       psName='DoToRound-Regular', version='Version 1.00'))
fb.setupOS2(sTypoAscender=1700, sTypoDescender=-460, usWinAscent=1700, usWinDescent=460,
            sxHeight=700, sCapHeight=1000, usWeightClass=900)
fb.setupPost()
fb.font.recalcTimestamp = False
fb.font['head'].created = fb.font['head'].modified = 3800000000
fb.save('apps/web/public/clicker-assets/fonts/DoTo-Round.ttf')
