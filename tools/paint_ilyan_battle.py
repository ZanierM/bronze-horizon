"""Build Ilyan's battle sprite from his portrait: the portrait's head and collar
on a painted full-length coat, with his casting arm raised and a gust at his hand,
outlined like Rowan's and Mara's battle sprites.
Run from the repository root:  python3 tools/paint_ilyan_battle.py"""
import math
from PIL import Image, ImageDraw

W, H = 176, 160
OUT = (14, 16, 18, 255)
COAT = [(0, (10, 40, 48)), (.3, (20, 76, 88)), (.6, (36, 105, 117)), (.85, (62, 132, 132)), (1, (110, 170, 160))]
GOLD, GOLD_L, GOLD_D = (230, 176, 92), (250, 216, 140), (150, 110, 60)
SKIN, SKIN_D = (247, 196, 158), (214, 150, 118)
BOOT = [(0, (34, 22, 16)), (.5, (70, 46, 30)), (1, (120, 84, 56))]


def ramp(stops, t):
    t = max(0, min(1, t))
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        if t <= b:
            k = (t - a) / (b - a)
            return tuple(int(ca[i] + (cb[i] - ca[i]) * k) for i in range(3))
    return stops[-1][1]


def shaded(img, poly, stops, light=(.85, -.55), lift=0.):
    """Fill a polygon, lit from the upper right, banded like pixel art."""
    m = Image.new('L', img.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); mp = m.load(); px = img.load()
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    for y in range(int(y0), int(y1) + 1):
        for x in range(int(x0), int(x1) + 1):
            if 0 <= x < W and 0 <= y < H and mp[x, y]:
                u = (x - x0) / max(1, x1 - x0) * 2 - 1
                v = (y - y0) / max(1, y1 - y0) * 2 - 1
                t = .55 + .35 * (u * light[0] + v * light[1]) + lift
                h_ = (x * 73856093 ^ y * 19349663) % 100
                if h_ < 9: t += 1 / 6                       # a little painted texture
                elif h_ > 92: t -= 1 / 6
                t = round(t * 6) / 6                       # bands, not smooth gradients
                px[x, y] = ramp(stops, t) + (255,)
    # light catches the right-hand edges; the left-hand edges fall into shadow
    for y in range(int(y0), int(y1) + 1):
        for x in range(int(x0), int(x1) + 1):
            if 0 <= x < W and 0 <= y < H and mp[x, y]:
                if x + 1 >= W or not mp[x + 1, y]: px[x, y] = ramp(stops, .97) + (255,)
                elif x - 1 < 0 or not mp[x - 1, y]: px[x, y] = ramp(stops, .08) + (255,)
                elif y - 1 >= 0 and not mp[x, y - 1]: px[x, y] = ramp(stops, .9) + (255,)
    return m


