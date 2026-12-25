"""python mix-narration.py <voice> [height]  -> out/story-<voice>.mp4. Cuts each passage only inside its own pauses and moves the parts to their scenes."""
import json, subprocess, sys, re, os, numpy as np
v = sys.argv[1]; H = sys.argv[2] if len(sys.argv) > 2 else None; R = 48000; LEN = json.load(open("cues-story.json"))["length"]; N = int(LEN * R); tmp = f"out/v2/{v}.wav"
def rd(i, f, ch=1): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", i, "-af", f, "-ac", str(ch), "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64); return x if ch == 1 else x.reshape(-1, ch)
def save(f, x): x = np.asarray(x, np.float32); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", str(1 if x.ndim == 1 else 2), "-i", "-", "-c:a", "pcm_f32le", f], input=x.tobytes(), check=True)
def loud(f): m = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(json.JSONDecoder().raw_decode(m[m.rindex("{"):])[0]["input_i"])
talk = np.zeros(N); spans = []; last = 0
for i, parts in enumerate(json.load(open("narration.json", encoding="utf-8"))["passages"]):
    x = rd(f"out/v2/{v}-{i}.mp3", "highpass=f=70"); words = json.load(open(f"out/v2/{v}-{i}.json")); n = 0
    for at, text in parts:
        k = len(re.findall(r"[\w']+", text)); a, b = words[n][0], words[n + k - 1][1]; n += k; nxt = words[n][0] if n < len(words) else len(x) / R
        s, e = int(max(0, a - .06) * R), int(min(nxt - .02, b + .45) * R); y = x[s:e].copy(); f0, f1 = int(.01 * R), min(len(y) // 4, int(.08 * R)); y[:f0] *= np.linspace(0, 1, f0); y[-f1:] *= np.linspace(1, 0, f1)
        at = max(at, last + .12); p = int(at * R); y = y[:N - p]; talk[p:p + len(y)] += y; end = at + .06 + b - a; spans.append((at, end)); print(f"  {at:5.2f}-{end:5.2f} {text}"); last = end
save(tmp, talk); talk = rd(tmp, "acompressor=threshold=-20dB:ratio=1.8:attack=12:release=180")[:N]; talk = np.pad(talk, (0, N - len(talk))); save(tmp, talk); talk *= 10 ** ((-16 - loud(tmp)) / 20)
music = rd("out/story-kalimba.wav", "anull", 2)[:N]; music = np.pad(music, ((0, N - len(music)), (0, 0))); on = np.zeros(N)
for a, b in spans: on[int(max(0, a - .3) * R):int((b + .4) * R)] = 1
w = int(.4 * R); c = np.cumsum(np.pad(on, (w // 2 + 1, w), "edge")); on = ((c[w:] - c[:-w]) / w)[:N]; mix = talk[:, None] + music * (10 ** ((-6 + (1 - on) * 4) / 20))[:, None]
save(tmp, mix * .5); g = -16 - loud(tmp); out = f"out/story-{v}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/story-review.mp4", "-i", tmp, "-map", "0:v", "-map", "1:a", "-af", f"volume={g}dB,alimiter=limit=0.75:attack=4:release=80:level=false", *(["-vf", f"scale=-2:{H}", "-c:v", "libx264", "-crf", "24", "-preset", "veryfast"] if H else ["-c:v", "copy"]), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True); os.remove(tmp); print(out)
