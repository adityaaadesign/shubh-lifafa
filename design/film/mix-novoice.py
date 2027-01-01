"""python mix-novoice.py -> ../social/producthunt/shubh-lifafa-film-no-voice.mp4: the calm film with our own effects and music and no voice.
For promoting the product: the ElevenLabs free plan doesn't allow that, and every spoken line is already on screen. Picture copied untouched."""
import subprocess, os, numpy as np
fx, mu = np.load("out/calm-fx.npy"), np.load("out/calm-music.npy"); mix = (fx * 10 ** (1.5 / 20) + mu * 10 ** (-4 / 20)) * .5
raw, wav, out = "out/_nv.raw", "out/_nv.wav", "../social/producthunt/shubh-lifafa-film-no-voice.mp4"; np.asarray(mix, np.float32).tofile(raw)
ff = lambda *a: subprocess.run(["ffmpeg", "-hide_banner", "-y", *a], capture_output=True, text=True, encoding="utf-8", check=True).stderr
ff("-f", "f32le", "-ar", "48000", "-ac", "2", "-i", raw, "-c:a", "pcm_f32le", wav)
loud = lambda f: float(ff("-i", f, "-vn", "-af", "ebur128", "-f", "null", "-").rsplit("I:", 1)[1].split("LUFS")[0]); gain = -16 - loud(wav)
ff("-i", "out/story-calm-silent.mp4", "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.75:attack=4:release=80:level=false", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", out)
print(ff("-i", out, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-")[-420:]); os.remove(raw); os.remove(wav)
