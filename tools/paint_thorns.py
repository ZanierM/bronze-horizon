"""Paint the briar tangle jamming the mill wheel: shaded woody stems, thorns,
leaves and a few rose hips, on the 2-pixel grid. Run from the repository root:
python3 tools/paint_thorns.py"""
import math, random
from PIL import Image

W, H = 62, 54
r = random.Random(5)
OUT = (28, 20, 12, 255)


def bez(p0, p1, p2, p3, n=60):
    for i in range(n + 1):
        t = i / n
        yield tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
                    for a, b, c, d in zip(p0, p1, p2, p3))


def thorns():
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = img.load()
    body = {}          # pixel -> colour, painted back to front
    stems = []
    for k in range(13):
        a = r.uniform(0, math.pi)
        cx, cy = W / 2 + r.uniform(-8, 8), H * .58 + r.uniform(-6, 6)
        L = r.uniform(18, 30)
        p0 = (cx - math.cos(a) * L, cy + math.sin(a) * L * .7)
        p3 = (cx + math.cos(a) * L, cy - math.sin(a) * L * .7)
        p1 = (p0[0] + r.uniform(-14, 14), p0[1] + r.uniform(-16, 6))
        p2 = (p3[0] + r.uniform(-14, 14), p3[1] + r.uniform(-6, 16))
        base = r.choice([(70, 56, 30), (62, 74, 34), (78, 58, 30), (56, 66, 30)])
        stems.append((p0, p1, p2, p3, r.uniform(1.2, 2.2), base))
    tips = []
    for p0, p1, p2, p3, th, base in stems:
        pts = list(bez(p0, p1, p2, p3, 120))
        for k, (x, y) in enumerate(pts):
            rad = th * (1 - .35 * k / len(pts))
            for yy in range(int(y - rad - 1), int(y + rad + 2)):
                for xx in range(int(x - rad - 1), int(x + rad + 2)):
                    dy = yy - y
                    if (xx - x) ** 2 + dy ** 2 <= rad * rad and 0 <= xx < W and 0 <= yy < H:
                        lit = -dy / max(rad, .1)               # top of the stem catches the light
                        k_ = 1 + .35 * lit
                        body[(xx, yy)] = tuple(max(0, min(255, int(c * k_))) for c in base)
            if k % 14 == 7:                                     # a thorn, pointing away from the curve
                x2, y2 = pts[min(k + 1, len(pts) - 1)]
                nx, ny = -(y2 - y), (x2 - x)
                L = math.hypot(nx, ny) or 1
                side = 1 if (k // 14) % 2 else -1
                tips.append((x + side * nx / L * (rad + 1.6), y + side * ny / L * (rad + 1.6)))
    for (x, y), c in body.items():
        px[x, y] = c + (255,)
    for x, y in tips:
        x, y = round(x), round(y)
        if 0 <= x < W and 0 <= y < H and px[x, y][3] == 0:
            px[x, y] = (226, 206, 150, 255)
    # leaves and rose hips
    keys = sorted(body)
    for _ in range(34):
        x, y = r.choice(keys)
        for dx, dy, c in ((0, 0, (70, 120, 44)), (1, 0, (98, 150, 58)), (-1, 0, (52, 92, 34)), (0, -1, (120, 170, 70))):
            if 0 <= x + dx < W and 0 <= y + dy - 2 < H:
                px[x + dx, y + dy - 2] = c + (255,)
    for _ in range(6):
        x, y = r.choice(keys)
        if 1 <= x < W - 1 and 2 <= y < H:
            px[x, y - 1] = (176, 40, 30, 255)
            px[x + 1, y - 1] = (120, 24, 20, 255)
            px[x, y - 2] = (240, 110, 80, 255)
    # outline
    solid = {(x, y) for x in range(W) for y in range(H) if px[x, y][3] > 0}
    for x, y in list(solid):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < W and 0 <= q[1] < H and q not in solid:
                px[q] = OUT
    return img.resize((W * 2, H * 2), Image.NEAREST)


if __name__ == '__main__':
    im = thorns()
    im.save('assets/thorns.webp', 'WEBP', lossless=True)
    print('wrote thorns', im.size)
