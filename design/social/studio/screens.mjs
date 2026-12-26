// Preview server must be running. node screens.mjs -> D:/Apps/render/tex/ip-amount.jpg, ip-list.jpg
import { openChrome, sleep } from "../../film/chrome.mjs"; import { writeFileSync } from "node:fs"; const c = await openChrome(), p = await c.page(); await p.size(402, 874, 3);
for (const s of ["amount", "list"]) { await p.go("http://127.0.0.1:5178/social/studio/screens/iphone.html?s=" + s); await sleep(700); writeFileSync(`D:/Apps/render/tex/ip-${s}.jpg`, await p.shot({ format: "jpeg", quality: 95 })); } await c.close(); process.exit(0);
