"""python flicker.py <first> <last>: finds frames where something vanishes or appears for a single frame. Prints the worst ones."""
import subprocess, sys, numpy as np
a, b = int(sys.argv[1]), int(sys.argv[2]); W, H = 320, 180
raw = subprocess.run(["ffmpeg", "-v", "error", "-start_number", str(a), "-i", "frames-tour/%05d.jpg", "-frames:v", str(b - a), "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32); d = lambda x: np.abs(x).reshape(len(x), H // 10, 10, W // 10, 10).mean((2, 4))
p, n, s = d(f[1:-1] - f[:-2]), d(f[1:-1] - f[2:]), d(f[2:] - f[:-2]); odd = np.minimum(p, n) - 1.5 * s; m = odd.max((1, 2)); worst = np.argsort(-m)[:6]
print(f"frames {a}-{a + len(f)}:", " ".join(f"{a + 1 + i}={m[i]:.0f}" for i in worst))
