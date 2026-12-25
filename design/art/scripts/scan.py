"""How well does each QR scan when a photo of the poster is small, soft, tilted, dim or noisy?
A plain dark-on-white QR of the same size is the yardstick."""
import sys, re
sys.path[:0] = ['py', 'py2']
import numpy as np, zxingcpp
from PIL import Image, ImageFilter, ImageDraw
from concurrent.futures import ProcessPoolExecutor
WANT = 'https://shagun.example/ananya-rohan'


def white():
    W, H = Image.open('ql/arches-plain.png').size
    u = W / 100
    d = re.search(r'const D = "([^"]+)"', open('D:/Code/shagun/design/system/poster-art.js', encoding='utf-8').read()).group(1)
    q = Image.new('RGB', (820, 820), 'white')
    g = ImageDraw.Draw(q)
    for x, y, w in re.findall(r'M(\d+) (\d+)h(\d+)', d):
        g.rectangle([int(x) * 20, int(y) * 20, (int(x) + int(w)) * 20 - 1, int(y) * 20 + 19], fill=(18, 48, 31))
    b = Image.new('RGB', (W, H), (23, 61, 45))
    s = int(38 * u)
    b.paste(q.resize((s, s), Image.LANCZOS), (int(31 * u), int(58 * u)))
    b.save('ql/white.png')


def tilt_coeffs(w, h, k, z):
    src = [(0, 0), (w, 0), (w, h), (0, h)]
    dst = [(w * k, h * z), (w * (1 - k * .2), 0), (w, h * (1 - z * .3)), (0, h)]
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float))


def reads(a, inverted):
    return any(r.text == WANT for r in zxingcpp.read_barcodes(a, formats=zxingcpp.BarcodeFormat.QRCode, try_invert=inverted))


def job(k):
    im = Image.open(f'ql/{k}.png').convert('RGB')
    rg = np.random.default_rng(7)
    n = plain = both = 0
    by = {}
    for px in (420, 300, 230, 180):  # poster width in the photo; the code is about a third of that
        base = im.resize((px, int(px * im.height / im.width)), Image.LANCZOS)
        for blur in (0, .6, 1.0):
            for tilt in (0, .16):
                for gain, add, ns in ((1, 0, 4), (.45, 8, 9), (1.25, 25, 6)):  # room light, dim hall, flash
                    i = base
                    if tilt:
                        i = i.transform(i.size, Image.PERSPECTIVE, tilt_coeffs(*i.size, tilt, tilt * .5), Image.BICUBIC, fillcolor=(120, 110, 100))
                    if blur:
                        i = i.filter(ImageFilter.GaussianBlur(blur))
                    a = np.asarray(i).astype(np.float32)
                    side = np.linspace(.75, 1.1, a.shape[1])[None, :, None]
                    a = (a * gain * side + add + rg.normal(0, ns, a.shape)).clip(0, 255).astype(np.uint8)
                    x = reads(a, False)
                    n += 1
                    plain += x
                    both += reads(a, True)
                    t = by.setdefault(px, [0, 0])
                    t[0] += x
                    t[1] += 1
    return k, n, plain, both, by


if __name__ == '__main__':
    white()
    ks = sys.argv[1:] or ['white'] + [f'{a}-{b}' for a in ('pond', 'garden', 'arches', 'gold') for b in ('plain', 'flower', 'open') if (a, b) != ('arches', 'open')]
    with ProcessPoolExecutor(4) as e:
        for k, n, p, b, by in e.map(job, ks):
            print(f"{k:14} ordinary {p:3}/{n}   also tries light-on-dark {b:3}/{n}  ", {w: f'{v[0]}/{v[1]}' for w, v in by.items()})
