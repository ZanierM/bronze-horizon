"""Shaded pixel sprites for the Vale: the cart horse and the flour wagon.

Shapes are drawn as smooth outlines at 4x, reduced to the sprite's 2-pixel art
grid, then lit as rounded volumes (a depth map from each part's distance field,
light from the upper left) with a five-tone ramp, ordered dithering on the
transitions, a coloured outline and a rim light, to sit with the painted art.
Run from the repository root:  python3 tools/paint_shaded.py
"""
import math
import random
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

A = 'assets/'
SS = 4                      # supersampling for the outlines
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
LIGHT = np.array([-.55, -.7, .45])
LIGHT = LIGHT / np.linalg.norm(LIGHT)


def spline(pts, n=10, closed=True):
    """Catmull-Rom through the points (grid units)."""
    P = list(pts)
    if closed:
        P = [P[-1]] + P + [P[0], P[1]]
    else:
        P = [P[0]] + P + [P[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = (np.array(P[j], float) for j in (i - 1, i, i + 1, i + 2))
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(tuple(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)))
    return out


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.rgb = np.zeros((h, w, 3), np.int32)
        self.a = np.zeros((h, w), bool)
        self.part = np.zeros((h, w), np.int32)   # which part owns each cell (for outlines between parts)
        self.n = 0

    def mask(self, draw):
        """Rasterise draw(ImageDraw, scale) at 4x and reduce to the grid."""
        im = Image.new('L', (self.w * SS, self.h * SS), 0)
        draw(ImageDraw.Draw(im), SS)
        m = np.array(im.resize((self.w, self.h), Image.BOX)) > 110
        return m

    def poly(self, pts, smooth=True):
        P = spline(pts) if smooth else pts
        return self.mask(lambda d, s: d.polygon([(x * s, y * s) for x, y in P], fill=255))

    def stroke(self, pts, width, smooth=True):
        P = spline(pts, closed=False) if smooth else pts
        return self.mask(lambda d, s: d.line([(x * s, y * s) for x, y in P], fill=255, width=int(width * s), joint='curve'))

    def ellipse(self, box):
        x0, y0, x1, y1 = box
        return self.mask(lambda d, s: d.ellipse([x0 * s, y0 * s, x1 * s, y1 * s], fill=255))

    def paint(self, m, ramp, bulge=1.0, tilt=(0, 0), bias=0., texture=None, outline=True):
        """Light a part as a rounded volume and lay it over what is there."""
        if not m.any():
            return m
        d = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]
        depth = np.sqrt(d / max(1., d.max())) * bulge
        gy, gx = np.gradient(depth)
        nx, ny = -gx * 3 + tilt[0], -gy * 3 + tilt[1]
        nz = np.ones_like(nx)
        ln = np.sqrt(nx * nx + ny * ny + nz * nz)
        lit = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / ln
        t = (lit - .25) / .75 + bias
        if texture is not None:
            t = t + texture
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        t = t + BAYER[yy % 4, xx % 4] * (.55 / (len(ramp) - 1))
        idx = np.clip(np.round(t * (len(ramp) - 1)), 0, len(ramp) - 1).astype(int)
        cols = np.array(ramp)[idx]
        if outline:
            edge = m & ~nd.binary_erosion(m, border_value=0)
            # a dark line of the part's own colour; on the lit upper-left side it softens
            up_left = np.roll(~m, 1, 0) | np.roll(~m, 1, 1)
            cols[edge] = np.array(ramp[0]) * .7
            cols[edge & up_left & ~(np.roll(~m, -1, 0) | np.roll(~m, -1, 1))] = np.array(ramp[0])
        self.n += 1
        self.rgb[m] = cols[m]
        self.a |= m
        self.part[m] = self.n
        return m

    def put(self, m, colour):
        self.rgb[m] = colour
        self.a |= m

    def finish(self, outline=(30, 18, 14)):
        """Dark silhouette line all round, then double each cell to the 2-pixel grid."""
        grown = nd.binary_dilation(self.a)
        ring = grown & ~self.a
        rgb = self.rgb.copy()
        rgb[ring] = outline
        alpha = (grown * 255).astype(np.uint8)
        img = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])
        img = img.repeat(2, 0).repeat(2, 1)
        return Image.fromarray(img, 'RGBA')


