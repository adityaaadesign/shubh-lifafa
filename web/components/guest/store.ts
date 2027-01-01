/* The guest's side, as one small machine. State changes on the tap; the movement in guest.css only shows it.
   loading → open → amount → from → pay (→ qr) → seal → done, and lost / closed / net when something is wrong. */
import { flushSync } from "react-dom";
import { create } from "zustand";
import { goalAt, Refused, sendGift } from "@/lib/cloud/send";
import { copy } from "@/lib/copy";
import { count } from "@/lib/count";
import { read, type Envelope } from "@/lib/couple";
import { asMoney, digits, num, rupees, tidy, UPI_MAX } from "@/lib/money";

export type Step = "loading" | "open" | "amount" | "from" | "pay" | "qr" | "seal" | "done" | "lost" | "closed" | "net";
type Gift = { id: string; base: number; coin: boolean; name: string; bless: string; own: boolean };
type Record_ = Gift & { total: number; pct?: number; waited?: boolean };
type State = {
  step: Step; way: 1 | -1; still: boolean; burst: boolean; play: boolean;
  couple: Envelope | null; gift: Gift;
  custom: boolean; typed: string; coinTouched: boolean; words: string; letter: boolean;
  wrongAmount: string; wrongName: string; help: { title: string; text: string } | null; copied: string; unsent: string; pct: number;
  tried: "" | "copy" | "app"; lead: "copy" | "paid"; // how they went off to pay, and which button on the pay sheet is the main one
};

const HOUR = 36e5, PRESETS = [100, 500, 1000];
export const BLESSINGS = [{ text: "सदा सुखी रहो", lang: "hi" }, { text: "Happy married life", lang: "en" }];
const SAMPLES: Record<string, Envelope> = { "ananya-rohan": { names: ["Ananya", "Rohan"], date: "14 February 2027", place: "Jaipur", upi: "sample@notabank", thanks: "Thank you for blessing our first home.", goal: { title: "Our first home", at: 62, perPercent: 500 } } };

const fresh = (): Gift => ({ id: crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2), base: 0, coin: true, name: "", bless: "", own: false });
const clear = { custom: false, typed: "", coinTouched: false, words: "", letter: false, wrongAmount: "", wrongName: "", help: null, copied: "", unsent: "", tried: "" as const, lead: "copy" as const };

export const useGuest = create<State>(() => ({ step: "loading", way: 1, still: true, burst: false, play: false, couple: null, gift: { id: "", base: 0, coin: true, name: "", bless: "", own: false }, pct: 0, ...clear }));
const get = useGuest.getState, set = useGuest.setState;

export const total = (g: Gift) => (g.base ? g.base + (g.coin ? 1 : 0) : 0);
const TOO_MUCH = `UPI allows up to ${rupees(UPI_MAX)} at a time. Type a smaller amount.`;

/* ── What this visit is about ── */
let q = new URLSearchParams(), carried = "", code = "", show: Step | null = null, phone = true, depth = 0, timer = 0, unwinding: (() => void) | null = null;
const KEY = () => "lifafa:" + code;

/* ── Memory: a phone may drop this page while the UPI app is open, so we keep the envelope for a while ── */
type Kept = { d: Gift; step: Step; paying: boolean; tried?: State["tried"]; at: number; pct?: number; unsent?: Record_ };
function keep(extra: Partial<Kept> = {}) {
  if (show) return;
  try { localStorage.setItem(KEY(), JSON.stringify({ d: get().gift, step: get().step, paying: !!get().tried, tried: get().tried, at: Date.now(), ...extra })); } catch { /* private mode: the page still works, it just can't resume */ }
}
function recall(): Kept | null {
  if (show) return null;
  try { const m = JSON.parse(localStorage.getItem(KEY())!) as Kept, age = Date.now() - m.at, g = m.unsent || m.d; if (typeof g?.base !== "number" || typeof g.name !== "string" || typeof g.bless !== "string") return null; return m.unsent || age < (m.paying || m.step === "done" || m.step === "seal" ? 12 * HOUR : HOUR / 2) ? m : null; } catch { return null; }
}

/** Elders often tap twice. The second tap lands on whatever button has just arrived there, so taps right after a change don't count. */
let moved = 0;
const tooSoon = () => performance.now() - moved < 350;

