/* The couple's side of the backend: Google sign-in, finding their envelope, and keeping the list in step on every phone.
   Loaded only on the couple's pages. What each person may do is decided by firestore.rules, not here. */
import type { User } from "firebase/auth";
import type { DocumentData, Unsubscribe } from "firebase/firestore";
import type { Couple } from "@/lib/couple";
import { sum, type Gift } from "@/lib/gifts";
import { CONFIG, EMU } from "./config";
import { emailKey, newId } from "./keys";

export type Role = "owner" | "mate" | "helper";
export type Found = { id: string; role: Role; names: string };
export type Helper = { name: string; email: string };
export type Me = { uid: string; email: string; key: string };
export type News = {
  user(me: Me | null): void;
  couple(id: string, role: Role, c: Couple, helpers: Helper[], owner: string): void;
  gifts(g: Gift[]): void;
  seen(keys: string[]): void;
  /** This person can't open this envelope any more. */
  shut(): void;
  failed(): void;
};

async function boot() {
  const [app, auth, fs] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore")]);
  const a = app.initializeApp(CONFIG), at = auth.initializeAuth(a, { persistence: [auth.indexedDBLocalPersistence, auth.browserLocalPersistence, auth.inMemoryPersistence], popupRedirectResolver: auth.browserPopupRedirectResolver });
  // Kept on the phone as well, so the list opens and cash can be added when the wedding hall has no signal.
  const db = fs.initializeFirestore(a, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }), ignoreUndefinedProperties: true });
  if (EMU) { auth.connectAuthEmulator(at, "http://127.0.0.1:9099", { disableWarnings: true }); fs.connectFirestoreEmulator(db, "127.0.0.1", 8180); }
  return { auth, at, fs, db };
}
let sdk: ReturnType<typeof boot> | undefined;
export const load = () => (sdk ??= boot().catch(e => { sdk = undefined; throw e; }));

let news: News, me: Me | null = null, stops: Unsubscribe[] = [], open = "", role: Role = "helper", lastPct = -1, pctTimer = 0;
const stop = () => { stops.forEach(f => f()); stops = []; open = ""; lastPct = -1; clearTimeout(pctTimer); };

export async function listen(n: News, onUser: (me: Me | null) => void) {
  news = n; const { auth, at } = await load();
  auth.onAuthStateChanged(at, (u: User | null) => { stop(); me = u?.email ? { uid: u.uid, email: u.email, key: emailKey(u.email) } : null; news.user(me); onUser(me); });
}
/** Google's own window. Call it straight from a tap, or the browser blocks it. */
export async function google() {
  const { auth, at } = await load(), p = new auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  await auth.signInWithPopup(at, p);
}
/** Tests only: signs in without Google's window. Works with nothing but the test backend. */
export async function pretend(email: string) {
  if (!EMU) return; const { auth, at } = await load();
  await auth.signInWithCredential(at, auth.GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true })));
}
/** Signs out and leaves nothing of the list on this device. */
export async function leave() {
  const { auth, at, fs, db } = await load(); stop(); await auth.signOut(at);
  try { await fs.terminate(db); await fs.clearIndexedDbPersistence(db); } catch { /* another tab still has it open */ }
}

/** Every envelope this person may open: their own first, then their partner's, then the ones they help with. */
export async function find(): Promise<Found[]> {
  const { fs, db } = await load(), all = fs.collection(db, "envelopes"), who = me!;
  const ask = async (r: Role, ...w: Parameters<typeof fs.where>) => (await fs.getDocsFromServer(fs.query(all, fs.where(...w), fs.limit(10)))).docs.map(d => ({ id: d.id, role: r, names: `${d.get("one")} & ${d.get("two")}` }));
  const l = (await Promise.all([ask("owner", "owner", "==", who.uid), ask("mate", "mateKey", "==", who.key), ask("helper", "helperKeys", "array-contains", who.key)])).flat();
  return l.filter((x, i) => l.findIndex(y => y.id === x.id) === i);
}

