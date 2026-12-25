export const num = (n: number) => n.toLocaleString("en-IN");
export const rupees = (n: number) => "₹" + num(n);
/** UPI's usual limit for one person to person payment. */
export const UPI_MAX = 100000;
/** Digits typed on any Indian keyboard, and "₹1,500.50" or "1 500"; paise are dropped, never read as rupees. */
const latin = (s: string) => s.replace(/[\u0966-\u0D6F]/g, c => { const n = (c.charCodeAt(0) - 0x966) % 0x80; return n < 10 ? String(n) : c; });
export const digits = (s: string) => latin(s).replace(/[.]\d{0,2}\s*$/, "").replace(/[^0-9]/g, "");
/** What an amount field shows while someone types: commas in the Indian way, and up to two digits after a dot. */
export function asMoney(s: string, most = 9) {
  const [whole, ...rest] = latin(s).replace(/[^\d.]/g, "").split("."), n = whole.slice(0, most);
  return (n ? num(+n) : "") + (rest.length && n ? "." + rest.join("").slice(0, 2) : "");
}
export const tidy = (s: string) => s.replace(/\s+/g, " ").trim();
export const isHindi = (t: string) => /[\u0900-\u097F]/.test(t);
export const langOf = (t: string) => (isHindi(t) ? "hi" : "en");
