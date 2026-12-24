#!/usr/bin/env python3
"""Builds assets/props.webp, assets/chests.webp and prop-sprites.js from the game's own painted art.

Every small prop is cut from, or assembled out of, the painted backgrounds and sprites, so its pixels, outline,
light and colours match the scenes. Run from the repo root: python3 tools/art/build-props.py [preview.png]
Needs Pillow and numpy. Coordinates are pixels in the source pictures.
"""
import sys, math, json
import numpy as np
from PIL import Image, ImageDraw
INK = (30, 20, 16, 255)
cache = {}
def src(name):
    if name not in cache: cache[name] = Image.open('assets/' + name).convert('RGBA')
    return cache[name]
def hard(im, t=110):
    a = np.array(im); a[..., 3] = np.where(a[..., 3] >= t, 255, 0); a[a[..., 3] == 0] = 0
    return Image.fromarray(a)
def trim(im):
    b = im.getchannel('A').getbbox(); return im.crop(b) if b else im
def cut(name, pts, key=None, keep=True):
    """Cut a polygon (or a box given as four numbers). key(r,g,b) -> True for pixels to keep."""
    if not isinstance(pts[0], (tuple, list)):
        x0, y0, x1, y1 = pts; pts = [(x0, y0), (x1 - 1, y0), (x1 - 1, y1 - 1), (x0, y1 - 1)]
    im = src(name); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    a = np.array(im); a[..., 3] = np.minimum(a[..., 3], np.array(m))
    if key:
        r, g, b = (a[..., i].astype(int) for i in range(3)); a[..., 3] = np.where(key(r, g, b), a[..., 3], 0)
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    im = Image.fromarray(a).crop((min(xs), min(ys), max(xs) + 1, max(ys) + 1))
    return trim(im) if keep else im
def size(im, w=None, h=None):
    if w is None: w = round(im.width * h / im.height)
    if h is None: h = round(im.height * w / im.width)
    a = np.array(im).astype(float); a[..., :3] *= a[..., 3:] / 255          # premultiply, so edges stay clean
    ch = [Image.fromarray(a[..., i].astype('float32'), 'F').resize((max(1, w), max(1, h)), Image.LANCZOS) for i in range(4)]
    o = np.stack([np.array(c) for c in ch], -1); al = np.clip(o[..., 3:], 1, 255); o[..., :3] = o[..., :3] * 255 / al
    return hard(Image.fromarray(np.clip(o, 0, 255).astype('uint8')))
def turn(im, deg):
    big = im.resize((im.width * 4, im.height * 4), 0).rotate(deg, Image.BICUBIC, expand=True)
    return trim(size(big, w=round(big.width / 4)))
def outline(im, n=1, c=INK):
    p = Image.new('RGBA', (im.width + 2 * n, im.height + 2 * n)); p.paste(im, (n, n))
    a = np.array(p); m = a[..., 3] > 0; d = m.copy()
    for _ in range(n):
        e = d.copy(); e[1:] |= d[:-1]; e[:-1] |= d[1:]; e[:, 1:] |= d[:, :-1]; e[:, :-1] |= d[:, 1:]; d = e
    a[d & ~m] = c; return Image.fromarray(a)
def mirror(im): return im.transpose(Image.FLIP_LEFT_RIGHT)
def hsv(im, fn):
    a = np.array(im); h = np.array(im.convert('RGB').convert('HSV')).astype(float); H, Sa, V = h[..., 0], h[..., 1], h[..., 2]
    H, Sa, V = fn(H.copy(), Sa.copy(), V.copy()); q = np.stack([H % 256, np.clip(Sa, 0, 255), np.clip(V, 0, 255)], -1).astype('uint8')
    a[..., :3] = np.array(Image.fromarray(q, 'HSV').convert('RGB')); return Image.fromarray(a)
def dye(im, lo, hi, hue, sat=1, val=1, floor=60):
    """Move the hues lo..hi (0..255) that are saturated above floor to one hue."""
    def f(H, Sa, V):
        m = (H >= lo) & (H <= hi) & (Sa > floor); H[m] = hue; Sa[m] *= sat; V[m] *= val; return H, Sa, V
    return hsv(im, f)
class Sheet:
    def __init__(s, w, h): s.im = Image.new('RGBA', (w, h))
    def put(s, im, x, y):
        c = Image.new('RGBA', s.im.size); c.paste(im, (round(x), round(y))); s.im = Image.alpha_composite(s.im, c); return s
    def mid(s, im, x, y): return s.put(im, x - im.width / 2, y - im.height / 2)
    def foot(s, im, x, y): return s.put(im, x - im.width / 2, y - im.height)

