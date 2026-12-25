"""Lotus pond art for the app screens: pocket strip, ledger header, gold seal flower."""
import build
from build import *

W, H = 1206, 900


def band():
    b = paper(W, H, '#173D2D', 11)
    diaper(b, 72, .13)
    u = W / 100
    F = 67 * u
    # text sits on the left, so everything grows on the right
    for n, cx, t, w, l in [('f2', 93, 13, 17, -1), ('l3', 80, 20, 8, -1), ('l1', 91, 25, 10.5, 1), ('f3', 73, 38, 14, -1), ('l9', 82, 37, 10, -1), ('l10', 95, 40, 10.5, 1), ('l5', 66, 47, 7, 1)]:
        plant(b, n, cx * u, t * u, w * u, F, l)
    p = fitw(Image.open('cut/pond.png'), W * 1.04)
    b.alpha_composite(p.crop((0, 0, W, p.height)), (0, H - int(p.height * .62)))
    b.convert('RGB').save(f'{O}/a-band.webp', quality=88)
    return b


def pocket():
    p = Image.open(f'{O}/a-poster.webp').convert('RGB')
    p.crop((0, 1926, 1654, 2248)).save(f'{O}/a-pocket.webp', quality=88)


def seal():
    g = Image.open('cut/goldlotus.png').crop((600, 600, 1200, 1200))
    a = np.asarray(g).copy()
    yy, xx = np.mgrid[0:600, 0:600]
    a[..., 3] = np.where(np.hypot(xx - 300, yy - 300) < 235, a[..., 3], 0)
    Image.fromarray(a, 'RGBA').crop((60, 60, 540, 540)).resize((200, 200), Image.LANCZOS).save(f'{O}/a-seal.webp', quality=92)


if __name__ == '__main__':
    b = band()
    pocket()
    seal()
    S = Image.new('RGB', (1206, 1200), '#444')
    S.paste(b.convert('RGB'), (0, 0))
    S.paste(Image.open(f'{O}/a-pocket.webp').resize((900, 175)), (0, 910))
    i = Image.open(f'{O}/a-seal.webp').convert('RGBA')
    S.paste('#6A1920', (920, 910, 1120, 1110))
    S.paste(i, (920, 910), i)
    S.save('pond.jpg', quality=88)
