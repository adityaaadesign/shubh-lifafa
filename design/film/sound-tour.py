"""python sound-tour.py -> out/tour-sound.wav. Music only, one calm piece from beginning to end. No effects: nothing is played because something moved.
Owner, 2026-12-25: do not highlight steps, slides, taps or petals. (The rejected version with an effect per action is sound-tour-v1.py.)
The picture is followed only by how full the music is: santoor alone, sitar joins, light tabla, a breath as the envelope closes, everything returns softly, santoor alone."""
import json, subprocess, wave
import numpy as np
R = 48000; LEN = json.load(open("cues-tour.json"))["length"]; N = int(LEN * R); BAR = 8 / 3
def read(i, chain):
    x = subprocess.run(["ffmpeg", "-v", "error", "-i", f"sounds/{i}.mp3", "-t", "60", "-af", f"aresample={R},{chain}", "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout; return np.frombuffer(x, np.float32).reshape(-1, 2).astype(np.float64)
tune = lambda pitch, time: f"asetrate={R}*{pitch},aresample={R},atempo={1 / (time * pitch):.6f}"
warm = "equalizer=f=3200:t=q:w=.8:g=-4,lowpass=f=9000"                                   # takes the bite off, so it sits behind the picture
sitar = read(273666, tune(.8784, 1.3126) + ",highpass=f=120,afftdn=nr=8:nf=-40," + warm)
tabla = read(242591, tune(1.025, 1) + ",lowpass=f=2600,acompressor=threshold=-24dB:ratio=3:attack=8:release=160")[:int(11.6 * R)]
santoor = read(10676, "highpass=f=200:p=2,highpass=f=200:p=2,afftdn=nr=14:nf=-38," + warm)
level = lambda x, db: x / np.sqrt((x ** 2).mean()) * 10 ** (db / 20); T, S, A = (np.zeros((N + 14 * R, 2)) for _ in range(3))
def add(bus, at, x): i = int(at * R); n = min(len(x), len(bus) - i); bus[i:i + n] += x[:n]
def ride(*p): t, v = zip(*p); return (10 ** (np.interp(np.arange(len(T)) / R, t, v) / 20))[:, None]
soft = lambda x, a, b: x * np.minimum(1, np.minimum(np.arange(len(x)) / (a * R), np.arange(len(x))[::-1] / (b * R)))[:, None]
# santoor: one long bed, each roll melting into the next
roll = soft(santoor, .6, 4.0)
for at in (0, 6.4, 13.2, 20.4, 27.4, 33.4, 38.6, 43.6): add(A, at, level(roll, -25))
add(S, BAR, level(sitar, -23))
for k in range(4): add(T, 4 * BAR + k * 4 * BAR, level(tabla, -31))
A *= ride((0, 0), (3, 0), (8, -11), (29, -11), (31.5, -3), (34, -9), (36.5, -9), (40, 0), (47, 0), (49.4, -45))
S *= ride((0, -30), (2.6, -30), (5, 0), (29.6, 0), (31.4, -9), (33.2, 0), (37.5, 0), (42, -40))
T *= ride((0, -40), (10.6, -40), (14, 0), (29.3, 0), (30.8, -30), (34.6, -30), (36, 0), (38, 0), (41.5, -45))
dry = (A + S + T)[:N]
t = np.arange(int(2.2 * R)) / R; rng = np.random.default_rng(5); ir = rng.normal(size=(len(t), 2)) * np.exp(-t * 3.2)[:, None]
f = np.fft.rfftfreq(len(t), 1 / R)[:, None]; ir = np.fft.irfft(np.fft.rfft(ir, axis=0) * (1 / (1 + (f / 3500) ** 2)) * (f > 180), len(t), 0); ir /= np.sqrt((ir ** 2).sum(0)); n = 1 << 22   # one warm hall holds the three players together
mix = dry * .8 + .34 * np.fft.irfft(np.fft.rfft(dry, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:N]; mix[-int(.5 * R):] *= np.linspace(1, 0, int(.5 * R))[:, None]
w = wave.open("out/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(mix / np.abs(mix).max() * .9, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
ask = lambda f: json.JSONDecoder().raw_decode((lambda m: m[m.rindex("{"):])(subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr))[0]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/mix.wav", "-af", f"volume={-18 - float(ask('out/mix.wav')['input_i'])}dB,alimiter=limit=0.7:attack=8:release=120:level=false", "-ar", str(R), "out/tour-sound.wav"], check=True)
m = ask("out/tour-sound.wav"); print("loudness", m["input_i"], "peak", m["input_tp"], "range", m["input_lra"])
mono = mix.mean(1); h = int(.02 * R); e = 20 * np.log10(np.sqrt((mono[:len(mono) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-6); j = np.maximum(0, e[2:] - e[:-2]); big = [(round(i * .02, 1), round(j[i])) for i in np.argsort(-j)[:8]]; print("sharpest jumps (s, dB):", sorted((float(a), float(b)) for a, b in big if a > .1)); print("level per 3 s:", [round(20 * np.log10(np.sqrt((mix[i:i + 3 * R] ** 2).mean()) + 1e-6)) for i in range(0, N, 3 * R)])
