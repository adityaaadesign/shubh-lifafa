"""python mix-voice.py -> out/story-mix.wav, then out/story-voice.mp4 (picture copied untouched).
voice-takes.json names the take used for each line. A line that runs over its gap is sped up a little (12% at most) with the pitch kept."""
import json, subprocess, sys, re
import numpy as np
from voice import LINES
R = 48000; LEN = json.load(open("cues-story.json"))["length"]; N = int(LEN * R); PICK = json.load(open("voice-takes.json"))
VOICE, MUSIC = -16.0, -31.0
def ff(i, f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", i, "-af", f, "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def save(f, x): x = np.asarray(x, np.float32); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", str(1 if x.ndim == 1 else 2), "-i", "-", "-c:a", "pcm_f32le", f], input=x.tobytes(), check=True)
def loud(f): m = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; return json.JSONDecoder().raw_decode(m[m.rindex("{"):])[0]
def trim(x):
    h = R // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); on = np.where(e > e.max() * .02)[0]; a, b = max(0, on[0] * h - int(.03 * R)), min(len(x), (on[-1] + 1) * h + int(.09 * R)); x = x[a:b].copy(); n = int(.012 * R); x[:n] *= np.linspace(0, 1, n); x[-3 * n:] *= np.linspace(1, 0, 3 * n); return x
talk = np.zeros(N); rows = []
for i, (a, b, line) in enumerate(LINES):
    src = f"out/voice/{i:02}-{PICK[i]}.wav"; x = trim(ff(src, "highpass=f=75")); fit = len(x) / R / (b - a); speed = min(1.12, fit) if fit > 1 else 1
    if speed > 1: x = trim(ff(src, f"highpass=f=75,atempo={speed:.4f}"))
    x *= .1 / np.sqrt((x[np.abs(x) > .01 * np.abs(x).max()] ** 2).mean()); p = int(a * R); x = x[:N - p]; talk[p:p + len(x)] += x; rows.append((i, a, b, a + len(x) / R, speed, line))
for i, a, b, end, s, l in rows: nxt = LINES[i + 1][0] if i + 1 < len(LINES) else LEN; print(f"{i:2} {a:5.1f} -> {end:5.2f} (limit {b}, next {nxt}) x{s:.2f} {'TOO LONG' if end > nxt - .08 else ''} {l}")
save("out/v0.wav", talk); talk = ff("out/v0.wav", "equalizer=f=250:t=q:w=1:g=-1.5,highshelf=f=5200:g=-4,deesser=i=.5,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=140,aresample=48000")[:N]; talk = np.pad(talk, (0, N - len(talk)))
save("out/v0.wav", talk); talk *= 10 ** ((VOICE - float(loud("out/v0.wav")["input_i"])) / 20)
music = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "out/story-kalimba.wav", "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)[:N]; music = np.pad(music, ((0, N - len(music)), (0, 0)))
under = np.zeros(N)                                                             # 1 while someone is speaking
for i, a, b, end, s, l in rows: under[int(max(0, a - .25) * R):int((end + .35) * R)] = 1
w = int(.35 * R); c = np.cumsum(np.pad(under, (w // 2 + 1, w - w // 2 - 1), "edge")); under = np.concatenate([(c[w:] - c[:-w]) / w, np.full(max(0, N - len(c) + w), under[-1])])[:N]; lift = 10 ** ((MUSIC + 24 + (1 - under) * 4) / 20)  # comes up 4 dB in the gaps, never more
room = np.stack([talk, talk], 1); mix = room + music * lift[:, None]; save("out/v0.wav", mix * .5)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/v0.wav", "-af", f"volume={-16 - float(loud('out/v0.wav')['input_i'])}dB,alimiter=limit=0.75:attack=4:release=80:level=false", "-ar", str(R), "out/story-mix.wav"], check=True); import os; os.remove("out/v0.wav")
m = loud("out/story-mix.wav"); s = under > .99; db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean())); print("loudness", m["input_i"], "peak", m["input_tp"], "| voice over music", round(db(talk[s]) - db((music * lift[:, None]).mean(1)[s])), "dB")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/story-review.mp4", "-i", "out/story-mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "out/story-voice.mp4"], check=True)
