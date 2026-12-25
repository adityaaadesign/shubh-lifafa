"""D:/Apps/voice/env/Scripts/python narrate.py <voice> [rate]  -> out/v2/<voice>-<passage>.mp3 + .json (when each word is said)
Microsoft's voices through edge-tts (online, no account). Whole passages are read in one go so the voice flows; mix-narration.py then places them on the picture."""
import asyncio, json, sys, edge_tts
PASSAGES = json.load(open("narration.json", encoding="utf-8"))["passages"]
async def one(i, parts, voice, rate):
    c = edge_tts.Communicate(" ".join(p[1] for p in parts), voice, rate=rate, boundary="WordBoundary"); words = []
    with open(f"out/v2/{voice}-{i}.mp3", "wb") as f:
        async for x in c.stream():
            if x["type"] == "audio": f.write(x["data"])
            elif x["type"] == "WordBoundary": words.append([x["offset"] / 1e7, (x["offset"] + x["duration"]) / 1e7, x["text"]])
    json.dump(words, open(f"out/v2/{voice}-{i}.json", "w"))
async def main(v, r="-4%"): await asyncio.gather(*[one(i, p, v, r) for i, p in enumerate(PASSAGES)]); print(v, "done")
asyncio.run(main(*sys.argv[1:]))
