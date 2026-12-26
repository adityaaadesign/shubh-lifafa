"""python sound-calm.py -> out/calm-fx.npy and out/calm-music.npy. The SAME sounds as sound-classic.py (made by sound.py and sound-reel.py),
only moved to the calm film's times. Times written u(..) are the older film's seconds; calm-plan.json says when that moment now happens."""
import json
import numpy as np
P = json.load(open("calm-plan.json", encoding="utf-8")); LEN = P["length"]; _c = P["clock"]
def u(x):  # old second -> new second
    for (a, b), (c, d) in zip(_c, _c[1:]):
        if b <= x <= d and c - a > .02: return a + (x - b) / (d - b) * (c - a)
    raise ValueError(x)
g = P["gifts"]; NAME = 51.4                                                                                                 # the product name appears
F = [[.05, "paper"], [.4, "paper"], [u(9.35), "fall"], [u(10.3), "leaf"], [u(13.3), "yes"], [u(18.1), "leaf"], [u(21.9), "tick", 2], [u(22.0), "tick", 7], [u(28.12), "tick", 7], [u(28.2), "tick", 9], [u(28.28), "tick", 11], [u(30.55), "yes"], [u(32.85), "paper"], [u(33.4), "paper"], [u(42.7), "yes"], [u(44.3), "yes"], [NAME, "end"]]
F += [[u(16.0 + i * .17), "tick", 2 * i] for i in range(9)]
W = [[u(t) - .08, "whoosh", None] for t in (9.5, 12.2, 14.8, 17.75, 24.55, 31.55, 37.7, 45.3)]
G = [[t, "stomp", i % 6] for i, t in enumerate(g[:-1])] + [[g[-1], "boom", None], [8.1, "no", None]]
B = W + G + [[u(13.2), "slam", None], [u(16.0), "stomp", 0]] + [[u(16.0 + i * .17), "tap", None] for i in range(9)] + [[u(17.8), "yes", None], [u(18.5), "dhol", None], [u(20.35), "hush", None], [u(22.28), "tap", None], [u(23.05), "tap", None], [u(25.55), "tap", None], [u(26.2), "coin", None], [u(26.45), "coin2", None], [u(27.4), "tap", None], [u(28.25), "petals", None], [u(29.0), "tap", None], [u(30.4), "tap", None], [u(32.6), "tap", None],
  [u(33.81), "hush", None], [u(34.27), "seal", None], [u(34.57), "petals", None], [u(41.75), "hush", None], [u(42.68), "coin", None], [u(43.5), "tap", None], [u(44.03), "tap", None], [u(44.265), "coin", None], [u(45.45), "petals", None], [48.8, "dhol", None], [NAME, "end", None]]
def run(file, cues, stop, swap=()):
    s = open(file, encoding="utf-8").read().split(stop)[0]; import re; s = re.sub(r'json\.load\(open\("cues[^)]*\)\)', "CUES", s)
    for a, b in swap: assert a in s, a; s = s.replace(a, b)
    ns = {"CUES": {"length": LEN, "cues": sorted(cues, key=lambda c: c[0])}}; exec(s, ns); return ns
one = run("sound.py", F, "def room(x)", [("31.8 < at < 33.6", f"{u(33.3)} < at < {u(35.3)}"), ("at < 5 else", f"at < {u(12.9)} else"), ("9 < at < 31", f"{u(14.8)} < at < {u(45)}")])
two = run("sound-reel.py", B, "def room(x", [("if at < 3 or", "if True or")])                                              # the drum beat stays out, the hits stay in
R = 48000; N = int(LEN * R); n = 1 << 22; t = np.arange(int(.9 * R)) / R; rng = np.random.default_rng(3); ir = rng.normal(size=(len(t), 2)) * np.exp(-t * 7)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); H = np.fft.rfft(ir, n, 0)
room = lambda x: x + .2 * np.fft.irfft(np.fft.rfft(x, n, 0) * H, n, 0)[:len(x)]
fx = room(one["L"][:N] * 1.6 + two["FX"][:N]); fx = np.tanh(fx * 1.15); music = room(one["M"][:N]); fade = np.ones(N); fade[-int(1.0 * R):] = np.linspace(1, 0, int(1.0 * R))
np.save("out/calm-fx.npy", (fx * fade[:, None]).astype(np.float32)); np.save("out/calm-music.npy", (music * fade[:, None]).astype(np.float32))
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); print("effects", db(fx), "music", db(music), "peak", round(float(np.abs(fx).max()), 2), "| whoosh", [round(float(np.abs(fx[int(a * R):int((a + .9) * R)]).max()), 2) for a, *_ in W], "seal", round(float(np.abs(fx[int(u(34.27) * R):int(u(34.6) * R)]).max()), 2))
