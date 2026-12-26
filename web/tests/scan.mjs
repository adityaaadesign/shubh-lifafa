/* How well do the poster QR codes scan? Each poster is made smaller, softer and tilted, then read by two scanners.
   node tests/scan.mjs [address] */
import { chromium } from "playwright-core"; import jsQR from "jsqr"; import { readBarcodes } from "zxing-wasm/reader"; import sharp from "sharp"; import { mkdirSync } from "node:fs";
const SITE = process.argv[2] || "http://localhost:5191"; mkdirSync("shots", { recursive: true });
const COUPLES = { usual: ["Meera", "Kabir", "meera.k@okhdfc", "Our first home"], long: ["Aishwaryalakshmi Venkat", "Venkataramanan Subram", "a-very-long-name.with.many.parts.1234567890@okhdfcbank", "A small house by the sea in Goa"], hindi: ["अनन्या", "रोहन", "meera.k@okhdfc", "हमारा घर"] };
const DOTS = ["now"], LOOKS = ["Lotus pond", "Royal garden", "Little arches", "Gold lotus"];
const b = await chromium.launch({ channel: "chrome" }), pics = [];
for (const [who, [one, two, upi, title]] of Object.entries(COUPLES)) { // one at a time: pages open together hold up each other's screenshots
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" }), p = await c.newPage();
  await p.addInitScript(v => { if (!localStorage.s) { localStorage.s = 1; localStorage.setItem("lifafa:couple", v); localStorage.setItem("lifafa:test-user", JSON.stringify("s" + Math.random().toString(36).slice(2) + "@gmail.com")); } }, JSON.stringify({ one, two, date: "2027-02-20", upi, goal: { title, amount: 500000 }, done: true }));
  await p.goto(SITE + "/poster-maker"); await p.waitForFunction(() => window.lifafa && lifafa.session().user && lifafa.session().ready); await p.waitForTimeout(1500);
  for (const look of LOOKS) { await p.getByRole("button", { name: look }).first().click(); await p.waitForTimeout(500);
    { const dots = "now";
      const png = await p.locator(".stagep .pst").screenshot(); await sharp(png).toFile(`shots/scan-${who}-${look.replace(" ", "-")}.png`); pics.push({ who, look, dots, png }); } } await c.close(); }
await b.close();
const VIEWS = []; for (const w of [320, 420, 540, 700, 900, 1100]) for (const blur of [0, 0.8, 1.4]) for (const turn of [0, 7]) VIEWS.push({ w, blur, turn });
const score = {}; await Promise.all(pics.map(async ({ who, look, dots, png }) => { let js = 0, zx = 0; for (const { w, blur, turn } of VIEWS) { let s = sharp(png).resize(w); if (blur) s = sharp(await s.png().toBuffer()).blur(blur); if (turn) s = sharp(await s.png().toBuffer()).rotate(turn, { background: "#777" }); const { data, info } = await s.ensureAlpha().raw().toBuffer({ resolveWithObject: true }), px = new Uint8ClampedArray(data); if (jsQR(px, info.width, info.height)?.data.includes("/guest#e=")) js++; if ((await readBarcodes({ data: px, width: info.width, height: info.height, colorSpace: "srgb" }, { formats: ["QRCode"], tryHarder: true }))[0]?.text.includes("/guest#e=")) zx++; } score[`${look} | ${dots} | ${who}`] = [js, zx]; }));
for (const look of LOOKS) for (const dots of DOTS) { const r = Object.keys(COUPLES).map(w => score[`${look} | ${dots} | ${w}`]); console.log(`${look.padEnd(14)} ${dots.padEnd(10)}`, Object.keys(COUPLES).map((w, i) => `${w} ${r[i][0]}+${r[i][1]}`).join("  "), "  total", r.flat().reduce((a, x) => a + x, 0), "of", VIEWS.length * 6); }