def noise(h, w, seed, scale=1.0, streak=(1, 1)):
    r = np.random.default_rng(seed)
    n = r.normal(0, 1, (h, w))
    n = nd.gaussian_filter(n, streak)
    return n / (n.std() + 1e-6) * scale


# ───────── the cart horse ─────────
COAT = [(54, 24, 16), (96, 44, 24), (140, 70, 36), (182, 102, 56), (220, 146, 88)]
COAT_FAR = [(40, 18, 14), (70, 32, 20), (104, 52, 28), (138, 76, 42), (170, 104, 62)]
MANE = [(28, 16, 14), (52, 30, 22), (80, 48, 32), (112, 72, 48), (146, 100, 70)]
SOCK = [(150, 138, 118), (196, 184, 160), (226, 216, 194), (242, 236, 220), (252, 250, 240)]
HOOF = [(30, 24, 22), (52, 42, 38), (78, 64, 56), (104, 88, 76), (130, 112, 96)]
LEATHER = [(34, 20, 14), (62, 36, 22), (94, 58, 34), (128, 84, 50), (160, 112, 70)]
BRASS = [(96, 62, 20), (150, 104, 34), (204, 156, 60), (236, 200, 108), (252, 236, 170)]


def leg(c, top, knee, fet, hoof_x, ramp, far=False, hind=False):
    """A leg from the body down to the hoof, with a feathered fetlock."""
    x0, y0 = top
    kx, ky = knee
    fx, fy = fet
    w = 4.4 if hind else 4.0
    pts = [(x0 - w, y0 - 4), (x0 + w, y0 - 4), (kx + w * .62, ky), (fx + 1.9, fy), (fx + 2.2, fy + 3),
           (fx - 2.2, fy + 3), (fx - 1.9, fy), (kx - w * .62, ky)]
    if hind:   # the gaskin bulges behind, the hock is a sharp angle
        pts = [(x0 - w - 1, y0 - 6), (x0 + w + 2, y0 - 6), (x0 + w + 2.5, y0 + 4), (kx + 2.6, ky),
               (fx + 1.9, fy), (fx + 2.2, fy + 3), (fx - 2.2, fy + 3), (fx - 1.9, fy), (kx - 2.2, ky - 1), (x0 - w + 1, y0 + 6)]
    c.paint(c.poly(pts), ramp, bulge=.8, bias=-.12 if far else 0, texture=noise(c.h, c.w, 3, .05))
    sock = c.poly([(fx - 2.6, fy - 3), (fx + 2.6, fy - 3), (fx + 3.6, fy + 4), (fx - 3.6, fy + 4)])
    c.paint(sock, SOCK if not far else SOCK[:1] + SOCK[:4], bulge=.6, texture=noise(c.h, c.w, 9, .18, (2, .4)))
    hoof = c.poly([(hoof_x - 3.2, fy + 3), (hoof_x + 3.4, fy + 3), (hoof_x + 3.9, fy + 7), (hoof_x - 3.8, fy + 7)], smooth=False)
    c.paint(hoof, HOOF, bulge=.5)


