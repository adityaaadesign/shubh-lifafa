// node render-tour.mjs sheet 0 32 .8   -> out/tour-sheet.jpg, small pictures from second 0 to 32, one every .8 s
// node render-tour.mjs                 -> out/tour-silent.mp4 (1920 x 1080, 30 a second, real motion blur)
// node render-tour.mjs part 15 19      -> takes only those seconds again, then joins the film
import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { openChrome, sleep } from "./chrome.mjs";
const F = process.env.FILM || "tour"; // FILM=story films story.html instead
const [mode, a, b, st] = process.argv.slice(2), sheet = mode === "sheet", D = sheet ? `frames-sheet-${F}` : `frames-${F}`, BLUR = sheet ? 3 : 7, began = Date.now(), WORKERS = sheet ? 1 : 2;
if (mode !== "part") rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true }); mkdirSync("out", { recursive: true }); const times = []; let next = 0;
const open = async () => { const c = await openChrome(["--use-angle=d3d11", "--ignore-gpu-blocklist"]), p = await c.page(); await p.go(`http://127.0.0.1:5178/film/${F}.html?render&w=${sheet ? (process.env.BIG ? 1280 : 640) : 1920}`); for (let i = 0; !await p.run("!!window.READY"); i++) { if (i > 200) throw new Error("the film did not load: " + await p.run("window.ERR || ''")); await sleep(150); } return { c, p }; };
const ws = await Promise.all(Array.from({ length: WORKERS }, open)); const { LENGTH, FPS, CUES } = JSON.parse(await ws[0].p.run("JSON.stringify({LENGTH,FPS,CUES})"));
if (sheet) for (let t = +a; t < +b - 1e-6; t += +st) times.push([times.length, t]); else { const from = mode === "part" ? Math.floor(+a * FPS) : 0, to = mode === "part" ? Math.ceil(+b * FPS) : Math.round(LENGTH * FPS); for (let i = from; i < to; i++) times.push([i, i / FPS]); }
await Promise.all(ws.map(async ({ c, p }) => { for (let j; (j = next++) < times.length;) { const [i, t] = times[j]; writeFileSync(`${D}/${String(i).padStart(5, "0")}.jpg`, Buffer.from(await p.run(`picture(${t}, ${BLUR})`), "base64")); } await c.close(); }));
const ff = x => execFileSync("ffmpeg", ["-v", "error", "-y", ...x], { stdio: "inherit" });
if (sheet) { ff(["-i", `${D}/%05d.jpg`, "-vf", process.env.BIG ? `scale=960:-1,tile=2x${Math.ceil(times.length / 2)}` : `scale=500:-1,tile=4x${Math.ceil(times.length / 4)}`, "-frames:v", "1", `out/${F}-sheet.jpg`]); rmSync(D, { recursive: true, force: true }); }
else { writeFileSync(`cues-${F}.json`, JSON.stringify({ length: LENGTH, cues: CUES })); ff(["-framerate", String(FPS), "-i", `${D}/%05d.jpg`, "-vf", "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", `out/${F}-silent.mp4`]); }
console.log(times.length, "pictures in", ((Date.now() - began) / 1000).toFixed(0) + "s");
