// node render.mjs            -> out/film-silent.mp4 (1920 x 1080, 30 frames a second)
// node render.mjs part 35 37 -> takes only those seconds again (the rest is kept in frames/), then joins the film
// node render.mjs sheet 1.5  -> out/sheet.jpg, one small picture every 1.5 seconds
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { availableParallelism } from "node:os";
import { openChrome } from "./chrome.mjs";
const URL = "http://127.0.0.1:5178/film/film.html?render", FPS = 30, sheet = process.argv[2] === "sheet", step = +process.argv[3] || 1.5, part = process.argv[2] === "part", D = sheet ? "frames-sheet" : "frames";
if (!part) rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true }); mkdirSync("out", { recursive: true });
const ff = a => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" }), began = Date.now(), N = sheet ? 3 : Math.max(3, Math.min(9, Math.ceil(availableParallelism() * .65)));
// Without these tags the beige turns yellow in browsers and no longer matches the page
const TAGS = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
let next = part ? Math.floor(+process.argv[3] * FPS) : 0, count, last;
const work = async () => { // each worker is its own Chrome, so they really run side by side
  const c = await openChrome(), p = await c.page(); await p.size(1920, 1080, sheet ? .35 : 1); await p.go(URL);
  await p.run(`Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>Promise.all(["600 90px Switzer","500 40px Switzer","400 40px 'Rozha One'","700 40px Mukta","600 40px Mukta","400 40px Mukta"].map(f=>document.fonts.load(f,"₹Aअ")))).then(()=>{for(let i=0;i<LENGTH;i+=.5)seek(i);return 1})`);
  if (!await p.run(`document.fonts.check("600 90px Switzer") && [...document.fonts].some(f=>/switzer/i.test(f.family)&&f.status==="loaded")`)) throw new Error("Switzer did not load");
  count ??= Math.ceil(await p.run("LENGTH") * (sheet ? 1 / step : FPS)); last ??= part ? Math.min(count, Math.ceil(+process.argv[4] * FPS)) : count;
  for (let i; (i = next++) < last;) { await p.run(`seek(${sheet ? i * step + +(process.argv[4] ?? 0) : i / FPS})`); writeFileSync(`${D}/${String(i).padStart(5, "0")}.jpg`, await p.shot({ format: "jpeg", quality: sheet ? 85 : 95, optimizeForSpeed: true })); }
  if (!sheet) writeFileSync("cues.json", JSON.stringify({ length: await p.run("LENGTH"), cues: JSON.parse(await p.run("JSON.stringify(CUES)")) }));
  await c.close();
};
await Promise.all(Array.from({ length: N }, work));
if (sheet) ff(["-i", `${D}/%05d.jpg`, "-vf", `scale=480:-1,tile=5x${Math.ceil(count / 5)}`, "-frames:v", "1", "out/sheet.jpg"]);
else ff(["-framerate", String(FPS), "-i", "frames/%05d.jpg", "-vf", "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-preset", "fast", ...TAGS, "-movflags", "+faststart", "out/film-silent.mp4"]);
if (sheet) rmSync(D, { recursive: true, force: true }); console.log(count, "frames in", ((Date.now() - began) / 1000).toFixed(0) + "s");
