"""See-through lotus layers and one big sealed envelope for the hero options."""
import math, random, sys; sys.path.insert(0, 'py')
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ProcessPoolExecutor
import build
from build import plant, fitw, paper, diaper, shadow, O

LOTUS = ['l1', 'l9', 'l5', 'l3', 'l10', 'l2', 'l12', 'l4']
LEAF = ['f1', 'f3', 'f5', 'f2', 'f6', 'f4', 'f7']


def grove(name, W, H, water, top, rows, pond_w, seed):
    """rows: (count, size, drop from the top line). top(u): how high the flowers reach at u = 0..1"""
    b = Image.new('RGBA', (W, H)); r = random.Random(seed); k = 0
    for n, size, drop in rows:
        for i in range(n + 1):
            u = (i + r.uniform(-.22, .22)) / n
            x = min(max(4, u * W), W - 4); flower = (i + k) % 5 not in (1, 3); s = size * r.uniform(.86, 1.14)
            y = top(x / W); y = y + (water - y) * min(.86, max(0, drop + r.uniform(-.09, .09))); y = max(6, y)
            nm = r.choice(LOTUS) if flower else r.choice(LEAF); w = s * (.86 if flower else 1.55)
            if y + w * .9 < water + 20: plant(b, nm, x, y, w, water + 26, r.choice([-1, 1]))
        k += 1
    p = fitw(Image.open('cut/pond.png'), pond_w); m = p.transpose(Image.FLIP_LEFT_RIGHT); step = int(pond_w * .83); y = water - int(p.height * .16)
    for i in range(W // step + 2):
        t = p.crop((8, 0, step + 8, p.height)) if i % 2 == 0 else m.crop((p.width - step - 8, 0, p.width - 8, p.height))
        if i * step < W: b.alpha_composite(t.crop((0, 0, min(step, W - i * step), min(p.height, H - y))), (i * step, y))
    b.save(f'{O}/{name}.webp', quality=84, method=4); return name


def valley(lo, hi, p): return lambda u: hi - (hi - lo) * abs(2 * u - 1) ** p


def job(j):
    if j == 'tall':  return grove('h-pond', 2800, 1240, 1080, valley(30, 930, .95), [(30, 74, 0), (26, 92, .24), (22, 108, .5), (18, 122, .74)], 800, 11)
    if j == 'phone': return grove('h-pond-phone', 1000, 760, 640, valley(20, 420, 1.0), [(11, 78, 0), (9, 96, .34), (8, 108, .66)], 700, 5)
    if j == 'low':   return grove('h-pond-low', 2800, 560, 430, lambda u: 70 + 34 * math.sin(u * 17), [(34, 72, 0), (28, 90, .3), (24, 104, .62)], 760, 23)
    return envelope()


def envelope():
    W, H = 1900, 1240; b = paper(W, H, '#1B4733', 5); diaper(b, 66, .16)
    g = Image.new('RGBA', (W, H)); r = random.Random(3); water = H - 200
    for n, size, drop in [(15, 84, .0), (13, 104, .32), (11, 118, .62)]:
        for i in range(n + 1):
            x = min(max(4, (i + r.uniform(-.2, .2)) / n * W), W - 4); u = x / W; lift = 640 + 300 * (1 - abs(2 * u - 1)) ** 1.2
            y = lift + (water - lift) * drop; fl = i % 5 not in (1, 3)
            if y + size < water: plant(g, r.choice(LOTUS if fl else LEAF), x, y, size * (.86 if fl else 1.55), water + 20, r.choice([-1, 1]))
    b.alpha_composite(g); p = fitw(Image.open('cut/pond.png'), 1000); m = p.transpose(Image.FLIP_LEFT_RIGHT)
    y = H - int(p.height * .82); b.alpha_composite(p.crop((0, 0, 950, H - y)), (0, y)); b.alpha_composite(m.crop((50, 0, 1000, H - y)), (950, y))
    # the flap: one curved shape, drawn four times too big so its edge is clean
    def curve(inset):
        q = []; A, B, C, D = (0, 40), (W * .22, 130), (W * .40, 300), (W / 2, 730 - inset)
        for t in np.linspace(0, 1, 160):
            q.append(tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * bb + 3 * (1 - t) * t * t * c + t ** 3 * d for a, bb, c, d in zip(A, B, C, D)))
        q = [(x, yy) for x, yy in q]; return q + [(W - x, yy) for x, yy in reversed(q)]
    z = 2; k = Image.new('L', (W * z, H * z)); ImageDraw.Draw(k).polygon([(0, 0)] + [(x * z, y * z) for x, y in curve(0)] + [(W * z, 0)], fill=255); k = k.resize((W, H), Image.LANCZOS)
    sh = Image.new('RGBA', (W, H), (4, 16, 10, 0)); sh.putalpha(k.point(lambda v: int(v * .62)).filter(ImageFilter.GaussianBlur(20))); s2 = Image.new('RGBA', (W, H)); s2.paste(sh, (0, 16)); b.alpha_composite(s2)
    f = paper(W, H, '#214F3A', 9); diaper(f, 66, .16); f.putalpha(k); b.alpha_composite(f)
    e = Image.new('RGBA', (W * z, H * z)); d = ImageDraw.Draw(e); pts = [(x * z, y * z) for x, y in curve(0)]; d.line(pts, fill=(216, 178, 98, 255), width=5 * z, joint='curve')
    pts = [(x * z, (y - 26) * z) for x, y in curve(18)]; d.line(pts, fill=(209, 170, 85, 120), width=2 * z, joint='curve'); b.alpha_composite(e.resize((W, H), Image.LANCZOS))
    # wax: an uneven red disc, lit from the top left, pressed with the gold lotus
    R = 128; cx, cy = W // 2, 690; n = 900; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); dx, dy = (xx - n / 2) / (n / 2.6), (yy - n / 2) / (n / 2.6); a = np.arctan2(dy, dx); rr = np.hypot(dx, dy)
    edge = 1 + .035 * np.sin(3 * a + 1) + .03 * np.sin(5 * a + 2.2) + .012 * np.sin(11 * a); al = np.clip((edge - rr) * 60, 0, 1); q = rr / edge
    h = np.where(q < .76, .55 - .05 * np.cos(q * 4), .55 + .45 * np.sqrt(np.clip(1 - ((q - .88) / .12) ** 2, 0, 1))); gy, gx = np.gradient(h * 90); li = np.clip(.78 + (-gx - gy) * .16, .35, 1.5)[..., None]
    c = np.clip(np.array([142, 36, 42]) * li + np.clip(li - 1.12, 0, 1) * 150, 0, 255); w = Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA').resize((int(R * 2.6),) * 2, Image.LANCZOS)
    shadow(b, w, cx - w.width / 2, cy - w.height / 2, .6, 12, 12); gl = Image.open('cut/goldlotus.png').convert('RGBA').resize((int(R * 1.42),) * 2, Image.LANCZOS); b.alpha_composite(gl, (cx - gl.width // 2, cy - gl.height // 2))
    b.convert('RGB').save(f'{O}/h-envelope.webp', quality=88); return 'h-envelope'


if __name__ == '__main__':
    with ProcessPoolExecutor(4) as e: print(list(e.map(job, ['tall', 'phone', 'low', 'env'])))
    S = Image.new('RGB', (1400, 1560), '#173D2D'); y = 0
    for n in ['h-pond', 'h-pond-low', 'h-envelope']:
        i = Image.open(f'{O}/{n}.webp').convert('RGBA'); i.thumbnail((1400 if n != 'h-envelope' else 900, 700)); S.paste(i, (0, y), i); y += i.height + 14
    i = Image.open(f'{O}/h-pond-phone.webp').convert('RGBA'); i.thumbnail((440, 440)); S.paste(i, (940, 980), i); S.save('mate/hero-art.png')
