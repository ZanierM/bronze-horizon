"""Repaint walk sheets so each character matches their portrait.

The approved walk sheets are 448x448: a 4x4 grid of 112px frames whose rows are
front, side (facing right), back and three-quarter (facing right). This tool edits
those frames instead of drawing new ones, so every frame keeps its pose, outline
and shading. New parts (caps, beards, headscarves) are drawn on the sheets' own
3-pixel grid. Run from the repository root:  python3 tools/repaint_sprites.py
"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd

A = 'assets/'
SRC = 'tools/src/'   # the untouched sheets these edits start from
F = 112           # frame size
G = 3             # art pixel size of the walk sheets
FRONT, SIDE, BACK, THREE = range(4)
OUTLINE = (38, 26, 24)


def load(name):
    return np.array(Image.open(A + name + '.webp').convert('RGBA')).astype(np.int32)


def save(arr, name):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA').save(A + name + '.webp', 'WEBP', lossless=True, method=6)
    print('wrote', name)


def hsv(a):
    rgb = a[..., :3].astype(float) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn
    safe = np.where(d > 1e-6, d, 1)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(r == mx, (g - b) / safe, np.where(g == mx, 2 + (b - r) / safe, 4 + (r - g) / safe))
    h = np.where(d > 1e-6, (h / 6) % 1 * 360, 0)
    s = np.where(mx > 0, d / np.where(mx > 0, mx, 1), 0)
    return h, s, mx


def lum(a):
    return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11


def classify(a):
    """Rough material classes for the walk sheets."""
    h, s, v = hsv(a)
    op = a[..., 3] > 128
    c = np.full(a.shape[:2], '', dtype=object)
    c[op] = 'oth'
    c[op & (v < .24)] = 'out'
    rest = op & (v >= .24)
    c[rest & (h >= 38) & (h < 70) & (s > .5)] = 'yel'
    c[rest & ((h >= 330) | (h < 6)) & (s > .55) & (v > .45)] = 'crim'
    c[rest & (h >= 75) & (h < 190)] = 'grn'
    c[rest & ((h < 38) | (h >= 345)) & (s > .38) & (v < .82) & (c != 'crim')] = 'brn'
    c[rest & (h >= 8) & (h < 45) & (s <= .55) & (v >= .74)] = 'skin'
    c[rest & (s < .16) & (v > .6)] = 'wht'
    return c


def ramp(stops, t):
    """Colour at t (0..1) along a list of RGB stops."""
    t = np.clip(t, 0, 1) * (len(stops) - 1)
    i = np.minimum(t.astype(int), len(stops) - 2)
    f = (t - i)[..., None]
    s = np.array(stops, dtype=float)
    return (s[i] * (1 - f) + s[i + 1] * f).astype(np.int32)


def recolour(fr, mask, stops, lo=30, hi=210):
    t = (lum(fr[mask]) - lo) / (hi - lo)
    fr[mask, :3] = ramp(stops, t)


def cells_to_frame(fr, cells, x0, y0):
    """Paint a small art-grid image (h,w,4 uint8 with alpha) onto the frame at pixel x0,y0."""
    big = np.repeat(np.repeat(cells, G, 0), G, 1)
    h, w = big.shape[:2]
    ys, xs = slice(max(0, y0), min(F, y0 + h)), slice(max(0, x0), min(F, x0 + w))
    sub = big[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
    m = sub[..., 3] > 0
    fr[ys, xs][m] = sub[m]


def shape_cells(inside, colour_at, outline=OUTLINE, open_bottom=False, open_top=False):
    """Fill cells where inside is true with colour_at(u, v) and ring them with an outline."""
    h, w = inside.shape
    out = np.zeros((h + 2, w + 2, 4), np.int32)
    pad = np.zeros((h + 2, w + 2), bool)
    pad[1:-1, 1:-1] = inside
    ring = nd.binary_dilation(pad, np.ones((3, 3))) & ~pad
    if open_bottom:
        ring[-1, :] = False
    if open_top:
        ring[:2, :] = False
    out[ring] = outline + (255,)
    vv, uu = np.mgrid[0:h, 0:w]
    col = colour_at(uu / max(1, w - 1), vv / max(1, h - 1))
    inner = out[1:-1, 1:-1]
    inner[inside] = np.concatenate([col[inside], np.full((inside.sum(), 1), 255)], 1)
    return out


def frames(sheet):
    for r in range(4):
        for k in range(4):
            yield r, k, sheet[r * F:(r + 1) * F, k * F:(k + 1) * F]


# ───────── shared palettes ─────────
CREAM = [(112, 96, 78), (190, 174, 148), (236, 226, 202), (252, 248, 234)]
GREY_HAIR = [(66, 64, 74), (122, 120, 128), (182, 180, 182), (236, 234, 228)]


def neck_line(c, seed='yel'):
    """Top of the boy sheets' scarf: the head sits above it."""
    sc = (c == seed) | (c == 'crim')
    lab, n = nd.label(sc)
    tops = [np.where(lab == i)[0].min() for i in range(1, n + 1) if (lab == i).sum() >= 100]
    return min(tops)


