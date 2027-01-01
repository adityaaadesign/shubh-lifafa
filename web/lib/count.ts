/* Our own visit counter: five totals a day in the database, and nothing about who it was. No cookies and no outside company.
   Names, amounts, UPI IDs and the poster's link are never sent. If it fails, nobody notices: the page doesn't wait for it. */
import { CONFIG, DOCS, EMU, REST } from "./cloud/config";
import { SITE } from "./site";

export type Counted = "opened" | "tried" | "sealed" | "started" | "signed";
/** Today in India, as 2027-01-31. */
export const dayIn = (now = Date.now()) => new Date(now + 5.5 * 36e5).toISOString().slice(0, 10);

/** Each step counts once per visit, so a reload isn't a new visitor. Envelopes count every time: one phone may seal several. */
export function count(what: Counted) {
  if (!EMU && location.origin !== SITE) return; // previews and our own computers aren't visitors
  try { const k = "lifafa:counted", was = sessionStorage.getItem(k) ?? ""; if (what !== "sealed") { if (was.includes(what)) return; sessionStorage.setItem(k, was + what + " "); } } catch { /* private mode: count it anyway */ }
  fetch(`${REST}:commit?key=${CONFIG.apiKey}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
    body: JSON.stringify({ writes: [{ update: { name: `${DOCS}/counts/${dayIn()}`, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: what, increment: { integerValue: "1" } }] }] }),
  }).catch(() => {});
}