def horse():
    c = Canvas(96, 74)
    g = 70  # ground line (hoof soles)
    # far legs first, in shade
    leg(c, (38, 46), (39.5, 56), (40, 63), 40, COAT_FAR, far=True)
    leg(c, (68, 44), (68, 56), (66, 63), 66, COAT_FAR, far=True, hind=True)
    # tail, behind the rump
    tail = c.poly([(80, 27), (85, 29), (89, 40), (90, 52), (87, 61), (84, 63), (83, 54), (81, 42), (77, 33)])
    c.paint(tail, MANE, bulge=.7, texture=noise(c.h, c.w, 11, .35, (3, .3)))
    # barrel: withers, a dipping back, the croup and a deep belly
    body = c.poly([(30, 22), (40, 20), (52, 23), (64, 21), (74, 21), (81, 26), (83, 35), (80, 44), (72, 48),
                   (58, 50), (44, 50), (32, 47), (25, 40), (24, 30)])
    c.paint(body, COAT, bulge=1.1, texture=noise(c.h, c.w, 5, .06, (1.5, 3)))
    # muscle lines: shoulder and stifle
    # neck and head
    neck = c.poly([(36, 22), (30, 13), (22, 6), (16, 5), (13, 9), (14, 16), (19, 26), (25, 38), (32, 36)])
    c.paint(neck, COAT, bulge=1.0, texture=noise(c.h, c.w, 6, .05, (2, 2)))
    head = c.poly([(17, 4), (20, 7), (18, 12), (13, 20), (9, 26), (5, 28), (2, 27), (1, 23), (4, 18), (9, 10), (12, 5)])
    c.paint(head, COAT, bulge=.9, tilt=(.2, -.1))
    jaw = c.ellipse([11, 11, 19, 20])
    c.paint(jaw & ~neck, COAT, bulge=.7)
    # muzzle, nostril, eye, blaze
    muzzle = c.ellipse([0, 21, 7, 29]) & head
    c.paint(muzzle, [(50, 30, 26), (84, 56, 48), (118, 84, 72), (150, 112, 96), (180, 144, 124)], bulge=.6)
    c.put(c.ellipse([1.5, 22.5, 3.5, 24.5]), (24, 14, 12))
    blaze = c.stroke([(14, 7), (10, 14), (6, 21), (4, 24)], 1.6) & head
    c.put(blaze, (238, 230, 212))
    c.put(c.ellipse([12.5, 10, 15.5, 12.5]), (20, 12, 10))
    c.put(c.ellipse([13.6, 10.3, 14.6, 11.2]), (250, 244, 230))
    ear = c.poly([(15, 6), (16, 0), (19, 5)], smooth=False)
    c.paint(ear, COAT, bulge=.5)
    ear2 = c.poly([(18, 6), (20, 1), (21, 6)], smooth=False)
    c.paint(ear2, COAT_FAR, bulge=.5)
    # near legs, in front
    leg(c, (30, 44), (28, 56), (26.5, 63), 26.5, COAT)
    leg(c, (76, 42), (79, 55), (77, 63), 77, COAT, hind=True)
    # mane along the crest, falling over the near side, and a forelock
    mane = c.poly([(13, 4), (18, 3), (24, 6), (31, 11), (37, 18), (39, 22), (35, 24), (31, 19), (25, 14), (19, 10), (14, 8)])
    c.paint(mane, MANE, bulge=.8, texture=noise(c.h, c.w, 12, .4, (.4, 2.5)))
    fore = c.poly([(13, 5), (16, 5), (14, 11), (12, 10)], smooth=False)
    c.paint(fore, MANE, bulge=.5)
    # bridle: cheek strap, noseband, browband
    for pts in ([(15, 7), (12, 14), (9, 21)], [(3, 20), (6, 23), (10, 21)], [(13, 6), (18, 8)]):
        c.put(c.stroke(pts, 1.1), LEATHER[1])
    c.put(c.ellipse([8.4, 19.6, 10.6, 21.8]), BRASS[3])
    # the padded collar and brass hames, and the trace strap torn and trailing
    collar = c.poly([(31, 15), (36, 17), (38, 26), (35, 38), (29, 44), (24, 42), (28, 34), (30, 24)])
    c.paint(collar, LEATHER, bulge=1.2, texture=noise(c.h, c.w, 21, .1))
    hame = c.stroke([(32, 16), (35, 24), (33, 34), (28, 42)], 1.4)
    c.paint(hame, BRASS, bulge=.6)
    c.put(c.ellipse([34.2, 27, 37, 29.6]), BRASS[4])
    trace = c.stroke([(36, 30), (46, 32), (56, 33), (62, 37), (64, 43)], 1.5)
    c.paint(trace, LEATHER, bulge=.4, outline=False)
    frayed = c.stroke([(64, 43), (63.5, 46)], 1) | c.stroke([(64, 43), (66, 45.5)], 1)
    c.put(frayed, LEATHER[3])
    belly_band = c.stroke([(44, 24), (45, 36), (44, 49)], 1.6) & body
    c.paint(belly_band, LEATHER, bulge=.4, outline=False)
    c.put(c.ellipse([43.3, 33.5, 46, 36.2]), BRASS[2])
    return c.finish()


# ───────── the flour wagon ─────────
WOOD = [(52, 30, 18), (88, 54, 30), (124, 82, 46), (160, 114, 66), (192, 148, 94)]
WOOD_DARK = [(36, 22, 14), (62, 38, 22), (90, 58, 34), (118, 80, 48), (146, 104, 64)]
SACK = [(130, 112, 84), (176, 158, 124), (212, 198, 164), (236, 226, 198), (250, 246, 232)]
IRON = [(28, 28, 32), (50, 50, 56), (78, 78, 84), (108, 108, 112), (140, 140, 142)]