# ---- shared materials
_post = cut('glasswind/gYard.webp', (442, 195, 474, 400))
def timber(length, thick, deg=0):
    """A squared oak beam of any length. deg=0 stands upright; 90 lies flat with its light side up."""
    w = _post.width; seg = _post.crop((0, 0, w, min(_post.height, round(length * w / thick)))); need = round(length * w / thick)
    o = Image.new('RGBA', (w, need)); y = 0; flip = False
    while y < need:
        s = _post.transpose(Image.FLIP_TOP_BOTTOM) if flip else _post; o.paste(s, (0, y)); y += s.height; flip = not flip
    o = size(o, w=thick, h=length); d = ImageDraw.Draw(o); d.line((0, 0, thick, 0), fill=INK); d.line((0, length - 1, thick, length - 1), fill=INK)
    if deg == 90: return o.rotate(90, expand=True)
    return turn(o, deg) if deg else o
plate = cut('glasswind/gScale.webp', (727, 98, 781, 153))
band = cut('glasswind/gScale.webp', (717, 453, 789, 491))
foot = cut('glasswind/gScale.webp', [(724, 453), (782, 453), (788, 460), (788, 488), (795, 492), (797, 545), (804, 550), (804, 590), (706, 590), (706, 550), (712, 543), (712, 492), (718, 488), (718, 460)])
knob = cut('glasswind/gCut.webp', [(1812, 183), (1826, 183), (1835, 193), (1835, 207), (1830, 215), (1838, 217), (1838, 231), (1804, 231), (1804, 217), (1809, 215), (1804, 207), (1804, 193)])
lantern = cut('glasswind/gYard.webp', [(515, 190), (521, 196), (521, 205), (537, 218), (537, 230), (530, 234), (529, 256), (533, 258), (533, 264), (523, 266), (517, 274), (511, 266), (498, 264), (492, 258), (497, 254), (495, 232), (487, 228), (487, 220), (500, 208), (508, 202), (507, 195)],
              key=lambda r, g, b: ~((b > r + 12) & (b > 95)))
def cloudless(r, g, b): return ~((r + g + b > 470) & (b > 105)) & ~((b > r) & (b > 90))
chain = cut('glasswind/gScale.webp', (609, 250, 631, 404), key=cloudless)
slope = cut('glasswind/gScale.webp', [(634, 236), (648, 236), (724, 404), (706, 404)], key=cloudless)
swag = cut('frost/below.webp', [(846, 44), (862, 38), (890, 56), (930, 56), (958, 38), (974, 44), (962, 66), (930, 80), (888, 80), (860, 66)], key=lambda r, g, b: r > b - 6)
snowbeam = cut('frost/below.webp', (1392, 296, 1520, 317))
snowpost = cut('frost/span.webp', (995, 346, 1018, 398))
hoop = cut('glasswind/gCut.webp', [(1804, 230), (1826, 230), (1827, 268), (1804, 270)])
medal = cut('glasswind/gScale.webp', [(420 + 59 * math.cos(t / 24 * math.pi), 181 + 58 * math.sin(t / 24 * math.pi)) for t in range(48)])
crate = cut('glasswind/gCut.webp', (1580, 498, 1688, 570))
box = src('saltmere/cargo-crate.webp')
rope = src('saltmere/boat-rope.webp')
sack = cut('glasswind/gCut.webp', [(1822, 494), (1854, 494), (1856, 503), (1848, 512), (1858, 528), (1866, 552), (1862, 570), (1850, 574), (1816, 574), (1804, 566), (1804, 546), (1814, 526), (1826, 512)])
obj = lambda c, r, b=None: trim(hard(src('field20/objects.webp').crop((c * 192, r * 192, c * 192 + 192, r * 192 + 192))))
find = lambda c, r: trim(hard(src('field20/finds.webp').crop((c * 192, r * 192, c * 192 + 192, r * 192 + 192))))
bench = cut('drowned/gallery.webp', [(484, 347), (600, 347), (607, 356), (607, 366), (601, 368), (603, 396), (585, 396), (587, 384), (505, 384), (503, 396), (486, 396), (489, 368), (482, 366), (482, 354)], key=lambda r, g, b: ~((g > r - 4) & (g > 28)))
flagcloth = cut('glasswind/gCut.webp', [(174, 470), (332, 470), (258, 551), (250, 551)])
linen = cut('saltmere/village.webp', [(708, 157), (740, 164), (740, 209), (706, 204)])
bluelinen = cut('saltmere/village.webp', [(761, 171), (791, 173), (792, 215), (758, 212)])
SUN, MOON = 'sun', 'moon'
def sign(kind, d, lit=True):
    m = medal.copy(); w = m.width; c = w / 2; dr = ImageDraw.Draw(m); R = w * .36
    dr.ellipse((c - R, c - R, c + R, c + R), fill=(18, 78, 88, 255)); dr.arc((c - R, c - R, c + R, c + R), 150, 320, fill=(10, 45, 58, 255), width=5)
    g, hi, lo = ((247, 190, 73, 255), (255, 241, 178, 255), (178, 98, 30, 255)) if lit else ((150, 104, 62, 255), (190, 142, 92, 255), (96, 60, 44, 255))
    if kind == SUN:
        for i in range(8):
            t = i * math.pi / 4; p = lambda r, da: (c + r * math.cos(t + da), c + r * math.sin(t + da))
            dr.polygon([p(R * .5, -.32), p(R * .94, 0), p(R * .5, .32)], fill=g)
        q = R * .5; dr.ellipse((c - q, c - q, c + q, c + q), fill=lo); q -= 3; dr.ellipse((c - q, c - q, c + q, c + q), fill=g); dr.ellipse((c - q * .7, c - q * .8, c + q * .3, c + q * .2), fill=hi)
    else:
        a = np.array(m); yy, xx = np.mgrid[:m.height, :w]; q = R * .82
        ins = (xx - c) ** 2 + (yy - c) ** 2 < q * q; out = (xx - c - q * .5) ** 2 + (yy - c + q * .22) ** 2 > (q * .85) ** 2
        edge = (xx - c) ** 2 + (yy - c) ** 2 > (q * .8) ** 2; a[ins & out] = g; a[ins & out & edge & (xx < c)] = hi; a[ins & out & (yy > c + q * .45)] = lo; m = Image.fromarray(a)
    return size(m, w=d)
