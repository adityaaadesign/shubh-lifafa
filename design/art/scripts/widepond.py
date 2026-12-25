"""A wide lotus pond for the landing page pocket. Many small flowers instead of one stretched strip."""
import random
import build
from build import *

W, H = 2800, 560


def pond_wide():
    b = paper(W, H, '#1F5039', 21)
    diaper(b, 58, .17)
    water = 455
    edge = lambda x: 24 + 200 * max(0, 1 - abs(x / W - .5) * 2) ** 1.6   # the pocket's V cut, so no flower is sliced by it
    r = random.Random(7)
    names = ['f1', 'l1', 'f3', 'l9', 'f5', 'l5', 'f2', 'l3', 'f6', 'l10', 'f4', 'l2', 'f7', 'l12', 'f3', 'l4']
    rows = [(34, 0, .10, 78), (30, 46, .44, 94)]                   # back row tall and small, front row short and bigger
    for n, off, drop, size in rows:
        step = W / n
        for i in range(n + 1):
            x = max(2, i * step + off + r.uniform(-16, 16))
            name = names[(i * 5 + off) % len(names)]
            w = size * (1.5 if name[0] == 'f' else .86) * r.uniform(.88, 1.12)
            top = edge(x) + 14 + (water - edge(x)) * drop * r.uniform(.55, 1.05)
            if top + w * .8 < water + 30:
                plant(b, name, x, top, w, water + 20, r.choice([-1, 1]))
    p = fitw(Image.open('cut/pond.png'), 720)
    m = p.transpose(Image.FLIP_LEFT_RIGHT)
    y = H - int(p.height * .66)
    for i in range(6):
        t = (p if i % 2 == 0 else m).crop((10, 0, 610, p.height) if i % 2 == 0 else (110, 0, 710, p.height))
        if i * 600 < W:
            t = t.crop((0, 0, min(600, W - i * 600), min(p.height, H - y)))
            b.alpha_composite(t, (i * 600, y))
    b.convert('RGB').save(f'{O}/a-pocket-wide.webp', quality=86)
    b.convert('RGB').save('mate/wide.png')


if __name__ == '__main__':
    pond_wide()
