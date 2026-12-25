/* The petals must fly in and part under the finger, also when the computer is busy while the page loads. Needs the site on 5190. */
import { strict as assert } from "node:assert"; import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu"] });
const same = (x, y) => Buffer.compare(x, y) === 0, laptop = { viewport: { width: 1280, height: 800 } }, phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
async function run(name, size, { busy = 0, slow = 1, reduce = false } = {}) {
  const c = await b.newContext({ ...size, reducedMotion: reduce ? "reduce" : "no-preference" }), p = await c.newPage();
  if (busy) await p.addInitScript(n => { let i = 0; const t = setInterval(() => { const e = performance.now() + 110; while (performance.now() < e); if (++i >= n) clearInterval(t); }, 160); }, busy); // many short freezes, like a computer doing other work
  if (slow > 1) await (await c.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: slow });
  await p.goto("http://127.0.0.1:5190/"); await p.waitForSelector(".hero.live"); const shot = () => p.locator(".hero").screenshot(), st = () => p.evaluate(() => document.querySelector(".hero").stats());
  const a = await shot(); await p.waitForTimeout(700); const a2 = await shot(); await p.waitForTimeout(slow > 1 ? 9000 : 5500);
  const x = size.isMobile ? 195 : 900, y = size.isMobile ? 640 : 420, before = await shot(); await p.mouse.move(x - 90, y); await p.mouse.move(x + 60, y + 20, { steps: 14 }); const after = await shot(), s = await st();
  console.log(name, "flew in:", !same(a, a2), "| parts when swept:", !same(before, after), JSON.stringify(s));
  if (!reduce) { assert.ok(!same(a, a2), name); assert.ok(!same(before, after), name); assert.ok(!s.still, name); } await c.close();
}
await run("laptop", laptop); await run("phone", phone); await run("laptop, busy", laptop, { busy: 25 }); await run("phone, slow", phone, { slow: 6 });
await b.close();
