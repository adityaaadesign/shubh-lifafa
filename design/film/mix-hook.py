"""python mix-hook.py [--check] -> out/story-calm-tall-hook.mp4: the reel. Reruns sound-calm.py and mix-calm.py with a new opening
(four wrapped gifts, voice-laura/reel-take1.mp3). Times here are the calm film's seconds; the reel starts OFF seconds in, like story-calm.js?hook."""
import sys
OFF = 17 / 30; OPEN = [2.15, 3.55, 5.0, 6.2]; HOPS = [.8, 1.2, 1.58, 1.92]; LAND = [3.07, 4.6, 5.95, 6.92]
VOICE = [(.62, "Let's open the wedding gifts!", 1.08, .16, 1.84), (2.2, "An air fryer!", 1.12, 2.12, 3.48), (3.58, "Another air fryer.", 1.18, 3.68, 5.28), (5.03, "A mixer...", 1.12, 5.52, 6.76), (6.24, "Yet another air fryer.", 1.15, 7.32, 9.1)]
def code(f, swaps):
    s = open(f, encoding="utf-8").read()
    for a, b in swaps: assert s.count(a) >= 1, (f, a); s = s.replace(a, b)
    return s
cues = [[t, "tap", None] for t in HOPS] + [[t - .16, "paper", None] for t in HOPS] + [[t - .42 - .4, "hush", None] for t in OPEN[1:]] + [[t - .5, "stomp", 3] for t in OPEN[1:]]
cues += [x for i, t in enumerate(OPEN) for x in ([t, "slam", None], [t + .02, "petals", None], [t + .1, "yes" if i in (0, 2) else "no", None])] + [[t, "stomp", i] for i, t in enumerate(LAND)]
exec(code("sound-calm.py", [('G = [[t, "stomp", i % 6] for i, t in enumerate(g[:-1])]', f'G = {cues!r} + [[t, "stomp", i % 6] for i, t in enumerate(g[:-1]) if i > 2 and i != 4]'), ('F = [[.05, "paper"], [.4, "paper"], ', 'F = ['), ("out/calm-", "out/hook-")]), {"__name__": "sound"})
exec(code("mix-calm.py", [('for t, w, a, b, *more in P["voice"]]', f'for t, w, a, b, *more in P["voice"][4:]]; ROWS = [(t, w, k, "hook", a, b) for t, w, k, a, b in {VOICE!r}] + ROWS'), ('SRC = {', 'SRC = {"hook": rd("voice-laura/reel-take1.mp3", "highpass=f=70"), '), ("out/calm-", "out/hook-"),
  ("on = ((c[w:] - c[:-w]) / w)[:N, None]", "on = ((c[w:] - c[:-w]) / w)[:N, None]; soft = np.where(np.arange(N) < 7.9 * R, 5.5, 9.5)[:, None]"), ("- 9.5 * on", "- soft * on"),
  ('out = f"out/story-{name}{tag}.mp4"', 'out = f"out/story-calm-tall-hook{tag}.mp4"'), ('"out/story-calm-silent.mp4"', '"out/story-calm-tall-hook-silent.mp4"'), ("save(tmp, (mix + talk[:, None]) * .5)", f"cutm = ((mix + talk[:, None]) * .5)[int({OFF} * R):].copy(); cutm[:960] *= np.linspace(0, 1, 960)[:, None]; save(tmp, cutm)")]), {"__name__": "mix"})
