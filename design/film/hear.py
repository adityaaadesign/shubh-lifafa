"""python hear.py out/voice/*.wav -> what a speech-to-text model hears, with length, pitch and liveliness. My stand-in for listening."""
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
M = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=6, local_files_only=True)
def wav(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
def hear(f, words=False): s, _ = M.transcribe(wav(f), language="en", beam_size=3, word_timestamps=words, initial_prompt="Shagun, Shubh Lifafa, UPI."); return list(s)
def pitch(f):
    R = 16000; x = wav(f); out = []
    for i in range(0, len(x) - 1024, 320):
        w = x[i:i + 1024] * np.hanning(1024)
        if np.sqrt((w ** 2).mean()) < .012: continue
        a = np.fft.irfft(np.abs(np.fft.rfft(w, 2048)) ** 2); lo, hi = R // 400, R // 90; j = lo + a[lo:hi].argmax()
        if a[j] > .45 * a[0]: out.append(R / j)
    p = np.array(out or [0]); m = np.median(p); st = 12 * np.log2(np.maximum(p, 1) / max(m, 1)); return len(x) / R, m, np.percentile(st, 90) - np.percentile(st, 10)
if __name__ == "__main__":
    for f in sys.argv[1:]: L, m, s = pitch(f); print(f"{f.replace(chr(92), '/').split('/')[-1]:14} {L:5.2f}s pitch {m:3.0f} Hz, range {s:4.1f} st |", " ".join(x.text.strip() for x in hear(f)), flush=True)
