/* What the couple's pages show. Signed in, it is the envelope on the server, kept in step by lib/cloud/couple.ts.
   Signed out, it is Ananya and Rohan's, so every page can be looked at, plus the draft of an envelope being made on this device. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { create } from "zustand";
import * as cloud from "./cloud/couple";
import { EMU } from "./cloud/config";
import { emailKey } from "./cloud/keys";
import { count } from "./count";
import { BLANK, SAMPLE, type Couple } from "./couple";
import { sampleGifts, type Gift } from "./gifts";

const DRAFT = "lifafa:couple", OLD_GIFTS = "lifafa:gifts", LAST = "lifafa:open", IN = "lifafa:in";
const box = {
  get: (k: string): any => { try { return JSON.parse(localStorage.getItem(k)!); } catch { return null; } },
  put: (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: the page still works, it just can't remember */ } },
  drop: (...k: string[]) => { try { k.forEach(x => localStorage.removeItem(x)); } catch { /* nothing kept */ } },
};
/* What is saved may be old, half written or changed by hand, so only the right shapes are let in. */
const str = (x: unknown) => (typeof x === "string" ? x : "");
const goodCouple = (x: any): Couple => {
  const c = { one: str(x?.one), two: str(x?.two), date: str(x?.date), upi: str(x?.upi), mate: "", goal: typeof x?.goal?.title === "string" && x.goal.amount > 0 ? { title: x.goal.title, amount: +x.goal.amount } : null };
  return { ...c, done: !!(x?.done && c.one && c.two && c.upi) };
};
const oldGifts = (x: any): Gift[] => (!x?.mine || x.set === "demo" || !Array.isArray(x.gifts) ? [] : x.gifts.filter((g: any) => g?.id && typeof g.from === "string" && Number.isInteger(g.amt) && g.amt > 0 && (g.how === "cash" || g.how === "upi") && !Number.isNaN(Date.parse(g.at))))
  .map((g: any) => ({ id: "old-" + String(g.id).slice(0, 40), from: g.from.slice(0, 80), amt: g.amt, how: g.how, at: g.at, bless: str(g.bless).slice(0, 140), ...(g.how === "upi" ? { bank: typeof g.bank === "boolean" ? g.bank : null } : {}) }));
export const canKeep = () => { try { localStorage.setItem("lifafa:try", "1"); localStorage.removeItem("lifafa:try"); return true; } catch { return false; } };

/* ── Who is looking ── */
type Session = { ready: boolean; user: cloud.Me | null; role: cloud.Role | null; id: string | null; found: cloud.Found[] | null; trouble: boolean };
export const useSession = create<Session>(() => ({ ready: false, user: null, role: null, id: null, found: null, trouble: false }));
const session = useSession.getState, tell = useSession.setState;
const lost = () => toast("That change isn't saved. Check your internet, then try again.");

/* ── The couple ── */
type CoupleStore = Couple & { put(c: Partial<Couple>): void };
export const useCouple = create<CoupleStore>()((set, get) => ({ ...BLANK, put: c => { set(c); if (!session().id) { const { put: _, ...d } = get(); box.put(DRAFT, { ...d, done: false }); } } }));
/** The couple's envelope once it is made; until then Ananya and Rohan. */
export const current = (c: Couple): Couple => (c.done ? c : SAMPLE);
/** Setup fills the envelope in step by step; news from the server mustn't overwrite what they are typing. */
let editing = false, latest: Couple | null = null;
export function edit(on: boolean) {
  editing = on; if (!on && latest) useCouple.setState(latest);
  if (on && session().role === "helper") useCouple.setState({ ...BLANK, id: undefined, ...goodCouple(box.get(DRAFT)), done: false }); // someone who helps another couple starts their own from nothing
}

/* ── The gifts ── */
type GiftStore = { gifts: Gift[]; /** Changes the list, and gives back the way to undo just that. */ change(fn: (g: Gift[]) => Gift[]): () => void; add(g: Omit<Gift, "id" | "by" | "byKey">): () => void; clear(): void };
const newest = (l: Gift[]) => [...l].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
export const useGifts = create<GiftStore>()((set, get) => ({
  gifts: [],
  change: fn => {
    const before = get().gifts, after = newest(fn(before)), old = new Map(before.map(g => [g.id, g])), now = new Set(after.map(g => g.id));
    const put = after.filter(g => old.get(g.id) !== g).map(g => ({ g, was: old.get(g.id) })), drop = before.filter(g => !now.has(g.id));
    set({ gifts: after }); if (session().id && (put.length || drop.length)) cloud.sendChanges(put, drop.map(g => g.id)).catch(lost);
    return () => { get().change(l => [...l.filter(g => !put.some(p => p.g.id === g.id && !p.was)).map(g => put.find(p => p.g.id === g.id)?.was ?? g), ...drop.filter(d => !l.some(g => g.id === d.id))]); };
  },
  add: g => get().change(l => [{ ...g, id: crypto.randomUUID?.() ?? Date.now() + "-" + Math.random().toString(36).slice(2), ...(g.how === "cash" ? { by: myName(), byKey: session().user?.key ?? "" } : {}) }, ...l]),
  clear: () => set({ gifts: [] }),
}));
/** Who added it, as this person reads it. */
export const byWho = (g: Gift) => (!g.by || (session().user && g.byKey === session().user!.key) ? "you" : g.by);

