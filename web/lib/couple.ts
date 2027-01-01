/* One couple, and the link their poster carries.
   The link holds only what guests may see: names, date, UPI ID, the goal's title and the envelope's short name. Never the goal amount or anyone's email.
   So a guest can open the envelope and pay even when the server can't be reached.
   It sits after the # so browsers don't send it to any server. */
import { isId } from "./cloud/keys";

export type Goal = { title: string; amount: number };
export type Couple = { one: string; two: string; date: string; upi: string; goal: Goal | null; /** The partner's Google address */ mate: string; done: boolean; sample?: boolean; id?: string; /** Being deleted: posters no longer save gifts */ closing?: boolean };
/** What a guest's phone knows about the couple. */
export type Envelope = { id?: string; names: string[]; date: string; place?: string; upi: string; thanks?: string; closed?: boolean; goal?: { title: string; at: number; perPercent: number } };

export const UPI = /^[a-z0-9._-]{2,120}@[a-z][a-z0-9.-]{1,40}$/i;
export const BLANK: Couple = { one: "", two: "", date: "", upi: "", goal: null, mate: "", done: false };
export const SAMPLE: Couple = { one: "Ananya", two: "Rohan", date: "2027-02-14", upi: "", goal: { title: "Our first home", amount: 500000 }, mate: "rohan@example.com", done: false, sample: true };

export function day(iso: string | undefined, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  if (!/^\d{4}-\d\d-\d\d$/.test(iso || "")) return "";
  const d = new Date(iso + "T00:00:00Z");
  return Number.isNaN(+d) ? "" : new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(d);
}

// Short link, simple QR. The usual goals are one digit, and a word in an Indian script takes about 1.4 letters each instead of 9.
const GOALS = ["", "Our first home", "Honeymoon"];
function small(s: string) {
  if (/^[\x20-\x7e]*$/.test(s) && s[0] !== "*") return encodeURIComponent(s).replace(/~/g, "%7E").replace(/%20/g, "+").replace(/%40/g, "@");
  const n = [...s].map(c => c.codePointAt(0)!), page = (n.find(c => c > 127) || 0) >> 7;
  const one = page < 255 && n.every(c => c < 128 || c >> 7 === page); // 255 marks the other kind
  const bytes = one ? [page, ...n.map(c => (c < 128 ? c : 128 + (c & 127)))] : [255, ...new TextEncoder().encode(s)];
  return "*" + btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function big(s: string) {
  if (s[0] !== "*") return decodeURIComponent(s.replace(/\+/g, " "));
  const [page, ...b] = [...atob(s.slice(1).replace(/-/g, "+").replace(/_/g, "/"))].map(c => c.charCodeAt(0));
  return page === 255 ? new TextDecoder().decode(new Uint8Array(b)) : b.map(c => String.fromCodePoint(c < 128 ? c : page * 128 + (c & 127))).join("");
}
export function pack(c: Pick<Couple, "one" | "two" | "date" | "upi" | "goal" | "id">, goal = true) {
  const t = (goal && c.goal?.title) || "", i = GOALS.indexOf(t);
  return [small(c.one), small(c.two), c.date.replace(/^20|-/g, ""), small(c.upi), i > 0 ? i : small(t), ...(c.id ? [c.id] : [])].join("~");
}
export function guestLink(c: Couple, origin = location.origin) {
  const base = origin + "/guest", full = base + "#e=" + pack(c);
  return !c.upi ? base : full.length <= 200 ? full : base + "#e=" + pack(c, false); // past 213 letters it no longer fits our QR
}
export function read(hash: string): Envelope | null {
  try {
    const [one, two, date, upi, title = "", id = ""] = hash.slice(3).split("~").map(s => big(s).replace(/\s+/g, " ").trim().slice(0, 120));
    if (!one || !two || !UPI.test(upi)) return null;
    const at = /^\d{6}$/.test(date) ? `20${date.slice(0, 2)}-${date.slice(2, 4)}-${date.slice(4)}` : "";
    const goal = GOALS[Number(title === "" ? 0 : title)] ?? title;
    return { ...(isId(id) ? { id } : {}), names: [one, two], date: day(at), upi, thanks: "Thank you for blessing us.", ...(goal ? { goal: { title: goal, at: 0, perPercent: Infinity } } : {}) }; // the guest's own gift isn't added to the %: that would give the goal's amount away
  } catch { return null; }
}