/* ── Moving between steps ── */
const ready = (s: Step) => { const { base, name } = get().gift; return s === "from" ? !!base : ["pay", "qr", "seal"].includes(s) ? !!(base && name) : true; };
function render(step: Step, o: { still?: boolean; way?: 1 | -1 } = {}) {
  clearTimeout(timer); moved = performance.now();
  set(s => ({ step, still: !!o.still, way: o.way ?? 1, burst: step === "done" && s.burst, copied: "" }));
}
function go(step: Step) { if (step === get().step) return; if (!show) history.pushState({ step, depth: ++depth }, ""); render(step); keep(); }
export function back() {
  if (tooSoon()) return;
  const s = get().step;
  if (show || !depth) render(({ from: "amount", pay: "from", qr: phone ? "pay" : "from", seal: "pay" } as Record<string, Step>)[s] || "open", { way: -1 }); else history.back();
}
/** Pulling the sheet down closes it, whichever side of it was showing. */
export function dismiss() { const n = get().step === "qr" && phone ? 2 : 1; if (show || depth < n) render("from", { way: -1 }); else history.go(-n); }
function popped(e: PopStateEvent) {
  if (unwinding) { const f = unwinding; unwinding = null; f(); return; }
  depth = e.state?.depth || 0;
  if (["lost", "closed", "net", "loading", "done"].includes(get().step)) return; // a sealed envelope stays sealed
  let s: Step = e.state?.step || "open"; if (!ready(s) || s === "done") s = "open";
  if (s !== "pay" && s !== "qr") set({ tried: "", lead: "copy", help: null }); // the amount may change, so paying starts over
  render(s, { way: -1 }); keep();
}
/** After sealing, the steps behind us are dropped, so Back leaves the page and can never reopen the envelope. */
function settle(step: Step) {
  if (show) return; const n = depth; depth = 0;
  const mark = () => history.replaceState({ step, depth: 0 }, "");
  if (n) { unwinding = mark; history.go(-n); } else mark();
}

/* ── The taps ── */
const edit = (g: Partial<Gift>) => set(s => ({ gift: { ...s.gift, ...g } }));
export const start = () => { const s = get().step; if (s === "net") open(); else if (s === "open") { if (!show) count("tried"); go("amount"); } };
export function pickAmount(n: number) { edit({ base: n, ...(get().coinTouched ? {} : { coin: true }) }); set({ custom: false, typed: "", wrongAmount: "" }); keep(); }
export function otherAmount() { edit({ base: 0 }); set({ custom: true, wrongAmount: "" }); }
export function typeAmount(t: string) {
  const typed = asMoney(t), n = +digits(typed), base = Number.isSafeInteger(n) ? n : UPI_MAX * 10;
  edit({ base, ...(get().coinTouched ? {} : { coin: base % 10 === 0 }) }); // ₹501 is already whole
  set({ typed, wrongAmount: total(get().gift) > UPI_MAX ? TOO_MUCH : "" });
}
export function flipCoin() { edit({ coin: !get().gift.coin }); set({ coinTouched: true }); if (get().custom) set({ wrongAmount: total(get().gift) > UPI_MAX ? TOO_MUCH : "" }); keep(); }
export function typeName(t: string) { edit({ name: tidy(t) }); if (tidy(t)) set({ wrongName: "" }); }
export function pickBlessing(text: string) {
  const { gift, words } = get();
  if (!gift.own && gift.bless === text) edit({ bless: tidy(words), own: !!tidy(words) }); else edit({ bless: text, own: false }); // tapping it again takes it off, and brings your own words back
  keep();
}
export function openLetter() { if (tidy(get().words)) edit({ bless: tidy(get().words), own: true }); set({ letter: true }); }
export function write(t: string) { const w = t.replace(/\n/g, " ").slice(0, 60); set({ words: w }); edit({ bless: tidy(w), own: !!tidy(w) }); }
export function closeLetter() { set({ letter: false }); keep(); }
/** Next. Says what is missing, or moves on. Returns the field to put the cursor in. */
export function next(): "amount" | "name" | null {
  if (tooSoon()) return null;
  const { step, gift, custom } = get();
  if (step === "amount") {
    const wrong = !gift.base ? (custom ? "Type an amount of ₹1 or more." : "Pick an amount, or type your own.") : total(gift) > UPI_MAX ? TOO_MUCH : "";
    set({ wrongAmount: wrong }); if (wrong) return "amount"; go("from");
  } else if (step === "from") {
    if (!gift.name) { set({ wrongName: "Write your name, so they know who to thank." }); return "name"; }
    set({ help: null, tried: "", lead: "copy" }); go(phone ? "pay" : "qr");
  }
  return null;
}