/* ── Who can see the list ── */
export type Person = { name: string; email: string; joined: boolean };
type People = { people: Person[]; mate: string; mateIn: boolean; own: string; /** The one who made it */ owner: string };
type PeopleStore = People & { setMate(email: string): void; add(p: { name: string; email: string }): void; remove(p: Person): () => void };
export const usePeople = create<PeopleStore>()((set, get) => {
  const send = (dropped?: Person) => { if (session().id) cloud.setHelpers(get().people, dropped).catch(lost); };
  return {
    people: [], mate: "", mateIn: false, own: "", owner: "",
    setMate: mate => { set({ mate, mateIn: false }); useCouple.setState({ mate }); if (session().id) cloud.setMate(mate).catch(lost); },
    add: p => { set(s => ({ people: [...s.people, { ...p, joined: false }] })); send(); },
    remove: p => { set(s => ({ people: s.people.filter(x => x.email !== p.email) })); send(p); return () => { set(s => ({ people: [...s.people, p] })); send(); }; },
  };
});
/** The name of whoever is signed in. */
export function myName() { const { role, user } = session(), c = current(useCouple.getState()), p = usePeople.getState(); return !role ? "" : role === "owner" ? c.one : role === "mate" ? c.two : p.people.find(x => emailKey(x.email) === user!.key)?.name ?? ""; }

/* ── Signed out ── */
function sample() {
  latest = null; tell({ id: null, role: null, found: null }); useCouple.setState({ ...BLANK, id: undefined, ...goodCouple(box.get(DRAFT)), done: false });
  useGifts.setState({ gifts: newest(sampleGifts()) });
  usePeople.setState({ people: [{ name: "Meera", email: "meera@example.com", joined: true }, { name: "Kunal", email: "kunal@example.com", joined: false }], mate: SAMPLE.mate, mateIn: false, own: "ananya@example.com", owner: "ananya@example.com" });
}

/* ── Signed in ── */
let saving = false, seen: string[] = [];
const joined = (email: string) => seen.includes(emailKey(email));
async function openOne(id: string) {
  tell({ id }); box.put(LAST, { uid: session().user!.uid, id });
  await cloud.attach(id);
}
/** Finds this person's envelopes and opens the one that fits. Someone who made one on this device before there were accounts gets it saved now. */
async function settle(): Promise<cloud.Found[]> {
  let found = await cloud.find(); const old = goodCouple(box.get(DRAFT));
  if (old.done) {
    const names = `${old.one} & ${old.two}`, own = found.find(f => f.role !== "helper"), gifts = oldGifts(box.get(OLD_GIFTS)); let id = own?.names === names ? own.id : ""; // same names: a move that was cut off, so it carries on
    if (!own) { id = await cloud.save(old); found = [{ id, role: "owner", names }, ...found]; }
    if (id && gifts.length) await cloud.sendChanges(gifts.map(g => ({ g: { ...g, by: g.how === "cash" ? old.one : undefined, byKey: g.how === "cash" ? session().user!.key : undefined } })), [], id);
    box.drop(DRAFT, "lifafa:people"); if (id) box.drop(OLD_GIFTS); // only once every gift is safely online
  }
  tell({ found }); return found;
}
async function arrived(me: cloud.Me | null) {
  if (!me) { box.drop(IN); sample(); tell({ ready: true }); return; }
  box.put(IN, 1); if (saving) return; // setup is saving an envelope and opens it itself
  const last = box.get(LAST);
  try {
    if (last?.uid === me.uid && !goodCouple(box.get(DRAFT)).done) return await openOne(last.id);
    const found = await settle(); if (found.length) await openOne(found[0].id); else tell({ ready: true });
  } catch { tell({ ready: true, trouble: true }); }
}
const news: cloud.News = {
  user: user => tell({ user, trouble: false, ...(user ? { found: null, ...(saving ? {} : { ready: false }) } : {}) }),
  couple: (id, role, c, helpers, owner) => {
    latest = c; if (!editing) useCouple.setState(c); tell({ id, role, trouble: false });
    usePeople.setState({ people: helpers.map(h => ({ ...h, joined: joined(h.email) })), mate: c.mate, mateIn: joined(c.mate), own: session().user!.email, owner });
  },
  gifts: gifts => { useGifts.setState({ gifts }); tell({ ready: true }); },
  seen: keys => { seen = keys; usePeople.setState(s => ({ mateIn: joined(s.mate), people: s.people.map(p => ({ ...p, joined: joined(p.email) })) })); },
  shut: () => { box.drop(LAST); latest = null; tell({ id: null, role: null }); useCouple.setState({ ...BLANK, id: undefined }); useGifts.setState({ gifts: [] }); settle().then(l => (l.length ? openOne(l[0].id) : tell({ ready: true })), () => tell({ ready: true, trouble: true })); },
  failed: () => tell({ ready: true, trouble: true }),
};

