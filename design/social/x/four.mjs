// Preview server must be running. node four.mjs -> pictures/1.jpg to 4.jpg (2400 x 2049)
import { writeFileSync } from "node:fs"; import { openChrome, sleep } from "../../film/chrome.mjs";
const c = await openChrome(), p = await c.page(); await p.size(1600, 1366, 1.5); await p.go("http://127.0.0.1:5178/social/x/four.html"); await p.run("Promise.all([document.fonts.ready, ...[...document.images].map(i => i.complete ? 1 : new Promise(r => i.onload = i.onerror = r))]).then(() => 1)"); await sleep(400);
for (let i = 0; i < 4; i++) { await p.run(`document.querySelectorAll(".s").forEach((e, k) => e.style.display = k === ${i} ? "" : "none")`); await sleep(120); writeFileSync(`pictures/${i + 1}.jpg`, await p.shot({ format: "jpeg", quality: 94 })); }
await c.close(); process.exit(0);
