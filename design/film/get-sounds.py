"""python get-sounds.py: downloads the recordings listed in sounds.md into sounds/, only if their page says CC0."""
import re, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=40).read()
def one(u):
    i = u.rstrip("/").split("/")[-1]; f = f"sounds/{i}.mp3"
    try:
        h = get(u).decode("utf-8", "replace"); cc0 = "publicdomain/zero/1.0" in h; m = re.search(rf"https://cdn\.freesound\.org/previews/\d+/{i}_\d+-(?:hq|lq)\.mp3", h)
        if not cc0 or not m: return f"SKIPPED {i}: cc0={cc0} file={bool(m)}"
        b = get(m[0].replace("-lq", "-hq")); ok = b[:3] == b"ID3" or b[0] == 0xFF
        if not ok: return f"SKIPPED {i}: not an MP3"
        open(f, "wb").write(b); return f"ok {i} {len(b) // 1024}KB"
    except Exception as e: return f"FAILED {i}: {e}"
urls = re.findall(r"\((https://freesound\.org/people/[^)]+)\)", open("sounds.md", encoding="utf-8").read()); print(len(urls), "listed")
with ThreadPoolExecutor(4) as p: print("\n".join(p.map(one, urls)))
