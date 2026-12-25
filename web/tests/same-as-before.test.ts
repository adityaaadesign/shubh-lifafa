/* The first site's own files, run next to the new ones: links on printed posters, QR codes and the Excel file must not change. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BLANK, guestLink, read, type Couple } from "@/lib/couple";
import { LifafaHindi } from "@/lib/engines/hindi";
import { ShagunXlsx } from "@/lib/engines/ledger-xlsx";
import { matrix } from "@/lib/engines/qr-make";
import { sampleGifts } from "@/lib/gifts";
import { digits } from "@/lib/money";
import { anyMobile, mobile } from "@/lib/phone";
import { payLink } from "@/lib/upi";

const old = join(__dirname, "../../design/system"), W = window as any;
const has = existsSync(join(old, "couple.js"));
if (has) for (const f of ["couple", "qr-make", "hindi", "ledger-xlsx"]) new Function(readFileSync(join(old, f + ".js"), "utf8"))();

const make = (o: Partial<Couple>): Couple => ({ ...BLANK, one: "Ananya", two: "Rohan", date: "2027-02-14", upi: "ananya.rohan@okhdfc", ...o });
const COUPLES = [
  make({}), make({ goal: { title: "Our first home", amount: 500000 } }), make({ goal: { title: "Honeymoon", amount: 1000 } }), make({ goal: { title: "A trip to Ladakh ~ 50% off", amount: 1 } }),
  make({ one: "अनन्या", two: "रोहन", goal: { title: "हमारा घर", amount: 1 } }), make({ one: "José", two: "Zoë 🌸" }), make({ one: "*Star", two: "D'Souza & co" }),
  make({ one: "Aishwaryalakshmi Venkat", two: "Venkataramanan Subram", goal: { title: "ஒரு புதிய வீடு எங்கள் கனவு இல்லம்", amount: 9 }, upi: "a-very-long-name.with.many.parts.1234567890@okhdfcbank" }),
];
describe.runIf(has)("same as the first site", () => {
  it.each(COUPLES)("poster link for $one & $two", c => { const l = guestLink(c); expect(l).toBe(W.LifafaCouple.link(c)); const h = "#" + l.split("#")[1]; expect(read(h)).toEqual(W.LifafaCouple.read(h)); expect(read(h)?.names).toEqual([c.one, c.two]); });
  it("QR codes", () => { for (const c of COUPLES) expect(matrix(guestLink(c))).toEqual(W.LifafaQR.matrix(guestLink(c))); });
  it("Hindi names", () => { for (const n of ["Ananya", "Rohan", "Venkataramanan", "Zoya Khan", "Om"]) expect(LifafaHindi.guess(n)).toBe(W.LifafaHindi.guess(n)); });
  it("Excel file", () => { const about = { names: "A & B", date: "14 February 2027", goal: { name: "our first home", amount: 500000 }, today: "25 December 2026" }; expect(Buffer.from(ShagunXlsx.build(sampleGifts(), about))).toEqual(Buffer.from(W.ShagunXlsx.build(sampleGifts(), about))); });
});
describe("details", () => {
  it("refuses broken links", () => { for (const h of ["#e=", "#e=a~b", "#e=a~b~270214~notupi~", "#e=%~b~1~a@bank~"]) expect(read(h)).toBeNull(); });
  it("payment link keeps the amount and the ID however little room there is", () => {
    const p = { upi: "x@bank", names: ["Ananya", "Rohan"], amount: 501, from: "शर्मा परिवार" };
    expect(payLink(p)).toBe("upi://pay?pa=x@bank&am=501.00&cu=INR&pn=Ananya%20and%20Rohan&tn=Shagun"); expect(payLink(p, 10)).toBe("upi://pay?pa=x@bank&am=501.00&cu=INR");
  });
  it("reads amounts and numbers as people type them", () => {
    expect(digits("₹1,500.50")).toBe("1500"); expect(digits("५०१")).toBe("501"); expect(digits("1 500")).toBe("1500");
    for (const n of ["98220 14365", "098220 14365", "+91 98220 14365", "919822014365"]) expect(mobile(n)).toBe("9822014365"); expect(mobile("12345")).toBe(""); expect(anyMobile("+44 7700 900123")).toBe("+447700900123");
  });
});
