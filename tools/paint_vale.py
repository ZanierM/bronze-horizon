"""Paint the Vale of Aster additions for Chapter I.

Builds new backgrounds and creature sprites from the approved art in assets/,
plus hand-placed pixel work drawn on a 2-pixel grid so it sits with the
painted scenes. Run from the repository root:  python3 tools/paint_vale.py
"""
import math
import random
from PIL import Image, ImageDraw, ImageFilter

A = 'assets/'
W, H = 1360, 680          # final background size
HW, HH = W // 2, H // 2    # painting grid (each cell becomes 2x2 pixels)
rnd = random.Random(7)


def load(name):
    return Image.open(A + name + '.webp').convert('RGBA')


def save(img, name, q=88):
    img.save(A + name + '.webp', 'WEBP', quality=q, method=6)
    print('wrote', name, img.size)


def half(img):
    """Bring painted art onto the 2-pixel grid."""
    return img.resize((img.width // 2, img.height // 2), Image.LANCZOS)


def up(img):
    return img.resize((img.width * 2, img.height * 2), Image.NEAREST)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))


def shade(c, k):
    return tuple(max(0, min(255, int(v * k))) for v in c[:3]) + ((c[3],) if len(c) > 3 else ())


# ───────── shared scenery ─────────
lane = load('lane')        # 1180x590: Aster at the left, the sky road, the mill at the right
mill = load('mill')        # 1360x726
plaza = load('plaza')


def backdrop(x0=0, x1=1180, y1=300, height=None):
    """The vale seen from the river: sky, hills, the sky road and the mill."""
    crop = lane.crop((x0, 0, x1, y1))
    k = HW / crop.width
    return crop.resize((HW, height or int(crop.height * k)), Image.LANCZOS)


def stone_wall(d, x0, y0, x1, y1, base=(178, 160, 128), seed=1):
    r = random.Random(seed)
    d.rectangle([x0, y0, x1, y1], fill=shade(base, .55))
    y = y0
    row = 0
    while y < y1:
        h = r.choice([9, 10, 11])
        x = x0 - (row % 2) * 9
        while x < x1:
            w = r.choice([14, 16, 18, 20])
            c = shade(base, r.uniform(.86, 1.08))
            d.rectangle([x + 1, y + 1, x + w - 1, y + h - 1], fill=c)
            d.line([x + 1, y + 1, x + w - 2, y + 1], fill=shade(c, 1.15))
            d.line([x + 1, y + h - 1, x + w - 1, y + h - 1], fill=shade(c, .7))
            if r.random() < .25:
                d.point((x + r.randint(3, w - 3), y + r.randint(3, h - 3)), fill=shade(c, .8))
            x += w
        y += h
        row += 1


