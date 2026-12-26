// Preview server must be running. node make.mjs -> slides/*.jpg (for Instagram) and shubh-lifafa-carousel.pdf (for LinkedIn)
import { mkdirSync, readFileSync, writeFileSync as W } from "node:fs"; import { openChrome, sleep } from "../../film/chrome.mjs"; mkdirSync("slides", { recursive: true });
const c = await openChrome(), p = await c.page(), U = "http://127.0.0.1:5178/social/linkedin/"; await p.size(1080, 1350, 1.5); const ready = () => p.run("Promise.all([...document.images].map(i => i.complete ? 1 : new Promise(r => i.onload = i.onerror = r))).then(() => 1)");
await p.go(U + "carousel.html"); await ready(); await sleep(300); const n = await p.run("document.querySelectorAll('.s').length"), names = Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, "0"));
for (let i = 0; i < n; i++) { await p.run(`document.querySelectorAll(".s").forEach((e, k) => e.style.display = k === ${i} ? "" : "none")`); await sleep(120); W(`slides/${names[i]}.jpg`, await p.shot({ format: "jpeg", quality: 95 })); console.log("slide", names[i]); }   // one at a time: as JPG: pictures over about 4 MB never arrive from Chrome
await c.close();
// A PDF of pictures, one a page
const jpg = {}; for (const x of names) jpg[x] = readFileSync(`slides/${x}.jpg`);
{ const list = names, out = [Buffer.from("%PDF-1.4\n")], at = []; let len = out[0].length; const add = b => { b = Buffer.from(b); out.push(b); len += b.length; }, obj = (id, head, body) => { at[id] = len; add(`${id} 0 obj\n${head}\n`); if (body) { add("stream\n"); add(body); add("\nendstream\n"); } add("endobj\n"); };
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>"); obj(2, `<< /Type /Pages /Count ${list.length} /Kids [${list.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  list.forEach((x, i) => { const a = 3 + i * 3, d = "q 810 0 0 1012.5 0 0 cm /I Do Q"; obj(a, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 810 1012.5] /Resources << /XObject << /I ${a + 1} 0 R >> >> /Contents ${a + 2} 0 R >>`); obj(a + 1, `<< /Type /XObject /Subtype /Image /Width 1620 /Height 2025 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg[x].length} >>`, jpg[x]); obj(a + 2, `<< /Length ${d.length} >>`, d); });
  const x = len; add(`xref\n0 ${at.length}\n0000000000 65535 f \n` + at.slice(1).map(n => String(n).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${at.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`); W("shubh-lifafa-carousel.pdf", Buffer.concat(out)); }
process.exit(0);
