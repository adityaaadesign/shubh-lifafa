"""The lifafa cut into moving parts: pocket, flap outside, flap inside, wax seal, gold lotus. Run next to envelopes.py."""
from envelopes import *

FH = 540
TIP = both(bez((0, 0), (W * .2, 60), (W * .36, 176), (W / 2, 524)), W)


def flap(inside):
    b = Image.new('RGBA', (W, FH)); pts = [(x, FH - y) for x, y in TIP] if inside else TIP; k = mask((W, FH), [(0, FH if inside else 0)] + pts + [(W, FH if inside else 0)])
    f = paper(W, FH, '#12301F' if inside else '#214F3A', 9); diaper(f, 52, .2); g = foil(960, .85); f.alpha_composite(g.crop((0, 0, 960, 480)) if inside else g.crop((0, 480, 960, 960)), (W // 2 - 480, FH - 480 if inside else 0))
    f.putalpha(k); b.alpha_composite(f); line(b, pts, GOLD + (255,), 5); b.save(f'{O}/h-flap{"-in" if inside else ""}.webp', quality=86); return 'flap'


def part(j):
    if j in ('out', 'in'): return flap(j == 'in')
    if j == 'pocket': i = Image.open(f'{O}/h-open-front.webp').convert('RGBA'); i.crop((0, 640, 1500, 1500)).save(f'{O}/h-pocket.webp', quality=86); return j
    if j == 'seal': b = Image.new('RGBA', (520, 520)); seal(b, 260, 256, 196); b.save(f'{O}/h-seal.webp', quality=88); return j
    foil(900, 1).save(f'{O}/h-gold.webp', quality=80); return j


if __name__ == '__main__':
    with ProcessPoolExecutor(5) as e: print(list(e.map(part, ['out', 'in', 'pocket', 'seal', 'gold'])))
