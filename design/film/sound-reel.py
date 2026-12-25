"""python sound-reel.py -> out/reel-sound.wav. A dhol-like beat at 120 a minute and a sound on every hit, read from cues-reel.json. All made here in code: no samples, no licences."""
import json, wave
import numpy as np
R = 48000; J = json.load(open("cues-reel.json")); N = int(J["length"] * R); rng = np.random.default_rng(3)
FX, MU = np.zeros((N + 4 * R, 2)), np.zeros((N + 4 * R, 2)); T = lambda d: np.arange(int(d * R)) / R
def add(bus, at, x, g=1., pan=0.):
    i = int(at * R)
    if i < 0: x = x[-i:]; i = 0
    a = (pan + 1) * np.pi / 4; n = min(len(x), len(bus) - i); bus[i:i + n] += np.stack([x * np.cos(a), x * np.sin(a)], 1)[:n] * g * 1.3
lp = lambda x, w: np.convolve(x, np.hanning(w) / np.hanning(w).sum(), "same") if w > 2 else x
att = lambda t, a=.002: np.minimum(1, t / a)
def noise(d, w, k): t = T(d); x = lp(rng.normal(size=len(t)), w); return x / x.std() * .3 * np.exp(-t * k) * att(t)
def drop(f0, f1, d, k, bend=28): t = T(d); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * bend)) / R) * np.exp(-t * k) * att(t)
def bell(f, d, parts=((1, 1, 3.5), (2.76, .55, 6), (5.4, .3, 10), (8.9, .15, 16))): t = T(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * c) for m, a, c in parts) * att(t, .001)
def pluck(f, d=1.4): t = T(d); return sum(np.sin(2 * np.pi * f * n * t) * np.exp(-t * (2.4 + n * 1.5)) * .56 ** (n - 1) for n in range(1, 10) if f * n < 9000) * att(t)
dagga = lambda g=1: np.tanh((drop(150, 62, .42, 8, 22) + .25 * noise(.42, 30, 40)) * 1.7) * g        # the deep side of the dhol
def tilli(g=1): x = drop(520, 390, .16, 26); n = noise(.16, 3, 48); return (x * .55 + n * .9) * g        # the stick side
def rise(d, up=True):  # wind that swells into a cut
    t = T(d); x = rng.normal(size=len(t)); a, b = lp(x, 60), lp(x, 8); m = (t / d) ** 2 if up else (1 - t / d) ** 1.5; y = (a * 7 * (1 - m) + b * 2.4 * m); return y / np.abs(y).max() * (m if up else m * (1 - np.exp(-t * 60)))