/* ── Paying ──
   UPI apps may refuse a payment to a person that starts from a link (NPCI), so the main way is to copy the UPI ID and paste it.
   We never see the bank: nothing here may say that a payment went through. */
const AFTER = { copy: { title: "Back from your UPI app?", text: "If it shows the payment went through, tap I've paid." }, app: { title: "Did the app refuse?", text: "Check that no money was sent. Then copy the UPI ID and paste it in your app." } };
export function leaving(e: React.MouseEvent) {
  if (show) { e.preventDefault(); go("seal"); return; }
  set({ tried: "app", help: null }); keep(); clearTimeout(timer);
  timer = window.setTimeout(() => { if (!document.hidden && get().step === "pay") set({ lead: "copy", help: { title: "No app opened?", text: "Copy the UPI ID and paste it in your app." } }); }, 2500);
}
export async function copyId() {
  clearTimeout(timer); const { couple, step } = get(), ok = await copy(couple!.upi);
  if (step === "qr") { set({ copied: ok ? "UPI ID copied" : "Hold the ID to copy it" }); return; }
  set({ tried: "copy", lead: "paid", help: ok ? { title: "UPI ID copied", text: "Now open your UPI app and paste it." } : { title: "Couldn't copy it", text: "Hold the UPI ID above to copy it yourself." } }); keep();
}
export const showQr = () => { if (!tooSoon()) go("qr"); };
export const paid = () => { if (!tooSoon()) go("seal"); };
export const notYet = () => { if (!tooSoon()) { set({ tried: "", lead: "copy", help: null }); back(); } };
/** Back from the UPI app. The sheet stays as they left it, so they can still check the amount or paste the ID again. */
function returned() {
  if (document.hidden) { clearTimeout(timer); return; }
  const { tried, step } = get(); if (tried && step === "pay") set({ lead: "paid", help: AFTER[tried] });
}

/* ── Sealing ── */
/** Puts the gift in the couple's list. The sample couple and posters made before there was a server have nowhere to send it. */
async function deliver(rec: Record_) {
  if (!navigator.onLine) throw new Error("offline"); const to = get().couple?.id;
  if (to) await sendGift(to, { id: rec.id, name: rec.name.slice(0, 60), total: rec.total, bless: rec.bless.slice(0, 60) }); else if (carried) throw new Refused("old poster");
}
function reach(rec: { total?: number; pct?: number }) { const g = get().couple?.goal; const pct = !g ? 0 : rec.pct ?? Math.min(100, Math.floor(g.at + (rec.total || 0) / g.perPercent)); rec.pct = pct; set({ pct }); }
let tries = 0, again_ = 0; // a bad line gets another try after 4 seconds, then 8, up to a minute
async function post(rec: Record_) {
  clearTimeout(again_); const over = (unsent: string) => { set({ unsent, gift: { ...fresh(), name: rec.name } }); keep({ step: "done", paying: false, pct: rec.pct }); }; // the amount is wiped from this phone
  try { await deliver(rec); tries = 0; over(rec.waited ? "Back online. Your blessing is in their list." : ""); }
  catch (e) {
    if (e instanceof Refused) return over(`We couldn't add this to ${get().couple!.names.join(" & ")}'s list. Your payment isn't affected. Tell them in person.`);
    rec.waited = true; set({ unsent: navigator.onLine ? "This is taking a while. Keep this page open and we'll keep trying." : "No internet. Keep this page open and we'll send it when you're back." }); keep({ step: "done", paying: false, unsent: rec });
    let gone = false; const retry = () => { if (gone) return; gone = true; removeEventListener("online", retry); post(rec); };
    addEventListener("online", retry); again_ = window.setTimeout(retry, Math.min(60, 4 * 2 ** tries++) * 1000);
  }
}
export function seal(main: HTMLElement) {
  if (get().step !== "seal" || tooSoon()) return;
  const rec: Record_ = { ...get().gift, total: total(get().gift) }; reach(rec);
  main.classList.add("still", "pressing"); void main.offsetWidth; main.classList.remove("still"); void main.offsetWidth; main.classList.remove("pressing"); // the stamp starts high, then comes down
  flushSync(() => set({ step: "done", still: false, burst: true, way: 1 }));
  settle("done"); post(rec); if (!show) count("sealed");
  setTimeout(() => { if (get().step === "done") navigator.vibrate?.(18); }, 980);
}
export function another() { try { localStorage.removeItem(KEY()); } catch { /* nothing kept */ } set({ ...clear, gift: fresh() }); go("amount"); }