def scarf_mask(fr, c, ny, seed='yel'):
    """The flapping scarf of the boy sheets: its cloth (yellow or green), red lining and shading."""
    h, sat, v = hsv(fr)
    Y = np.arange(F)[:, None]
    zone = (Y >= ny - 2) & (Y <= ny + 28) & (fr[..., 3] > 128)
    hue = ((h >= 35) & (h < 75)) if seed == 'yel' else ((h >= 75) & (h < 175))
    cloth = zone & (sat > .4) & (v > .28) & (hue | (h >= 318) | (h < 7)) & (c != 'skin')
    lab, n = nd.label(cloth)
    seeds = set(np.unique(lab[(c == seed) & zone])) - {0}
    return np.isin(lab, list(seeds))


def remove_scarf(fr, c, ny, fill_top, fill_low, chin, seed='yel', keep_rows=(20, 30)):
    """Take the scarf off: tails become empty air, the part on the body becomes clothes."""
    scarf = scarf_mask(fr, c, ny, seed)
    h, sat, v = hsv(fr)
    purple = (h > 235) & (h < 318)
    body = (fr[..., 3] > 128) & ~scarf & (c != 'out') & ~purple
    # what stays is whatever lies within the width of the torso and arms just below
    keep = np.zeros_like(scarf)
    xs = np.where(body[ny + keep_rows[0]:ny + keep_rows[1]].any(0))[0]
    keep[:, max(0, xs.min() - 2):xs.max() + 3] = True
    on_body = scarf & keep
    Y = np.arange(F)[:, None]
    t = (lum(fr) - 60) / 170
    top = on_body & (Y < chin + 5)
    low = on_body & (Y >= chin + 5)
    fr[top, :3] = ramp(fill_top, t[top])
    fr[low, :3] = ramp(fill_low, t[low] * .9)
    # the scarf's own outline, now inside the clothes
    rows = np.zeros_like(scarf)
    rows[np.where(scarf.any(1))[0]] = True
    solid = nd.binary_erosion(fr[..., 3] > 128, np.ones((7, 7)), border_value=0)
    seam = rows & keep & solid & (lum(fr) < 60) & ~scarf
    fr[seam, :3] = fill_low[1]
    fr[scarf & ~keep] = 0
    # dark outline left floating where a tail used to be
    alive = (fr[..., 3] > 128) & (lum(fr) > 60)
    stray = (fr[..., 3] > 0) & ~nd.binary_dilation(alive, np.ones((7, 7)))
    fr[stray] = 0
    # specks cut off from the figure
    lab, n = nd.label(fr[..., 3] > 0)
    for i in range(1, n + 1):
        if (lab == i).sum() < 60:
            fr[lab == i] = 0


def reoutline(fr, rows):
    """Dark edge on any part of the silhouette that was cut (within the given rows)."""
    m = fr[..., 3] > 128
    edge = m & ~nd.binary_erosion(m, np.ones((5, 5)), border_value=0)
    sel = np.zeros_like(m)
    sel[rows] = True
    edge &= sel & (lum(fr) > 70)
    fr[edge, :3] = OUTLINE