def wheel(c, cx, cy, r, near=True):
    ramp = WOOD if near else WOOD_DARK
    rim = c.ellipse([cx - r, cy - r, cx + r, cy + r]) & ~c.ellipse([cx - r + 2.2, cy - r + 2.2, cx + r - 2.2, cy + r - 2.2])
    tyre = c.ellipse([cx - r - .9, cy - r - .9, cx + r + .9, cy + r + .9]) & ~c.ellipse([cx - r + .4, cy - r + .4, cx + r - .4, cy + r - .4])
    spokes = np.zeros((c.h, c.w), bool)
    for k in range(8):
        a = math.radians(k * 45 + 10)
        spokes |= c.stroke([(cx, cy), (cx + math.cos(a) * (r - 1.5), cy + math.sin(a) * (r - 1.5))], 1.6, smooth=False)
    c.paint(spokes, ramp, bulge=.3, outline=False)
    c.paint(rim, ramp, bulge=.5)
    c.paint(tyre, IRON, bulge=.4, outline=False)
    hub = c.ellipse([cx - 2.6, cy - 2.6, cx + 2.6, cy + 2.6])
    c.paint(hub, ramp, bulge=1)
    c.put(c.ellipse([cx - 1, cy - 1, cx + 1, cy + 1]), IRON[1])


def wagon():
    c = Canvas(112, 72)
    rnd = random.Random(4)
    # far wheels peek out under the bed
    wheel(c, 33, 52, 12, near=False)
    wheel(c, 86, 52, 12, near=False)
    # sacks: a heap of flour, tied at the neck, one slumped over the side
    sacks = [(24, 16, 42, 34), (39, 12, 57, 32), (54, 14, 72, 33), (69, 16, 87, 34), (31, 5, 49, 23), (48, 3, 66, 21), (63, 6, 81, 24), (83, 20, 97, 33)]
    for i, (x0, y0, x1, y1) in enumerate(sacks):
        m = c.poly([(x0 + 2, y0 + 3), ((x0 + x1) / 2, y0), (x1 - 2, y0 + 3), (x1, (y0 + y1) / 2 + 2), (x1 - 2, y1), (x0 + 2, y1), (x0, (y0 + y1) / 2 + 2)])
        c.paint(m, SACK, bulge=1.1, texture=noise(c.h, c.w, 30 + i, .07, (1, 1)))
        # stitched seam and tie
        c.put(c.stroke([((x0 + x1) / 2 - 3, y0 + 2), ((x0 + x1) / 2 + 3, y0 + 2)], 1, smooth=False) & m, SACK[1])
        c.put(c.ellipse([(x0 + x1) / 2 - 1, y0 - .5, (x0 + x1) / 2 + 1, y0 + 1.5]), (150, 110, 60))
    # flour dust on the bed
    # bed: side planks with grain, iron corner straps, stakes
    bed = c.poly([(14, 30), (100, 30), (100, 46), (14, 46)], smooth=False)
    grain = noise(c.h, c.w, 40, .12, (.3, 6))
    c.paint(bed, WOOD, bulge=.35, texture=grain)
    for y in (34.8, 40.4):
        c.put(c.stroke([(15, y), (99, y)], .9, smooth=False), WOOD[1])
    for x in (15, 40, 66, 92):
        st = c.poly([(x, 26), (x + 4, 26), (x + 4, 47), (x, 47)], smooth=False)
        c.paint(st, WOOD_DARK, bulge=.5, texture=grain)
        c.put(c.ellipse([x + 1.2, 31, x + 2.8, 32.6]), IRON[3])
        c.put(c.ellipse([x + 1.2, 42, x + 2.8, 43.6]), IRON[3])
    for x in (20, 97):
        c.paint(c.poly([(x - 3, 31), (x + 1, 31), (x + 1, 45), (x - 3, 45)], smooth=False), IRON, bulge=.4)
    # undercarriage beam
    c.paint(c.poly([(18, 46), (96, 46), (96, 49), (18, 49)], smooth=False), WOOD_DARK, bulge=.3)
    # shafts resting on the grass where the horse was unhitched
    for (y0, x1, ramp) in ((41, 4, WOOD_DARK), (38, 1, WOOD)):
        c.paint(c.stroke([(16, y0), (x1, 66)], 2.4, smooth=False), ramp, bulge=.5, texture=grain)
    c.put(c.ellipse([1, 62, 5, 66]), IRON[3])
    # near wheels
    wheel(c, 30, 54, 13)
    wheel(c, 84, 54, 13)
    # a split sack has spilled a little flour over the tail-board
    for _ in range(18):
        x, y = rnd.uniform(16, 98), rnd.uniform(29, 31)
        c.put(c.ellipse([x, y, x + 1.2, y + 1]), SACK[4])
    return c.finish()


