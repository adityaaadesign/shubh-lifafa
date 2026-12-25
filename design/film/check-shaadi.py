"""What the finished film's sound does at each named moment: timing against the picture, loudness, colour; and how alike the whooshes are."""
import json, subprocess, numpy as np
R = 48000; x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "out/story-shaadi.mp4", "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True).stdout, np.float32); h = R // 200
e = 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-6); f = np.fft.rfftfreq(4096, 1 / R); W = {}
def spec(a, b): s = x[int(a * R):int(b * R)]; return np.mean([np.abs(np.fft.rfft(s[i:i + 4096] * np.hanning(4096))) ** 2 for i in range(0, max(1, len(s) - 4096), 2048)], 0)
for t, n, g in json.load(open("out/shaadi-cues.json")):
    w = "whoosh" in n; a, b = (t, t + .95) if w else (t - .03, t + .12); i, j = int(max(0, a) * 200), int(b * 200); S = spec(max(0, a), b + .1); c = (S * f).sum() / S.sum(); hard = 10 * np.log10(S[(f > 2500) & (f < 6000)].sum() / S.sum())
    rise = e[int((t - .02) * 200):int((t + .06) * 200)]; d = np.diff(rise); on = (int(d.argmax()) + 1) * 5 - 20 if len(d) and not w else None
    if w: W[n] = 10 * np.log10(np.array([S[(f >= lo) & (f < lo * 1.6)].sum() for lo in 100 * 1.6 ** np.arange(10)]) / S.sum() + 1e-6)
    print(f"{t:6.2f} {n:32} loudest {e[i:j].max():6.1f} dB  colour {c:5.0f} Hz  bite {hard:5.1f}" + (f"  peak at +{(e[i:j].argmax()) * 5} ms" if w else f"  attack {on:+d} ms"))
K = list(W); print("whoosh difference (average dB per band), closest pairs:", sorted((round(float(np.abs(W[a] - W[b]).mean()), 1), a[8:], b[8:]) for i, a in enumerate(K) for b in K[i + 1:])[:4])
q = e < -60; print("quiet stretches:", [(round(s / 200, 1), round(k / 200, 1)) for s, k in zip(np.where(np.diff(np.r_[0, q]) == 1)[0], np.where(np.diff(np.r_[q, 0]) == -1)[0]) if k - s > 80]); print("gap before the seal", round(float(e[int(34.21 * 200):int(34.262 * 200)].mean()), 1), "dB")
