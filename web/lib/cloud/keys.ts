/** One spelling per person. Gmail ignores dots and anything after a +, so a.b@gmail.com and ab@gmail.com are the same. Same rule as key() in firestore.rules. */
export function emailKey(email: string) {
  const e = email.trim().toLowerCase();
  return /@g(oogle)?mail\.com$/.test(e) ? e.split("@")[0].split("+")[0].replace(/\./g, "") + "@gmail.com" : e;
}
export const goodEmail = (t: string) => { const e = t.replace(/\s/g, "").toLowerCase(); return e.length <= 200 && /^[^@,;<>"]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e) ? e : ""; };
/** An envelope's short name in links: 8 letters and numbers. */
export function newId() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"; let s = "";
  while (s.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(12))) if (b < 224 && s.length < 8) s += abc[b % 56];
  return s;
}
export const isId = (s: string) => /^[A-Za-z0-9]{8}$/.test(s);
