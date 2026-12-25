/* What this device remembers. Same names and shapes in localStorage as the first version of the site,
   so envelopes made there still open here. */
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import { BLANK, SAMPLE, type Couple } from "./couple";
import { sampleGifts, type Gift } from "./gifts";

/** Reads and writes the plain object, without zustand's own wrapper. */
const plain = <T,>(check: (x: any) => T | null): PersistStorage<T> => ({
  getItem: k => { try { const v = localStorage.getItem(k), x = v ? JSON.parse(v) : null, ok = x && typeof x === "object" ? check(x) : null; return ok ? { state: ok } : null; } catch { return null; } },
  setItem: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v.state)); } catch { /* private mode: the page still works, it just can't remember */ } },
  removeItem: k => { try { localStorage.removeItem(k); } catch { /* nothing kept */ } },
});
/* What is saved may be old, half written or changed by hand, so only the right shapes are let in. */
const str = (x: unknown) => (typeof x === "string" ? x : "");
const goodCouple = (x: any): Partial<Couple> => {
  const c = { one: str(x.one), two: str(x.two), date: str(x.date), upi: str(x.upi), phone: str(x.phone), mate: str(x.mate), goal: typeof x.goal?.title === "string" && x.goal.amount > 0 ? { title: x.goal.title, amount: +x.goal.amount } : null };
  return { ...c, done: !!(x.done && c.one && c.two && c.upi) };
};
const goodGifts = (x: any): Kept | null => !Array.isArray(x.gifts) ? null : { mine: !!x.mine, set: x.set === "demo" ? "demo" : "none", n: +x.n || 100 + x.gifts.length,
  gifts: x.gifts.filter((g: any) => g && g.id && typeof g.from === "string" && Number.isFinite(g.amt) && !Number.isNaN(Date.parse(g.at))).map((g: any) => ({ ...g, bless: str(g.bless) })) };
const goodPeople = (x: any): People => ({ mate: str(x.mate), own: str(x.own), people: (Array.isArray(x.people) ? x.people : []).filter((p: any) => p && str(p.name) && str(p.phone)) });
export const canKeep = () => { try { localStorage.setItem("lifafa:try", "1"); localStorage.removeItem("lifafa:try"); return true; } catch { return false; } };

/* ── The couple ── */
type CoupleStore = Couple & { put(c: Partial<Couple>): void };
export const useCouple = create<CoupleStore>()(persist(set => ({ ...BLANK, put: c => set(c) }), {
  name: "lifafa:couple", storage: plain<Partial<Couple>>(goodCouple), skipHydration: true,
  partialize: ({ put: _, ...c }) => c as Couple,
}));
/** The couple's envelope once it is made; until then Ananya and Rohan, so every page can be looked at. */
export const current = (c: Couple): Couple => (c.done ? c : SAMPLE);

/* ── The gifts ── */
type Kept = { gifts: Gift[]; set: "demo" | "none"; n: number; mine: boolean };
type GiftStore = Kept & { change(fn: (g: Gift[]) => Gift[]): void; add(g: Omit<Gift, "id">): void; fill(set: Kept["set"]): void };
export const useGifts = create<GiftStore>()(persist(set => ({
  gifts: [], set: "none", n: 100, mine: true,
  change: fn => set(s => ({ gifts: fn(s.gifts) })),
  add: g => set(s => ({ n: s.n + 1, gifts: [{ ...g, id: "g" + (s.n + 1) }, ...s.gifts] })),
  fill: k => set(s => ({ set: k, gifts: k === "demo" ? sampleGifts() : [], n: Math.max(s.n, 100) })),
}), { name: "lifafa:gifts", storage: plain<Kept>(goodGifts), skipHydration: true, partialize: ({ gifts, set, n, mine }) => ({ gifts, set, n, mine }) }));

/* ── Who can see the list ── */
export type Person = { name: string; phone: string; joined: boolean };
type People = { people: Person[]; mate: string; own: string };
type PeopleStore = People & { put(p: Partial<People>): void };
export const usePeople = create<PeopleStore>()(persist(set => ({ people: [], mate: "", own: "", put: p => set(p) }), {
  name: "lifafa:people", storage: plain<People>(goodPeople), skipHydration: true, partialize: ({ people, mate, own }) => ({ people, mate, own }),
}));

/* ── Waking up: the server can't see this device, so pages read it once they are on screen ── */
let awake = false;
function wake() {
  if (awake) return; awake = true;
  useCouple.persist.rehydrate(); useGifts.persist.rehydrate(); usePeople.persist.rehydrate();
  settle();
  // The list open in two tabs: a change in one shows in the other, so neither writes over it.
  addEventListener("storage", e => { if (e.newValue) for (const s of [useCouple, useGifts, usePeople]) if (s.persist.getOptions().name === e.key) s.persist.rehydrate(); });
}
/** Gives the gifts and people lists their right starting point: samples for the sample couple, empty for a real one. */
export function settle() {
  const c = useCouple.getState(), mine = c.done, g = useGifts.getState(), keptG = localStorageHas("lifafa:gifts") && (g.gifts.length > 0 || g.set === "none");
  if (!keptG || g.mine !== mine) useGifts.setState({ mine, set: mine ? "none" : "demo", gifts: mine ? [] : sampleGifts(), n: 100 });
  if (!mine) usePeople.setState({ people: [{ name: "Meera", phone: "9822014365", joined: true }, { name: "Kunal", phone: "9890055217", joined: false }], mate: SAMPLE.mate, own: SAMPLE.phone });
  else if (usePeople.getState().own === "" || usePeople.getState().own === SAMPLE.phone) usePeople.setState({ people: [], mate: c.mate, own: c.phone });
}
const localStorageHas = (k: string) => { try { return localStorage.getItem(k) !== null; } catch { return false; } };
export function useAwake() {
  const [on, set] = useState(awake);
  useEffect(() => { wake(); set(true); }, []);
  return on;
}
