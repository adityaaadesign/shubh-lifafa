"""python sound-classic.py -> out/classic-fx.wav (whooshes, pops, hits) and out/classic-music.wav (the plucked string).
The ORIGINAL sounds, run from the original code (sound.py = the first film, sound-reel.py = the whooshes), only on the times of story.js."""
import numpy as np
F = [[.05, "paper"], [.4, "paper"], [9.35, "fall"], [10.3, "leaf"], [13.3, "yes"], [18.1, "leaf"], [21.9, "tick", 2], [22.0, "tick", 7], [28.12, "tick", 7], [28.2, "tick", 9], [28.28, "tick", 11], [30.55, "yes"], [32.85, "paper"], [33.4, "paper"], [36.1, "rise"], [40.25, "tick", 2], [40.74, "tick", 5], [41.21, "tick", 9], [42.7, "yes"], [44.3, "yes"], [47.3, "end"]]
F += [[16.2 + i * .2, "tick", 2 * i] for i in range(9)] + [[t + o, "paper"] for t in (40.2, 40.7, 41.17) for o in (0,)]
W = [[t - .08, "whoosh", None] for t in (9.5, 12.2, 14.8, 17.75, 24.55, 31.55, 37.7, 45.3)]                                # loudest as the sheet crosses the middle
G = [[2.45, "stomp", 0], [3.35, "stomp", 1], [4.25, "stomp", 2], [5.1, "stomp", 3], [5.9, "stomp", 4], [6.45, "stomp", 0]] + [[t, "stomp", i + 1] for i, t in enumerate((6.62, 6.78, 6.92, 7.06, 7.2, 7.33, 7.46))] + [[7.6, "boom", None], [8.0, "no", None]]
B = W + G + [[13.2, "slam", None], [16.2, "stomp", 0]] + [[16.2 + i * .2, "tap", None] for i in range(9)] + [[17.8, "yes", None], [18.5, "dhol", None], [20.35, "hush", None], [22.28, "tap", None], [23.05, "tap", None], [25.55, "tap", None], [26.2, "coin", None], [26.45, "coin2", None], [27.4, "tap", None], [28.25, "petals", None], [29.0, "tap", None], [30.4, "tap", None], [32.6, "tap", None],
  [33.81, "hush", None], [34.27, "seal", None], [34.57, "petals", None], [40.222, "tap", None], [40.716, "tap", None], [41.185, "tap", None], [41.75, "hush", None], [42.68, "coin", None], [43.5, "tap", None], [44.03, "tap", None], [44.265, "coin", None], [45.45, "petals", None], [46.25, "dhol", None], [47.3, "end", None]]
def run(file, cues, stop, swap=()):
    s = open(file, encoding="utf-8").read().split(stop)[0]; import re; s = re.sub(r'json\.load\(open\("cues[^)]*\)\)', "CUES", s)
    for a, b in swap: assert a in s, a; s = s.replace(a, b)
    ns = {"CUES": {"length": 50.2, "cues": sorted(cues, key=lambda c: c[0])}}; exec(s, ns); return ns
one = run("sound.py", F, "def room(x)", [("31.8 < at < 33.6", "33.3 < at < 35.3"), ("at < 5 else", "at < 12.9 else"), ("9 < at < 31", "14.8 < at < 45")])
two = run("sound-reel.py", B, "def room(x", [("if at < 3 or", "if True or")])                                              # the drum beat stays out, the hits stay in
R = 48000; N = int(50.2 * R); n = 1 << 22; t = np.arange(int(.9 * R)) / R; rng = np.random.default_rng(3); ir = rng.normal(size=(len(t), 2)) * np.exp(-t * 7)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); H = np.fft.rfft(ir, n, 0)
room = lambda x: x + .2 * np.fft.irfft(np.fft.rfft(x, n, 0) * H, n, 0)[:len(x)]
fx = room(one["L"][:N] * 1.6 + two["FX"][:N]); fx = np.tanh(fx * 1.15); music = room(one["M"][:N]); fade = np.ones(N); fade[-int(1.0 * R):] = np.linspace(1, 0, int(1.0 * R))
np.save("out/classic-fx.npy", (fx * fade[:, None]).astype(np.float32)); np.save("out/classic-music.npy", (music * fade[:, None]).astype(np.float32))
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); print("effects", db(fx), "music", db(music), "peak", round(float(np.abs(fx).max()), 2), "| whoosh", [round(float(np.abs(fx[int(a * R):int((a + .9) * R)]).max()), 2) for a, *_ in W], "seal", round(float(np.abs(fx[int(34.27 * R):int(34.6 * R)]).max()), 2))