# ───────── the tollhouse's side door, seen from the reedbank ─────────
ARCH_STONE = [(62, 56, 52), (98, 90, 82), (134, 124, 110), (168, 158, 140), (198, 190, 172)]


def river_door(open_=False):
    c = Canvas(32, 44)
    arch = c.poly([(1, 44), (1, 12), (4, 4), (10, 0.5), (16, 0), (22, 0.5), (28, 4), (31, 12), (31, 44)])
    hole = c.poly([(5, 44), (5, 13), (7, 7), (12, 4), (16, 3.6), (20, 4), (25, 7), (27, 13), (27, 44)])
    stones = noise(c.h, c.w, 61, .25, (.8, .8))
    c.paint(arch & ~hole, ARCH_STONE, bulge=.5, texture=stones)
    # mortar joints between the voussoirs
    for k in range(9):
        a = math.radians(180 + k * 22.5)
        c.put(c.stroke([(16 + math.cos(a) * 12, 14 + math.sin(a) * 11), (16 + math.cos(a) * 16, 14 + math.sin(a) * 14.5)], .7, smooth=False) & arch & ~hole, ARCH_STONE[0])
    for y in (20, 28, 36):
        c.put(c.stroke([(1, y), (5, y)], .7, smooth=False) | c.stroke([(27, y), (31, y)], .7, smooth=False), ARCH_STONE[0])
    if open_:
        # the dark room beyond, a warm lamp, floorboards catching the light, the door swung in
        yy, xx = np.mgrid[0:c.h, 0:c.w]
        glow = np.exp(-(((xx - 14) / 9) ** 2 + ((yy - 24) / 12) ** 2))
        room = np.stack([22 + glow * 120, 16 + glow * 84, 12 + glow * 46], -1)
        c.rgb[hole] = room[hole]
        c.a |= hole
        floor = hole & (yy >= 37)
        c.rgb[floor] = np.array([120, 82, 48]) * (.6 + glow[floor, None] * .6)
        c.put(floor & (yy % 3 == 0), (70, 46, 28))
        leaf = c.poly([(20, 44), (20, 8), (26.5, 11), (26.5, 44)], smooth=False) & hole
        c.paint(leaf, WOOD, bulge=.4, texture=noise(c.h, c.w, 62, .14, (6, .3)))
        c.put(c.stroke([(20.5, 16), (26, 17)], 1, smooth=False) | c.stroke([(20.5, 36), (26, 37)], 1, smooth=False), IRON[1])
    else:
        grain = noise(c.h, c.w, 63, .14, (6, .3))
        c.paint(hole, WOOD, bulge=.3, texture=grain)
        for x in (10, 16, 22):
            c.put(c.stroke([(x, 4), (x, 44)], .7, smooth=False) & hole, WOOD[0])
        for y in (15, 35):
            strap = c.poly([(5, y), (22, y), (24, y + 1.2), (22, y + 2.4), (5, y + 2.4)], smooth=False)
            c.paint(strap, IRON, bulge=.4)
        c.put(c.ellipse([21, 24, 25, 28]) & ~c.ellipse([22.2, 25.2, 23.8, 26.8]), BRASS[2])
        c.put(c.ellipse([22, 21.5, 24, 23.5]), IRON[1])
    # step
    c.paint(c.poly([(0, 41.5), (32, 41.5), (32, 44), (0, 44)], smooth=False), ARCH_STONE, bulge=.4, texture=stones)
    return c.finish()


if __name__ == '__main__':
    river_door().save(A + 'riverDoorShut.webp', 'WEBP', lossless=True, method=6)
    river_door(True).save(A + 'riverDoorOpen.webp', 'WEBP', lossless=True, method=6)
    for name, fn in (('horse', horse), ('wagon', wagon)):
        img = fn()
        img.save(A + name + '.webp', 'WEBP', lossless=True, method=6)
        print('wrote', name, img.size)
