"""The Old Tollhouse, inside: timber frame, lime plaster, the keeper's desk.

Painted on a 680x340 grid and doubled to 1360x680, like the other Vale scenes.
Positions match the game: front door at the west (x 3-14%), the keeper's desk and
ledger (x 26-43%), the window (x 48-66%), the shelves of crossing orders
(x 71-82%) and the side door to the reedbank (x 83-94%), floor from 69% down.
Also writes tollDoorOpen.webp, the side doorway standing open, which the game
lays over the shut door once it is unbolted.
Run from the repository root:  python3 tools/paint_tollhouse.py
"""
import math
import random
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

A = 'assets/'
W, H = 680, 340
FLOOR = 236
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
YY, XX = np.mgrid[0:H, 0:W]
rnd = random.Random(12)


def noise(seed, sy, sx, h=H, w=W):
    n = np.random.default_rng(seed).normal(0, 1, (h, w))
    n = nd.gaussian_filter(n, (sy, sx), mode='wrap')
    return n / (n.std() + 1e-6)


def ramp_at(stops, t, dither=.5):
    t = np.broadcast_to(np.asarray(t, float), (H, W))
    t = np.clip(t + BAYER[YY % 4, XX % 4] * dither / (len(stops) - 1), 0, 1) * (len(stops) - 1)
    i = np.round(t).astype(int)
    return np.array(stops, float)[i]


def mask_of(draw):
    im = Image.new('L', (W * 4, H * 4), 0)
    draw(ImageDraw.Draw(im), 4)
    return np.array(im.resize((W, H), Image.BOX)) > 120


def poly(pts):
    return mask_of(lambda d, s: d.polygon([(x * s, y * s) for x, y in pts], fill=255))


def ell(x0, y0, x1, y1):
    return mask_of(lambda d, s: d.ellipse([x0 * s, y0 * s, x1 * s, y1 * s], fill=255))


def line(pts, w):
    return mask_of(lambda d, s: d.line([(x * s, y * s) for x, y in pts], fill=255, width=max(1, int(w * s)), joint='curve'))


def box(x0, y0, x1, y1):
    m = np.zeros((H, W), bool)
    m[max(0, y0):min(H, y1), max(0, x0):min(W, x1)] = True
    return m


def edges(m):
    """Top/left and bottom/right edges of a mask, for bevels."""
    tl = m & ~(np.roll(m, 1, 0) & np.roll(m, 1, 1))
    br = m & ~(np.roll(m, -1, 0) & np.roll(m, -1, 1))
    return tl, br