P = {}

# ---- Glasswind Steppe
wheel = src('drowned/governor.webp')
wheel = hsv(hard(wheel), lambda H, Sa, V: (np.where(H > 55, 122, 27), np.where(H > 55, Sa * 1.9 + 30, Sa * 1.5 + 45), V * 1.12))
s = Sheet(114, 118); mount = hard(src('saltmere/sluice-mount.webp')); top = mount.crop((0, 0, 108, 40)); low = mount.crop((0, 40, 108, 71))
mid = Image.new('RGBA', (108, 36))
for i in range(4): mid.paste(mount.crop((21, 40, 39, 49)), (21, i * 9)); mid.paste(mount.crop((69, 40, 87, 49)), (69, i * 9))
s.put(top, 3, 11).put(mid, 3, 51).put(low, 3, 87); P['reel'] = s.im
P['reel-wheel'] = wheel
P['reel-tooth'] = size(plate, w=26)
s = Sheet(100, 214); s.foot(size(foot, w=74), 50, 214); body = timber(150, 34); s.foot(body, 50, 124 + 32)
s.foot(size(foot, w=74), 50, 214); s.foot(knob, 50, 44); s.mid(size(band, w=44), 50, 58); s.mid(size(band, w=44), 50, 130)
coil = trim(hard(src('field20/objects.webp').crop((424, 664, 520, 728)))); s.mid(size(coil, w=46), 50, 92); P['post'] = s.im
sock = cut('glasswind/gTor.webp', [(203, 100), (209, 92), (226, 88), (246, 90), (330, 126), (362, 134), (384, 146), (396, 162), (394, 178), (384, 181), (366, 176), (330, 170), (298, 168), (262, 154), (220, 152), (209, 146), (203, 130)])
a = np.array(sock); m = np.pad(a[..., 3] > 0, 1)   # take off the rim, where the sunset shows, and draw the outline again
for _ in range(4): m[1:-1, 1:-1] = (m[1:-1, 1:-1] & m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:])
a[~m[1:-1, 1:-1]] = 0; P['sock'] = sock = outline(trim(Image.fromarray(a)), 2)
s = Sheet(150, 330); s.foot(size(foot, w=66), 60, 330); s.foot(timber(260, 24), 60, 278); s.foot(size(foot, w=66), 60, 330); s.foot(size(knob, w=30), 60, 40)
arm = cut('glasswind/gTor.webp', [(150, 72), (190, 72), (190, 70), (203, 70), (203, 86), (192, 86), (150, 82)]); s.put(arm, 68, 50); s.mid(size(plate, w=30), 60, 58)
P['sock-pole'] = s.im

# ---- Frostbell: the Long Span and the lift
hut = Sheet(236, 322)
body = cut('frost/post.webp', [(240, 470), (440, 470), (440, 500), (447, 520), (447, 566), (428, 580), (428, 610), (437, 614), (437, 700), (225, 700), (225, 640), (234, 612), (262, 604), (262, 570), (259, 520), (240, 500)])
hut.put(body, 225 - 234, 470 - 380)
half = cut('frost/post.webp', [(352, 383), (366, 385), (378, 402), (398, 412), (420, 440), (446, 462), (464, 474), (462, 492), (452, 500), (440, 498), (352, 418)], keep=False)
gable = cut('frost/post.webp', [(352, 405), (440, 482), (440, 498), (352, 498)], keep=False)
rh = Image.new('RGBA', (118, 120)); rh.paste(gable, (0, 22), gable); rh.alpha_composite(half)
hut.put(rh, 118, 2); hut.put(mirror(rh), 0, 2)
P['hut'] = hut.im
W = 970; s = Sheet(W, 84)
for i in range(8): s.put(size(swag, w=119, h=28), 22 + i * 115.6, 12)
for i in range(9): s.foot(snowpost, 22 + i * 115.6, 58)
b = Image.new('RGBA', (W, 24)); x = 0; f = False; sb = size(snowbeam, h=24)
while x < W: b.paste(mirror(sb) if f else sb, (x, 0)); x += sb.width; f = not f
s.put(b, 0, 52); d = ImageDraw.Draw(s.im); d.line((0, 52, 0, 75), fill=INK); d.line((W - 1, 52, W - 1, 75), fill=INK)
for i in range(9): s.mid(size(plate, w=24), 22 + i * 115.6, 64)
P['deck'] = s.im
s = Sheet(124, 114); br = timber(66, 13)
s.put(turn(br, 45), 5, -5); s.put(turn(br, -45), 124 - 5 - turn(br, -45).width, -5)
s.foot(timber(100, 24), 62, 100); s.foot(size(foot, w=44), 62, 114); s.foot(size(band, w=36), 62, 62); s.foot(size(band, w=36), 62, 16); P['support'] = s.im
def ladder(kind):
    s = Sheet(102, 222)
    for y in range(62, 214, 21): s.put(timber(58, 11, 90), 22, y)
    for x in (18, 70):
        s.put(timber(178, 16), x, 44)
        for y in (56, 134, 204): s.mid(size(band, w=24, h=15), x + 8, y)
    s.put(timber(74, 14, 90), 14, 40); s.mid(sign(kind, 54), 51, 28); return s.im