def grass_strip(d, x0, y0, x1, y1, seed=3, flowers=True):
    r = random.Random(seed)
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0)
        d.line([x0, y, x1, y], fill=lerp((110, 168, 62), (70, 128, 48), t))
    for _ in range((x1 - x0) * (y1 - y0) // 9):
        x, y = r.randint(x0, x1), r.randint(y0, y1)
        d.line([x, y, x, y - r.randint(1, 3)], fill=r.choice([(140, 196, 78), (88, 150, 56), (160, 206, 96)]))
    if flowers:
        for _ in range((x1 - x0) // 9):
            x, y = r.randint(x0, x1), r.randint(y0 + 2, y1)
            c = r.choice([(250, 246, 230), (246, 208, 80), (140, 150, 240), (238, 140, 190)])
            d.point((x, y), fill=c)
            d.point((x + 1, y), fill=shade(c, .8))


def dirt_path(d, x0, y0, x1, y1, seed=5, base=(214, 168, 104)):
    r = random.Random(seed)
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0)
        d.line([x0, y, x1, y], fill=lerp(shade(base, 1.04), shade(base, .9), t))
    for _ in range((x1 - x0) * (y1 - y0) // 14):
        x, y = r.randint(x0, x1), r.randint(y0, y1)
        d.point((x, y), fill=shade(base, r.choice([.78, .86, 1.12])))
    for _ in range((x1 - x0) // 40):
        x, y = r.randint(x0, x1), r.randint(y0 + 2, y1 - 3)
        d.rectangle([x, y, x + 3, y + 2], fill=(168, 150, 132))
        d.line([x, y, x + 3, y], fill=(206, 192, 172))


def water(d, x0, y0, x1, y1, seed=9, deep=(36, 92, 170), light=(86, 160, 222)):
    r = random.Random(seed)
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0)
        d.line([x0, y, x1, y], fill=lerp(light, deep, t * .9))
    for _ in range((x1 - x0) * (y1 - y0) // 55):
        x, y = r.randint(x0, x1), r.randint(y0 + 1, y1 - 1)
        w = r.randint(3, 9)
        d.line([x, y, x + w, y], fill=r.choice([(170, 220, 246), (214, 240, 252), (120, 186, 236)]))


def reeds(d, x0, x1, ybase, seed=11, height=(10, 22), density=.5):
    r = random.Random(seed)
    x = x0
    while x < x1:
        if r.random() < density:
            h = r.randint(*height)
            c = r.choice([(96, 150, 58), (122, 172, 70), (150, 168, 76), (84, 128, 52)])
            lean = r.choice([-1, 0, 0, 1])
            d.line([x, ybase, x + lean, ybase - h], fill=c)
            d.point((x + lean, ybase - h), fill=shade(c, 1.2))
            if r.random() < .22:
                d.rectangle([x + lean, ybase - h - 5, x + lean + 1, ybase - h], fill=(120, 76, 40))
        x += 1


def tree(d, cx, base, size, seed=13, apples=False):
    r = random.Random(seed)
    trunk = (110, 74, 44)
    d.rectangle([cx - size // 7, base - size, cx + size // 7, base], fill=trunk)
    d.line([cx - size // 7, base - size, cx - size // 7, base], fill=(78, 50, 30))
    d.line([cx + size // 7, base - size, cx + size // 7, base], fill=(150, 104, 64))
    blobs = []
    for _ in range(9):
        a = r.uniform(0, math.pi * 2)
        rr = r.uniform(0, size * .45)
        blobs.append((cx + math.cos(a) * rr * 1.2, base - size * 1.25 + math.sin(a) * rr * .7, r.uniform(size * .32, size * .5)))
    for (bx, by, br) in blobs:
        d.ellipse([bx - br - 1, by - br - 1, bx + br + 1, by + br + 1], fill=(40, 78, 36))
    for (bx, by, br) in blobs:
        d.ellipse([bx - br, by - br, bx + br, by + br], fill=(70, 128, 50))
    for (bx, by, br) in blobs:
        d.ellipse([bx - br * .7, by - br * .85, bx + br * .45, by + br * .2], fill=(102, 162, 64))
        d.ellipse([bx - br * .45, by - br * .8, bx + br * .05, by - br * .35], fill=(146, 196, 86))
    for _ in range(size * 3):
        bx, by, br = r.choice(blobs)
        x, y = bx + r.uniform(-br, br), by + r.uniform(-br, br)
        d.point((x, y), fill=r.choice([(54, 100, 44), (124, 182, 74)]))
    if apples:
        for _ in range(size // 2):
            bx, by, br = r.choice(blobs)
            x, y = int(bx + r.uniform(-br * .8, br * .8)), int(by + r.uniform(-br * .6, br * .8))
            d.rectangle([x, y, x + 1, y + 1], fill=(206, 46, 38))
            d.point((x, y), fill=(255, 140, 110))


def hedge(d, x0, x1, ytop, ybot, seed=17):
    r = random.Random(seed)
    d.rectangle([x0, ytop + 4, x1, ybot], fill=(46, 92, 40))
    x = x0
    while x < x1:
        rr = r.randint(5, 9)
        d.ellipse([x - rr, ytop - rr // 2, x + rr, ytop + rr * 1.5], fill=(64, 120, 48))
        d.ellipse([x - rr // 2, ytop - rr // 2, x + rr // 3, ytop + rr // 2], fill=(98, 158, 66))
        x += rr
    for _ in range((x1 - x0) * (ybot - ytop) // 6):
        d.point((r.randint(x0, x1), r.randint(ytop, ybot)), fill=r.choice([(34, 72, 34), (90, 148, 60), (120, 176, 78)]))


def outline(img, colour=(36, 24, 30, 255)):
    """One-pixel dark outline around a sprite (on the 2-pixel grid)."""
    a = img.getchannel('A').point(lambda v: 255 if v > 90 else 0)
    grown = a.filter(ImageFilter.MaxFilter(3))
    edge = Image.new('RGBA', img.size, colour)
    base = Image.new('RGBA', img.size, (0, 0, 0, 0))
    base.paste(edge, (0, 0), grown)
    base.alpha_composite(img)
    return base


# ───────── Riverside Steps and Reedbank ─────────
# Bands (fraction of height): embankment wall 23-34%·towpath 68-74%·river wall 74-86%·shingle 86-88%·river below.
def riverside():
    img = Image.new('RGBA', (HW, HH), (120, 180, 240, 255))
    img.alpha_composite(backdrop(0, 1180, 250, 150), (0, 0))
    d = ImageDraw.Draw(img)
    grass_strip(d, 0, 140, HW, 160, seed=21)
    hedge(d, 0, HW, 140, 150, seed=22)
    # the town embankment, with stairs climbing to the square at the west end
    stone_wall(d, 0, 158, HW, 232, base=(196, 170, 128), seed=23)
    d.rectangle([0, 154, HW, 159], fill=(224, 204, 160))
    d.line([0, 154, HW, 154], fill=(244, 230, 196))
    for i in range(8):
        x0, y0 = 4 + i * 10, 232 - i * 10
        d.rectangle([x0, y0 - 3, 92, y0 + 6], fill=(212, 190, 150))
        d.line([x0, y0 - 3, 92, y0 - 3], fill=(240, 224, 190))
        d.line([x0, y0 + 6, 92, y0 + 6], fill=(140, 118, 90))
    d.rectangle([92, 150, 97, 234], fill=(160, 138, 104))
    # towpath
    dirt_path(d, 0, 232, HW, 252, seed=24, base=(196, 158, 104))
    d.line([0, 232, HW, 232], fill=(128, 104, 74))
    reeds(d, 220, 300, 238, seed=27, density=.35, height=(6, 12))
    # river wall: a pale band where the water stood until yesterday, dry stone below it
    stone_wall(d, 0, 252, HW, 292, base=(150, 140, 116), seed=30)
    d.line([0, 252, HW, 252], fill=(214, 196, 150))
    for x in range(HW):
        d.line([x, 255, x, 259], fill=(238, 234, 214) if (x // 5) % 11 else (220, 214, 192))
        if (x * 13) % 11 < 2:
            d.line([x, 260, x, 263 + (x % 5)], fill=(176, 182, 150))
    for x in range(HW):  # the slick line where the river sits now, far below
        d.point((x, 286 + (x * 7) % 2), fill=(70, 92, 66))
        d.point((x, 288), fill=(58, 76, 56))
    # steps cut into the river wall, dry for the first time in years
    for i in range(5):
        x0, y0 = 146 + i * 2, 256 + i * 8
        d.rectangle([x0, y0, x0 + 40, y0 + 6], fill=(196, 186, 160))
        d.line([x0, y0, x0 + 40, y0], fill=(232, 226, 206))
        d.line([x0, y0 + 6, x0 + 40, y0 + 6], fill=(104, 96, 80))
    # the old channel: an arched culvert in the river wall at the east end
    d.rectangle([600, 268, 652, 292], fill=(30, 36, 48))
    d.pieslice([600, 254, 652, 284], 180, 360, fill=(30, 36, 48))
    d.arc([598, 252, 654, 286], 180, 360, fill=(222, 204, 166), width=3)
    water(d, 604, 286, 648, 292, seed=31, light=(60, 110, 160), deep=(30, 70, 120))
    # shingle and the low river
    for y in range(292, 300):
        d.line([0, y, HW, y], fill=lerp((168, 150, 118), (128, 110, 86), (y - 292) / 8))
    r = random.Random(25)
    for _ in range(700):
        d.point((r.randint(0, HW), r.randint(292, 300)), fill=r.choice([(196, 186, 164), (110, 96, 78), (150, 140, 120)]))
    water(d, 0, 300, HW, HH, seed=26)
    reeds(d, 0, HW, HH, seed=29, height=(8, 16), density=.22)
    return up(img)


# ───────── The Old Tollhouse (interior) ─────────
def tollhouse():
    img = Image.new('RGBA', (HW, HH), (60, 44, 36, 255))
    d = ImageDraw.Draw(img)
    # timber-and-plaster walls
    for y in range(0, 236):
        d.line([0, y, HW, y], fill=lerp((214, 196, 160), (176, 154, 120), y / 236))
    r = random.Random(31)
    for _ in range(2600):
        d.point((r.randint(0, HW), r.randint(0, 236)), fill=r.choice([(196, 176, 140), (226, 210, 178), (184, 162, 126)]))
    for x in [0, 120, 300, 470, 640]:
        d.rectangle([x, 0, x + 14, 236], fill=(104, 70, 42))
        d.line([x, 0, x, 236], fill=(140, 98, 60))
        d.line([x + 14, 0, x + 14, 236], fill=(70, 46, 28))
    d.rectangle([0, 0, HW, 18], fill=(90, 60, 36))
    d.rectangle([0, 96, HW, 104], fill=(104, 70, 42))
    d.line([0, 96, HW, 96], fill=(140, 98, 60))
    # window with the hedge and the mill beyond
    d.rectangle([330, 30, 446, 92], fill=(70, 48, 30))
    view = lane.crop((820, 120, 1120, 280)).resize((108, 56), Image.LANCZOS)
    img.alpha_composite(view, (334, 34))
    d.line([388, 34, 388, 90], fill=(70, 48, 30), width=3)
    d.line([334, 62, 442, 62], fill=(70, 48, 30), width=3)
    d.rectangle([326, 92, 450, 98], fill=(150, 108, 66))
    # front door (to the cart road) at the west
    d.rectangle([22, 110, 92, 236], fill=(60, 38, 24))
    d.rectangle([28, 116, 86, 236], fill=(126, 84, 46))
    for x in range(30, 86, 9):
        d.line([x, 116, x, 236], fill=(98, 64, 34))
    d.rectangle([28, 150, 86, 156], fill=(76, 52, 32))
    d.rectangle([28, 206, 86, 212], fill=(76, 52, 32))
    d.rectangle([78, 176, 82, 184], fill=(222, 186, 96))
    # side door (to the reedbank) at the east, drawn shut; the game draws the bolt and the open door
    d.rectangle([566, 110, 636, 236], fill=(60, 38, 24))
    d.rectangle([572, 116, 630, 236], fill=(118, 80, 44))
    for x in range(574, 630, 9):
        d.line([x, 116, x, 236], fill=(92, 60, 32))
    d.rectangle([572, 150, 630, 156], fill=(70, 48, 30))
    d.rectangle([572, 206, 630, 212], fill=(70, 48, 30))
    # keeper's desk with the ledger and a lamp
    d.rectangle([180, 170, 290, 178], fill=(146, 98, 54))
    d.line([180, 170, 290, 170], fill=(186, 132, 76))
    d.rectangle([186, 178, 194, 236], fill=(104, 68, 38))
    d.rectangle([276, 178, 284, 236], fill=(104, 68, 38))
    d.rectangle([206, 160, 248, 170], fill=(236, 226, 196))
    d.line([227, 160, 227, 170], fill=(150, 130, 100))
    for i, c in enumerate([(176, 40, 36), (52, 86, 170), (226, 172, 64)]):
        d.ellipse([230 + i * 6, 163, 234 + i * 6, 167], fill=c)
    d.rectangle([262, 152, 270, 170], fill=(80, 56, 34))
    d.ellipse([259, 144, 273, 156], fill=(255, 216, 120))
    # shelves of old crossing orders, a stool, seal press and a coat on a peg
    for y in (110, 132):
        d.rectangle([480, y, 556, y + 4], fill=(120, 82, 46))
        for x in range(484, 552, 7):
            h = r.randint(10, 16)
            d.rectangle([x, y - h, x + 5, y], fill=r.choice([(214, 198, 160), (184, 150, 110), (150, 74, 54), (98, 110, 146)]))
    d.rectangle([140, 206, 166, 212], fill=(132, 90, 50))
    d.rectangle([144, 212, 148, 236], fill=(104, 68, 38))
    d.rectangle([158, 212, 162, 236], fill=(104, 68, 38))
    d.rectangle([116, 120, 120, 126], fill=(80, 56, 34))
    d.polygon([(110, 126), (128, 126), (132, 170), (106, 170)], fill=(70, 96, 132))
    # floorboards
    for y in range(236, HH):
        d.line([0, y, HW, y], fill=lerp((150, 104, 62), (110, 74, 44), (y - 236) / (HH - 236)))
    for y in range(240, HH, 12):
        d.line([0, y, HW, y], fill=(92, 62, 36))
    for y in range(240, HH, 12):
        off = (y // 12 % 3) * 40
        for x in range(off, HW, 120):
            d.line([x, y, x, y + 11], fill=(92, 62, 36))
    d.rectangle([0, 230, HW, 238], fill=(84, 56, 34))
    # warm light from the window
    glow = Image.new('RGBA', (HW, HH), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.polygon([(334, 98), (446, 98), (520, 330), (300, 330)], fill=(255, 226, 150, 40))
    img.alpha_composite(glow)
    return up(img)


# ───────── Mill Pond and Orchard ─────────
def meadow(d, x0, y0, x1, y1, seed):
    r = random.Random(seed)
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0)
        d.line([x0, y, x1, y], fill=lerp((126, 178, 70), (84, 140, 52), t))
    for _ in range((x1 - x0) * (y1 - y0) // 160):  # darker and lighter patches
        x, y = r.randint(x0, x1), r.randint(y0, y1)
        w, h = r.randint(10, 34), r.randint(3, 7)
        d.ellipse([x, y, x + w, y + h], fill=r.choice([(98, 154, 58), (140, 190, 82), (110, 166, 64)]))
    for _ in range((x1 - x0) * (y1 - y0) // 7):
        x, y = r.randint(x0, x1), r.randint(y0 + 2, y1)
        d.line([x, y, x + r.choice([-1, 0, 1]), y - r.randint(1, 3)], fill=r.choice([(154, 204, 92), (76, 128, 48), (118, 174, 70)]))
    for _ in range((x1 - x0) // 4):
        x, y = r.randint(x0, x1), r.randint(y0 + 2, y1)
        c = r.choice([(250, 246, 230), (246, 208, 80), (150, 150, 236), (236, 150, 196)])
        d.point((x, y), fill=c)


def pond():
    img = Image.new('RGBA', (HW, HH), (120, 180, 240, 255))
    sky = backdrop(260, 1180, 262, 172)
    img.alpha_composite(sky, (0, 0))
    d = ImageDraw.Draw(img)
    meadow(d, 0, 160, HW, HH, seed=41)
    # mill pond behind the cart track, full to the brim behind the jammed sluice
    d.ellipse([8, 162, 330, 206], fill=(58, 108, 64))
    pondimg = Image.new('RGBA', (HW, HH), (0, 0, 0, 0))
    water(ImageDraw.Draw(pondimg), 10, 164, 330, 204, seed=43, light=(110, 176, 230))
    mask = Image.new('L', (HW, HH), 0)
    ImageDraw.Draw(mask).ellipse([12, 165, 326, 203], fill=255)
    img.paste(pondimg, (0, 0), mask)
    reeds(d, 14, 110, 194, seed=44, density=.5)
    reeds(d, 260, 326, 198, seed=45, density=.5)
    # the orchard on the rise to the east, behind a low wall
    for i, (x, s) in enumerate([(392, 40), (446, 46), (500, 40), (556, 48), (612, 42), (664, 46), (420, 34), (528, 36), (640, 34)]):
        tree(d, x, 196 + (i % 3) * 3, s, seed=42 + i, apples=True)
    stone_wall(d, 360, 198, 680, 206, base=(190, 170, 132), seed=48)
    # cart track (upper entrance) and the channel path (lower) that join by the mill gate
    dirt_path(d, 0, 206, HW, 222, seed=46, base=(206, 166, 108))
    for x in range(0, HW, 2):
        d.point((x, 211), fill=(170, 130, 84))
        d.point((x, 218), fill=(170, 130, 84))
    dirt_path(d, 0, 278, 460, 290, seed=47, base=(190, 152, 104))
    d.polygon([(460, 278), (600, 222), (636, 222), (480, 290), (460, 290)], fill=(196, 158, 108))
    # an old channel cut runs along the lower path from the reedbank
    water(d, 0, 292, 420, 298, seed=50, light=(80, 140, 200))
    d.line([0, 291, 420, 291], fill=(120, 96, 66))
    d.line([0, 299, 420, 299], fill=(120, 96, 66))
    reeds(d, 0, HW, HH, seed=49, height=(6, 14), density=.22)
    return up(img)


# ───────── Creatures ─────────
def milljaw():
    b = load('beetle')
    px = b.load()
    w, h = b.size
    # remove the great horn: the Milljaw is low and heavy, all jaw
    for y in range(h):
        for x in range(w):
            if (x < 70 and y < 92) or (x < 108 and y < 58) or (x < 46 and y < 108):
                px[x, y] = (0, 0, 0, 0)
    # dusty brown shell, flour caught in every seam
    for y in range(h):
        for x in range(w):
            r_, g, b_, a = px[x, y]
            if a < 10:
                continue
            if b_ > r_ + 12 and b_ > g:          # blue shell -> dusty umber
                lum = (r_ * .3 + g * .59 + b_ * .11) / 255
                c = lerp((52, 34, 26), (176, 124, 78), min(1, lum * 1.6))
                px[x, y] = c + (a,)
            elif r_ > 150 and g < 80 and b_ < 70:  # red legs -> dark chitin
                px[x, y] = (int(r_ * .55), int(g * .7 + 20), int(b_ * .6 + 14), a)
    r = random.Random(51)
    d = ImageDraw.Draw(b)
    # chipped amber mandibles, as long as the head
    for (oy, flip) in [(100, -1), (118, 1)]:
        pts = [(70, oy), (52, oy - flip * 14), (24, oy - flip * 16), (2, oy - flip * 6), (4, oy + flip * 2),
               (20, oy - flip * 4), (40, oy - flip * 4), (60, oy + flip * 8)]
        d.polygon(pts, fill=(232, 160, 44, 255), outline=(84, 40, 12, 255))
        d.line([(54, oy - flip * 10), (20, oy - flip * 12)], fill=(255, 226, 140, 255), width=3)
        d.polygon([(30, oy - flip * 4), (38, oy - flip * 4), (34, oy - flip * 10)], fill=(84, 40, 12, 255))  # chip
        d.line([(4, oy - flip * 4), (12, oy - flip * 10)], fill=(84, 40, 12, 255), width=2)
    # flour in the joints and on the shell edge
    for _ in range(160):
        x, y = r.randint(40, 270), r.randint(95, 170)
        if px[x, y][3] > 100:
            d.point((x, y), fill=(250, 244, 226, 255))
    for _ in range(90):
        x = r.randint(80, 270)
        for y in range(40, 170):
            if px[x, y][3] > 100:
                d.point((x, y + r.randint(0, 3)), fill=(246, 238, 214, 255))
                break
    # squat, heavy silhouette
    bbox = b.getbbox()
    b = b.crop(bbox)
    b = b.resize((int(b.width * 1.08), int(b.height * .82)), Image.LANCZOS)
    return b


def hound():
    wolf = load('wolf')
    px = wolf.load()
    for y in range(wolf.height):
        for x in range(wolf.width):
            r_, g, b_, a = px[x, y]
            if a < 10:
                continue
            if g > r_ + 25 and g > b_ + 10 and r_ < 140:  # background spill around the thorns
                if a < 250:
                    px[x, y] = (0, 0, 0, 0)
                    continue
            spread = max(r_, g, b_) - min(r_, g, b_)
            if spread < 46:  # grey fur -> russet briar hound
                lum = (r_ + g + b_) / 765
                px[x, y] = lerp((54, 26, 20), (214, 142, 84), min(1, lum * 1.15)) + (a,)
    hnd = wolf.resize((int(wolf.width * .72), int(wolf.height * .72)), Image.LANCZOS)
    return hnd.crop(hnd.getbbox())


def horse():
    """A chestnut cart horse in a half-harness, facing left, on the 2-pixel grid."""
    img = Image.new('RGBA', (92, 70), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    coat, dark, light, mane = (156, 84, 44, 255), (104, 52, 30, 255), (196, 122, 70, 255), (62, 34, 24, 255)
    # legs
    for x in (26, 34, 62, 70):
        d.rectangle([x, 44, x + 5, 64], fill=dark if x in (34, 70) else coat)
        d.rectangle([x - 1, 62, x + 6, 66], fill=(52, 36, 30, 255))
        d.rectangle([x, 58, x + 5, 61], fill=(240, 232, 214, 255) if x == 26 else (0, 0, 0, 0))
    # body
    d.ellipse([22, 24, 82, 52], fill=coat)
    d.ellipse([28, 26, 70, 40], fill=light)
    # tail
    d.polygon([(80, 30), (90, 36), (88, 58), (82, 48)], fill=mane)
    # neck and head
    d.polygon([(22, 32), (14, 10), (24, 6), (36, 28)], fill=coat)
    d.polygon([(14, 10), (2, 18), (4, 24), (12, 22), (20, 14)], fill=coat)
    d.rectangle([2, 19, 7, 24], fill=dark)
    d.polygon([(18, 4), (24, 6), (34, 26), (28, 26)], fill=mane)
    d.polygon([(19, 2), (22, 0), (22, 6)], fill=coat)
    d.point((12, 13), fill=(20, 14, 12, 255))
    d.point((13, 13), fill=(20, 14, 12, 255))
    d.line([(6, 13), (10, 12)], fill=(250, 240, 220, 255))  # blaze
    # torn harness: collar and a trailing trace
    d.ellipse([18, 22, 32, 38], outline=(70, 44, 26, 255), width=3)
    d.line([(32, 34), (60, 36)], fill=(70, 44, 26, 255), width=2)
    d.line([(60, 36), (70, 46)], fill=(70, 44, 26, 255), width=2)
    d.rectangle([28, 30, 31, 33], fill=(222, 186, 96, 255))
    return outline(up(img))


def wagon():
    """The flour wagon, still loaded."""
    img = Image.new('RGBA', (110, 70), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    wood, dark, light = (150, 100, 56, 255), (92, 60, 34, 255), (192, 140, 86, 255)
    # sacks
    for i, (x, y) in enumerate([(22, 16), (38, 12), (54, 14), (70, 16), (30, 4), (48, 2), (64, 6)]):
        d.ellipse([x, y, x + 18, y + 20], fill=(234, 222, 192, 255))
        d.ellipse([x + 2, y + 2, x + 10, y + 10], fill=(250, 244, 226, 255))
        d.line([(x + 6, y + 2), (x + 12, y + 2)], fill=(160, 140, 108, 255))
        d.point((x + 9, y + 12), fill=(184, 120, 60, 255))
    # bed
    d.rectangle([14, 30, 96, 44], fill=wood)
    d.line([(14, 30), (96, 30)], fill=light)
    d.line([(14, 44), (96, 44)], fill=dark)
    for x in range(20, 96, 12):
        d.line([(x, 31), (x, 43)], fill=dark)
    # shafts resting on the ground (no horse)
    d.line([(14, 40), (0, 58)], fill=dark, width=3)
    d.line([(14, 36), (2, 52)], fill=wood, width=2)
    # wheels
    for cx in (30, 82):
        d.ellipse([cx - 13, 38, cx + 13, 64], fill=dark)
        d.ellipse([cx - 10, 41, cx + 10, 61], fill=(0, 0, 0, 0))
        d.ellipse([cx - 10, 41, cx + 10, 61], outline=wood, width=2)
        for a in range(0, 360, 45):
            d.line([(cx, 51), (cx + math.cos(math.radians(a)) * 10, 51 + math.sin(math.radians(a)) * 10)], fill=wood)
        d.ellipse([cx - 2, 49, cx + 2, 53], fill=light)
    return outline(up(img))


if __name__ == '__main__':
    save(riverside(), 'riverside')
    save(tollhouse(), 'tollhouse')
    save(pond(), 'pond')
    save(milljaw(), 'milljaw', 92)
    save(hound(), 'hound', 92)
    save(horse(), 'horse', 95)
    save(wagon(), 'wagon', 95)