class Room:
    def __init__(self):
        self.c = np.zeros((H, W, 3), float)

    def put(self, m, col):
        self.c[m] = col

    def shade(self, m, stops, t, bevel=True, outline=None):
        cols = ramp_at(stops, t)
        self.c[m] = cols[m]
        if bevel:
            tl, br = edges(m)
            self.c[tl] = np.minimum(255, np.array(stops[-1]) * 1.04)
            self.c[br] = stops[0]
        if outline is not None:
            ring = nd.binary_dilation(m) & ~m
            self.c[ring] = outline

    def wood(self, m, stops, seed, vertical=True, base=.55, bevel=True, outline=(30, 18, 12)):
        g = noise(seed, 18 if vertical else .6, .6 if vertical else 18) * .16 + noise(seed + 1, 3, 3) * .05
        knots = np.zeros((H, W))
        r = random.Random(seed)
        ys, xs = np.where(m)
        for _ in range(max(1, m.sum() // 2500)):
            if len(ys):
                k = r.randrange(len(ys))
                knots += np.exp(-(((XX - xs[k]) / 2.2) ** 2 + ((YY - ys[k]) / (5 if vertical else 2)) ** 2)) * -.35
        self.shade(m, stops, base + g + knots, bevel, outline)

    def planks(self, x0, y0, x1, y1, n, stops, seed, vertical=True, outline=(30, 18, 12)):
        for i in range(n):
            if vertical:
                a, b = x0 + (x1 - x0) * i // n, x0 + (x1 - x0) * (i + 1) // n
                m = box(a, y0, b, y1)
            else:
                a, b = y0 + (y1 - y0) * i // n, y0 + (y1 - y0) * (i + 1) // n
                m = box(x0, a, x1, b)
            self.wood(m, stops, seed + i, vertical, base=.5 + (i * 37 % 7 - 3) * .035, outline=None)
            self.put(m & ~nd.binary_erosion(m, structure=np.array([[0, 0, 0], [0, 1, 1], [0, 0, 0]]) if vertical else np.array([[0, 0, 0], [0, 1, 0], [0, 1, 0]]), border_value=1), stops[0])
        if outline:
            m = box(x0, y0, x1, y1)
            self.put(nd.binary_dilation(m) & ~m, outline)


OAK = [(46, 28, 18), (78, 50, 30), (110, 74, 44), (142, 100, 62), (176, 132, 86)]
OAK_DARK = [(32, 20, 14), (54, 34, 22), (78, 52, 32), (102, 70, 44), (130, 94, 60)]
PLASTER = [(120, 100, 76), (160, 140, 110), (194, 176, 142), (218, 204, 172), (236, 226, 200)]
STONE = [(70, 64, 60), (102, 94, 86), (134, 124, 112), (164, 154, 138), (192, 184, 166)]
IRON = [(20, 20, 24), (40, 40, 46), (64, 64, 70), (92, 92, 98), (124, 124, 128)]
PAPER = [(150, 132, 100), (196, 180, 146), (224, 212, 180), (240, 232, 206), (250, 246, 230)]
BRASS = [(96, 62, 20), (150, 104, 34), (204, 156, 60), (236, 200, 108), (252, 236, 170)]
RED = [(70, 18, 16), (112, 30, 24), (152, 46, 32), (186, 70, 46), (214, 104, 70)]
BLUE = [(22, 30, 60), (36, 52, 96), (54, 78, 132), (82, 108, 164), (120, 146, 194)]
GOLD = [(100, 70, 10), (156, 112, 20), (206, 158, 40), (236, 196, 84), (252, 228, 150)]
GREEN = [(22, 40, 22), (38, 66, 34), (58, 94, 46), (86, 126, 62), (124, 160, 84)]


def outside_view(w, h, seed=3):
    """What the window shows: hedge, the cart road, wheat and the mill on the hill."""
    lane = Image.open(A + 'lane.webp').convert('RGB')
    view = lane.crop((820, 110, 1130, 300)).resize((w, h), Image.LANCZOS)
    return np.array(view, float)


def room(door_open=False):
    R = Room()
    # ── lime plaster: blotchy, smoke-darkened up top, damp low down, with cracks
    t = .62 + noise(1, 14, 22) * .08 + noise(2, 2, 2) * .045 + noise(3, 40, 60) * .06
    t -= np.clip((60 - YY) / 60, 0, 1) * .22             # smoke under the ceiling
    t -= np.clip((YY - 190) / 46, 0, 1) * .16            # damp above the plinth
    wall = box(0, 0, W, FLOOR)
    R.shade(wall, PLASTER, t, bevel=False)
    r = random.Random(5)
    for _ in range(16):   # hairline cracks
        x, y = r.uniform(0, W), r.uniform(24, 220)
        pts = [(x, y)]
        for _ in range(r.randint(4, 9)):
            x += r.uniform(-4, 4); y += r.uniform(1, 5)
            pts.append((x, y))
        R.put(line(pts, .5) & wall, PLASTER[1])
    for (cx, cy, rx, ry, sd) in [(214, 140, 22, 12, 7), (612, 62, 16, 10, 8), (60, 50, 12, 18, 9)]:   # plaster fallen away: the wattle shows
        m = ell(cx - rx, cy - ry, cx + rx, cy + ry) & (noise(sd, 2, 2) * 4 + 1 - (((XX - cx) / rx) ** 2 + ((YY - cy) / ry) ** 2) * 4 > -1.5)
        wt = .45 + .25 * np.sin(XX * .9 + noise(sd, 1, 1) * .5) * np.where((YY // 3) % 2, 1, -1) * .5
        R.shade(m, [(60, 42, 28), (92, 66, 42), (124, 92, 58), (150, 116, 76), (172, 140, 98)], wt, bevel=False)
        R.put(nd.binary_dilation(m) & ~m, PLASTER[1])
        tl, br = edges(nd.binary_dilation(m, iterations=2))
        R.put(br & ~m, PLASTER[4])
    # ── stone plinth along the foot of the wall
    y0 = 216
    x = 0
    while x < W:
        w = r.randint(16, 30)
        for (a, b) in ((y0, y0 + 10), (y0 + 10, FLOOR)):
            off = r.randint(-5, 5) if a > y0 else 0
            m = box(x + off, a, x + off + w, b) & box(0, y0, W, FLOOR)
            R.shade(m, STONE, .5 + noise(r.randint(0, 999), 2, 2) * .1 + r.uniform(-.12, .1), bevel=True)
            R.put(nd.binary_dilation(m) & ~m & box(0, y0, W, FLOOR), STONE[0])
        x += w
    # ── ceiling: a great beam and the joist ends over it
    R.wood(box(0, 0, W, 20), OAK_DARK, 10, vertical=False, base=.42)
    for jx in range(18, W, 52):
        m = box(jx, 2, jx + 16, 15)
        R.wood(m, OAK, 11 + jx, base=.5)
        R.put(ell(jx + 6, 7, jx + 10, 11), OAK[1])   # the end grain's heart
    R.put(box(0, 20, W, 23), (40, 26, 18))
    # ── timber frame: posts, the girt rail and two braces
    for (x0, x1) in [(0, 14), (104, 118), (300, 314), (458, 472), (650, 664)]:
        R.wood(box(x0, 20, x1, y0), OAK, 20 + x0, base=.48)
        for py in (40, 100, 180):
            R.put(ell(x0 + 5, py, x0 + 9, py + 4), OAK[0])   # pegs
            R.put(box(x0 + 6, py + 1, x0 + 7, py + 2), OAK[3])
    R.wood(box(0, 96, 330, 106), OAK, 30, vertical=False, base=.5)
    R.wood(box(446, 96, W, 106), OAK, 31, vertical=False, base=.5)
    for (a, b) in [((118, 96), (176, 26)), ((472, 96), (536, 26))]:
        m = line([a, b], 10) & box(0, 22, W, 96)
        R.wood(m, OAK, 40 + a[0], vertical=False, base=.5)

    # ── the window: deep stone reveal, leaded panes, a sill with a candle stub
    wx0, wy0, wx1, wy1 = 334, 30, 444, 92
    R.shade(box(wx0 - 8, wy0 - 8, wx1 + 8, wy1 + 4), STONE, .55 + noise(50, 2, 2) * .1, outline=(40, 34, 30))
    R.shade(box(wx0 - 3, wy0 - 3, wx1 + 3, wy1 + 1), STONE, .3 + noise(51, 2, 2) * .08, bevel=False)
    v = outside_view(wx1 - wx0, wy1 - wy0)
    R.c[wy0:wy1, wx0:wx1] = v * .92 + np.array([255, 240, 210]) * .08
    # glass: the lead lattice and a sheen
    lat = ((((XX - wx0) + (YY - wy0)) % 12 == 0) | (((XX - wx0) - (YY - wy0)) % 12 == 0)) & box(wx0, wy0, wx1, wy1)
    R.c[lat] = R.c[lat] * .55 + np.array([60, 60, 70]) * .45
    sheen = box(wx0, wy0, wx1, wy1) & (np.abs((XX - wx0) - (YY - wy0) * 1.2 - 30) < 5)
    R.c[sheen] = R.c[sheen] * .7 + 255 * .3
    for m in (box(wx0, wy0, wx1, wy0 + 3), box(wx0, wy1 - 3, wx1, wy1), box(wx0, wy0, wx0 + 3, wy1), box(wx1 - 3, wy0, wx1, wy1),
              box((wx0 + wx1) // 2 - 2, wy0, (wx0 + wx1) // 2 + 2, wy1), box(wx0, (wy0 + wy1) // 2 - 2, wx1, (wy0 + wy1) // 2 + 1)):
        R.wood(m, OAK_DARK, 52, base=.45, outline=None)
    R.wood(box(wx0 - 12, wy1 + 2, wx1 + 12, wy1 + 9), OAK, 53, vertical=False, base=.62)   # sill
    R.shade(box(wx0 + 8, wy1 - 6, wx0 + 13, wy1 + 2), PAPER, .7 - (XX - wx0 - 8) * .06)       # candle stub
    R.put(ell(wx0 + 9.5, wy1 - 9, wx0 + 11.5, wy1 - 6), (255, 220, 120))
    R.shade(poly([(wx1 - 20, wy1 + 2), (wx1 - 8, wy1 + 2), (wx1 - 9, wy1 - 7), (wx1 - 19, wy1 - 7)]), RED, .45 - (XX - wx1 + 20) * .03)  # herb pot
    for k in range(7):
        a = math.radians(200 + k * 22)
        R.put(line([(wx1 - 14, wy1 - 7), (wx1 - 14 + math.cos(a) * 9, wy1 - 9 + math.sin(a) * 9)], 1.4), GREEN[2 + k % 3])

    # ── doors: oak planks, iron strap hinges, the latch
    def door(x0, x1, seed, bolt=False, ring=True):
        R.wood(box(x0 - 6, 104, x1 + 6, FLOOR), OAK_DARK, seed, base=.5)            # frame
        R.wood(box(x0 - 10, 100, x1 + 10, 110), OAK_DARK, seed + 1, vertical=False, base=.55)   # lintel
        R.planks(x0, 110, x1, FLOOR, 5, OAK, seed + 2)
        for hy in (128, 204):
            m = box(x0 + 1, hy, x1 - 14, hy + 5) | poly([(x1 - 14, hy), (x1 - 6, hy + 2.5), (x1 - 14, hy + 5)])
            R.shade(m, IRON, .45 + (XX - x0) * 0, outline=(16, 14, 14))
            for nx in range(x0 + 6, x1 - 14, 10):
                R.put(box(nx, hy + 2, nx + 2, hy + 4), IRON[4])
        if ring:
            cx = x1 - 10 if x0 < 300 else x0 + 10
            R.shade(ell(cx - 4, 166, cx + 4, 174) & ~ell(cx - 2, 168, cx + 2, 172), BRASS, .5 + (YY - 166) * -.04)
            R.put(ell(cx - 2, 160, cx + 2, 165), IRON[2])
        R.put(box(x0, FLOOR - 1, x1, FLOOR), (255, 226, 160))   # daylight under the door
        if bolt:
            by = 150
            R.shade(box(x0 + 4, by, x0 + 34, by + 5), IRON, .55 + (YY - by) * -.06, outline=(14, 12, 12))
            R.shade(box(x0 + 2, by - 3, x0 + 8, by + 8), IRON, .4, outline=(14, 12, 12))   # keeper on the frame
            R.shade(box(x0 + 22, by - 5, x0 + 25, by), IRON, .6, outline=(14, 12, 12))      # knob

    door(22, 92, 60, ring=True)
    door(572, 630, 70, bolt=True, ring=True)
    # a broom by the front door
    R.wood(line([(98, 150), (101, 222)], 2.2), OAK, 80, base=.55, outline=(30, 18, 12))
    R.shade(poly([(94, 214), (107, 214), (111, 234), (90, 234)]), [(96, 74, 30), (138, 108, 46), (178, 146, 70), (208, 180, 100), (232, 210, 140)], .5 + noise(81, 6, .3) * .25, outline=(46, 30, 14))

    # ── the toll board, the peg rail and the keeper's cloak and hat
    R.wood(box(126, 30, 180, 84), OAK_DARK, 90, vertical=False, base=.45)
    R.shade(box(130, 34, 176, 80), [(40, 54, 44), (54, 72, 58), (68, 90, 72), (84, 108, 86), (100, 124, 100)], .45 + noise(91, 2, 2) * .1, bevel=False)
    R.put(box(140, 38, 166, 41), (232, 214, 160))           # title
    for i, ly in enumerate(range(46, 78, 6)):
        R.put(box(134, ly, 150 + (i * 7) % 9, ly + 2), (218, 200, 150))
        R.shade(ell(162, ly - 1, 168, ly + 4), GOLD, .7 - (YY - ly) * .08)   # a coin per line: the toll
    R.wood(box(122, 108, 178, 113), OAK, 92, vertical=False, base=.55)
    for px_ in (130, 150, 170):
        R.put(box(px_, 112, px_ + 3, 117), OAK[0])
    cloak = poly([(124, 116), (140, 114), (146, 132), (150, 186), (118, 188), (122, 140)])
    R.shade(cloak, [(26, 34, 52), (38, 52, 78), (52, 70, 102), (72, 94, 128), (96, 120, 152)], .5 + noise(93, 8, 1) * .14 - (XX - 118) * .008, outline=(16, 18, 28))
    hat = poly([(160, 116), (172, 112), (182, 118), (186, 124), (156, 125)])
    R.shade(hat, [(36, 26, 20), (60, 42, 30), (86, 62, 42), (112, 84, 58), (140, 110, 78)], .55 - (XX - 156) * .01, outline=(20, 14, 10))
    R.put(box(160, 121, 182, 123), RED[1])

    # ── a map of the vale pinned above the desk: the river, the roads, three seals
    m = poly([(196, 34), (282, 32), (284, 88), (198, 90)])
    R.shade(m, PAPER, .55 + noise(100, 4, 4) * .1 - (YY - 32) * .004, outline=(110, 90, 60))
    R.put(line([(204, 80), (224, 66), (240, 70), (262, 52), (278, 46)], 2.2) & m, (88, 124, 160))     # river
    R.put(line([(202, 50), (232, 54), (252, 60), (280, 74)], 1.1) & m, (140, 100, 60))               # cart road
    R.put(line([(240, 40), (244, 60), (240, 84)], 1.1) & m, (140, 100, 60))
    for (sx, sy), col in zip([(214, 44), (266, 64), (272, 40)], (RED, BLUE, GOLD)):
        R.shade(ell(sx - 3, sy - 3, sx + 3, sy + 3), col, .7 - (YY - sy) * .08)
    for (qx, qy) in [(199, 36), (279, 35), (281, 85), (200, 87)]:
        R.put(box(qx, qy, qx + 2, qy + 2), IRON[2])

    # ── the keeper's desk: drawers, the ledger, ink and quill, the three seals, a lamp
    dx0, dx1, top = 184, 292, 164
    R.wood(box(dx0 + 4, top + 8, dx0 + 12, FLOOR), OAK_DARK, 110, base=.45)
    R.wood(box(dx1 - 12, top + 8, dx1 - 4, FLOOR), OAK_DARK, 111, base=.45)
    R.wood(box(dx0 + 4, top + 8, dx1 - 4, top + 32), OAK, 112, vertical=False, base=.45)
    for k in range(2):
        a = dx0 + 14 + k * 50
        R.wood(box(a, top + 12, a + 42, top + 28), OAK, 113 + k, vertical=False, base=.55)
        R.shade(ell(a + 18, top + 17, a + 24, top + 23), BRASS, .6 - (YY - top - 17) * .06)
    R.wood(box(dx0 + 8, FLOOR - 18, dx1 - 8, FLOOR - 13), OAK_DARK, 115, vertical=False, base=.4)     # stretcher
    R.wood(box(dx0, top, dx1, top + 8), OAK, 116, vertical=False, base=.62)                          # top
    R.put(box(dx0, top, dx1, top + 1), OAK[4])
    # ledger, open
    lg = poly([(204, top + 1), (210, top - 9), (232, top - 11), (254, top - 9), (258, top + 1)])
    R.shade(lg, PAPER, .78 - (XX - 204) * .002 + noise(120, 1, 3) * .04, outline=(90, 70, 46))
    R.put(line([(231, top - 11), (231, top + 1)], 1), PAPER[1])
    for ly in range(top - 7, top, 2):
        R.put(box(212, ly, 228, ly + 1) & (noise(121, .1, 2) > -.6), (90, 80, 70))
        R.put(box(235, ly, 252, ly + 1) & (noise(122, .1, 2) > -.6), (90, 80, 70))
    R.put(box(204, top, 258, top + 2), RED[1])   # its red cover
    # inkwell and quill
    R.shade(ell(190, top - 7, 200, top + 1), IRON, .5 - (XX - 190) * .04)
    R.put(line([(196, top - 6), (190, top - 22), (188, top - 26)], 1.3), (238, 232, 220))
    R.put(line([(193, top - 16), (189, top - 24)], 2), (214, 206, 190))
    # the three seals: Aster's red, the coast's blue, the gate's gold
    for i, col in enumerate((RED, BLUE, GOLD)):
        sx = 262 + i * 7
        R.shade(box(sx, top - 9, sx + 4, top), col, .7 - (XX - sx) * .1, outline=(30, 20, 14))
        R.shade(ell(sx - 1, top - 12, sx + 5, top - 7), BRASS, .7 - (YY - top + 12) * .08)
    # oil lamp: brass foot, glass chimney, a low flame
    R.shade(poly([(278, top), (290, top), (287, top - 4), (281, top - 4)]), BRASS, .6 - (XX - 278) * .03)
    R.shade(ell(279, top - 12, 289, top - 3), BRASS, .7 - (XX - 279) * .05)
    glass = poly([(280, top - 12), (288, top - 12), (287, top - 26), (281, top - 26)])
    R.c[glass] = R.c[glass] * .4 + np.array([255, 236, 190]) * .6
    R.put(ell(282.5, top - 21, 285.5, top - 15), (255, 214, 110))
    R.put(ell(283.4, top - 19, 284.6, top - 16), (255, 250, 220))
    # ladder-back chair, pushed in at the desk's end
    for (a, b) in [((164, 150), (166, FLOOR)), ((180, 150), (180, FLOOR))]:
        R.wood(line([a, b], 3), OAK_DARK, 130, base=.45)
    for ry in (154, 166):
        R.wood(box(164, ry, 182, ry + 3), OAK_DARK, 131, vertical=False, base=.55)
    R.wood(box(160, 192, 190, 198), OAK, 132, vertical=False, base=.6)
    R.wood(line([(162, 198), (160, FLOOR)], 3), OAK_DARK, 133, base=.4)

    # ── shelves of old crossing orders: a pigeonhole rack, bundles tied with string
    sx0, sx1 = 482, 556
    R.wood(box(sx0 - 4, 54, sx1 + 4, FLOOR), OAK_DARK, 140, base=.4)
    R.c[box(sx0, 58, sx1, FLOOR - 4)] *= .45
    rows = [(58, 92), (96, 130), (134, 168), (172, 206)]
    for (ra, rb) in rows:
        R.wood(box(sx0 - 4, rb, sx1 + 4, rb + 4), OAK, 141 + ra, vertical=False, base=.6)
        for cx in range(sx0, sx1, 25):
            R.wood(box(cx + 23, ra, cx + 25, rb), OAK_DARK, 142, base=.45, outline=None)
            # rolled orders lying in the cubby, tied with string, some sealed
            n = rnd.randint(3, 5)
            for k in range(n):
                oy = rb - 3 - k * 6 - (k > 2) * 1
                if oy - 5 < ra + 2:
                    break
                ox = cx + 1 + rnd.randint(0, 3)
                ln = rnd.randint(14, 20)
                roll = box(ox + 2, oy - 5, ox + ln, oy) | ell(ox, oy - 5, ox + 4, oy)
                R.shade(roll, PAPER, .72 - (YY - oy + 5) * .09 + rnd.uniform(-.1, .06), bevel=False, outline=(84, 66, 44))
                R.put(ell(ox + .8, oy - 4, ox + 3.2, oy - 1), PAPER[1])           # the rolled end
                R.put(ell(ox + 1.6, oy - 3.2, ox + 2.4, oy - 1.8), PAPER[0])
                R.put(box(ox + ln // 2, oy - 5, ox + ln // 2 + 1, oy), (150, 104, 60))   # string
                if rnd.random() < .45:
                    R.shade(ell(ox + ln - 5, oy - 4, ox + ln - 1, oy), (RED, BLUE, GOLD)[rnd.randrange(3)], .7 - (YY - oy + 4) * .1, bevel=False)
    # a ledger stack and the strongbox at the bottom
    for i, col in enumerate((RED, BLUE, OAK, GREEN)):
        R.shade(box(sx0 + 2, 222 - i * 5, sx0 + 30 - i * 2, 226 - i * 5), col, .5 + (YY % 2) * .05, outline=(30, 20, 14))
    R.shade(box(sx0 + 36, 208, sx1 - 2, 230), IRON, .45 + noise(143, 2, 2) * .08, outline=(14, 12, 12))
    R.shade(box(sx0 + 36, 208, sx1 - 2, 213), IRON, .62)
    R.shade(box(sx0 + 52, 216, sx0 + 58, 223), BRASS, .7)

    # ── a lantern hanging from the post by the window, and a striped toll pole
    R.put(line([(465, 40), (465, 56)], 1), IRON[1])
    R.shade(poly([(458, 56), (472, 56), (470, 76), (460, 76)]), IRON, .45, outline=(14, 12, 12))
    R.c[box(461, 60, 470, 74)] = np.array([210, 176, 110])
    R.put(ell(463.5, 63, 467.5, 71), (255, 220, 130))
    pole = line([(424, 110), (452, 232)], 6)
    stripes = ((XX * .25 + YY) // 12) % 2 == 0
    R.shade(pole & stripes, RED, .55 + (XX - 424) * -.01, bevel=False)
    R.shade(pole & ~stripes, PAPER, .6 + (XX - 424) * -.01, bevel=False)
    R.put(nd.binary_dilation(pole) & ~pole, (40, 24, 18))
    # a cask and a crate by the window wall, a sack of salt on top
    R.wood(box(318, 196, 350, FLOOR), OAK, 150, base=.5)
    for hy in (200, 228):
        R.shade(box(317, hy, 351, hy + 3), IRON, .5)
    R.put(ell(318, 192, 350, 200), OAK[1])
    R.wood(box(354, 206, 392, FLOOR), OAK, 151, vertical=False, base=.55)
    R.put(line([(354, 206), (392, FLOOR)], 2), OAK[1])
    sack = poly([(358, 206), (364, 192), (376, 188), (388, 194), (390, 206)])
    R.shade(sack, PAPER, .55 - (XX - 358) * .008 + noise(152, 1, 1) * .06, outline=(96, 80, 56))

    # ── floorboards: wide oak, each its own tone, worn pale on the path between the doors
    for i, y in enumerate(range(FLOOR, H, 13)):
        off = (i * 53) % 120
        for x in range(-off, W, 120 + (i % 3) * 30):
            m = box(x, y, x + 118 + (i % 3) * 30, y + 13)
            base = .5 + ((x * 7 + i * 13) % 9 - 4) * .03
            R.wood(m, OAK, 200 + i * 31 + x, vertical=False, base=base, bevel=False, outline=None)
            if x >= 0:
                R.put(box(x, y, x + 1, y + 13), OAK[0])
                R.put(box(x + 6, y + 5, x + 8, y + 7), OAK[0])
        R.put(box(0, y, W, y + 1), OAK[0])
    worn = box(0, FLOOR, W, H) & (np.abs(YY - 276) < 22 + noise(260, 6, 30) * 6)
    R.c[worn] = R.c[worn] * 1.08
    # rug under the desk: a woven red runner with a border
    rug = poly([(150, 244), (316, 244), (322, 262), (144, 262)])
    pat = (((XX // 4) + (YY // 3)) % 4 == 0) | (((XX // 4) - (YY // 3)) % 4 == 0)
    R.shade(rug, RED, .45 + pat * .25 + noise(261, 1, 1) * .05, bevel=False, outline=(50, 16, 14))
    R.put(rug & ~nd.binary_erosion(rug, iterations=2), GOLD[2])
    R.put(box(0, FLOOR, W, FLOOR + 2), (34, 22, 14))   # shadow line at the wall's foot

    # ── light: dim warm room, a shaft from the window, the lamp's pool, door glow
    light = .62 + np.zeros((H, W))
    shaft = poly([(wx0, wy1 + 9), (wx1, wy1 + 9), (wx1 + 90, H), (wx0 + 10, H)])
    soft = nd.gaussian_filter(shaft.astype(float), 6)
    light += soft * .42
    light += np.exp(-(((XX - wx0 - 55) / 70) ** 2 + ((YY - 60) / 50) ** 2)) * .3
    light += np.exp(-(((XX - 284) / 38) ** 2 + ((YY - top + 20) / 30) ** 2)) * .35
    light += np.exp(-(((XX - 465) / 22) ** 2 + ((YY - 68) / 22) ** 2)) * .22
    if door_open:
        light += np.exp(-(((XX - 601) / 50) ** 2 + ((YY - 200) / 70) ** 2)) * .4
    vign = 1 - .32 * (((XX - W / 2) / (W / 2)) ** 2) - .25 * np.clip((YY - 280) / 60, 0, 1) - .2 * np.clip((40 - YY) / 40, 0, 1)
    k = (light * vign)[..., None]
    warm = np.array([1.06, .98, .86])
    R.c = R.c * k * warm
    # dust in the light
    for _ in range(140):
        x, y = rnd.uniform(wx0, wx1 + 60), rnd.uniform(wy1 + 10, 300)
        if shaft[int(y), int(min(W - 1, x))]:
            R.c[int(y), int(x)] = np.minimum(255, R.c[int(y), int(x)] + 60)
    # cobwebs in the top corners
    for (cx, sgn) in ((14, 1), (W - 16, -1)):
        for k_ in range(5):
            a = math.radians(k_ * 22)
            R.put(line([(cx, 23), (cx + sgn * math.cos(a) * 26, 23 + math.sin(a) * 26)], .5), (196, 190, 176))
        for rr in (8, 14, 20):
            pts = [(cx + sgn * math.cos(math.radians(d)) * rr, 23 + math.sin(math.radians(d)) * rr) for d in range(0, 91, 15)]
            R.put(line(pts, .5), (180, 174, 160))
    return np.clip(R.c, 0, 255).astype(np.uint8)


def doorway():
    """The side doorway standing open: daylight, the reedbank, the door swung in."""
    x0, x1, y0, y1 = 566, 636, 104, FLOOR
    base = room(door_open=True)[y0:y1, x0:x1].astype(float)
    h, w = base.shape[:2]
    out = base.copy()
    yy, xx = np.mgrid[0:h, 0:w]
    ox0, ox1, oy0 = 6, 64, 6   # the opening inside the frame
    sky = np.array([156, 206, 238]) * (1 - yy / h * .3)[..., None] + np.array([20, 10, 0]) * (yy / h)[..., None]
    view = np.where((yy < 70)[..., None], sky, 0)
    # far bank and reeds, the river, the towpath outside
    bank = (yy >= 62 + 3 * np.sin(xx * .3)) & (yy < 82)
    view[bank] = np.array([104, 150, 70]) + (noise(300, 1, 1, h, w)[bank, None] * 14)
    river = (yy >= 82) & (yy < 104)
    view[river] = np.array([70, 130, 190]) + ((yy[river] % 5 == 0) * 40)[..., None]
    path = yy >= 104
    view[path] = np.array([196, 164, 112]) + noise(301, 1, 3, h, w)[path, None] * 12
    for rx in range(8, 60, 5):
        hgt = 10 + (rx * 7) % 9
        view[max(0, 82 - hgt):82, rx][:, :] = [86, 120, 52]
        view[max(0, 82 - hgt):max(0, 84 - hgt), rx] = [150, 112, 60]
    opening = (xx >= ox0) & (xx < ox1) & (yy >= oy0)
    out[opening] = view[opening]
    # the door swung inward against the jamb, seen edge-on in a narrow strip
    leaf = (xx >= ox1 - 12) & (xx < ox1) & (yy >= oy0 + (ox1 - xx) * .2)
    wood = np.array(OAK, float)
    t = .45 + noise(302, 12, .5, h, w) * .12 - (ox1 - xx) * .02
    idx = np.clip(np.round(t * 4), 0, 4).astype(int)
    out[leaf] = wood[idx][leaf]
    out[leaf & (xx == ox1 - 12)] = OAK[0]
    for hy in (24, 100):
        hinge = leaf & (yy >= hy) & (yy < hy + 4)
        out[hinge] = IRON[2]
    # a sunlit slab on the threshold
    out[(yy >= h - 3) & opening] = [236, 214, 160]
    return out.astype(np.uint8)


if __name__ == '__main__':
    img = Image.fromarray(room()).resize((W * 2, H * 2), Image.NEAREST)
    img.save(A + 'tollhouse.webp', 'WEBP', quality=90, method=6)
    print('wrote tollhouse', img.size)
    d = Image.fromarray(doorway()).resize((70 * 2, 132 * 2), Image.NEAREST)
    d.save(A + 'tollDoorOpen.webp', 'WEBP', quality=92, method=6)
    print('wrote tollDoorOpen', d.size)