/** What to say when Google's window didn't work. "" when they closed it themselves. */
function why(e: unknown) {
  const code = (e as { code?: string }).code ?? "";
  if (/popup-closed|cancelled-popup|user-cancelled/.test(code)) return "";
  if (/popup-blocked/.test(code)) return "Your browser blocked Google's window. Allow pop-ups for this site, then try again.";
  if (/operation-not-supported|web-storage|disallowed/.test(code)) return "Google sign-in doesn't work inside this app. Open this page in Chrome or Safari.";
  if (/network|unavailable|deadline/.test(code) || !navigator.onLine) return "No internet. Check your connection, then try again.";
  return "Google sign-in didn't work. Try again in a minute.";
}
export type Came = { ok: true; found: cloud.Found[] } | { ok: false; say: string };
/** Opens Google's window, then their envelope if they have just one. */
export async function signIn(): Promise<Came> {
  saving = true; try { if (!session().user) { await cloud.google(); count("signed"); } const found = await settle(); if (found.length === 1) await openOne(found[0].id); return { ok: true, found }; } catch (e) { return { ok: false, say: why(e) }; } finally { saving = false; }
}
/** Saves the envelope they have just filled in. An account that already has one keeps it: `had` says so. */
export async function saveEnvelope(): Promise<{ ok: true; had?: string } | { ok: false; say: string }> {
  const { put: _, ...draft } = useCouple.getState(); saving = true;
  try {
    if (!session().user) { await cloud.google(); count("signed"); }
    if (session().id && session().role !== "helper") { await cloud.save(draft, session().id!); latest = { ...latest!, ...draft }; return { ok: true }; }
    const own = (await cloud.find()).find(f => f.role !== "helper"); if (own) { await openOne(own.id); return { ok: true, had: own.names }; }
    const id = await cloud.save(draft); box.drop(DRAFT); await openOne(id); useCouple.setState({ id, done: true }); return { ok: true };
  } catch (e) { return { ok: false, say: why(e).replace("Google sign-in didn't work.", "That didn't save.") }; } finally { saving = false; }
}
export const openEnvelope = openOne;
/** Deletes the envelope and every gift in it. True once the server has done all of it. */
export async function deleteEnvelope() { try { await cloud.wipe(); box.drop(LAST); return true; } catch { return false; } }
export async function signOut() { try { await cloud.leave(); } catch { /* the page is left anyway */ } box.drop(DRAFT, OLD_GIFTS, "lifafa:people", LAST, IN, "lifafa:poster"); location.assign("/"); }

/* ── Waking up: the server that makes the page can't see this device, so pages read it once they are on screen ── */
let awake = false;
function wake() {
  if (awake) return; awake = true; sample();
  const was = box.get(IN) || (EMU && box.get("lifafa:test-user")); if (!was) tell({ ready: true }); // never signed in here: nothing to wait for
  cloud.listen(news, me => { arrived(me); }).catch(() => news.failed());
  if (EMU) { const who = box.get("lifafa:test-user"); if (who && !box.get(IN)) cloud.pretend(who); Object.assign(window, { lifafa: { gifts: () => useGifts.getState().gifts, people: () => { const { people, mate } = usePeople.getState(); return { people, mate }; }, couple: () => { const { put: _, ...c } = useCouple.getState(); return c; }, session: () => session(), as: cloud.pretend } }); }
}
/** True once we know whose list this is. */
export function useAwake() {
  const ready = useSession(s => s.ready), [on, set] = useState(false);
  useEffect(() => { wake(); set(true); }, []);
  return on && ready;
}
