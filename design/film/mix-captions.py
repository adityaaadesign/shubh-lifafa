"""python mix-captions.py <name>  -> out/story-<name>.mp4 (voice, original effects, original music) and out/story-<name>-nomusic.mp4. Picture copied untouched."""
import json, os, subprocess, sys
import numpy as np
name = sys.argv[1]; R = 48000; N = int(50.2 * R)
# start in the film, words, speed, then take (4 = whole script, 5 = shorter middle) and where the line sits in it (ElevenLabs word times)
ROWS = [(.3, "Your friend is getting married!", 1.08, 4, .08, 1.60), (2.05, "Here comes a mixer, a dinner set, an air fryer, another air fryer, another mixer... 4 air fryers, 2 mixers!", 1.13, 4, 1.76, 9.48), (8.8, "Too much for one home!", 1.06, 5, .08, 1.48), (10.1, "What they want is a first home.", 1, 5, 1.92, 3.88), (12.5, "Shubh Lifafa!", 1, 5, 4.08, 5.08), (13.5, "Give shagun by UPI instead.", 1.06, 5, 5.28, 7.6), (15.5, "Every gift builds it,", 1, 5, 7.68, 9.04), (16.9, "and goes straight to the couple's account.", 1.04, 5, 9.16, 11.04), (18.6, "Posters go up at the wedding.", 1, 5, 11.2, 12.88), (21.0, "Guests scan to give,", 1, 5, 13.04, 14.16), (22.2, "if they'd like to. No app, no login.", 1, 5, 14.24, 17.04), (25.1, "Any amount.", 1, 4, 27.68, 28.48), (27.5, "With a blessing.", 1, 4, 28.56, 29.52), (29.15, "And they pay by UPI, straight to the couple.", 1, 4, 29.64, 32.4), (34.65, "Sealed, with love.", 1, 4, 32.44, 34.08), (36.1, "And now their home is closer.", 1, 4, 34.16, 35.84), (37.9, "And for the couple? Set your goal.", 1.08, 4, 35.98, 37.76), (39.6, "Guests only see a percentage.", 1.1, 4, 37.92, 39.6), (40.4, "Pick your poster.", 1.06, 4, 39.68, 40.64), (41.9, "Every gift's in one list,", 1.04, 4, 40.76, 42.32), (43.65, "even the cash ones.", 1, 4, 42.44, 43.52), (46.2, "A little from everyone, all for you two.", 1, 4, 43.6, 46.24), (48.7, "Shubh Lifafa.", 1, 4, 46.32, 47.36)]
LINES = [(r[0], r[1]) for r in ROWS]
def rd(f, af="anull", ch=1): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-ac", str(ch), "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64); return x if ch == 1 else x.reshape(-1, ch)
def save(f, x): x = np.asarray(x, np.float32); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", str(1 if x.ndim == 1 else 2), "-i", "-", "-c:a", "pcm_f32le", f], input=x.tobytes(), check=True)
def fast(y, k): return y if k == 1 else np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def loud(f): m = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8").stderr; d = json.JSONDecoder().raw_decode(m[m.rindex("{"):])[0]; return float(d["input_i"]), float(d["input_tp"])
h = R // 100; env = lambda x: np.convolve(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)), np.ones(3) / 3, "same")
SRC = {4: rd("voice-laura/captions-take4.mp3", "highpass=f=70"), 5: rd("voice-laura/captions-take5-middle.mp3", "highpass=f=70")}; ENV = {k: env(v) for k, v in SRC.items()}
lvl = {k: np.sqrt((v[ENV[k].repeat(h).max() * .1 < np.pad(ENV[k].repeat(h), (0, len(v) - len(ENV[k]) * h))] ** 2).mean()) for k, v in SRC.items()}; SRC[5] = SRC[5] * lvl[4] / lvl[5]; ENV[5] = ENV[5] * lvl[4] / lvl[5]
def quiet(e, a, b): a = max(0, int(a * 100)); b = min(len(e), int(b * 100)); return (a + int(e[a:b].argmin())) * h if b > a else a * h
talk = np.zeros(N); last = 0; spans = []
for i, (t, l) in enumerate(LINES):
    _, _, k, src, p0, p1 = ROWS[i]; e = ENV[src]; y = SRC[src][quiet(e, p0 - .18, p0 + .02):quiet(e, p1 - .06, p1 + .1) + h].copy(); on = np.where(env(y) > e.max() * .012)[0]; a, b = max(0, on[0] * h - int(.07 * R)), min(len(y), on[-1] * h + int(.14 * R)); y = y[a:b]; y = fast(y, ROWS[i][2]); f = int(.012 * R); y[:f] *= np.linspace(0, 1, f); y[-4 * f:] *= np.linspace(1, 0, 4 * f)
    t = max(t, last + .06); p = int(t * R); y = y[:N - p]; talk[p:p + len(y)] += y; last = t + len(y) / R; spans.append((t, last)); print(f"  {t:5.2f}-{last:5.2f}{'  (moved later)' if t > LINES[i][0] + .01 else ''}  {l}")
tmp = f"out/_{name}.wav"; save(tmp, talk); talk = rd(tmp, "equalizer=f=3000:t=q:w=1.2:g=1,acompressor=threshold=-20dB:ratio=2:attack=10:release=160")[:N]; talk = np.pad(talk, (0, N - len(talk))); save(tmp, talk); talk *= 10 ** ((-16 - loud(tmp)[0]) / 20)
on = np.zeros(N)
for a, b in spans: on[int(max(0, a - .12) * R):int((b + .1) * R)] = 1
w = int(.2 * R); c = np.cumsum(np.pad(on, (w // 2 + 1, w), "edge")); on = ((c[w:] - c[:-w]) / w)[:N, None]
fx = np.load("out/classic-fx.npy") * 10 ** ((1.5 - 9.5 * on) / 20); mu = np.load("out/classic-music.npy") * 10 ** ((1 - 5 * on) / 20); fx[int(34.26 * R):int(35.2 * R)] *= (.6 + .4 * np.linspace(0, 1, int(35.2 * R) - int(34.26 * R)) ** 2)[:, None]; rms = lambda z, m: 20 * np.log10(np.sqrt((z[m] ** 2).mean()) + 1e-9); m = on[:, 0] > .95
print(f"while Laura speaks: she is {rms(talk, m) - rms(fx.mean(1), m):.0f} dB over the effects, {rms(talk, m) - rms(mu.mean(1), m):.0f} dB over the music")
for tag, mix in (("", fx + mu), ("-nomusic", fx)):
    save(tmp, (mix + talk[:, None]) * .5); g = -16 - loud(tmp)[0]; out = f"out/story-{name}{tag}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/story-review.mp4", "-i", tmp, "-map", "0:v", "-map", "1:a", "-af", f"volume={g}dB,alimiter=limit=0.75:attack=4:release=80:level=false", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True); print(out, loud(out))
os.remove(tmp)
if "--check" in sys.argv:  # what each cut line sounds like on its own, before the effects
    from hear import hear
    save("out/_voice.wav", talk)
    for (a, b), (_, l) in zip(spans, LINES):
        save("out/_line.wav", np.pad(talk[int(a * R):int(b * R)], int(.25 * R))); print(f"{l[:46]:48}| {' '.join(s.text.strip() for s in hear('out/_line.wav'))}", flush=True)
    os.remove("out/_line.wav"); os.remove("out/_voice.wav")
