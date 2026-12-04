"""Restyle Ilyan's battle sprite to match Rowan's and Mara's: solid silhouette,
deeper contrast, banded shading, inked inner lines and a dark outline.
Reads tools/src/wind_original.webp, writes assets/wind.webp.
Run from the repository root:  python3 tools/restyle_ilyan.py"""
from PIL import Image, ImageEnhance, ImageFilter

OUT = (30, 18, 14)


def restyle():
    src = Image.open('tools/src/wind_original.webp').convert('RGBA')
    w, h = src.size
    a = src.getchannel('A')
    # 1. a solid silhouette: the faded cloak edge becomes cloth, not mist
    solid = a.point(lambda v: 255 if v > 70 else 0)
    rgb = Image.new('RGB', (w, h), (0, 0, 0))
    rgb.paste(src.convert('RGB'), mask=a)
    # un-premultiply the faint edge so it isn't washed out
    px, ap = rgb.load(), a.load()
    base = src.load()
    for y in range(h):
        for x in range(w):
            if 70 < ap[x, y] < 255:
                px[x, y] = base[x, y][:3]
    # 2. deeper contrast and richer colour, like the other battle sprites
    rgb = ImageEnhance.Contrast(rgb).enhance(1.2)
    rgb = ImageEnhance.Color(rgb).enhance(1.22)
    rgb = rgb.point(lambda v: int(255 * (v / 255) ** 1.1))
    # 3. banded shading from a limited palette
    pal = rgb.quantize(colors=56, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    # 4. ink the inner lines: strong luminance edges go dark
    lum = pal.convert('L')
    edges = lum.filter(ImageFilter.FIND_EDGES).load()
    pp, sp = pal.load(), solid.load()
    for y in range(h):
        for x in range(w):
            if sp[x, y] and edges[x, y] > 120:
                r, g, b = pp[x, y]
                pp[x, y] = (int(r * .6 + OUT[0] * .4), int(g * .6 + OUT[1] * .4), int(b * .6 + OUT[2] * .4))
    out = Image.new('RGBA', (w + 2, h + 2), (0, 0, 0, 0))
    out.paste(pal.convert('RGBA'), (1, 1), solid)
    # 5. dark outline around the silhouette
    op = out.load()
    ring = []
    for y in range(h + 2):
        for x in range(w + 2):
            if op[x, y][3] == 0 and any(0 <= x + dx < w + 2 and 0 <= y + dy < h + 2 and op[x + dx, y + dy][3] == 255
                                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                ring.append((x, y))
    for p in ring:
        op[p] = OUT + (255,)
    return out


if __name__ == '__main__':
    im = restyle()
    im.save('assets/wind.webp', 'WEBP', lossless=True)
    print('wrote wind', im.size)