P['ladder-sun'] = ladder(SUN); P['ladder-moon'] = ladder(MOON)
s = Sheet(118, 214); s.put(timber(192, 24), 4, 22); s.put(turn(timber(84, 15), -45), 22, 32); s.put(size(snowbeam, w=118, h=22), 0, 8)
s.mid(size(band, w=34), 16, 96); s.mid(size(band, w=34), 16, 164); s.foot(size(foot, w=46), 23, 214); s.mid(size(hard(src('drowned/wheel-fixed.png')), w=38), 98, 24); P['jib'] = s.im
s = Sheet(102, 214); ch = size(chain, w=15)
for i in range(3): s.put(ch, 43, i * (ch.height - 6) - 58 if i else -20)
y = -20
while y < 128: s.put(ch, 43, y); y += ch.height - 5
sl = size(slope, h=62); s.put(sl, 52, 132); s.put(mirror(sl), 50 - sl.width, 132)
s.mid(size(hoop, w=24), 50, 136); s.put(timber(102, 24, 90), 0, 190)
for x in (12, 90): s.mid(size(plate, w=24), x, 202)
P['lift'] = s.im
pan = cut('saltmere/village.webp', (464, 341, 481, 408))
def room(lit):
    W, H = 522, 264; s = Sheet(W, H); wood = cut('drowned/gallery.webp', (482, 398, 740, 458)); wood = hsv(wood, lambda h, a, v: (h, a, v * .52))
    for j in range(5):
        for i in range(3): s.put(mirror(wood) if (i + j) % 2 else wood, i * 258 - 20 * (j % 2), j * 60)
    for x in (4, 249, 494): s.put(timber(H, 24), x, 0)
    for k, x in enumerate((139, 383)):
        on = lit > k; w, h = 150, 176; X, Y = x - w // 2, 44
        im = Image.new('RGBA', (w, h), (20, 40, 58, 255)); d = ImageDraw.Draw(im)
        if on:
            glow = cut('frost/post.webp', (112, 354, 194, 410)); glow = size(glow, w=w, h=h); im = glow
        else:
            p = size(pan, h=h)
            for i in range(math.ceil(w / p.width)): im.paste(p, (i * p.width, 0))
            im = hsv(im, lambda H_, a, v: (H_ - 14, a * .95, v * .78))
        s.put(im, X, Y); s.mid(sign(MOON if k else SUN, 84, on), x, Y + h / 2)
        for xx in (X - 8, X + w - 8): s.put(timber(h + 16, 16), xx, Y - 8)
        for yy in (Y - 14, Y + h - 4): s.put(timber(w + 28, 18, 90), X - 14, yy)
        for xx in (X, X + w):
            for yy in (Y - 5, Y + h + 5): s.mid(size(plate, w=26), xx, yy)
    for y in (0, H - 22): s.put(timber(W, 22, 90), 0, y)
    for x in (16, 261, 506):
        for y in (11, H - 11): s.mid(size(plate, w=30), x, y)
    for x in (16, 261, 506): s.put(size(lantern, w=36), x - 18, 62)
    return s.im
