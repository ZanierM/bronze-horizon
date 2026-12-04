"""Paint the cart road's wheel ruts: a see-through overlay on the 2-pixel grid,
with shaded grooves, spilled grain and hoof prints. Run from the repository root:
python3 tools/paint_ruts.py"""
import math, random
from PIL import Image

W, H = 590, 44            # painting grid; saved at 2x
r = random.Random(23)


def ruts():
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = img.load()

    def put(x, y, c, a):
        if 0 <= x < W and 0 <= y < H:
            old = px[x, y]
            if old[3] < a:
                px[x, y] = c + (a,)

    shade, deep, lip = (96, 54, 20), (66, 34, 12), (255, 232, 168)
    # two ruts, the far one a little higher; both wander gently, with crumbling, uneven edges
    for base, amp, phase, width in ((11, 3.0, .4, 4), (28, 3.4, 1.3, 5)):
        fade, top_j, bot_j = 1.0, 0, 0
        for x in range(W):
            if r.random() < .012:
                fade = r.choice([.5, .7, 1, 1, 1])
            if r.random() < .3:
                top_j = max(-1, min(1, top_j + r.choice([-1, 1])))
            if r.random() < .3:
                bot_j = max(-1, min(1, bot_j + r.choice([-1, 1])))
            yc = base + amp * math.sin(x / 95 + phase) + 1.2 * math.sin(x / 31 + phase * 3)
            y0 = round(yc) + top_j
            y1 = round(yc) + width + bot_j
            put(x, y0 - 1, lip, int(50 * fade))                     # crumbled far edge, catching light
            for y in range(y0, y1):
                v = (y - y0) / max(1, y1 - y0)
                a = 175 - v * 110                                   # shadow under the far wall, lighter floor
                put(x, y, deep if v < .3 else shade, int(a * fade))
            put(x, y1, lip, int(110 * fade))                        # lit near lip
            if r.random() < .5:
                put(x, y1 + 1, lip, int(50 * fade))
            if r.random() < .06:                                    # crumbs
                put(x, r.choice([y0 - 2, y1 + 2]), deep, int(100 * fade))
            if r.random() < .04:                                    # spilled grain in the groove
                gy = r.randint(y0 + 1, max(y0 + 1, y1 - 1))
                put(x, gy, (246, 200, 76), 255)
                put(x + 1, gy, (255, 236, 150), 230)
    # hoof prints along the middle of the track
    x = 6
    while x < W:
        y = 20 + round(2 * math.sin(x / 70)) + (2 if (x // 17) % 2 else -1)
        for dx, dy, a in ((0, 0, 110), (1, 0, 120), (2, 0, 110), (0, -1, 70), (2, -1, 70)):
            put(x + dx, y + dy, (88, 50, 20), a)
        put(x + 1, y + 1, (255, 232, 168), 60)
        x += r.randint(14, 20)
    return img.resize((W * 2, H * 2), Image.NEAREST)


if __name__ == '__main__':
    im = ruts()
    im.save('assets/ruts.webp', 'WEBP', lossless=True)
    print('wrote ruts', im.size)
