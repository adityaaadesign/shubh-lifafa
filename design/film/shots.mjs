// Takes the real screens the film uses, sharp enough to fill it: node shots.mjs
import { writeFileSync } from "node:fs";
import { openChrome, sleep } from "./chrome.mjs";
const B = "http://127.0.0.1:5178/screens/", c = await openChrome();
const jobs = {
  phone: async p => { await p.size(393, 852, 3, true);
    for (const s of ["open", "amount", "from", "pay", "seal", "done"]) { await p.go(`${B}guest.html?on=phone&show=${s}`); await sleep(900); writeFileSync(`shots/${s}.png`, await p.shot()); } },
  poster: async p => { await p.size(1600, 1400, 2.5); await p.go(`${B}qr-looks.html`); await sleep(1200);
    for (const k of ["plain", "open"]) { const r = JSON.parse(await p.run(`(()=>{const e=document.querySelector('[data-kind="pond-${k}"]')||document.querySelector('[data-kind$="-${k}"]');const r=e.getBoundingClientRect();return JSON.stringify({kind:e.dataset.kind,x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height})})()`)); console.log(r); writeFileSync(`shots/poster-${k}.png`, await p.shot({ captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.width, height: r.height, scale: 1 } })); } },
  list: async p => { await p.size(1440, 900, 2); await p.go(`${B}ledger.html`); await sleep(1000); writeFileSync("shots/ledger-page.png", await p.shot()); },
};
await Promise.all(Object.values(jobs).map(async j => j(await c.page())));
await c.close();
