"""Tall lifafa that fills a phone, single flowers, a loose petal and a bud. Runs next to envelopes.py."""
import sys; sys.path.insert(0, 'py')
from envelopes import *
import build
A = 'D:/Code/shagun/design/art/looks'
PW, PH, FH = 1000, 1640, 700


def pocket():
    b = Image.new('RGBA', (PW, PH)); g = paper(PW, PH, '#1B4733', 5); diaper(g, 60, .16); r = random.Random(8); water = PH - 190; f = Image.new('RGBA', (PW, PH))
    for n, s, lift in [(7, 104, 0), (6, 124, .3), (5, 146, .6)]:
        for i in range(n + 1):
            x = min(max(34, (i + r.uniform(-.2, .2)) / n * PW), PW - 34); u = abs(2 * x / PW - 1); top = water - 90 - 560 * u ** 1.25; y = top + (water - top) * lift; fl = (i + int(lift * 10)) % 5 not in (1, 3)
            if y + s * .9 < water: plant(f, r.choice(LOTUS if fl else LEAF), x, y, s * (.86 if fl else 1.5), water + 22, r.choice([-1, 1]))
    g.alpha_composite(f); p = fitw(Image.open('cut/pond.png'), 1060); y = water - int(p.height * .16); g.alpha_composite(p.crop((20, 0, 1020, min(p.height, PH - y))), (0, y))
    V = both(bez((0, 0), (PW * .22, 60), (PW * .38, 200), (PW / 2, 420)), PW); k = mask((PW, PH), V + [(PW, PH), (0, PH)]); g.putalpha(k); b.alpha_composite(g); line(b, V, GOLD + (255,), 7); line(b, [(x, y + 16) for x, y in V], GOLD + (120,), 2); b.save(f'{A}/p-pocket.webp', quality=82); return b


def flap(inside):
    T = both(bez((0, 0), (PW * .2, 90), (PW * .36, 250), (PW / 2, FH - 14)), PW); pts = [(x, FH - y) for x, y in T] if inside else T; e = FH if inside else 0; k = mask((PW, FH), [(0, e)] + pts + [(PW, e)])
    f = paper(PW, FH, '#12301F' if inside else '#214F3A', 9); diaper(f, 60, .2); g = foil(1160, .9); f.alpha_composite(g.crop((80, 0, 1080, 580)) if inside else g.crop((80, 580, 1080, 1160)), (0, FH - 580 if inside else 0)); f.putalpha(k); b = Image.new('RGBA', (PW, FH)); b.alpha_composite(f); line(b, pts, GOLD + (255,), 7); b.save(f'{A}/p-flap{"-in" if inside else ""}.webp', quality=82); return b


def bits():
    for i, n in enumerate(['l1', 'l9', 'l3', 'l12'], 1):
        c = build.flower(n).convert('RGBA'); c = c.crop(c.getbbox()); c.thumbnail((200, 200), Image.LANCZOS); c.save(f'{A}/p-lotus-{i}.webp', quality=88)
    c = build.leaf('f1').convert('RGBA'); c = c.crop(c.getbbox()); c.thumbnail((240, 240), Image.LANCZOS); c.save(f'{A}/p-leaf.webp', quality=88)
    c = Image.open(f'{A}/a-centre.webp').convert('RGBA'); w, h = c.size; m = mask((w, h), bez((w * .47, h * .02), (w * .20, h * .34), (w * .30, h * .80), (w * .47, h * .97)) + bez((w * .47, h * .97), (w * .70, h * .80), (w * .72, h * .34), (w * .47, h * .02)))
    a = np.asarray(c).copy(); a[..., 3] = np.minimum(a[..., 3], np.asarray(m)); p = Image.fromarray(a, 'RGBA'); sp = p.crop((int(w * .47), int(h * .5), int(w * .58), int(h * .6))); p.alpha_composite(sp.filter(ImageFilter.GaussianBlur(1)), (int(w * .40), int(h * .60))); p = p.crop(p.getbbox()); p.save(f'{A}/p-petal.webp', quality=90)


bits.n = 0
if __name__ == '__main__':
    import os
    bs = [pocket(), flap(0), flap(1)]; bits(); S = Image.new('RGB', (1500, 720), '#d9ccb0'); x = 0
    for i in bs + [Image.open(f'{A}/{n}.webp').convert('RGBA') for n in ['p-lotus-1', 'p-lotus-2', 'p-lotus-3', 'p-lotus-4', 'p-leaf', 'p-petal']]:
        i = i.copy(); i.thumbnail((400, 700)) if i.width > 500 else i.thumbnail((130, 200)); S.paste(i, (x, 0), i) if x < 1350 else None; x += i.width + 8 if i.width > 200 else 0
        if i.width <= 200: S.paste(i, (1220 + (bits.n % 2) * 135, 10 + bits.n // 2 * 210), i); bits.n += 1
    S.save('p-art.png'); print([(f, os.path.getsize(f'{A}/{f}') // 1024) for f in sorted(os.listdir(A)) if f.startswith('p-')])