const giftOf = (id: string, d: DocumentData): Gift => ({ id, from: d.from, amt: d.amt, how: d.how, at: (d.at?.toDate?.() ?? new Date()).toISOString(), bless: d.bless, ...(d.how === "upi" ? { bank: d.bank ?? null } : { by: d.by, byKey: d.byKey }) });
/** Opens one envelope and keeps it up to date until another is opened. */
export async function attach(id: string) {
  const { fs, db } = await load(); if (open === id) return; stop(); open = id; const who = me; if (!who) return;
  const gone = () => { if (open !== id) return; stop(); news.shut(); }, ref = fs.doc(db, "envelopes", id); let marked = false, goal: Couple["goal"] = null, gifts: Gift[] | null = null;
  const share = () => { // guests see how far along the goal is, in %; the couple's own phones work it out
    if (role === "helper" || !gifts) return; const pct = goal ? Math.min(100, Math.floor(sum(gifts) / goal.amount * 100)) : 0; if (pct === lastPct) return;
    clearTimeout(pctTimer); pctTimer = window.setTimeout(() => { lastPct = pct; fs.setDoc(fs.doc(db, "open", id), { pct }).catch(() => { lastPct = -1; }); }, 800);
  };
  const fresh = { includeMetadataChanges: true }; // also tells us when the server agrees with the copy kept on this phone
  stops.push(fs.onSnapshot(ref, fresh, s => {
    const d = s.data(); if (!d) { if (!s.metadata.fromCache) gone(); return; }
    role = d.owner === who.uid ? "owner" : d.mateKey === who.key ? "mate" : "helper"; goal = d.goal;
    news.couple(id, role, { id, one: d.one, two: d.two, date: d.date, upi: d.upi, goal: d.goal, mate: d.mate, done: true, closing: !!d.closing }, d.helpers, d.ownerEmail); share();
    if (role !== "owner" && !marked && !s.metadata.fromCache) { marked = true; fs.setDoc(fs.doc(ref, "seen", who.key), { at: fs.serverTimestamp() }).catch(() => {}); }
  }, gone));
  stops.push(fs.onSnapshot(fs.query(fs.collection(ref, "gifts"), fs.orderBy("at", "desc")), fresh, s => { gifts = s.docs.map(d => giftOf(d.id, d.data({ serverTimestamps: "estimate" }))); news.gifts(gifts); if (!s.metadata.fromCache) share(); }, gone));
  stops.push(fs.onSnapshot(fs.collection(ref, "seen"), s => news.seen(s.docs.map(d => d.id)), () => {}));
}

/** Makes the envelope, or saves changes to it. Needs the internet, so it either is saved or says that it isn't. */
export async function save(c: Couple, id?: string) {
  const { fs, db } = await load(), at = id ?? newId(), ref = fs.doc(db, "envelopes", at), base = { one: c.one, two: c.two, date: c.date, upi: c.upi, goal: c.goal && { title: c.goal.title, amount: Math.round(c.goal.amount) } };
  await fs.runTransaction(db, async t => { if (id) t.update(ref, base); else t.set(ref, { ...base, owner: me!.uid, ownerEmail: me!.email, mate: "", mateKey: "", helpers: [], helperKeys: [], made: fs.serverTimestamp() }); }, { maxAttempts: 2 });
  return at;
}
export async function setMate(email: string) { const { fs, db } = await load(); await fs.updateDoc(fs.doc(db, "envelopes", open), { mate: email, mateKey: email && emailKey(email) }); }
export async function setHelpers(l: Helper[], dropped?: Helper) {
  const { fs, db } = await load(), ref = fs.doc(db, "envelopes", open), b = fs.writeBatch(db);
  b.update(ref, { helpers: l.map(({ name, email }) => ({ name, email })), helperKeys: l.map(h => emailKey(h.email)) }); if (dropped) b.delete(fs.doc(ref, "seen", emailKey(dropped.email)));
  await b.commit();
}
/** Deletes the envelope with everything in it, for good. New gifts are refused from the first step on, so none is left behind.
    Transactions need the server's answer, so nothing here waits quietly for the internet. If it stops halfway, calling it again carries on. */
export async function wipe() {
  const { fs, db } = await load(), id = open, ref = fs.doc(db, "envelopes", id), one = { maxAttempts: 2 };
  await fs.runTransaction(db, async t => { t.update(ref, { closing: true }); }, one); stop();
  try {
    for (const part of ["gifts", "seen"]) for (;;) {
      const l = (await fs.getDocsFromServer(fs.query(fs.collection(ref, part), fs.limit(200)))).docs; if (!l.length) break;
      await fs.runTransaction(db, async t => { l.forEach(d => t.delete(d.ref)); }, one);
    }
    await fs.runTransaction(db, async t => { t.set(fs.doc(db, "open", id), { gone: true }); t.delete(ref); }, one);
  } catch (e) { attach(id); throw e; }
}
/** Only what changed is sent, so two people working at once don't undo each other. */
export async function sendChanges(put: { g: Gift; was?: Gift }[], drop: string[], envelope = open) {
  const { fs, db } = await load(), gifts = fs.collection(db, "envelopes", envelope, "gifts"), jobs: ((b: ReturnType<typeof fs.writeBatch>) => void)[] = [];
  for (const { g, was } of put) jobs.push(b => was ? b.update(fs.doc(gifts, g.id), { bank: g.bank ?? null })
    : b.set(fs.doc(gifts, g.id), { from: g.from, amt: g.amt, how: g.how, at: fs.Timestamp.fromDate(new Date(g.at)), bless: g.bless, ...(g.how === "upi" ? { bank: g.bank ?? null } : { by: g.by ?? "", byKey: g.byKey ?? "" }) }));
  for (const id of drop) jobs.push(b => b.delete(fs.doc(gifts, id)));
  for (let i = 0; i < jobs.length; i += 400) { const b = fs.writeBatch(db); jobs.slice(i, i + 400).forEach(j => j(b)); await b.commit(); }
}
