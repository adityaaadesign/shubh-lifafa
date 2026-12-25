"""python voice.py try            -> out/voice/try-*.wav, the same two lines in a few designed voices
python voice.py take 0 1 [4 16]   -> out/voice/<line>-<take>.wav, takes 0 to 1 of every line (or only lines 4 and 16) in the saved voice "Lifafa narrator" (made from try-a.wav)
Needs VoiceStudio open (D:/Apps/VoiceStudio-files/start-voicestudio.cmd). Voice model: OmniVoice GGUF, NON-COMMERCIAL use only."""
import json, re, sys, time, urllib.request, pathlib
OUT = pathlib.Path("out/voice"); OUT.mkdir(parents=True, exist_ok=True)
VOICES = {"a": ("female, young adult, moderate pitch, indian accent", 7), "b": ("female, middle-aged, moderate pitch, indian accent", 7), "c": ("female, young adult, low pitch, indian accent", 21), "d": ("female, young adult, moderate pitch, indian accent", 42), "e": ("female, middle-aged, low pitch, indian accent", 42)}
LINES = [(float(a), float(b), l) for a, b, l in re.findall(r"^\| ([\d.]+) \| ([\d.]+) \|.*\| (.+?) \|$", open("voiceover.md", encoding="utf-8").read(), re.M)]
def say(text, path, instruct, seed, duration=None, voice="default"):
    body = dict(model="omnivoice-gguf", input=text, voice=voice, instruct=instruct, seed=seed, language="en", response_format="wav", num_step=32); body.update(duration=duration) if duration else None
    t = time.time(); r = urllib.request.Request("http://127.0.0.1:3900/v1/audio/speech", json.dumps(body).encode(), {"Content-Type": "application/json"})
    try: path.write_bytes(urllib.request.urlopen(r, timeout=300).read()); print(path.name, f"{time.time() - t:.0f}s", flush=True)
    except urllib.error.HTTPError as e: print(path.name, e.code, e.read()[:400]); raise SystemExit(1)
if __name__ == "__main__":
    if sys.argv[1] == "try": [say("Someone brings a mixer. Someone brings an air fryer. They're saving for a home. So give shagun instead.", OUT / f"try-{n}.wav", *v) for n, v in VOICES.items()]
    else:                                                                        # take <first take> <last take> [line line ...]
        k0, k1, only = int(sys.argv[2]), int(sys.argv[3]), [int(x) for x in sys.argv[4:]]
        for k in range(k0, k1 + 1):
            for i, (a, b, l) in enumerate(LINES):
                if not only or i in only: say(l, OUT / f"{i:02}-{k}.wav", "female, young adult, moderate pitch, indian accent", 100 + k, voice="Lifafa narrator")
