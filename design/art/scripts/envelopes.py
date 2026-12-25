"""Closed and open lifafas for the landing page hero: green lotus, cream lotus, gold lotus, and an open one in two layers.
Runs next to build.py and heroart.py (they hold the cut-out flowers and paper)."""
import sys; sys.path.insert(0, 'py')
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ProcessPoolExecutor
from build import plant, fitw, paper, diaper, shadow, O
from heroart import LOTUS, LEAF

W, H = 1500, 960
GOLD, SOFT = (216, 178, 98), (176, 136, 58)


def bez(a, b, c, d, n=140):
    t = np.linspace(0, 1, n)[:, None]; a, b, c, d = map(np.array, (a, b, c, d))
    return [tuple(p) for p in (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d]


def both(half, w): return half + [(w - x, y) for x, y in reversed(half)]


def mask(size, pts):
    k = Image.new('L', (size[0] * 2, size[1] * 2)); ImageDraw.Draw(k).polygon([(x * 2, y * 2) for x, y in pts], fill=255); return k.resize(size, Image.LANCZOS)


def line(b, pts, col, w):
    e = Image.new('RGBA', (b.width * 2, b.height * 2)); ImageDraw.Draw(e).line([(x * 2, y * 2) for x, y in pts], fill=col, width=int(w * 2), joint='curve'); b.alpha_composite(e.resize(b.size, Image.LANCZOS))


def foil(size, k):
    g = Image.open('cut/goldlotus.png').convert('RGBA').resize((size, size), Image.LANCZOS); g.putalpha(g.getchannel('A').point(lambda v: int(v * k))); return g


def pond(b, seed, low, high, water, n=(13, 11), size=(74, 92)):
    """lotuses, tall at the sides and low under the seal"""
    r = random.Random(seed); g = Image.new('RGBA', b.size)
    for row, (c, s) in enumerate(zip(n, size)):
        for i in range(c + 1):
            x = min(max(30, (i + r.uniform(-.2, .2)) / c * b.width), b.width - 30); u = x / b.width; top = high + (low - high) * (1 - abs(2 * u - 1)) ** 1.1
            y = top + (water - top) * (row * .42); f = (i + row) % 5 not in (1, 3)
            if y + s < water: plant(g, r.choice(LOTUS if f else LEAF), x, y, s * (.86 if f else 1.5), water + 16, r.choice([-1, 1]))
    b.alpha_composite(g); p = fitw(Image.open('cut/pond.png'), 790); m = p.transpose(Image.FLIP_LEFT_RIGHT); y = water - int(p.height * .16); h = min(p.height, b.height - y)
    b.alpha_composite(p.crop((0, 0, 750, h)), (0, y)); b.alpha_composite(m.crop((40, 0, 790, h)), (750, y))


def seal(b, cx, cy, R):
    n = 700; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); dx, dy = (xx - n / 2) / (n / 2.6), (yy - n / 2) / (n / 2.6); a = np.arctan2(dy, dx); rr = np.hypot(dx, dy)
    edge = 1 + .035 * np.sin(3 * a + 1) + .03 * np.sin(5 * a + 2.2) + .012 * np.sin(11 * a); al = np.clip((edge - rr) * 50, 0, 1); q = rr / edge
    h = np.where(q < .76, .55 - .05 * np.cos(q * 4), .55 + .45 * np.sqrt(np.clip(1 - ((q - .88) / .12) ** 2, 0, 1))); gy, gx = np.gradient(h * 70); li = np.clip(.78 + (-gx - gy) * .16, .35, 1.5)[..., None]
    c = np.clip(np.array([142, 36, 42]) * li + np.clip(li - 1.12, 0, 1) * 150, 0, 255); w = Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA').resize((int(R * 2.6),) * 2, Image.LANCZOS)
    shadow(b, w, cx - w.width / 2, cy - w.height / 2, .55, 10, 9); g = foil(int(R * 1.42), 1); b.alpha_composite(g, (cx - g.width // 2, cy - g.height // 2))


def frame(b, m, col):
    d = ImageDraw.Draw(b); d.rectangle([m, m, b.width - m, b.height - m], outline=col + (255,), width=4); d.rectangle([m + 11, m + 11, b.width - m - 11, b.height - m - 11], outline=col + (150,), width=2)


FLAP = both(bez((0, 26), (W * .2, 90), (W * .36, 210), (W / 2, 560)), W)


def closed(name, body, flap, edge, lotus, disc):
    b = paper(W, H, body, 5); diaper(b, 52, .16 if lotus != 'cream' else .4)
    if lotus: frame(b, 20, edge)   # behind the flowers, like foil printed first
    if lotus: pond(b, 4, 690, 500, H - 150)
    else: g = foil(1180, .9); b.alpha_composite(g.crop((0, 0, 1180, min(1180, H - 60))), (W // 2 - 590, 60))
    if not lotus: frame(b, 20, edge)
    k = mask((W, H), [(0, 0)] + FLAP + [(W, 0)])
    s = Image.new('RGBA', (W, H), (4, 16, 10, 0)); s.putalpha(k.point(lambda v: int(v * (.6 if lotus != 'cream' else .3))).filter(ImageFilter.GaussianBlur(16))); z = Image.new('RGBA', (W, H)); z.paste(s, (0, 13)); b.alpha_composite(z)
    f = paper(W, H, flap, 9); g = foil(980, disc); f.alpha_composite(g.crop((0, 490, 980, 980)), (W // 2 - 490, 0)); f.putalpha(k); b.alpha_composite(f)
    line(b, FLAP, edge + (255,), 5); inner = both(bez((0, 4), (W * .2, 66), (W * .36, 182), (W / 2, 522)), W); line(b, inner, edge + (150,), 2)
    seal(b, W // 2, 535, 88); b.convert('RGB').save(f'{O}/{name}.webp', quality=88); return name


OH, TOP = 1500, 640   # the open one: the body starts at TOP, the flap stands above it


def back():
    b = Image.new('RGBA', (W, OH)); up = both(bez((0, TOP), (W * .2, TOP - 70), (W * .36, TOP - 210), (W / 2, 40)), W); k = mask((W, OH), up + [(W, OH), (0, OH)])
    f = paper(W, OH, '#12301F', 9); diaper(f, 52, .22); g = foil(1000, .85); f.alpha_composite(g, (W // 2 - 500, TOP - 500)); f.putalpha(k); b.alpha_composite(f)
    line(b, up, GOLD + (255,), 5); b.save(f'{O}/h-open-back.webp', quality=86); return 'back'


def front():
    b = Image.new('RGBA', (W, OH)); h = OH - TOP; cut = both(bez((0, 0), (W * .2, 50), (W * .38, 170), (W / 2, 330)), W); k = mask((W, h), cut + [(W, h), (0, h)])
    f = paper(W, h, '#1B4733', 5); diaper(f, 52, .16); frame(f, 20, GOLD); pond(f, 8, 560, 300, h - 150); f.putalpha(k); b.alpha_composite(f, (0, TOP)); line(b, [(x, y + TOP) for x, y in cut], GOLD + (255,), 5)
    b.save(f'{O}/h-open-front.webp', quality=86); return 'front'


def named():
    """the cream lifafa's addressed side, small: lotuses only at the edges, the middle left clear for a name"""
    b = paper(W, 750, '#FBF5E8', 6); diaper(b, 52, .3); g = Image.new('RGBA', b.size); pond(g, 12, 900, 330, 640, (12,), (80,)); b.alpha_composite(g); b.convert('RGB').resize((750, 375), Image.LANCZOS).save(f'{O}/h-name-cream.webp', quality=88); return 'named'


def job(j):
    if j == 'named': return named()
    if j == 'green': return closed('h-env-green', '#1B4733', '#214F3A', GOLD, 'green', .8)
    if j == 'cream': return closed('h-env-cream', '#F3E9D4', '#F8F1E1', SOFT, 'cream', .75)
    if j == 'gold':  return closed('h-env-gold', '#12301F', '#173D2D', GOLD, None, 0)
    return back() if j == 'back' else front()


if __name__ == '__main__':
    with ProcessPoolExecutor(5) as e: print(list(e.map(job, ['green', 'cream', 'named', 'back', 'front', 'gold'])))
    S = Image.new('RGB', (1530, 1300), '#EEE5D3')
    for i, n in enumerate(['green', 'cream', 'gold']): S.paste(Image.open(f'{O}/h-env-{n}.webp').resize((750, 480)), ((i % 2) * 765 + 8, (i // 2) * 495 + 8))
    for n in ['back', 'front']: i = Image.open(f'{O}/h-open-{n}.webp').convert('RGBA').resize((720, 720)); S.paste(i, (790, 520), i)
    S.save('mate/envs.png')
