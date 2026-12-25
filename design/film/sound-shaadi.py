"""D:/Apps/sound/env/Scripts/python sound-shaadi.py  -> out/story-shaadi.wav + out/story-shaadi.mp4 (picture copied untouched)
No music, no voice. Every sound is a thing from a wedding: silk, envelope paper, petals, coins, glass bangles, steel, hand drums, wax.
Whooshes are clouds of tiny pieces of ONE material that get denser, faster and brighter with the move on screen.
Sources: earshot (MIT, github.com/Leonxlnx/earshot), sounds computed on this computer, free to use without credit."""
import sys, os, json, subprocess, warnings; warnings.filterwarnings("ignore"); sys.path.insert(0, "D:/Apps/sound")
import numpy as np, soxr
from scipy.signal import butter, sosfilt, fftconvolve
from earshot.sounds import registry
R = 48000; LEN = 50.2; N = int(LEN * R); rng = np.random.default_rng(14); dry, wet = np.zeros((N + R * 4, 2)), np.zeros((N + R * 4, 2)); LOG = []; _c = {}
db = lambda x: 10 ** (x / 20)
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=R, output="sos"), x, axis=0)
def power(x):  # loudest 40 ms, ignoring rumble small speakers can't play
    m = filt(x, "highpass", 90) ** 2; w = min(len(m), int(.04 * R)); c = np.cumsum(np.r_[0, m]); return np.sqrt(((c[w:] - c[:-w]) / w).max() + 1e-12)
