"""python mix-laura.py <take.mp3> <name>  -> out/story-<name>.mp4 (voice, original effects, original music) and out/story-<name>-nomusic.mp4. Picture copied untouched."""
import json, os, re, subprocess, sys, difflib
import numpy as np
from hear import M, wav
take, name = sys.argv[1:3]; R = 48000; N = int(50.2 * R)
LINES = [(.5, "Every wedding has a gift table."), (2.75, "Someone brings a mixer."), (4.4, "Someone brings an air fryer."), (6.5, "And then three more people bring air fryers."), (9.95, "But they're saving for a home."), (12.9, "So give shagun instead."), (15.0, "It goes straight to them, for that home."), (18.6, "At the wedding, look for the poster."), (21.1, "Guests who want to give, just scan it."), (25.0, "They choose any amount,"), (27.5, "add a blessing,"), (29.0, "and pay with UPI."), (32.0, "The envelope closes"), (35.3, "and that home is a little closer."), (38.2, "The couple sets a goal, and picks a poster."), (42.0, "And every gift lands in one list."), (44.3, "Even the cash."), (46.2, "A little from everyone, all for you two.")]
def rd(f, af="anull", ch=1): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-ac", str(ch), "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64); return x if ch == 1 else x.reshape(-1, ch)
def save(f, x): x = np.asarray(x, np.float32); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", str(1 if x.ndim == 1 else 2), "-i", "-", "-c:a", "pcm_f32le", f], input=x.tobytes(), check=True)
def loud(f): m = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8").stderr; d = json.JSONDecoder().raw_decode(m[m.rindex("{"):])[0]; return float(d["input_i"]), float(d["input_tp"])
clean = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
segs, _ = M.transcribe(wav(take), language="en", word_timestamps=True, beam_size=5, initial_prompt="shagun, UPI, air fryers"); heard = [w for s in segs for w in s.words]; print("heard:", " ".join(w.word.strip() for w in heard))
want = [(clean(w), i) for i, (_, l) in enumerate(LINES) for w in l.split()]; at = {}
for a, b, n in difflib.SequenceMatcher(None, [w for w, _ in want], [clean(w.word) for w in heard], False).get_matching_blocks():
    for k in range(n): i = want[a + k][1]; at.setdefault(i, [heard[b + k].start, heard[b + k].end]); at[i][1] = heard[b + k].end; at[i].append(a + k)
x = rd(take, "highpass=f=70"); h = R // 100; e = np.convolve(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)), np.ones(3) / 3, "same")
cuts = [0.0]
for i in range(len(LINES) - 1):  # the quietest moment between two lines
    a, b = at[i][1] - .12, at[i + 1][0] + .12; j = int(a * 100) + int(e[int(a * 100):max(int(a * 100) + 1, int(b * 100))].argmin()); cuts.append(j / 100)
cuts.append(len(x) / R); talk = np.zeros(N); last = 0; spans = []
for i, (t, l) in enumerate(LINES):
    y = x[int(cuts[i] * R):int(cuts[i + 1] * R)].copy(); q = np.abs(y); on = np.where(e[int(cuts[i] * 100):int(cuts[i + 1] * 100)] > e.max() * .025)[0]; a, b = max(0, on[0] * h - int(.04 * R)), min(len(y), on[-1] * h + int(.14 * R)); y = y[a:b]; f = int(.012 * R); y[:f] *= np.linspace(0, 1, f); y[-4 * f:] *= np.linspace(1, 0, 4 * f)
    t = max(t, last + .1); p = int(t * R); y = y[:N - p]; talk[p:p + len(y)] += y; last = t + len(y) / R; spans.append((t, last)); print(f"  {t:5.2f}-{last:5.2f}{'  (moved later)' if t > LINES[i][0] + .01 else ''}  {l}")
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
