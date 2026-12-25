/** Indian numbers however they are typed: 98220 14365, 098220 14365, +91 98220 14365. "" when it isn't one. */
export function mobile(t: string) {
  const n = t.replace(/[^\d+]/g, "").replace(/^(\+91|0091|91(?=\d{10}$)|0)/, "");
  return /^[6-9]\d{9}$/.test(n) ? n : "";
}
/** The same, but a helper may live abroad: other countries need their + code. */
export function anyMobile(t: string) {
  const d = t.replace(/[^\d+]/g, "");
  return /^\+(?!91)\d{8,15}$/.test(d) ? d : mobile(t);
}
export const pretty = (n: string) => (!n ? "" : n[0] === "+" ? n : `+91 ${n.slice(0, 5)} ${n.slice(5)}`);
