"""python sound-tour.py -> out/tour-sound.wav. Real CC0 recordings (sounds.md, fetched by get-sounds.py), each cut to its best part and placed on its moment from cues-tour.json."""
import json, subprocess, wave
import numpy as np
from concurrent.futures import ThreadPoolExecutor
R = 48000; J = json.load(open("cues-tour.json")); LEN = J["length"]; N = int(LEN * R)
def read(i, chain=""):
    x = subprocess.run(["ffmpeg", "-v", "error", "-i", f"sounds/{i}.mp3", "-t", "60", "-af", f"aresample={R}" + ("," + chain if chain else ""), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(x, np.float32).reshape(-1, 2).astype(np.float64)
tune = lambda pitch, time: f"asetrate={R}*{pitch},aresample={R},atempo={1 / (time * pitch):.6f}"   # new pitch, new length
quiet = "highpass=f=90,afftdn=nr=14:nf=-38"                                                         # takes out hiss
FILES = dict(tabla=(242591, tune(1.025, 1)), santoor=(10676, "highpass=f=200:p=2,highpass=f=200:p=2," + quiet), santoor2=(10677, "highpass=f=200:p=2," + quiet), sitar=(273666, tune(.8784, 1.3126) + ",highpass=f=110"),
  rustle=(353125, ""), flap=(344356, ""), slide=(444431, "highpass=f=150"), key=(410427, ""), typing=(615887, ""), cloth=(495390, ""), page=(397549, ""), thump=(683031, ""), bells=(365406, "highpass=f=300"),
  scan=(529825, "highpass=f=400"), coin=(510732, ""), bell=(148849, quiet), chimelow=(169855, ""), tuck=(136778, ""), shut=(151221, "highpass=f=120"), stamp=(448474, "asetrate=48000*.8,aresample=48000"), leaves=(449528, "highpass=f=200"),
  swish=(496188, "asetrate=48000*.62,aresample=48000"), ding=(398496, quiet), till=(728224, ""), scribble=(82610, ""), chimes=(169853, ""))
with ThreadPoolExecutor(4) as p: SRC = dict(zip(FILES, p.map(lambda f: read(*f), FILES.values())))
def part(name, a, b, out=.08):  # a cut from a recording, brought to a common loudness, with soft ends
    x = SRC[name][int(a * R):int(b * R)].copy(); n = min(int(.004 * R), len(x) // 4); m = min(int(out * R), len(x) // 2); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= (np.linspace(1, 0, m) ** 1.5)[:, None]
    w = int(.05 * R); e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(w) / w, "same")).max() + 1e-9; return x / e * .2
FX, MU = np.zeros((N + 6 * R, 2)), np.zeros((N + 6 * R, 2))
def add(bus, at, x, db=0., pan=0.):
    i = int(at * R); x = x[-i:] if i < 0 else x; i = max(0, i); n = min(len(x), len(bus) - i); a = (pan + 1) * np.pi / 4; bus[i:i + n] += x[:n] * 10 ** (db / 20) * np.array([np.cos(a), np.sin(a)]) * 1.414
def curve(points): t, v = zip(*points); return 10 ** (np.interp(np.arange(N + 6 * R) / R, t, v) / 20)

# ── Music: santoor opens, tabla and sitar carry the middle, everything holds its breath before the seal ──
BAR = 8 / 3; loop = SRC["tabla"][:int(11.6 * R)]; T, S, SA = (np.zeros_like(MU) for _ in range(3)); level = lambda x, db: x / np.sqrt((x ** 2).mean()) * 10 ** (db / 20)
for k in range(4): add(T, 2 * BAR + k * 4 * BAR, level(loop, -23))
add(S, 2 * BAR, level(SRC["sitar"], -25)); add(SA, .0, level(SRC["santoor"], -25)); add(SA, 29.6, level(SRC["santoor2"][:int(6.5 * R)], -31)); add(SA, 44.6, level(SRC["santoor"], -24))
T *= curve([(0, 0), (30.55, 0), (30.95, -70), (34.6, -70), (34.67, 0), (44.6, 0), (45.45, -70)])[:, None]; S *= curve([(0, 0), (30.4, 0), (31.0, -60), (34.4, -60), (34.9, 0), (42.0, 0), (44.5, -50)])[:, None]; SA *= curve([(0, 0), (4.6, 0), (7.5, -50), (29.5, -50), (30.2, 0), (32.5, 3), (34.5, -50), (44.5, -50), (45, 0), (47.2, -1), (49.3, -40)])[:, None]
MU = T + S + SA

# ── One real sound for each action. (recording, from, to, loudness, side) ──
SOUND = {
  "fall": ("cloth", 1.5, 2.3, -5, 0), "land": ("rustle", .80, 1.13, 0, 0), "flapopen": ("flap", 1.68, 2.55, -1, 0), "slideout": ("slide", .30, 1.12, 3, 0), "sheet": ("cloth", .08, 1.35, -4, 0), "tap": ("key", 4.19, 4.42, -3, .3),
  "stand": ("thump", .09, .70, 1, .3), "flowers": ("bells", 28.2, 30.2, -1, 0), "beep": ("scan", 3.2, 3.62, -3, .3), "unfold": ("flap", 2.86, 3.55, -4, .3), "slideout2": ("slide", .30, 1.12, -7, .3), "coin": ("coin", .47, 1.5, 0, .4),
  "chime": ("bell", .0, 2.5, -1, -.2), "paid": ("chimelow", .44, 3.3, -3, -.2), "tuck": ("tuck", .84, 1.95, -2, 0), "flapshut": ("shut", .64, 1.4, 0, 0), "stamp": ("stamp", 1.34, 2.1, 6, 0), "petals": ("leaves", 1.74, 3.25, -1, 0),
  "fly": ("swish", .0, .83, -4, 0), "drop": ("ding", .0, 3.0, -3, .3), "till": ("till", .05, 1.44, -3, .3), "write": ("scribble", .12, 1.45, -5, .3), "rangoli": ("chimes", .66, 1.95, -4, 0), "end": ("chimes", 1.94, 3.85, -1, 0) }
_s = SRC["stamp"]; _w = int(.01 * R); _e = np.sqrt((_s[:len(_s) // _w * _w].reshape(-1, _w, 2) ** 2).mean((1, 2))); HIT = _e.argmax() * .01; SOUND["stamp"] = ("stamp", max(0, HIT - .04), HIT + .75, 8, 0)
deep = part("tabla", 1.64, 2.3, .4); deep = np.stack([np.interp(np.arange(0, len(deep), .62), np.arange(len(deep)), deep[:, c]) for c in (0, 1)], 1)
EARLY = {"land": .03, "coin": .04, "till": .36, "stamp": .04, "beep": .04}  # so the hit itself lands on the frame
placed = []
for at, kind, v in J["cues"]:
    if kind.startswith("typing"): x, db, pan = part("typing", 5.42 if kind == "typing" else 6.9, (5.42 if kind == "typing" else 6.9) + v), -1, .3
    elif kind == "page": s = [1, .93, 1.08][v % 3]; y = part("page", .18, .69); n = int(len(y) / s); x, db, pan = np.stack([np.interp(np.linspace(0, len(y) - 1, n), np.arange(len(y)), y[:, c]) for c in (0, 1)], 1), -3, .3
    elif kind in SOUND: name, a, b, db, pan = SOUND[kind]; x = part(name, a, b, .4 if b - a > 1.8 else .08)
    else: continue
    add(FX, at - EARLY.get(kind, 0), x, db, pan); placed.append((at, kind))
add(FX, 32.6, deep, 7)
print("stamp hit found at", round(HIT, 2))
t = np.arange(int(.7 * R)) / R; rng = np.random.default_rng(4); ir = rng.normal(size=(len(t), 2)) * np.exp(-t * 8)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); n = 1 << 23; FX += .12 * np.fft.irfft(np.fft.rfft(FX, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(FX)]  # one small room around everything
w = int(.12 * R); env = np.sqrt(np.convolve((FX ** 2).mean(1), np.ones(w) / w, "same")); duck = 10 ** (-np.clip(env / .12, 0, 1) * 5 / 20)  # the music dips under each effect
MU *= duck[:, None]; mix = (FX + MU)[:N]; mix[-int(.4 * R):] *= np.linspace(1, 0, int(.4 * R))[:, None]
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
loud = lambda a, b: round(20 * np.log10(np.abs(mix[int(a * R):int(b * R)]).max()), 1); print("peaks: coin", loud(21.5, 21.8), "seal", loud(32.55, 32.85), "drums", loud(12, 15), "low rumble in the opening", round(db(np.fft.irfft(np.where(np.fft.rfftfreq(4 * R, 1 / R) < 180, np.fft.rfft(mix[:4 * R, 0]), 0))) - db(mix[:4 * R, 0]), 1))
print("effect above music, dB:", " ".join(f"{k}@{a:.1f}={db(FX[int((a - .03) * R):int((a + .15) * R)]) - db(MU[int((a - .03) * R):int((a + .15) * R)]):.0f}" for a, k in placed))
raw = (np.clip(mix * .25, -1, 1) * 32767).astype("<i2"); f = wave.open("out/mix.wav", "wb"); f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes(raw.tobytes()); f.close()
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "out/mix.wav", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; m = json.JSONDecoder().raw_decode(m[m.rindex("{"):])[0]; gain = -16 - float(m["input_i"])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/mix.wav", "-af", f"volume={gain}dB,alimiter=limit=0.68:attack=2:release=60:level=false", "-ar", str(R), "out/tour-sound.wav"], check=True)
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", "out/tour-sound.wav", "-af", "loudnorm=print_format=summary", "-f", "null", "-"], capture_output=True, text=True).stderr; print("\n".join(l for l in e.splitlines() if l.startswith("Input"))); print("music per 2 s:", [round(db(MU[i:i + 2 * R])) for i in range(0, N, 2 * R)])