def src(id, take=0, speed=1.0, low=None, high=None, cut=None):
    """one real thing, played at another speed (bigger or smaller), as mono, starting on its first moment"""
    k = (id, take)
    f = f"D:/Apps/sound/made/{id.replace(chr(47), chr(45))}-{take}.npy"
    if k not in _c and not os.path.exists(f): np.save(f, registry.render(id, seed=take, check=False, loop=False)[0])
    if k not in _c: y = np.load(f); y = y if y.ndim == 1 else y.mean(1); e = np.abs(y); _c[k] = y[max(0, int(np.argmax(e > e.max() * .03)) - 60):]
    y = _c[k]; y = soxr.resample(y, R * speed, R) if abs(speed - 1) > .004 else y.copy()
    if high: y = filt(y, "highpass", high)
    if low: y = filt(y, "lowpass", low)
    if cut: n = min(len(y), int(cut * R)); y = y[:n]; f = max(1, n // 3); y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    y[:48] *= np.linspace(0, 1, 48); y[-240:] *= np.linspace(1, 0, min(240, len(y))) if len(y) >= 240 else 1; return y / power(y)
def put(y, t, g, pan=0.0, room=.12, peak=False, name=None):
    """t = the first moment of the sound, or its loudest moment when peak is on. pan can move: (from, to)"""
    if y.ndim == 1: p = np.linspace(*pan, len(y)) if isinstance(pan, tuple) else np.full(len(y), pan); a = (p + 1) * np.pi / 4; y = np.stack([y * np.cos(a), y * np.sin(a)], 1) * 1.2
    at = int(t * R); 
    if peak: w = int(.03 * R); m = np.convolve((y ** 2).sum(1), np.ones(w) / w, "same"); at -= int(m.argmax())
    if at < 0: y = y[-at:]; at = 0
    y = y[:len(dry) - at] * db(g); dry[at:at + len(y)] += y; wet[at:at + len(y)] += y * room
    if name: LOG.append((t, name, g))
def cloud(parts, dur, top=.5, n=260, speed=(.8, 1.5), lift=.6, grain=(.02, .07), sway=(-.6, .6), power_=2.0):
    """a whoosh made of pieces of a material. top = where it is fastest, 0 to 1"""
    out = np.zeros((int((dur + .12) * R), 2)); u = np.linspace(0, 1, 2000); shape = np.where(u < top, (u / top) ** power_, np.clip((1 - u) / (1 - top), 0, 1) ** (power_ * .8)); cdf = np.cumsum(shape + .02); cdf /= cdf[-1]
    S = [src(*p) if isinstance(p, tuple) else p for p in parts]; S = [s[np.abs(s) > np.abs(s).max() * .004] if len(s) > R // 5 else s for s in S]
    for i in range(n):
        x = np.interp((i + rng.random()) / n, cdf, u); e = np.interp(x, u, shape); s = S[rng.integers(len(S))]; L = int(rng.uniform(*grain) * R); v = rng.uniform(*speed) * (1 + lift * (e - .5)); m = int(L * v) + 2
        if len(s) <= m: continue
        o = rng.integers(len(s) - m); g = np.interp(np.arange(L) * v, np.arange(m), s[o:o + m]) * np.hanning(L); a = (np.clip(np.interp(x, [0, 1], sway) + rng.normal(0, .22), -1, 1) + 1) * np.pi / 4; p = int(x * dur * R); g = g[:len(out) - p] * (.12 + e) * rng.uniform(.5, 1)
        out[p:p + len(g), 0] += g * np.cos(a); out[p:p + len(g), 1] += g * np.sin(a)
    return out / power(out.mean(1) + 1e-9)
def air(dur, top, f0, f1):  # the soft body under a cloud: a breath whose colour follows the speed
    n = int(dur * R); u = np.linspace(0, 1, n); e = np.where(u < top, (u / top) ** 2.2, np.clip((1 - u) / (1 - top), 0, 1) ** 2); x = rng.standard_normal((n, 2)); out = np.zeros((n, 2)); B = np.geomspace(f0, f1, 6); c = np.interp(e, [0, 1], [0, 5])
    for j, f in enumerate(B): out += filt(x, "bandpass", [f / 1.35, f * 1.35]) * (np.exp(-(c - j) ** 2 / .9) / np.sqrt(f))[:, None]
    out *= e[:, None]; return out / power(out.mean(1))
def bangles(n=9, spread=.35, pitch=1.0, soft=5200):  # an armful of glass bangles sliding down: many small clinks, bunching up, never a chord
    out = np.zeros(int((spread + .9) * R)); t = np.sort(rng.random(n) ** 1.5) * spread
    for i, x in enumerate(t): y = src(["glass/clink", "glass/cheers", "tick/glass"][i % 3], i % 2, pitch * rng.choice([1.32, 1.49, 1.68, 1.78, 2.0, 2.24]) * rng.uniform(.985, 1.015), soft, 900, .5); p = int(x * R); y = y[:len(out) - p]; out[p:p + len(y)] += y * rng.uniform(.35, 1) * (1 - .5 * i / n)
    return out / power(out)
drum = lambda id, sp=1.0, k=0, **o: src(id, k, sp, **o)
SHEET = .42  # a paper sheet crosses the screen fastest 0.42 s after it starts
def sheet(t, name, parts, g=-17, a=-21, sway=(-.5, .5), **o): put(cloud(parts, .95, SHEET / .95, sway=sway, **o), t, g, room=.2, name="whoosh: " + name); put(air(.95, SHEET / .95, 180, 1500), t, a, room=.1)

# 1. The gift table. Every gift is its own object, then they come too fast
put(cloud([("step/leaves", 0), ("cloth/rustle", 0)], .8, .35, 130, (1.1, 1.8), sway=(-.7, .7)), .02, -22, room=.2, name="garland drops"); put(bangles(6, .3), .3, -26, .5, .3)
def gift(t, kind, sp, pan, g=-13, k=0):
    put(air(.3, .85, 260, 1300), t - .02, g - 13, room=.05, peak=True)
    {"mixer": lambda: (put(src("pot/clang", k, 1.25 * sp, 4800, cut=.55), t, g - 3, pan, .16), put(drum("darbuka/hit", .74 * sp, 0, low=1500), t, g, pan * .5)),
     "plates": lambda: (put(src("plate/set", k, 1.12 * sp, 6500), t, g - 1, pan, .16), put(src("plate/ceramic", k, 1.4 * sp, 6500), t + .035, g - 7, pan, .2), put(drum("bongo/low", .8 * sp), t, g - 6, pan * .5)),
     "fryer": lambda: (put(src("knock/hollow", k, .62 * sp, 3200), t, g + 1, pan), put(drum("frame_drum/deep", .86 * sp, low=1800, cut=.4), t, g, pan * .5), put(src("toaster/pop", 0, 1.3 * sp, 5000, 300, .28), t + .015, g - 11, pan)),
     "box": lambda: (put(src("book/close", k, .85 * sp, 3800), t + .012, g, pan, peak=True), put(drum("conga/muted", .8 * sp, low=1900), t, g - 1, pan * .5))}[kind](); LOG.append((t, "lands: " + kind, g))
for t, kind, sp, pan, g in [(2.45, "mixer", 1, .2, -13), (3.35, "plates", 1, .4, -13), (4.25, "fryer", 1, .1, -12), (5.10, "fryer", 1.18, .45, -12), (5.90, "mixer", 1.18, .1, -12), (6.45, "fryer", 1.08, .55, -14), (6.62, "box", 1, .3, -14), (6.78, "plates", 1.12, .2, -15), (6.92, "box", 1.12, .55, -14), (7.06, "fryer", 1.26, .6, -14), (7.20, "box", 1.22, .15, -13.5), (7.33, "plates", 1.26, .25, -14.5), (7.46, "box", 1.34, .55, -13), (7.60, "box", 1.5, .45, -11.5)]: gift(t, kind, sp, pan, g, int(t * 7) % 2)
creak = src("swing/creak", 0, .8, 3600, 160); w = int(1.55 * R); i = int(np.argmax(np.convolve(creak ** 2, np.ones(w), "valid")[::200])) * 200; c = creak[i:i + w] * np.linspace(.15, 1, w) ** 1.5; c[-900:] *= np.linspace(1, 0, 900); put(c / power(c), 7.85, -20, .35, .15, name="the pile creaks")
put(cloud([("pot/clang", 0), ("cutlery/plate", 0), ("plate/set", 1), ("coins/floor", 0)], 1.0, .35, 170, (.7, 1.3), -.4, (.04, .12), (.5, .2)), 9.33, -17, room=.3, name="everything falls away")
sheet(9.5, "silk, pulled slowly", [("cloth/rustle", 0), ("swipe/velvet", 0)], -18, -19, n=240, speed=(.5, .85))
# 2. What they want: nearly silent. One low drum as the house stands up
put(drum("frame_drum/deep", .7, 1, low=900), 10.55, -17, .3, .4, name="the house stands up")
# 3. The envelope flutters down, lands, and its name appears
sheet(12.2, "envelope paper", [("page/turn", 0), ("paper/page", 0), ("page/turn", 1)], -18, -23, n=240, speed=(.9, 1.6))
for i, (t, p) in enumerate([(12.72, -.5), (12.86, .4), (12.98, -.25), (13.08, .15)]): put(src("next/page", i % 2, 1.1 + i * .14, 6000, 200, .16), t, -24 + i * 1.5, p)
put(src("paper/card", 0, .72, 4500), 13.2, -14, 0, .2, name="envelope lands"); put(drum("darbuka/hit", .6, 0, low=1300), 13.2, -11, 0, .25); put(bangles(12, .5), 13.26, -21, (-.4, .5), .4, name="bangles")
# 4. Every gift builds the house: pops that climb like a tabla scale (Sa Re Ga Pa Dha)
sheet(14.8, "a spill of coins", [("coins/handful", 0), ("coins/floor", 0), ("chain/rattle", 0)], -21, -20, n=200, speed=(.7, 1.1), grain=(.03, .09))
for i, st in enumerate([0, 2, 4, 7, 9, 12, 14, 16, 19]):
    t = 16.2 + i * .2; s = 2 ** (st / 12); pan = -.35 if i % 2 else .55; last = i == 8
    put(cloud([("next/page", 0), ("slide/paper", 0)], .34, .8, 40, (1.2, 1.9), sway=(pan * 1.6, .3)), t - .3, -27, room=.1); put(src(["pop/mouth", "receive/cork", "like/pop"][i % 3], 0, .72 * s ** .75, 5200, cut=.22), t, -14 + i * .35, pan * .5, .14, name="pop %d" % (i + 1)); put(drum("bongo/low", .78 * s ** .5, i % 2, cut=.3), t, -17 + i * .3, .2, .12)
put(bangles(10, .3, 1.1), 17.84, -20, (0, .6), .35, name="the house is whole")
# 5. The wedding: petals, the poster lands on its wooden stand, a guest scans it
sheet(17.75, "dry petals", [("step/leaves", 0), ("step/leaves", 1), ("wings/flap", 0)], -17, -22, n=300, speed=(1.2, 2.0))
put(src("knock/wood", 0, .55, 3500), 18.5, -14, .3, .2); put(drum("cajon/bass", .85, 0), 18.5, -11, .2, .2, name="poster lands"); put(src("knock/wood", 0, .8, 4000), 18.6, -20, .4, .25)
put(cloud([("cloth/rustle", 0), ("slide/paper", 0)], .6, .6, 110, (1, 1.6), sway=(.9, .2)), 20.4, -22, room=.12, name="phone comes in")
put(src("clave/click", 0, 1.05, 6000), 21.9, -22, .1, .3, name="scan locks on"); put(src("clave/click", 0, 1.4, 6000), 21.99, -19, .15, .3); put(src("pop/mouth", 1, .95, 4500, cut=.2), 22.28, -17, .1, .15, name="opens")
put(src("slide/paper", 1, .8, 4600), 23.12, -23, (.1, .3), .15, name="the envelope opens")
# 6. Amount, blessing, pay
sheet(24.55, "an armful of glass bangles", [bangles(14, .5, .8, 4600), bangles(14, .5, 1.0, 4600)], -17, -29, n=170, speed=(.7, 1.25), grain=(.03, .1), sway=(.6, -.6))
for i in range(3): put(drum("conga/muted", [1, 1.12, 1.26][i], i % 2), 25.8 + i * .08, -20 + i, .2 + i * .1)
put(src("coin/flip", 0, 1.12, 7000, cut=.4), 25.82, -25, .5, .25); put(src("coin/drop", 0, 1.08, 6500), 26.2, -15, .5, .25, name="the one rupee coin")
put(cloud([("cloth/rustle", 0)], .45, .5, 80, (1.2, 1.9), sway=(.2, .6)), 27.3, -24); put(src("tambourine/shake", 0, .9, 6000, 400), 28.12, -21, .2, .35, name="blessing"); put(bangles(7, .35, .9), 28.22, -22, (.1, .6), .4)
put(src("slide/paper", 0, 1.0, 5000), 29.08, -24, (-.4, -.1), .15, name="on to paying"); put(src("pop/mouth", 0, .8, 4200, cut=.2), 30.4, -17, -.3, .15, name="pay"); put(src("glass/clink", 0, .84, 5500), 30.56, -21, -.2, .35)
# 7. The seal. Everything breathes in, one beat of nothing, then wax
sheet(31.55, "a drum skin, rubbed", [("roll/drum", 0), ("roll/timpani", 0), ("curtain/draw", 0)], -14, -20, n=240, speed=(.8, 1.5), grain=(.04, .11))
put(src("slide/paper", 0, .7, 4800), 32.85, -20, 0, .15, name="letter slides in"); put(src("page/turn", 0, .8, 4200, cut=.5), 33.38, -21, 0, .15, name="flap closes")
b = cloud([("cloth/flag", 0), ("page/turn", 0)], .82, .97, 200, (.8, 1.3), 1.0, sway=(0, 0)); b[-int(.14 * R):] *= np.linspace(1, 0, int(.14 * R))[:, None]; put(b, 33.36, -20, room=.02, name="breath in")
put(src("stamp/press", 0, .62, 2600), 34.27, -9, 0, .22, name="WAX SEAL"); put(drum("frame_drum/deep", .52, 0, low=1200), 34.27, -4.5, 0, .3); put(drum("darbuka/hit", .45, 0, low=900), 34.275, -8, 0, .3); put(src("hands/rub", 0, .6, 1500, cut=.22), 34.29, -19, 0, .1)
put(cloud([("step/leaves", 0), ("wings/flap", 0), ("cloth/flag", 1)], 2.1, .16, 620, (1.0, 1.9), .5, sway=(0, 0)), 34.5, -13, room=.35, name="petals burst"); put(air(1.5, .2, 150, 2200), 34.5, -20, room=.3); put(bangles(22, 1.3), 34.66, -20, (-.6, .6), .5)
put(cloud([("water/plop", 0), ("step/leaves", 1)], .7, .4, 60, (1.2, 2.0), sway=(-.4, -.1)), 36.0, -25, room=.3); put(drum("frame_drum/deep", .78, 1, low=1100), 36.45, -20, .2, .4, name="closer")
# 8. The couple: three posters tried like cards, then every gift drops into the list
sheet(37.7, "wooden beads", [("shaker/tick", 0), ("cabasa/hit", 0), ("dice/throw", 0)], -18, -23, n=210, speed=(.55, .95), sway=(.5, -.4))
put(src("knock/hollow", 0, .8, 3000), 38.75, -21, .3, .25, name="the goal is set")
for i, t in enumerate([40.222, 40.716, 41.185]): put(src("paper/card", i % 2, [.92, 1.06, 1.24][i], 6000), t, -17, -.1 + i * .25, .15, name="poster card"); put(drum("bongo/high", [.75, .84, .94][i], cut=.2), t, -22, .2)
put(cloud([("next/page", 0), ("cloth/rustle", 0)], .95, .55, 130, (1.1, 1.8), sway=(-.9, .4)), 41.75, -21, room=.15, name="envelope flies in"); put(src("receive/cork", 0, .9, 5000), 42.68, -14, .4, .15, name="into the list"); put(drum("bongo/low", 1), 42.68, -17, .3); put(bangles(5, .2), 42.75, -26, .4, .3)
put(src("coins/handful", 0, 1.05, 6500, cut=.75), 44.27, -20, .3, .2, name="cash counted too"); put(drum("conga/muted", .85), 44.27, -19, .2)
# 9. Everyone's petals make the flower. The last word is a drum and bangles, then quiet
put(cloud([("step/leaves", 0), ("wings/flap", 0), ("cloth/rustle", 0)], 1.75, .3, 560, (.9, 1.8), .5, sway=(-.9, .9)), 45.3, -15, room=.3, name="whoosh: petals circle in"); put(air(1.4, .32, 160, 1700), 45.3, -19, room=.2)
put(drum("frame_drum/deep", .62, 1, low=1300), 46.25, -10, 0, .4, name="home"); put(drum("darbuka/hit", .7, 0, low=1600), 46.25, -14, 0, .3)
put(drum("bongo/low", .85), 46.9, -20, -.1, .3); put(drum("bongo/low", 1.0), 47.1, -19, .1, .3); put(drum("frame_drum/deep", .8, 0, low=1500), 47.3, -11.5, 0, .45, name="Shubh Lifafa"); put(bangles(16, .8, .95), 47.34, -19, (-.5, .5), .6)

ir = rng.standard_normal((int(1.3 * R), 2)) * np.exp(-np.linspace(0, 1.3, int(1.3 * R)) * 6.2)[:, None]; ir[:int(.012 * R)] = 0; ir = filt(filt(ir, "lowpass", 4200), "highpass", 260); ir /= np.sqrt((ir ** 2).sum(0))
mix = dry + np.stack([fftconvolve(wet[:, j], ir[:, j])[:len(dry)] for j in (0, 1)], 1) * 1.5; mix = filt(mix, "highpass", 32); mix = filt(mix, "lowpass", 14000)[:N]; mix[-int(.5 * R):] *= np.linspace(1, 0, int(.5 * R))[:, None]
mix = np.tanh(mix * 1.15) / 1.15; tmp = "out/story-shaadi-raw.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", tmp], input=mix.astype(np.float32).tobytes(), check=True)
def loud(f): m = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "loudnorm=print_format=json", "-vn", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8").stderr; d = json.JSONDecoder().raw_decode(m[m.rindex("{"):])[0]; return float(d["input_i"]), float(d["input_tp"]), float(d["input_lra"])
g = -18 - loud(tmp)[0]; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={g}dB,alimiter=limit=0.72:attack=3:release=90:level=false", "-ar", str(R), "out/story-shaadi.wav"], check=True); os.remove(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/story-review.mp4", "-i", "out/story-shaadi.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "out/story-shaadi.mp4"], check=True)
json.dump(sorted(LOG), open("out/shaadi-cues.json", "w")); print("gain", round(g, 1), "| loudness, peak, range:", loud("out/story-shaadi.mp4"), "|", len(LOG), "named moments")