/* ── Opening the page ── */
async function load(): Promise<Envelope | null> { // stands in for the server
  if (q.get("net") === "slow") await new Promise(r => setTimeout(r, 3000));
  if (q.get("net") === "off" || !navigator.onLine) throw new Error("offline");
  if (carried) return read(carried); return Object.hasOwn(SAMPLES, code) ? SAMPLES[code] : null;
}
async function open() {
  render("loading", { still: true });
  let couple: Envelope | null; try { couple = await load(); } catch { render("net", { still: true }); return; }
  if (couple?.id) goalAt(couple.id).then(at => { const c = get().couple; if (at === "gone") { if (get().step === "open") render("closed", { still: true }); return; } if (at !== null && c?.goal) { set({ couple: { ...c, goal: { ...c.goal, at } } }); if (get().step === "done") reach({}); } }); // comes in while they write; nothing waits for it
  set({ couple }); if (!couple) return render("lost", { still: true }); if (couple.closed) return render("closed", { still: true });
  document.title = `Shagun for ${couple.names.join(" & ")}: Shubh Lifafa`;
  if (show) {
    const bless = q.get("bless") ?? BLESSINGS[0].text, own = !!bless && !BLESSINGS.some(b => b.text === bless);
    set({ gift: { ...fresh(), base: 500, name: q.get("name") ?? "The Sharma family", bless, own }, words: own ? bless : "" });
    if (show === "done") reach({ total: 501 }); render(show, { still: true }); if (show === "done" && q.get("play")) setTimeout(() => set({ play: true }), 500); return;
  }
  const m = recall(), s = history.state;
  if (m) {
    const g = m.unsent || m.d, odd = !!g.base && !PRESETS.includes(g.base);
    set({ gift: { ...fresh(), ...g }, words: g.own ? g.bless : "", custom: odd, typed: odd ? num(g.base) : "" });
    if (m.step === "done" || m.unsent) { reach(m.unsent || { pct: m.pct }); render("done", { still: true }); depth = 0; history.replaceState({ step: "done", depth: 0 }, ""); if (m.unsent) post(m.unsent); return; }
    const to: Step = m.step === "qr" && phone ? "pay" : m.step; // they left to pay and the phone dropped this page
    if (["amount", "from", "pay", "qr", "seal"].includes(to) && ready(to)) {
      depth = s?.depth || 0;
      if (s?.step !== to) { if (!s?.step) history.replaceState({ step: "open", depth: 0 }, ""); history.pushState({ step: to, depth: ++depth }, ""); }
      render(to, { still: true }); if (to === "pay" && m.paying) { const tried = m.tried || "app"; set({ tried, lead: "paid", help: AFTER[tried] }); } return;
    }
  }
  set({ ...clear, gift: fresh() }); depth = 0; history.replaceState({ step: "open", depth: 0 }, ""); render("open", { still: true });
}
export function begin(isPhone: boolean) {
  q = new URLSearchParams(location.search); phone = isPhone; show = q.get("show") as Step | null;
  carried = location.hash.startsWith("#e=") ? location.hash : ""; code = carried || q.get("to") || "ananya-rohan";
  const again = () => location.reload(); // another poster scanned in the same tab
  addEventListener("popstate", popped); addEventListener("hashchange", again); document.addEventListener("visibilitychange", returned);
  open();
  return () => { removeEventListener("popstate", popped); removeEventListener("hashchange", again); document.removeEventListener("visibilitychange", returned); };
}