for i in range(3): P['room-%d' % i] = room(i)
P['watchfire'] = size(obj(1, 1), h=72)
P['watchfire-dark'] = hsv(P['watchfire'], lambda H, a, v: (np.where((v > 110) & (a > 90) & (np.indices(H.shape)[0] > 16) & (np.indices(H.shape)[0] < 38), 150, H), np.where((v > 110) & (np.indices(H.shape)[0] < 38), a * .5, a), np.where((np.indices(H.shape)[0] > 16) & (np.indices(H.shape)[0] < 38), v * .38, v * .9)))
# winter stores at Kettle Post
def stores(family):
    s = Sheet(320, 112); b = size(bench, w=166)
    s.foot(b, 82, 112); s.foot(mirror(b), 238, 112); top = 112 - b.height + 7
    if family:
        rb = trim(hard(src('frames/rowan-0.webp').crop((183, 278, 270, 352)))); mb = trim(hard(src('frames/mara-0.webp').crop((158, 276, 254, 352))))
        cols = [None, (150, .75, .9), (4, 1.1, .85), None, (120, .7, .8), (24, .6, .62)]
        for i in range(6):
            im = size(rb if i % 2 == 0 else mb, h=44 - i % 3 * 4)
            if cols[i]: im = dye(im, 0, 40, *cols[i], floor=70)
            for k in (12, 0): s.foot(im, 26 + i * 53 + k * .9, top + 6 - (k > 0) * 3)
    else:
        bowl = trim(hard(src('field20/objects.webp').crop((600, 620, 745, 684)))); bowl = trim(cut('field20/objects.webp', [(600, 640), (612, 630), (670, 624), (730, 632), (744, 646), (726, 676), (704, 692), (690, 700), (650, 700), (632, 690), (616, 672)]))
        for i in range(4): s.foot(size(sack, h=60 - i % 2 * 6), 34 + i * 84, top + 7)
        for i in range(3): s.foot(size(bowl, w=46), 77 + i * 84, top + 9); s.foot(size(bowl, w=40), 77 + i * 84, top - 4)
    return s.im
P['stores-boots'] = stores(True); P['stores-sacks'] = stores(False)

# ---- Drowned Station
s = Sheet(108, 96); s.put(timber(108, 18, 90), 0, 78)
for x in (14, 94): s.mid(size(plate, w=20), x, 87)
W2 = 62; ja = np.zeros((72, W2, 4), 'uint8')
prof = [(0, 13), (3, 15), (8, 15), (10, 12), (15, 12), (18, 17), (24, 25), (31, 29), (39, 30), (48, 28), (56, 23), (63, 17), (66, 18), (71, 18)]
for y in range(72):
    for (a, ra), (b_, rb_) in zip(prof, prof[1:]):
        if a <= y <= b_: r = ra + (rb_ - ra) * (y - a) / (b_ - a)
    for x in range(W2):
        u = (x + .5 - W2 / 2) / r
        if abs(u) > 1: continue
        l = -.62 * u + .35 * math.sqrt(max(0, 1 - u * u)) - (y - 30) / 110 + ((x * 7 + y * 13) % 5 - 2) * .035
        glaze = [(16, 62, 58), (24, 92, 80), (38, 128, 102), (66, 164, 122), (124, 205, 150)]; brass = [(96, 52, 24), (150, 88, 32), (201, 138, 48), (238, 184, 84), (255, 230, 150)]
        ramp = brass if y < 16 or y > 64 or 44 <= y <= 47 else glaze
        ja[y, x] = ramp[int(np.clip((l + .75) / 1.5 * 5, 0, 4))] + (255,)
ja[26:34, 14:17] = (226, 250, 214, 255); ja[24:26, 15:19] = (226, 250, 214, 255)
jar = outline(Image.fromarray(ja), 2)
d = ImageDraw.Draw(jar); d.rectangle((24, 34, 41, 45), fill=INK); d.rectangle((25, 35, 40, 44), fill=(244, 222, 176, 255)); d.line((25, 44, 40, 44), fill=(196, 160, 112, 255))
for x, y in ((32, 37), (30, 39), (34, 39), (32, 40)): d.rectangle((x, y, x + 1, y + 1), fill=(130, 88, 178, 255))
d.line((32, 41, 32, 43), fill=(74, 116, 60, 255)); s.foot(jar, 54, 81); P['jar'] = s.im
P['punt'] = cut('drowned/channel.webp', [(1018, 578), (1026, 578), (1034, 588), (1062, 598), (1110, 603), (1160, 602), (1200, 596), (1224, 588), (1230, 578), (1240, 578), (1244, 582), (1240, 598), (1230, 624), (1222, 640), (1180, 642), (1090, 642), (1044, 638), (1034, 620), (1022, 596)])
s = Sheet(22, 110); s.put(timber(84, 7), 8, 0); bl = Image.new('RGBA', (22, 40)); m = Image.new('L', (22, 40)); ImageDraw.Draw(m).polygon([(8, 0), (13, 0), (19, 12), (19, 34), (15, 39), (6, 39), (2, 34), (2, 12)], fill=255); bl.paste(timber(40, 22), (0, 0), m)
s.put(outline(trim(bl)), 1, 68); s.mid(size(band, w=13, h=8), 11, 70); P['oar'] = s.im

