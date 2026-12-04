"""Paint the chewed wagon trace lying on the cart road: a leather strap with
stitching, a brass buckle and a frayed end. Run from the repository root:
python3 tools/paint_harness.py"""
import math, random
from PIL import Image

W, H = 46, 16
OUT = (30, 16, 8, 255)
LEATHER = [(62, 34, 16), (104, 60, 28), (146, 92, 48), (190, 134, 80)]


def harness():
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = img.load()
    r = random.Random(4)
    body = set()
    # the strap lies in a lazy S across the dust, 3 pixels thick
    for x in range(2, 40):
        yc = 9 - 3.2 * math.sin((x - 2) / 38 * math.pi * 1.4) + (x / 40) * 1.5
        for k in range(3):
            y = round(yc) - 1 + k
            body.add((x, y))
            px[x, y] = LEATHER[3 - k] + (255,) if k == 0 else LEATHER[2 - k + 1] + (255,) if k == 1 else LEATHER[0] + (255,)
        if x % 3 == 0 and 6 < x < 36:                 # stitching along the top
            px[x, round(yc) - 1] = (222, 186, 122, 255)
    # frayed, chewed end on the right
    for x, y in ((40, 7), (41, 8), (40, 9), (42, 7), (41, 10), (43, 9)):
        px[x, y] = LEATHER[1 + (x + y) % 2] + (255,)
        body.add((x, y))
    # brass buckle near the left end
    bx, by = 8, round(9 - 3.2 * math.sin(6 / 38 * math.pi * 1.4)) - 3
    for x in range(bx, bx + 6):
        for y in range(by, by + 7):
            edge = x in (bx, bx + 5) or y in (by, by + 6)
            if edge:
                px[x, y] = (236, 196, 92, 255) if (y == by or x == bx) else (150, 104, 34, 255)
                body.add((x, y))
    px[bx + 3, by + 2] = (255, 240, 180, 255)
    px[bx + 3, by + 3] = (120, 80, 26, 255)
    px[bx + 3, by + 4] = (120, 80, 26, 255)
    # outline
    for x, y in list(body):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < W and 0 <= q[1] < H and q not in body and px[q][3] == 0:
                px[q] = OUT
    # a soft shadow on the road under it
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sp = sh.load()
    for x, y in body:
        if 0 <= y + 2 < H:
            sp[x, y + 2] = (70, 40, 14, 80)
    sh.alpha_composite(img)
    return sh.resize((W * 2, H * 2), Image.NEAREST)


if __name__ == '__main__':
    im = harness()
    im.save('assets/harness.webp', 'WEBP', lossless=True)
    print('wrote harness', im.size)
