// node stills.mjs 7 9.3 13  -> out/stills.jpg: those moments, larger
import { mkdirSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { openChrome } from "./chrome.mjs";
const T = process.argv.slice(2).map(Number); mkdirSync("out/s", { recursive: true });
const c = await openChrome(), p = await c.page(); await p.size(1920, 1080, .5); await p.go("http://127.0.0.1:5178/film/film.html?render");
await p.run("Promise.all([...document.images].map(i=>i.decode())).then(()=>{for(let i=0;i<LENGTH;i+=.5)seek(i);return document.fonts.ready.then(()=>1)})"); await new Promise(r => setTimeout(r, 500));
for (const [i, t] of T.entries()) { await p.run(`seek(${t})`); writeFileSync(`out/s/${String(i).padStart(3, "0")}.jpg`, await p.shot({ format: "jpeg", quality: 90 })); }
await c.close(); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "out/s/%03d.jpg", "-frames:v", "1", "-vf", `tile=2x${Math.ceil(T.length / 2)}`, "out/stills.jpg"]);
