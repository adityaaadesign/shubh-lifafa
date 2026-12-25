"""python sound.py -> out/sound.wav. Reads cues.json (written by render.mjs) and makes every sound from scratch: no samples, so no licences.
Music: a sparse plucked string over a soft low note, quiet at the start, fuller when the envelope arrives, resting as it is sealed."""
import json, wave
import numpy as np
R = 48000; J = json.load(open("cues.json")); N = int(J["length"] * R); rng = np.random.default_rng(7)
L, M = np.zeros((N + R * 4, 2)), np.zeros((N + R * 4, 2))   # effects, music
T = lambda d: np.arange(int(d * R)) / R
def add(bus, at, x, gain=1., pan=0.):
    i = int(at * R); a = (pan + 1) * np.pi / 4; n = min(len(x), len(bus) - i)
    bus[i:i + n] += np.stack([x * np.cos(a), x * np.sin(a)], 1)[:n] * gain
def soft(x, w):  # simple low-pass
    return np.convolve(x, np.hanning(w) / np.hanning(w).sum(), "same")
def pluck(f, d=2.6, bright=.5):  # a string: high partials die first
    t = T(d); x = sum(np.sin(2 * np.pi * f * n * np.sqrt(1 + 3e-4 * n * n) * t) * np.exp(-t * (1.5 + n * 1.1)) * bright ** (n - 1) * np.sin(n * .9) for n in range(1, 11) if f * n < 9000)
    return x * np.minimum(1, t / .003)
def noise(d, w, decay): t = T(d); return soft(rng.normal(size=len(t)), w) * np.sqrt(w) * np.exp(-t * decay) * np.minimum(1, t / .004)
def bell(f, d=1.6): t = T(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * c) for m, a, c in [(1, 1, 4), (2.76, .5, 7), (5.4, .25, 12)]) * np.minimum(1, t / .002)
# Bhupali scale on D: D E F# A B
S = [146.83, 164.81, 185., 220., 246.94]; note = lambda i: S[i % 5] * 2 ** (i // 5)
beat = 60 / 88
tune = [5, None, 7, 8, None, 9, 8, None, 7, None, 8, 6, None, 5, None, None, 7, None, 8, 10, None, 9, 8, 7, None, 6, 7, None, 5, None, None, None]
for i in range(int((J["length"] - 3.5) / (beat / 2))):
    at = i * beat / 2; n = tune[i % 32]; calm = 31.8 < at < 33.6
    full = 0 if at < 5 else 1
    if n is not None and (full or i % 4 == 0) and not calm: add(M, at + rng.uniform(0, .008), pluck(note(n)), (.17 if full else .1) * rng.uniform(.8, 1.05), rng.uniform(-.35, .35))
    if full and i % 8 == 0 and not calm: add(M, at, pluck([73.42, 73.42, 110., 98.][(i // 32) % 4], 3.2, .35), .3)
    if full and i % 4 == 2 and 9 < at < 31: add(M, at, noise(.07, 9, 60), .012)
for c in J["cues"]:
    at, k = c[0], c[1]
    if k == "paper": add(L, at, noise(.22, 24, 22), .055); add(L, at + .05, noise(.1, 60, 40), .09)
    elif k == "leaf": add(L, at, noise(.4, 40, 10), .035)
    elif k == "tick": add(L, at, bell(1100 * 2 ** (c[2] / 24), .12), .05)
    elif k == "tap": add(L, at, noise(.05, 50, 90), .22)
    elif k == "coin": add(L, at, bell(2350, 1.3), .13, .2); add(L, at + .07, bell(2790, 1.0), .07, .2)
    elif k == "no": t = T(.28); add(L, at, np.sin(2 * np.pi * (170 - 130 * t) * t) * np.exp(-t * 13), .28)
    elif k == "yes": add(L, at, pluck(587.33, 1.6), .16); add(L, at + .09, pluck(880, 1.8), .16)
    elif k == "fall": t = T(.7); add(L, at, np.sin(2 * np.pi * np.cumsum(520 * np.exp(-t * 2.6)) / R) * np.exp(-t * 4), .07)
    elif k == "crack": add(L, at, noise(.05, 5, 80), .06); add(L, at + .04, noise(.06, 14, 70), .09)
    elif k == "seal": t = T(.5); add(L, at, np.sin(2 * np.pi * (62 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 9), .55); add(L, at, noise(.12, 60, 34), .16)
    elif k == "rise": [add(L, at + j * .07, pluck(note(5 + j * 2 - j // 2), 2.2), .11, -.3 + j * .2) for j in range(4)]
    elif k == "end": [add(L, at + j * .11, pluck(note(n), 4), .17, -.3 + j * .2) for j, n in enumerate([5, 8, 10, 13])]
def room(x):  # a small room, so nothing sounds pasted on
    t = T(1.1); ir = rng.normal(size=(len(t), 2)) * np.exp(-t * 6.5)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); n = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    return x + .22 * np.fft.irfft(np.fft.rfft(x, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(x)]
mix = room(L + M)[:N]; mix[-int(1.2 * R):] *= np.linspace(1, 0, int(1.2 * R))[:, None] ** 2
mix = np.tanh(mix / np.abs(mix).max() * 1.35); mix *= .82 / np.abs(mix).max()
wave_ = wave.open("out/sound.wav", "wb"); wave_.setnchannels(2); wave_.setsampwidth(2); wave_.setframerate(R); wave_.writeframes((mix * 32767).astype("<i2").tobytes()); wave_.close()
print("seconds", N / R, "peak dB", round(20 * np.log10(np.abs(mix).max()), 1), "level per 5 s", [round(20 * np.log10(np.sqrt((mix[i:i + 5 * R] ** 2).mean()) + 1e-9), 1) for i in range(0, N, 5 * R)])