S = [146.83, 164.81, 185., 220., 246.94]; note = lambda i: S[i % 5] * 2 ** (i // 5)
# the beat: eight steps a bar, B = deep, t = stick, * = both
step = .25; bars = ["*.tt.B.t", "B.tt.Bt.", "*.tt.B.t", "B.t.BBtt"]; tune = [[10, 0, 12, 0, 13, 12, 0, 10], [8, 0, 10, 0, 12, 0, 10, 8], [10, 0, 12, 13, 0, 15, 13, 0], [12, 0, 10, 0, 8, 0, 7, 0]]
for i in range(int((J["length"] - 2) / step)):
    at = i * step; bar, s = (i // 8) % 4, i % 8
    if at < 3 or 23.9 < at < 24.5 or at >= 29.9: continue
    c = bars[bar][s]; soft = .55 if 10 <= at < 11 else 1; full = at >= 6.5
    if c in "*B": add(MU, at, dagga(), .5 * soft)
    if c in "*t": add(MU, at + rng.uniform(0, .004), tilli(), (.2 if s % 2 else .27) * soft, .25)
    if full and s % 2 == 1: add(MU, at, noise(.05, 2, 90), .07, -.35)                                  # a small shaker between
    if full and tune[bar][s]: add(MU, at, pluck(note(tune[bar][s])), .15, -.25 + .5 * (s % 2))
    if full and s in (0, 5): add(MU, at, np.tanh(drop(73.4 if bar < 2 else 98, 73.4 if bar < 2 else 98, .5, 4) * 1.4), .2)
for c in J["cues"]:
    at, k = c[0], c[1]; v = c[2] if len(c) > 2 and c[2] is not None else 0
    if k == "hum": add(FX, 0, rise(1.22), .22); [add(FX, j * .25, tilli(), .12 + j * .035, .2) for j in range(5)]
    elif k == "slam": add(FX, at, np.tanh(drop(190, 44, .8, 5, 18) * 2), .75); add(FX, at, noise(.3, 6, 16), .4)
    elif k == "coin": add(FX, at, bell(2093, 1.8), .17, .2); add(FX, at + .012, bell(3136, 1.2), .08, .3)
    elif k == "coin2": [add(FX, at + d, bell(2093, .5), g, .25) for d, g in ((0, .1), (.27, .06), (.45, .035))]
    elif k == "whoosh": add(FX, at, rise(.5), .5); add(FX, at + .5, rise(.35, False), .22)
    elif k == "dhol": add(FX, at, dagga(), .8); add(FX, at, tilli(), .45)
    elif k == "suck": add(FX, at - .15, rise(.4), .3)
    elif k == "tap": add(FX, at, noise(.09, 26, 40), .5)
    elif k == "crack": add(FX, at, noise(.05, 2, 70), .7); add(FX, at + .035, noise(.09, 6, 45), .5); add(FX, at, drop(300, 120, .15, 22), .4)
    elif k == "paper": add(FX, at, noise(.22, 9, 15), .26)
    elif k == "petals": add(FX, at, rise(1.0, False), .42)
    elif k == "tiles": [add(FX, at + i * .021 + rng.uniform(0, .008), noise(.03, 12, 110) + .25 * bell(1500 + i * 55, .03), .2, rng.uniform(-.6, .6)) for i in range(20)]
    elif k == "no": add(FX, at, np.tanh(drop(150, 96, .34, 7, 9) * 2.4), .4)
    elif k == "count": [add(FX, at + d, bell(1046 * 2 ** (i / 15), .11), .1, .2) for i, d in enumerate(np.linspace(0, .85, 16) ** .9)]
    elif k == "yes": [add(FX, at + i * .07, pluck(note(n), 1.8), .3, .2) for i, n in enumerate((10, 13, 15))]
    elif k == "stomp": add(FX, at, drop(140 + 22 * v, 58 + 9 * v, .3, 11), .55); add(FX, at, noise(.07, 14, 50), .3)
    elif k == "roll": t = T(.56); add(FX, at, lp(rng.normal(size=len(t)), 90) * 9 * (t / .56) ** 1.6 * (.6 + .4 * np.sin(2 * np.pi * (9 + 12 * t) * t)), .3)
    elif k == "boom": add(FX, at, np.tanh(drop(120, 38, 1., 4.2, 12) * 2), .7); add(FX, at, noise(.45, 18, 9), .35)
    elif k == "hush": add(FX, at, rise(.46), .16)
    elif k == "seal": add(FX, at, np.tanh(drop(230, 36, 1.6, 2.8, 15) * 2.6), 1.); add(FX, at, noise(.6, 5, 9), .55); [add(FX, at + .05 + i * .055, bell(note(n) * 2, 2.4), .07, -.4 + i * .2) for i, n in enumerate((10, 12, 13, 15, 17))]
    elif k == "end": add(FX, at, dagga(), .7); [add(FX, at + i * .1, pluck(note(n), 3), .34, -.4 + i * .2) for i, n in enumerate((5, 8, 10, 13, 15))]; add(FX, at + .4, bell(2093, 2), .07, .3)
def room(x, wet):
    t = T(.9); ir = rng.normal(size=(len(t), 2)) * np.exp(-t * 7)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); n = 1 << int(np.ceil(np.log2(len(x) + len(ir)))); return x + wet * np.fft.irfft(np.fft.rfft(x, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(x)]
duck = np.ones(len(MU))  # the music steps back for the big hits
for c in J["cues"]:
    if c[1] in ("slam", "seal", "boom"): i = int(c[0] * R); n = int(.45 * R); duck[i:i + n] = np.minimum(duck[i:i + n], np.linspace(.35, 1, n))
mix = room(FX, .2)[:N] + room(MU * duck[:, None], .14)[:N]; mix[-int(.5 * R):] *= np.linspace(1, 0, int(.5 * R))[:, None]
mix = np.tanh(mix * 1.15); mix *= .84 / np.abs(mix).max(); w = wave.open("out/reel-sound.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix * 32767).astype("<i2").tobytes()); w.close()
print("level per 2 s:", [int(round(20 * np.log10(np.sqrt((mix[i:i + 2 * R] ** 2).mean()) + 1e-9))) for i in range(0, N, 2 * R)])