def build():
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    TROUSER = [(0, (22, 26, 34)), (.6, (44, 50, 62)), (1, (74, 82, 96))]
    # far sleeve, hanging behind the coat
    shaded(img, [(30, 66), (40, 64), (44, 96), (36, 104), (27, 100)], COAT, lift=-.25)
    # legs in a stride, seen through the split in the coat
    shaded(img, [(58, 98), (70, 98), (62, 146), (50, 146)], TROUSER, lift=-.1)
    shaded(img, [(70, 98), (82, 98), (98, 144), (86, 146)], TROUSER)
    # boots
    shaded(img, [(46, 142), (62, 142), (63, 151), (68, 155), (68, 158), (44, 158), (45, 150)], BOOT)
    shaded(img, [(84, 142), (98, 140), (101, 150), (110, 154), (110, 158), (86, 158)], BOOT)
    # torso, tapering to the belt
    shaded(img, [(34, 58), (102, 58), (104, 70), (98, 98), (42, 98), (35, 72)], COAT)
    # coat-tails: the back one swept by the wind, the front one swinging forward
    back = [(42, 97), (66, 99), (60, 146), (34, 145), (12, 141), (22, 122)]
    front = [(76, 99), (98, 97), (108, 118), (120, 138), (100, 146), (86, 141)]
    shaded(img, back, COAT, lift=-.08)
    shaded(img, front, COAT, lift=.05)
    for a, b in (((48, 104), (36, 140)), ((56, 104), (52, 144)), ((86, 104), (96, 140)), ((94, 104), (110, 138))):
        d.line([a, b], fill=ramp(COAT, .18) + (255,), width=1)        # folds
    # gold trim on the coat edges and hem, like the portrait's collar
    d.line([(66, 99), (60, 146)], fill=GOLD, width=2)
    d.line([(76, 99), (86, 141)], fill=GOLD, width=2)
    d.line([(13, 140), (34, 144), (59, 145)], fill=GOLD, width=2)
    d.line([(87, 142), (100, 145), (119, 138)], fill=GOLD, width=2)
    d.line([(70, 74), (70, 97)], fill=GOLD, width=2)
    for cx, cy in ((36, 130), (104, 128)):
        d.arc((cx - 5, cy - 5, cx + 5, cy + 5), 200, 520, fill=GOLD, width=2)
        d.point((cx, cy), fill=GOLD_L)
    for cy in (66, 76, 86):                                 # gold clasps down the front
        d.rectangle((67, cy, 73, cy + 3), fill=GOLD_D); d.line([(68, cy), (72, cy)], fill=GOLD_L)
    d.line([(40, 101), (98, 101)], fill=ramp(COAT, .1) + (255,))   # shadow under the belt
    # belt
    d.polygon([(42, 94), (98, 94), (98, 100), (42, 100)], fill=(58, 40, 28, 255))
    d.rectangle((66, 93, 74, 101), outline=GOLD, fill=(70, 48, 30, 255))
    d.point((70, 96), fill=GOLD_L)
    # head and collar from the portrait
    face = Image.open('assets/ilyanFace.webp').convert('RGBA').crop((0, 0, 226, 196))
    s = .37
    face = face.resize((round(226 * s), round(196 * s)), Image.LANCZOS)
    fa = face.getchannel('A').point(lambda v: 255 if v > 110 else 0); face.putalpha(fa)
    img.alpha_composite(face, (20, 0))
    # casting arm: elbow bent, wide sleeve, raised towards the foe
    shaded(img, [(92, 62), (104, 60), (118, 74), (110, 86), (96, 78)], COAT, lift=.05)
    shaded(img, [(108, 86), (118, 74), (128, 56), (138, 52), (142, 62), (128, 76)], COAT, lift=.12)
    d.polygon([(128, 55), (138, 51), (143, 62), (133, 65)], fill=GOLD)
    d.line([(130, 56), (135, 64)], fill=GOLD_L)
    hand = [(138, 52), (144, 46), (145, 36), (149, 36), (149, 44), (152, 37), (156, 38), (154, 46), (159, 43), (161, 46), (153, 56), (143, 62)]
    d.polygon(hand, fill=SKIN)
    d.line([(144, 58), (152, 50)], fill=SKIN_D)
    d.line([(147, 46), (147, 40)], fill=SKIN_D)
    # a gust curling off his palm
    for r_, a0, a1, col, wd in ((9, 200, 470, (240, 255, 250), 2), (14, 220, 430, (180, 245, 232), 2), (19, 240, 400, (120, 214, 204), 2)):
        d.arc((162 - r_, 40 - r_, 162 + r_, 40 + r_), a0, a1, fill=col + (255,), width=wd)
    for y_, x0 in ((60, 150), (66, 146)):
        d.line([(x0, y_), (x0 + 20, y_ - 3)], fill=(180, 245, 232, 255), width=1)
    # outline everything once, like the other battle sprites
    px = img.load()
    solid = {(x, y) for x in range(W) for y in range(H) if px[x, y][3] > 0}
    for x, y in list(solid):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < W and 0 <= q[1] < H and q not in solid:
                px[q] = OUT
    return img.crop(img.getbbox())


if __name__ == '__main__':
    im = build()
    im.save('assets/wind.webp', 'WEBP', lossless=True)
    print('wrote wind', im.size)
