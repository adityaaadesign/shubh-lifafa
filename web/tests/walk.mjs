/* Walks through every screen like a person would, on a phone and a laptop, and saves pictures in shots/.
   Needs the test backend and test copy of the site (backend.sh, serve.sh). `node tests/walk.mjs [name]` runs one walk. */
import { strict as assert } from "node:assert";
import { chromium } from "playwright-core";
const ROOT = "http://localhost:5191", only = process.argv[2];
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, SMALL = { ...PHONE, viewport: { width: 360, height: 640 } }, LAPTOP = { viewport: { width: 1280, height: 800 } };
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu"] });
const rest = (p, ms = 700) => p.waitForTimeout(ms);
const email = () => "w" + Math.random().toString(36).slice(2) + "@gmail.com";
/** Fills in the test backend's stand-in for Google's window. */
const google = async (p, who) => { const [w] = await Promise.all([p.waitForEvent("popup"), btn(p, "Continue with Google").click()]); await w.waitForLoadState(); await w.locator("#add-account-button, .js-new-account").first().click(); await w.locator("#email-input").fill(who); await w.locator("#sign-in").click(); };
const btn = (p, name) => p.getByRole("button", { name, exact: false }).first();

const walks = {
  async home_phone(p, shot) { await p.goto(ROOT); await rest(p, 3500); await shot("1"); await parts(p, shot); },
  async home_laptop(p, shot) { await p.goto(ROOT); await rest(p, 3500); await shot("1"); await parts(p, shot);
    await p.locator("#n1").fill("Meera"); await p.locator("#n2").fill("Kabir"); await rest(p, 500); await shot("names"); assert.equal(await p.locator(".last .names").textContent(), "Meera & Kabir");
    await p.getByRole("link", { name: "Make this envelope" }).click(); await p.waitForURL(/couple-setup/); await rest(p); assert.equal(await p.locator("#one").inputValue(), "Meera"); },
  async guest(p, shot, tag) {
    await p.goto(ROOT + "/guest?on=phone"); await rest(p, 900); await shot("1"); await btn(p, "Give shagun").click(); await rest(p, 1500); await shot("2");
    await btn(p, "Next").click(); assert.match(await p.locator("#e-amount").textContent(), /Pick an amount/);
    await btn(p, "₹500").click(); await rest(p); await shot("3"); await btn(p, "Next").click(); await rest(p);
    await p.locator("#nm").fill("The Sharma family"); await btn(p, "सदा सुखी रहो").click(); await shot("4");
    await p.locator("#own-open").click(); await rest(p); await p.locator("#own-words").fill("Be happy always, you two"); await shot("5"); await btn(p, "Done").click(); await rest(p, 900);
    await btn(p, "Pay").click(); await rest(p, 1100); await shot("6"); const href = await p.getByRole("link", { name: "Open a UPI app" }).getAttribute("href"); assert.match(href, /am=501\.00/); assert.match(href, /pa=sample@notabank/);
    await btn(p, "Copy UPI ID").click(); await rest(p); await shot("6-copied"); await btn(p, "Show QR").click(); await rest(p); await shot("7"); await p.goBack(); await rest(p); assert.equal(await p.locator("main").getAttribute("data-step"), "pay");
    await btn(p, "Show QR").click(); await rest(p); await btn(p, "They've paid").click(); await rest(p, 1300); await shot("8"); await btn(p, "Seal my envelope").click(); await rest(p, 500); await shot("9"); await rest(p, 3300); await shot("10");
    assert.equal(await p.locator("main").getAttribute("data-step"), "done"); assert.ok(!(await p.evaluate(() => JSON.stringify(localStorage))).includes("500"), "amount is wiped"); },
  async guest_laptop(p, shot) { await p.goto(ROOT + "/guest"); await rest(p, 900); await btn(p, "Give shagun").click(); await rest(p, 1300); await btn(p, "₹1,000").click(); await btn(p, "Next").click(); await rest(p); await p.locator("#nm").fill("Jo"); await btn(p, "Pay").click(); await rest(p, 1100); await shot("qr"); },
  async guest_iphone(p, shot) { await p.goto(ROOT + "/guest?on=iphone&show=pay"); await rest(p, 1100); await shot("pay"); await p.goto(ROOT + "/guest?to=nobody"); await rest(p); await shot("lost"); },
  async setup(p, shot) {
    await p.goto(ROOT + "/couple-setup"); await rest(p); await shot("1"); await btn(p, "Start").click(); await rest(p); await btn(p, "Next").click(); await rest(p, 200); await shot("2-wrong"); assert.match(await p.locator("#one-e").textContent(), /Write a name/);
    await p.locator("#one").fill("Meera"); await p.locator("#two").fill("Kabir"); await p.locator("#date").fill("2027-02-20"); await shot("2"); await btn(p, "Next").click(); await rest(p);
    await p.locator("#upi").fill("meera"); await p.keyboard.press("Enter"); await rest(p, 200); assert.match(await p.locator("#upi-e").textContent(), /has an @/); await p.locator("#upi").fill("meera.k@okhdfc"); await shot("3"); await p.keyboard.press("Enter"); await rest(p, 1000); await shot("4");
    await btn(p, "Yes, that's us").click(); await rest(p, 1000); await p.locator("#amount").fill("500000"); await shot("5"); await btn(p, "Add this goal").click(); await rest(p); await shot("6"); const me = email(); await google(p, me); await p.waitForFunction(() => location.hash === "#c8"); await rest(p); await p.locator("#mate").fill(me); await btn(p, "Add Kabir").click(); await rest(p, 200); assert.match(await p.locator("#mate-e").textContent(), /your own/); await p.locator("#mate").fill("kabir@example.com"); await shot("8"); await btn(p, "Add Kabir").click(); await rest(p, 1200); await shot("9");
    const kept = await p.evaluate(() => lifafa.couple()); assert.deepEqual([kept.one, kept.two, kept.upi, kept.done, kept.mate, kept.goal.amount], ["Meera", "Kabir", "meera.k@okhdfc", true, "kabir@example.com", 500000]);
    await btn(p, "See what guests see").click(); await p.waitForURL(/guest#e=/); await rest(p, 900); await shot("guest"); assert.equal(await p.locator("#h-say").textContent(), "Meera & Kabir");
    await p.goto(ROOT + "/ledger"); await rest(p); await shot("list"); await p.goto(ROOT + "/couple-setup#signin"); await p.waitForURL(/ledger/); },
  async poster_phone(p, shot) { await p.goto(ROOT + "/poster-maker"); await rest(p, 1200); await shot("1"); await btn(p, "Little arches").click(); await rest(p); await btn(p, "Customise").click(); await rest(p); await shot("2"); await btn(p, "Change words").click(); await rest(p, 900); await shot("3"); await btn(p, "Done").click(); await rest(p, 900); await btn(p, "Next").click(); await rest(p); await shot("4"); await p.goto(ROOT + "/poster-maker#p1b"); await p.reload(); await rest(p); await shot("5"); },
  async poster_laptop(p, shot) { await p.goto(ROOT + "/poster-maker"); await rest(p, 1200); await shot("1"); await btn(p, "Change words").click(); await rest(p); await shot("2"); await p.keyboard.press("Escape"); await rest(p); await btn(p, "Next").click(); await rest(p); await shot("3"); const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true, path: "shots/poster.pdf" }); const t = pdf.toString("latin1"); assert.equal((t.match(/\/Type\s*\/Page\b/g) || []).length, 1, "one page"); assert.match(t, /MediaBox\s*\[0 0 59\d(\.\d+)? 84\d/); },
  async list_phone(p, shot) {
    await p.goto(ROOT + "/ledger"); await rest(p, 1200); await shot("1"); await btn(p, "Rekha Mausi").click(); await rest(p); await shot("2"); await p.goBack(); await rest(p);
    await btn(p, "To check").click(); await rest(p); await shot("3"); await btn(p, "It's in").click(); await rest(p); await shot("4"); assert.equal(await p.locator(".tocheck").count(), 2); await btn(p, "Undo").click(); await rest(p); assert.equal(await p.locator(".tocheck").count(), 3);
    await btn(p, "Add cash gift").click(); await rest(p, 900); await btn(p, "Add gift").click(); assert.match(await p.locator("#ca-e").textContent(), /Write the amount/); await p.locator("#cn").fill("Asha Tai"); await btn(p, "2,100").click(); await shot("5"); await btn(p, "Add gift").click(); await rest(p, 500); await shot("6"); await btn(p, "Undo").click(); await rest(p, 400); assert.ok(await p.locator("#cn").isVisible(), "sheet stays open"); assert.ok(!(await p.evaluate(() => JSON.stringify(lifafa.gifts()))).includes("Asha Tai"), "undone"); await p.goBack(); await rest(p, 900);
    await btn(p, "More").click(); await rest(p, 900); await shot("7"); await btn(p, "Who can see it").click(); await rest(p, 900); await shot("8"); await btn(p, "Remove").click(); await rest(p, 900); await shot("9"); await btn(p, "Keep").click(); await rest(p, 900); await btn(p, "Add someone").click(); await rest(p); await p.locator("#hn").fill("Tara"); await p.locator("#hp").fill("tara@example.com"); await shot("10"); await btn(p, "Add to your list").click(); await rest(p, 900); await shot("11");
    await p.goto(ROOT + "/ledger#e1"); await p.reload(); await rest(p); await shot("12"); const d = p.waitForEvent("download"); await btn(p, "Download").click(); assert.equal((await d).suggestedFilename(), "Ananya-Rohan-shagun.xlsx"); },
  async list_laptop(p, shot) { await p.goto(ROOT + "/ledger"); await rest(p, 1200); await shot("1"); await btn(p, "Rekha Mausi").click(); await rest(p); await shot("2"); await p.keyboard.press("Escape"); await rest(p); await p.getByRole("link", { name: "People and Excel" }).click(); await rest(p); await shot("3"); },
};
async function parts(p, shot) {
  for (const s of ["why", "day", "posters", "ledger", "promise", "questions"]) { await p.evaluate(id => document.getElementById(id).scrollIntoView({ block: "start", behavior: "instant" }), s); await rest(p, 900); await shot(s); }
  await btn(p, "Is it easy").click(); await rest(p, 400); await shot("open"); await p.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" })); await rest(p); await shot("end");
}
const jobs = [["home_phone", PHONE], ["home_laptop", LAPTOP], ["guest", PHONE], ["guest", SMALL, "small"], ["guest_laptop", LAPTOP], ["guest_iphone", PHONE], ["setup", PHONE], ["setup", SMALL, "small"], ["setup", LAPTOP, "laptop"], ["poster_phone", PHONE], ["poster_laptop", LAPTOP], ["list_phone", PHONE], ["list_laptop", LAPTOP]].filter(j => !only || (j[0] + (j[2] ? "_" + j[2] : "")).startsWith(only));
let bad = 0;
async function run([name, size, tag = ""]) {
  const id = name + (tag && "_" + tag), ctx = await browser.newContext({ ...size, acceptDownloads: true }), p = await ctx.newPage(), errs = []; p.setDefaultTimeout(8000);
  p.on("console", m => { if (m.type() === "error" && !m.text().includes("Failed to launch 'upi:'")) errs.push(m.text().slice(0, 300)); }); p.on("response", r => { if (r.status() >= 400) errs.push(r.status() + " from " + r.url().split("?")[0].slice(0, 160)); }); p.on("pageerror", e => errs.push("page: " + e.message.slice(0, 300)));
  const shot = async n => { const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) errs.push(`${n}: ${over}px too wide`); await p.screenshot({ path: `shots/${id}-${n}.png` }); };
  try { await walks[name](p, shot, tag); } catch (e) { errs.push("STOPPED " + e.message.split("\n").slice(0, 4).join(" | ")); await p.screenshot({ path: `shots/${id}-stopped.png` }).catch(() => {}); }
  console.log(errs.length ? "✗" : "✓", id, errs.length ? "\n   " + [...new Set(errs)].join("\n   ") : ""); bad += errs.length; await ctx.close();
}
const queue = [...jobs]; await Promise.all([1, 2, 3, 4].map(async () => { for (let j; (j = queue.shift());) await run(j); }));
await browser.close(); process.exit(bad ? 1 : 0);
