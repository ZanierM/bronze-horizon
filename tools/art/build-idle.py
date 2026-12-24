"""Build assets/idle.webp, the frames travel-life.js uses when the party waits. Run from the repo root, after
build-props.py. Needs Pillow. Everything is cut from the heroes' own painted sprites: the seated body and the bent arm
come from the camp sprites (rest-*.webp), the head and standing body from the walk sheets.
One row per hero (Rowan, Mara), 112 px tiles on the walk frames' anchor (feet at row 104), facing right:
0 standing body without its near arm, from row 45 down; 1 the raised arm with what it holds; 2 seated body; 3 seated head."""
import json, re, sys
from PIL import Image, ImageDraw

T, SCALE = 112, .3
load = lambda p: Image.open('assets/' + p).convert('RGBA')
props = load('props.webp')
where = json.loads(re.search(r'PROP_SPRITES=(\{.*?\});', open('prop-sprites.js').read(), re.S).group(1))


def cut(im, poly):
    mask = Image.new('L', im.size); ImageDraw.Draw(mask).polygon(poly, fill=255)
    out = Image.new('RGBA', im.size); out.paste(im, (0, 0), mask); return out


def fit(im, w, h):
    """Scale down and keep a hard pixel edge, like the walk sheets."""
    im = im.convert('RGBa').resize((round(w), round(h)), Image.LANCZOS).convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda a: 255 if a > 110 else 0)); return im


def outline(im, colour=(30, 20, 16, 255)):
    big = Image.new('RGBA', (im.width + 2, im.height + 2)); solid = Image.new('RGBA', im.size, colour); a = im.getchannel('A')
    for at in ((0, 1), (2, 1), (1, 0), (1, 2)): big.paste(solid, at, a)
    big.alpha_composite(im, (1, 1)); return big


def scaled(im): return fit(im, im.width * SCALE, im.height * SCALE)


paper = load('field20/objects.webp').crop((440, 244, 519, 326))
paper = outline(fit(paper, 17, 19).rotate(-7, Image.NEAREST, expand=True))
x, y, w, h = where['reel-wheel']
wheel = outline(fit(props.crop((x, y, x + w, y + h)).crop((0, 0, w, h)), 19, 19))
HEROES = [
    dict(walk='rowan-walk9.webp', rest='rest-rowan.webp', arm=[(62, 118), (80, 110), (98, 110), (102, 105), (113, 107), (116, 98), (125, 94), (141, 96), (141, 118), (130, 125), (112, 128), (100, 133), (84, 146), (64, 146)],
         at=(30, 22), hold=paper, hold_at=(68, 40), fill=(53, 64, 62, 73, 50), hide=[(0, 0), (214, 0), (214, 74), (0, 74)], seat=32, head_dy=14, neck=[(0, 0), (112, 0), (112, 44), (46, 44), (46, 41), (0, 41)]),
    dict(walk='mara-walk9.webp', rest='rest-mara.webp', arm=[(70, 118), (102, 118), (106, 113), (116, 113), (120, 100), (128, 97), (143, 98), (143, 119), (130, 126), (116, 134), (84, 149), (74, 140)],
         at=(30, 19), hold=wheel, hold_at=(66, 41), fill=None, hide=[(0, 0), (219, 0), (219, 70), (62, 70), (60, 116), (0, 116)], seat=28, head_dy=12, neck=[(0, 0), (112, 0), (112, 45), (48, 45), (46, 56), (0, 56)]),
]
sheet = Image.new('RGBA', (4 * T, len(HEROES) * T))
for row, c in enumerate(HEROES):
    stand = load(c['walk']).crop((2 * T, T, 3 * T, 2 * T)); rest = load(c['rest'])
    body = stand.copy(); body.paste((0, 0, 0, 0), (0, 0, T, 45))
    if c['fill']:  # the lowered hand becomes coat again
        x0, y0, x1, y1, src = c['fill']
        for yy in range(y0, y1):
            for xx in range(x0, x1): body.putpixel((xx, yy), stand.getpixel((src + (xx - x0) % 3, max(yy, 67))))
    arm = Image.new('RGBA', (T, T)); arm.alpha_composite(c['hold'], c['hold_at']); arm.alpha_composite(scaled(cut(rest, c['arm'])), c['at'])
    ImageDraw.Draw(rest).polygon(c['hide'], fill=(0, 0, 0, 0)); small = scaled(rest)
    seat = Image.new('RGBA', (T, T)); seat.alpha_composite(small, (c['seat'], 104 - small.height))
    head = Image.new('RGBA', (T, T)); head.alpha_composite(cut(stand, c['neck']), (0, c['head_dy']))
    for col, tile in enumerate((body, arm, seat, head)): sheet.paste(tile, (col * T, row * T))
sheet.save('assets/idle.webp', lossless=True)
if len(sys.argv) > 1:
    o = Image.new('RGBA', (4 * T * 4, 2 * T * 4), (120, 140, 160, 255))
    for row in range(2):
        stand = load(HEROES[row]['walk']).crop((2 * T, T, 3 * T, 2 * T)); head = stand.copy(); head.paste((0, 0, 0, 0), (0, 46, T, T))
        t = lambda col: sheet.crop((col * T, row * T, col * T + T, row * T + T))
        for k, parts in enumerate(([stand], [t(0), head, t(1)], [t(2), t(3)], [t(1)])):
            f = Image.new('RGBA', (T, T))
            for p in parts: f.alpha_composite(p)
            f = f.resize((4 * T, 4 * T), 0); o.alpha_composite(f, (k * 4 * T, row * 4 * T))
    o.save(sys.argv[1])
