"""python sound-kalimba.py [loudness] [cues file] [out file] -> out/tour-kalimba.wav. The film's music: "Kalimba Relaxation Music", Kevin MacLeod, CC BY 4.0 (credit is on the page). Kept low; no effects."""
import json, subprocess, sys
START, LEN, LEVEL = 186.55, json.load(open(sys.argv[2] if len(sys.argv) > 2 else "cues-tour.json"))["length"], float(sys.argv[1]) if len(sys.argv) > 1 else -24
OUT = sys.argv[3] if len(sys.argv) > 3 else "out/tour-kalimba.wav"
run = lambda f, i, *o: subprocess.run(["ffmpeg", "-hide_banner", "-y", *i, "-af", f, *o], capture_output=True, text=True, check=True).stderr
src = ["-ss", str(START), "-t", str(LEN), "-i", "sounds/kalimba.mp3"]
shape = f"afade=t=in:d=0.5,afade=t=out:st={LEN - 4}:d=3.9,aresample=48000"
ask = lambda s: json.JSONDecoder().raw_decode(s[s.rindex("{"):])[0]
was = float(ask(run(shape + ",loudnorm=print_format=json", src, "-f", "null", "-"))["input_i"])
run(f"{shape},volume={LEVEL - was}dB", src, "-ac", "2", OUT)
m = ask(run("loudnorm=print_format=json", ["-i", OUT], "-f", "null", "-")); print("loudness", m["input_i"], "peak", m["input_tp"], "range", m["input_lra"])