def flat_cap(heading, wc, hc, stops, brim=(30, 22, 18), straw=False):
    """A flat cap on the art grid. Returns cells (with outline)."""
    extra = 2 if heading == SIDE else 1 if heading == THREE else 0
    w = wc + extra
    vv, uu = np.mgrid[0:hc, 0:w]
    u = (uu + .5) / wc
    v = (vv + .5) / hc
    inside = (np.abs((u - .5) / .5) ** 2.4 + np.abs(1 - v) ** 2.2) <= 1
    if straw:   # a round crown on a brim all the way round
        inside = ((np.abs((u - .5) / .36) ** 2.6 + np.abs((1 - v) / .92) ** 2.4) <= 1) | (vv == hc - 1)
        extra = 0
    if extra:   # the peak juts out towards the facing side
        inside[-1, wc - 1:] = True
        inside[-2, wc - 1:wc + extra - 1] = True

    def col(uq, vq):
        t = .82 - .55 * (uu / max(1, w - 1)) - .35 * (vv / max(1, hc - 1))
        t = t + np.where((uu + vv) % 2 == 0, .05, -.05)     # tweed / weave
        out = ramp(stops, t)
        if straw:
            out[vv == hc - 2] = stops[1]                     # hatband
        else:
            out[(vv == round(hc * .45)) & (np.abs(uu - wc * .55) < wc * .18)] = stops[0]   # panel seam
        if heading in (FRONT, THREE):
            out[vv == hc - 1] = ramp(stops, np.full(w, .22))  # the peak, in shadow
        if extra:
            out[(vv >= hc - 2) & (uu >= wc - 1)] = stops[1]
        if not straw:
            out[(vv == 0) & (uu == wc // 2)] = stops[0]   # button
        return out
    return shape_cells(inside, col)


def beard(heading, wc, hc, stops):
    """A full beard on the art grid: wavy strands, scalloped tips, open at the top so it grows from the cheeks."""
    vv, uu = np.mgrid[0:hc, 0:wc]
    u = (uu + .5) / wc
    v = (vv + .5) / hc
    wave = .07 * np.sin(uu * 2.1)
    if heading == SIDE:
        inside = (u <= 1.02 - .42 * v ** 1.3 + wave) & (u >= .5 * v ** .9 - .05)
    elif heading == THREE:
        inside = np.abs(u - .56) * 2 <= 1.08 - .78 * v ** 1.4 + wave
    else:
        inside = np.abs(u - .5) * 2 <= 1.08 - .72 * v ** 1.5 + wave
    mid = .5 if heading == FRONT else .64 if heading == THREE else .8
    # cheeks show above the beard: only the moustache and the sideburns reach the top row
    if hc > 3:
        side = (u < .16) | (u > .84) if heading == FRONT else (u < .12) if heading == THREE else (u < .5 * 0)
        inside[0] &= (np.abs(u[0] - mid) < .26) | side[0]

    def col(uq, vq):
        t = 1 - .35 * np.abs(u - mid) * 2 - .55 * v + np.where(uu % 2 == 0, .06, -.08)   # strands
        out = ramp(stops, t)
        mo = (vv == 0) & (np.abs(u - mid) < .4)                 # moustache over the lip
        out[mo] = stops[3]
        out[(vv == 1) & (np.abs(u - mid) < .3)] = stops[1]      # its shadow
        return out
    return shape_cells(inside, col, open_top=True)


# ───────── Bram: the old miller from his portrait ─────────
BRAM_CAP = [(48, 32, 24), (92, 60, 38), (134, 90, 56), (174, 126, 80)]
BRAM_VEST = [(40, 26, 20), (78, 48, 32), (116, 74, 46), (152, 104, 66)]
BRAM_LEGS = [(34, 30, 34), (62, 56, 60), (92, 84, 84), (124, 114, 108)]
BRAM_BEARD = [(92, 90, 98), (150, 148, 152), (204, 202, 200), (244, 242, 236)]
CAP_DROP = {FRONT: 11, SIDE: 14, BACK: 10, THREE: 13}


def old_man(fr, heading, cap=BRAM_CAP, vest=BRAM_VEST, legs=BRAM_LEGS, hair=GREY_HAIR, whiskers=BRAM_BEARD):
    c = classify(fr)
    ny = neck_line(c)
    Y = np.arange(F)[:, None]
    op = fr[..., 3] > 128
    y0 = np.where(op.any(1))[0].min()
    # face: the largest patch of skin above the scarf
    face = (c == 'skin') & (Y < ny + 9)
    lab, n = nd.label(face)
    face = lab == 1 + int(np.argmax(nd.sum(face, lab, range(1, n + 1))))
    fy, fx = np.where(face)
    brow = fy.min() if heading != BACK else y0 + 27
    chin = fy.max() if heading != BACK else ny + 4
    # grey hair: everything hair-coloured around the head, but not the eyes inside the face
    hairish = op & (Y < max(ny, chin - 2)) & np.isin(c, ['brn', 'oth', 'crim', 'yel', 'grn'])
    if heading != BACK:
        inface = np.zeros_like(face)
        whites = np.where(((c == 'wht') & face.any(0)[None] & (Y < chin)).any(1))[0]
        eyes = whites.min() - 2 if len(whites) else brow + 3
        inface[eyes:chin + 1, fx.min() + 1:fx.max()] = True
        fringe = inface & (Y < eyes + 5) & np.isin(c, ['crim', 'brn']) & (lum(fr) > 62)
        hairish &= ~inface
        hairish |= fringe
    hairish &= ~scarf_mask(fr, c, ny)
    recolour(fr, hairish, hair, 40, 190)
    h, s, v = hsv(fr)
    lines = op & (Y < ny) & (c == 'out') & (s > .3) & ((h < 25) | (h > 330)) & (v > .12)
    if heading != BACK:
        lines &= ~inface
    fr[lines, :3] = (np.array(hair[0]) * .55).astype(np.int32)
    # body: tunic -> vest above the belt, trousers below; pale sleeves -> cream shirt
    grn = (c == 'grn') & (Y >= ny)
    counts = grn.sum(1)
    belt = next((y for y in range(ny + 16, ny + 36) if counts[y] <= 3), ny + 26)
    recolour(fr, grn & (Y < belt), vest, 40, 170)
    recolour(fr, grn & (Y >= belt), legs, 40, 170)
    recolour(fr, (c == 'wht') & (Y >= chin), CREAM, 120, 250)
    remove_scarf(fr, c, ny, CREAM, vest, chin)
    # green-black outline -> warm brown-black
    h, s, v = hsv(fr)
    dark = (fr[..., 3] > 128) & (v < .3) & (h > 70) & (h < 200)
    fr[dark, :3] = (fr[dark, :3] * .4 + np.array(OUTLINE) * .6).astype(np.int32)

    # a flat cap pulled down to the brow; the spiky crown underneath is gone
    op = fr[..., 3] > 128
    xs = np.where(op[brow - 8:brow - 1].any(0))[0]
    hx0, hx1 = xs.min(), xs.max()
    wc = max(8, int((hx1 - hx0 + 1) * .8) // G)
    hc = 5
    cx = (hx0 + hx1) // 2 + (3 if heading == SIDE else 2 if heading == THREE else 0)
    x0 = cx - (wc * G) // 2 - G
    lift = 0 if heading == BACK else 3
    top = brow - lift - hc * G - G
    fr[:min(brow - lift - 6, ny)] = 0
    cells_to_frame(fr, flat_cap(heading, wc, hc, cap).astype(np.int32), x0, top)
    if heading != BACK:   # the peak's shadow across the brow
        sh = (fr[..., 3] > 128) & (Y >= brow + G) & (Y < brow + G + 2) & (lum(fr) > 80)
        fr[sh, :3] = (fr[sh, :3] * .8).astype(np.int32)

    # a full grey beard over the mouth and chin
    if heading != BACK:
        top_b = int(brow + .7 * (chin - brow))
        lx = np.where((face & (Y >= top_b)).any(0))[0]
        if heading == SIDE:
            bx0, bx1 = (lx.min() + lx.max()) // 2 - 1, lx.max() + 5
        elif heading == THREE:
            bx0, bx1 = lx.min(), lx.max() + 4
        else:
            bx0, bx1 = lx.min() + 1, lx.max()
        bw = max(4, (bx1 - bx0) // G)
        bh = max(4, (chin + 9 - top_b) // G)
        cells_to_frame(fr, beard(heading, bw, bh, whiskers).astype(np.int32), bx0 - G, top_b - G)
    reoutline(fr, slice(0, ny + 30))
    return fr


def source(name):
    return np.array(Image.open(SRC + name + '.webp').convert('RGBA')).astype(np.int32)


def bram():
    sheet = source('bramSteps')
    for r, k, fr in frames(sheet):
        old_man(fr, r)
    save(sheet, 'bramSteps')


# ───────── women of the Vale, from the curly-haired walk sheet ─────────
def kerchief(heading, wc, hc, stops, dots=None):
    """A headscarf tied at the nape: a rounded crown, with the knot showing from behind and the side."""
    knot = heading in (BACK, SIDE, THREE)
    extra = 3 if knot else 0
    h = hc + extra
    vv, uu = np.mgrid[0:h, 0:wc]
    u = (uu + .5) / wc
    v = (vv + .5) / hc
    inside = ((np.abs((u - .5) / .5) ** 2.1 + np.abs(1 - v) ** 1.8) <= 1) & (vv < hc)
    if knot:
        kx = wc // 2 if heading == BACK else 1 if heading == SIDE else 2
        inside[hc - 1:hc + 1, max(0, kx - 1):kx + 2] = True            # the knot
        inside[hc + 1, max(0, kx - 2)] = inside[hc + 2, max(0, kx - 2)] = True    # two short tails, splayed
        inside[hc + 1, min(wc - 1, kx + 1)] = inside[hc + 2, min(wc - 1, kx + 2)] = True

    def col(uq, vq):
        t = .85 - .5 * (uu / max(1, wc - 1)) - .35 * (vv / max(1, h - 1)) + np.where((uu + vv) % 2 == 0, .03, -.03)
        out = ramp(stops, t)
        out[(vv == hc - 1)] = ramp(stops, np.full(int((vv == hc - 1).sum()), .35))   # folded hem
        if dots is not None:
            d = ((uu * 3 + vv * 5) % 7 == 0) & (vv < hc - 1)
            out[d] = dots
        return out
    return shape_cells(inside, col)


def woman(fr, heading, hair, blouse, dress, scarf=None, dots=None, cap=None, flour=False, seed=0):
    c = classify(fr)
    Y = np.arange(F)[:, None]
    op = fr[..., 3] > 128
    h, s, v = hsv(fr)
    face = (c == 'skin') & (Y < 60)
    lab, n = nd.label(face)
    fy = fx = np.array([], int)
    if n and heading != BACK:
        face = lab == 1 + int(np.argmax(nd.sum(face, lab, range(1, n + 1))))
        fy, fx = np.where(face)
    else:
        face[:] = False
    y0 = np.where(op.any(1))[0].min()
    brow = fy.min() if len(fy) else y0 + 24
    chin = fy.max() if len(fy) else 55
    # hair: everything above the collar that isn't face, eyes or mouth
    inface = np.zeros_like(op)
    if len(fy):
        inface[brow + 2:chin + 1, fx.min() + 1:fx.max()] = True
    hairish = op & (Y <= chin) & ~inface & (c != 'skin') & (c != 'out') & (c != 'wht')
    if len(fy):   # the fringe that falls over the brow, above the eyes
        whites = np.where(((c == 'wht') & inface).any(1))[0]
        eyes = whites.min() if len(whites) else brow + 6
        hairish |= inface & (Y < eyes - 1) & np.isin(c, ['brn', 'crim', 'oth']) & (lum(fr) > 50)
    recolour(fr, hairish, hair, 25, 150)
    lines = op & (Y <= chin) & ~inface & (c == 'out') & (v > .1) & (s > .3)
    fr[lines, :3] = (np.array(hair[0]) * .6).astype(np.int32)
    # clothes: the brown shirt and mustard cuffs become the blouse, the red-brown pinafore the dress;
    # boots and stockings stay as they are
    bottom = np.where(op.any(1))[0].max()
    body = op & (Y > chin) & (Y < bottom - 15) & (c != 'skin') & (c != 'out')
    warm = nd.median_filter(((h >= 13) & (h < 90)).astype(np.uint8), 5).astype(bool)
    recolour(fr, body & warm, blouse, 30, 200)
    recolour(fr, body & ~warm, dress, 25, 140)
    if flour:   # the miller is dusted white
        r = np.random.default_rng(seed)
        speck = body & (r.random(body.shape) < .05)
        fr[speck, :3] = (fr[speck, :3] * .3 + 236 * .7).astype(np.int32)
    # headscarf (or cap) over the crown: the goggles and the top of the curls are gone under it
    op = fr[..., 3] > 128
    xs = np.where(op[brow - 6:brow].any(0))[0]
    hx0, hx1 = xs.min(), xs.max()
    if cap is not None:
        wc = max(8, int((hx1 - hx0 + 1) * .74) // G)
        hc = 5
        cells = flat_cap(heading, wc, hc, cap)
        cx = (hx0 + hx1) // 2 + (3 if heading == SIDE else 2 if heading == THREE else 0)
        lift = 0 if heading == BACK else 3
    else:
        wc = max(8, int((hx1 - hx0 + 1) * .7) // G)
        hc = 5
        cells = kerchief(heading, wc, hc, scarf, dots)
        cx = (hx0 + hx1) // 2 + (2 if heading == SIDE else 1 if heading == THREE else 0)
        lift = 0 if heading == BACK else 1
    x0 = cx - (wc * G) // 2 - G
    top = brow - lift - hc * G - G
    fr[:brow - lift - 8] = 0
    cells_to_frame(fr, cells.astype(np.int32), x0, top)
    reoutline(fr, slice(0, chin))
    return fr


# palettes: hair, blouse, dress, headscarf
WENNA = dict(hair=[(46, 26, 20), (90, 56, 38), (134, 92, 64), (172, 130, 96)],
             blouse=[(120, 100, 80), (196, 180, 152), (236, 226, 202), (252, 248, 236)],
             dress=[(48, 28, 44), (88, 58, 82), (128, 92, 118), (166, 130, 152)],
             scarf=[(34, 38, 84), (66, 76, 142), (104, 116, 188), (146, 158, 220)], dots=(238, 226, 170))
ADA = dict(hair=[(52, 22, 16), (104, 42, 26), (156, 74, 40), (198, 110, 62)],
           blouse=[(130, 116, 100), (204, 194, 176), (240, 234, 220), (255, 252, 244)],
           dress=[(64, 16, 18), (118, 32, 32), (168, 56, 48), (206, 92, 70)],
           scarf=[(140, 132, 120), (204, 198, 186), (238, 234, 226), (255, 254, 250)], dots=(206, 70, 60))
NELL = dict(hair=[(98, 70, 30), (164, 128, 62), (214, 184, 106), (244, 226, 160)],
            blouse=[(120, 116, 104), (190, 188, 176), (232, 232, 222), (250, 250, 244)],
            dress=[(22, 42, 62), (40, 74, 104), (66, 110, 146), (104, 148, 180)],
            scarf=[(30, 64, 46), (52, 104, 72), (84, 146, 98), (130, 186, 130)], dots=None)
EDDA = dict(hair=[(54, 50, 52), (104, 98, 96), (158, 150, 142), (204, 198, 188)],
            blouse=[(116, 100, 74), (176, 156, 116), (214, 198, 160), (238, 228, 200)],
            dress=[(30, 40, 28), (54, 70, 46), (82, 102, 66), (114, 134, 90)],
            cap=[(110, 100, 82), (164, 152, 128), (206, 196, 172), (236, 230, 212)], flour=True)
OREN = dict(cap=[(18, 22, 40), (34, 42, 70), (54, 64, 102), (82, 94, 134)],
            vest=[(20, 36, 30), (36, 62, 50), (56, 90, 72), (82, 120, 96)],
            legs=[(40, 34, 30), (70, 60, 52), (100, 88, 76), (130, 116, 100)],
            hair=[(150, 148, 150), (196, 196, 198), (228, 228, 228), (250, 250, 248)],
            whiskers=[(160, 158, 160), (206, 206, 206), (236, 236, 234), (255, 255, 252)])


def villagers():
    for name, pal in (('wennaSteps', WENNA), ('adaSteps', ADA), ('nellSteps', NELL), ('eddaSteps', EDDA)):
        sheet = source('wennaSteps')
        for r, k, fr in frames(sheet):
            woman(fr, r, seed=r * 4 + k, **pal)
        save(sheet, name)
    sheet = source('bramSteps')
    for r, k, fr in frames(sheet):
        old_man(fr, r, **OREN)
    save(sheet, 'orenSteps')


# ───────── Pell: the young farmhand from his portrait ─────────
PELL_HAT = [(110, 76, 22), (170, 124, 40), (214, 168, 64), (240, 206, 110)]
PELL_TROUSERS = [(40, 28, 22), (74, 52, 38), (106, 78, 56), (138, 106, 78)]
PELL_BRACES = (92, 56, 34)


def young_man(fr, heading):
    c = classify(fr)
    ny = neck_line(c, 'grn')
    Y = np.arange(F)[:, None]
    op = fr[..., 3] > 128
    h, s, v = hsv(fr)
    face = (c == 'skin') & (Y < ny + 9)
    lab, n = nd.label(face)
    face = lab == 1 + int(np.argmax(nd.sum(face, lab, range(1, n + 1))))
    fy, fx = np.where(face)
    y0 = np.where(op.any(1))[0].min()
    brow = fy.min() if heading != BACK else y0 + 27
    chin = fy.max() if heading != BACK else ny + 4
    # the beige tunic becomes a cream shirt above the belt and brown trousers below
    tunic = op & (Y >= ny) & (s < .45) & (h >= 20) & (h < 42) & (lum(fr) > 60) & (v < .8) & ~scarf_mask(fr, c, ny, 'grn')
    counts = tunic.sum(1)
    belt = next((y for y in range(ny + 16, ny + 36) if counts[y] <= 3), ny + 26)
    recolour(fr, tunic & (Y < belt), CREAM, 70, 220)
    recolour(fr, tunic & (Y >= belt), PELL_TROUSERS, 60, 200)
    remove_scarf(fr, c, ny, CREAM, CREAM, chin, 'grn', (28, 34) if heading == SIDE else (20, 30))
    # braces over the shirt, front and back
    if heading in (FRONT, BACK, THREE):
        sh = tunic & (Y < belt)
        cols = np.where(sh.any(0))[0]
        if len(cols):
            mid = (cols.min() + cols.max()) // 2 + (2 if heading == THREE else 0)
            for bx in (mid - 7, mid + 5):
                strap = sh & (np.abs(np.arange(F)[None, :] - bx) <= 1)
                fr[strap, :3] = PELL_BRACES
    # a green tongue in the boy sheet's open mouth: make it a mouth again
    mouth = face.any(0)[None] & (Y > brow) & (Y < chin) & (c == 'grn')
    fr[mouth, :3] = (150, 60, 56)
    # straw hat
    op = fr[..., 3] > 128
    xs = np.where(op[brow - 8:brow - 1].any(0))[0]
    hx0, hx1 = xs.min(), xs.max()
    wc = max(9, int((hx1 - hx0 + 1) * .98) // G)
    hc = 5
    cx = (hx0 + hx1) // 2 + (2 if heading == SIDE else 0)
    lift = 0 if heading == BACK else 2
    fr[:min(brow - lift - 7, ny)] = 0
    cells_to_frame(fr, flat_cap(heading, wc, hc, PELL_HAT, straw=True).astype(np.int32), cx - (wc * G) // 2 - G, brow - lift - hc * G - G)
    reoutline(fr, slice(0, ny + 30))
    return fr


def pell():
    sheet = source('pellSteps')
    for r, k, fr in frames(sheet):
        young_man(fr, r)
    save(sheet, 'pellSteps')


if __name__ == '__main__':
    bram()
    pell()
    villagers()