# ---- Shared Work, one bench a town: 0 waiting, 1 and 2 the two finished setups (228 x 210)
bucket = cut('saltmere/village.webp', [(966, 399), (993, 399), (994, 406), (990, 427), (970, 427), (965, 406)])
roll = cut('field20/objects.webp', [(580, 700), (600, 684), (616, 680), (650, 700), (692, 700), (720, 680), (752, 684), (764, 710), (764, 740), (752, 758), (736, 762), (596, 758), (580, 740)]); work = obj(3, 2); tub = obj(0, 3)
water = Image.new('RGBA', (88, 90), (26, 92, 112, 255)); d = ImageDraw.Draw(water)
for y in range(0, 90, 5):
    for i in range(4):
        x = (y * 23 + i * 29) % 88; c = [(74, 158, 170, 255), (16, 66, 88, 255), (44, 124, 142, 255)][(y // 5 + i) % 3]; d.rectangle((x, y, x + 9 + (y * i) % 8, y + 1), fill=c)
pipe = hard(src('drowned/pipe-mouth.png')); wb, hb = 228, 210
def canvas(): return Sheet(wb, hb)
def pile(s, x=150, big=True): s.foot(size(box, w=70), x, 206); s.foot(size(rope, w=62), x + 12, 210) if big else None; return s
def village(n):
    s = canvas()
    s.foot(size(foot, w=66), 52, 206)
    if n:
        s.foot(timber(110, 30), 52, 162); s.foot(size(foot, w=66), 52, 206); s.mid(size(band, w=44), 52, 118)
        s.put(size(pipe, w=54).rotate(-90, expand=True), 66, 72); s.foot(size(knob, w=36), 52, 62); s.mid(size(hard(src('drowned/wheel-fixed.png')), w=64), 50, 84)
        if n == 1:
            for i in range(3): s.put(timber(122, 19, 90), 100, 150 + i * 18)
            for x in (108, 212): s.put(timber(64, 15), x - 7, 144); s.mid(size(band, w=24), x, 160); s.mid(size(band, w=24), x, 196)
            s.put(water.crop((0, 0, 88, 10)), 117, 148)
        else: s.foot(size(tub, w=66), 118, 208); s.foot(size(tub, w=54), 186, 210)
    else: s.foot(size(work, w=128), 150, 206); s.mid(size(pipe, w=56), 52, 122); s.mid(size(band, w=44), 52, 150)
    return s.im
def salt(n):
    s = canvas(); aw = size(dye(hard(src('bakeryAwning.webp')).crop((0, 0, 220, 84)), 0, 14, 148, .92, 1, floor=95), w=224); aw = dye(aw, 236, 255, 148, .92, 1, floor=95)
    for x in (24, 204): s.foot(timber(140 if n else 120, 17), x, 206)
    if n:
        for x in (24, 204): s.mid(size(band, w=26, h=16), x, 198)
        s.put(timber(204, 12, 90), 12, 74)
        for i, x in enumerate((48, 84, 122, 160)): s.put(size(linen if i % 2 == 0 else bluelinen, w=26, h=[40, 34, 42, 36][i]), x, 82)
        s.foot(size(bench, w=150), 114, 206)
        if n == 1: s.foot(size(cut('field20/objects.webp', [(600, 640), (612, 630), (670, 624), (730, 632), (744, 646), (726, 676), (704, 692), (690, 700), (650, 700), (632, 690), (616, 672)]), w=52), 86, 156); s.foot(size(obj(3, 3).crop((0, 62, 192, 132)), w=62), 146, 155)
        else: s.foot(size(tub, w=70), 70, 210); s.foot(size(tub, w=60), 160, 210)
        s.put(aw, 2, 6)
    else: s.put(timber(204, 13, 90), 12, 92); s.foot(size(bench, w=150), 114, 206); s.foot(size(roll, w=66), 92, 156); s.foot(size(rope, w=50), 150, 156)
    return s.im
def tidec(n, low=False):
    s = canvas()
    for x in (56, 172): s.foot(timber(176, 20), x, 204); s.mid(size(band, w=32), x, 192); s.foot(size(knob, w=26), x, 34)
    s.put(timber(140, 18, 90), 44, 40); s.put(timber(140, 18, 90), 44, 176)
    if n:
        tube = Image.new('RGBA', (38, 122), (16, 48, 62, 255)); d = ImageDraw.Draw(tube); lv = 84 if low else 34; tube.paste(water.crop((0, 0, 38, 90)), (0, lv)); d.line((0, lv, 38, lv), fill=(214, 246, 236, 255), width=2); d.line((5, 6, 5, 114), fill=(126, 190, 190, 255), width=2)
        for y in range(12, 118, 14): d.line((26, y, 34 if y % 28 else 30, y), fill=(238, 196, 98, 255), width=2)
        s.put(outline(tube, 2), 70, 56); s.mid(size(band, w=48, h=14), 91, 58); s.mid(size(band, w=48, h=14), 91, 176); s.mid(size(knob, w=20), 91, 56 + lv)
        s.mid(size(hard(src('drowned/gauge-' + ('low' if low else 'high') + '.png')), w=56), 138, 88)
        if n == 2: s.put(size(dye(flagcloth, 90, 150, 252, 1.05, .95).rotate(90, expand=True), h=44), 181, 46)
        else:
            step = hsv(size(cut('glasswind/gScale.webp', (706, 550, 804, 590)), w=46, h=17), lambda H, a, v: (H, a * .3, v * 1.2 + 10))
            for i in range(3): s.put(step.crop((0, 0, 46 - i * 12, 17)), 182 + i * 12, 190 - i * 15)
    else: s.mid(size(hard(src('drowned/gauge-high.png')), w=48), 114, 88); s.foot(size(box, w=62), 106, 180); s.foot(size(rope, w=50), 150, 180)
    return s.im
teal_lamp = hsv(lantern, lambda H, a, v: (np.where((v > 120) & (H < 45), 122, H), np.where((v > 120) & (H < 45), a * .72, a), v))
def supper(n):
    s = canvas()
    for x in (26, 202): s.foot(timber(178, 22), x, 206); s.mid(size(band, w=36), x, 194); s.foot(size(knob, w=28), x, 34)
    s.put(timber(202, 20, 90), 13, 38); s.mid(size(plate, w=34), 114, 48)
    for x in (26, 202): s.mid(size(plate, w=28), x, 48)
    lam = {0: None, 1: lantern, 2: teal_lamp}[n]; ch = size(chain, w=10)
    for i, x in enumerate((66, 114, 162)):
        drop = (18, 34, 18)[i]; s.put(ch.crop((0, 0, 10, drop)), x - 5, 57)
        if lam: s.put(size(lam, w=44), x - 22, 52 + drop)
    s.put(timber(160, 16, 90), 34, 176)
    if not n: s.foot(size(lantern, w=40), 84, 180); s.foot(size(box, w=56), 142, 180)
    else: s.foot(size(cut('field20/objects.webp', [(600, 640), (612, 630), (670, 624), (730, 632), (744, 646), (726, 676), (704, 692), (690, 700), (650, 700), (632, 690), (616, 672)]), w=42), 74, 180); s.foot(size(find(1, 2), w=50), 152, 180)
    return s.im
def windw(n):
    s = canvas(); s.foot(size(foot, w=92), 114, 206); s.foot(timber(104 if n else 74, 24), 114, 146); s.foot(size(foot, w=92), 114, 206); s.mid(size(band, w=38), 114, 134)
    if not n:
        s.foot(size(work, w=96), 178, 207); s.foot(size(knob, w=30), 114, 80); s.foot(size(roll, w=62), 40, 208); s.foot(size(rope, w=46), 42, 186)
    return s.im
for k, f in (('village', village), ('saltVillage', salt), ('cRow', supper), ('fPost', windw)):
    for n in range(3): P['work-%s-%d' % (k, n)] = f(n)
P['work-dGallery-0'] = tidec(0)
for n in (1, 2): P['work-dGallery-%d' % n] = tidec(n); P['work-dGallery-%d-low' % n] = tidec(n, True)
def rotor(red):
    # The hub sits at the exact centre, so the wheel turns true.
    base = Image.new('RGBA', (152, 152)); cloth = size(linen, w=26, h=50)
    cloth = hsv(cloth, lambda H, a, v: (np.full(H.shape, 252 if red else 140), 150 + a * .4, v * (.86 if red else .82)))
    arm = Sheet(152, 152); d = ImageDraw.Draw(cloth); hem = (238, 190, 84, 255); d.line((1, 2, 24, 2), fill=hem, width=2); d.line((1, 47, 24, 47), fill=hem, width=2)
    arm.put(outline(cloth), 78, 8); arm.put(timber(72, 9), 72, 4)
    for i in range(4): base.alpha_composite(arm.im.rotate(90 * i))
    s = Sheet(152, 152); s.im = base; s.mid(size(hard(src('drowned/wheel-fixed.png')), w=34), 76, 76); return s.im
P['sails-1'] = rotor(False); P['sails-2'] = rotor(True)
# pieces for bunting and the pair badge
flag = size(flagcloth, w=44, h=36)
for k, c in (('teal', None), ('red', (252, 1.05, .92)), ('blue', (150, 1, .95)), ('green', (85, .85, .85)), ('gold', (24, 1.1, 1.7)), ('ice', (138, .45, 1.45))):
    P['flag-' + k] = dye(flag, 90, 150, *c) if c else flag
P['string-lamp'] = size(lantern, w=26); P['string-lamp-teal'] = size(teal_lamp, w=26); P['string-cap'] = size(knob, w=18)
P['string-linen'] = size(linen, w=20, h=30); P['string-blue'] = size(bluelinen, w=20, h=30)
s = Sheet(60, 38); m1 = size(sign(SUN, 72), w=34); s.put(m1, 1, 2); s.put(size(sign(MOON, 72), w=34), 25, 2); P['pair'] = s.im
P['tool-hammer'] = size(cut('field20/objects.webp', [(604, 478), (606, 470), (634, 458), (628, 446), (634, 436), (652, 434), (674, 446), (674, 462), (660, 472), (650, 470), (640, 462), (616, 480)]), w=72)
P['tool-rope'] = rope; P['tool-lamp'] = lantern; P['tool-cloth'] = linen

# ---- chests and finger signs, on a 6 x 3 sheet of 128 px tiles
BASE = [(18, 353), (128, 353), (129, 362), (129, 402), (19, 402)]; LID = [(19, 353), (22, 346), (32, 336), (40, 334), (112, 334), (122, 340), (128, 352), (128, 366), (18, 366)]
STRAPS = [[(18, 353), (128, 353), (128, 365), (18, 365)], [(18, 390), (129, 390), (129, 402), (18, 402)], [(78, 353), (94, 353), (94, 379), (78, 379)],
          [(18, 364), (28, 364), (28, 392), (18, 392)], [(40, 364), (51, 364), (51, 392), (40, 392)], [(62, 364), (73, 364), (73, 392), (62, 392)], [(98, 364), (109, 364), (109, 392), (98, 392)], [(119, 364), (129, 364), (129, 392), (119, 392)],
          [(30, 334), (39, 334), (51, 345), (51, 354), (41, 354), (39, 345)], [(55, 334), (64, 334), (73, 345), (73, 354), (63, 354), (62, 344)], [(88, 334), (98, 334), (108, 345), (109, 354), (98, 354), (97, 345)], [(108, 334), (118, 334), (127, 345), (129, 354), (119, 354), (118, 345)]]
def wood_tint(st):
    return {0: lambda H, a, v: (H, a * .95, v * 1.08), 1: lambda H, a, v: (np.full(H.shape, 146), a * .52, v * 1.3), 2: lambda H, a, v: (H, a, v),
            3: lambda H, a, v: (np.full(H.shape, 124), a * .82, v * 1.18), 4: lambda H, a, v: (np.full(H.shape, 251), a * .95, v * 1.22)}[st]
def metal_tint(st):
    return (lambda H, a, v: (np.full(H.shape, 152), a * .2, v * 1.02)) if st == 0 else (lambda H, a, v: (H, a, v * 1.05))
def chestpart(pts, st):
    x0, y0 = min(p[0] for p in pts), min(p[1] for p in pts); im = cut('drowned/gallery.webp', pts, keep=False); m = Image.new('L', src('drowned/gallery.webp').size, 0); d = ImageDraw.Draw(m)
    for q in STRAPS: d.polygon(q, fill=255)
    m = m.crop((x0, y0, x0 + im.width, y0 + im.height)); o = hsv(im, wood_tint(st)); o.paste(hsv(im, metal_tint(st)), (0, 0), m); return size(trim(o), w=116)
def chest(st, state):
    s = Sheet(128, 128); y = 122; tint = lambda im: hsv(im, wood_tint(st))
    if state == 0:
        s.foot(chestpart(BASE, st), 64, y); s.foot(chestpart(LID, st), 64, y - 37)
    else:
        s.foot(outline(hsv(tint(timber(108, 48, 90)), lambda H, a, v: (H, a, v * .42)), 2), 64, y - 44); s.put(tint(timber(112, 11, 90)), 8, y - 96)
        for x in (9, 109): s.put(tint(timber(56, 11)), x, y - 96)
        for x in (14, 114): s.mid(hsv(size(plate, w=18), metal_tint(st)), x, y - 90)
        s.put(Image.new('RGBA', (104, 9), (28, 14, 18, 255)), 12, y - 50)
        if state == 1:
            g = Image.new('RGBA', (100, 22)); d = ImageDraw.Draw(g)
            for i in range(17):
                cx, cy = 8 + i * 5.2, 15 - 8 * math.sin(i / 16 * math.pi) + (i * 7 % 5); d.ellipse((cx - 5, cy - 4, cx + 5, cy + 4), fill=(120, 62, 22, 255)); d.ellipse((cx - 4, cy - 4, cx + 4, cy + 2), fill=(240, 180, 62, 255)); d.line((cx - 2, cy - 2, cx + 1, cy - 2), fill=(255, 244, 176, 255), width=1)
            s.put(g, 14, y - 62)
        s.foot(chestpart(BASE, st), 64, y)
    return s.im
C = Image.new('RGBA', (768, 384))
for st in range(5):
    for k in range(3): C.paste(chest(st, k), (st * 128, k * 128))
post = obj(2, 2); post = size(post, h=124); r = Image.new('RGBA', (128, 128)); r.paste(post, (64 - post.width // 2, 3)); C.paste(mirror(r), (640, 0)); C.paste(r, (640, 128))
C.save('assets/chests.webp', lossless=True, method=6)

# ---- pack
order = sorted(P, key=lambda k: -P[k].height); X = Y = RH = 0; W = 1536; pos = {}
for k in order:
    im = P[k]
    if X + im.width > W: X = 0; Y += RH + 2; RH = 0
    pos[k] = [X, Y, im.width, im.height]; X += im.width + 2; RH = max(RH, im.height)
A = Image.new('RGBA', (W, Y + RH))
for k in order: A.paste(P[k], tuple(pos[k][:2]))
A.save('assets/props.webp', quality=92, alpha_quality=100, method=6)
open('prop-sprites.js', 'w').write('// Generated by tools/art/build-props.py: where each prop sits in assets/props.webp, as x, y, width, height.\nconst PROP_SPRITES=' + json.dumps({k: pos[k] for k in sorted(pos)}, separators=(',', ':')) + ';\n')
print(A.size, len(P))
if len(sys.argv) > 1:
    bg = Image.new('RGBA', (W, A.height + 392), (120, 140, 160, 255)); bg.alpha_composite(A); bg.alpha_composite(C, (0, A.height + 8)); bg.convert('RGB').save(sys.argv[1])
