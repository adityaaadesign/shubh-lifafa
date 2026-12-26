/** bank (UPI only): true = it's there, false = it never came, null = not checked yet. */
export type Gift = { id: string; from: string; amt: number; how: "upi" | "cash"; at: string; bless: string; bank?: boolean | null; by?: string; byKey?: string };

const D = (d: number, t: string) => `2027-02-${d}T${t}:00+05:30`;
type Row = [from: string, amt: number, how: "upi" | "cash", at: string, bless: string, bank?: boolean | null, by?: string];
const ROWS: Row[] = [
  ["The Sharma family", 501, "upi", D(14, "21:42"), "सदा सुखी रहो", null],
  ["Priya & Karan", 2101, "upi", D(14, "21:30"), "Happy married life", null],
  ["Dr. Subramaniam Venkataraghavan & family", 5001, "upi", D(14, "21:18"), "Wishing you a long life together, full of laughter, good food and many trips to Kerala.", null],
  ["Gupta Uncle & Aunty", 11000, "cash", D(14, "21:05"), "", undefined, "Meera"],
  ["Jo", 101, "upi", D(14, "20:55"), "", true],
  ["The Patil family, Nashik", 2100, "cash", D(14, "20:51"), "खूप खूप शुभेच्छा", undefined, "Meera"],
  ["", 500, "cash", D(14, "20:50"), "", undefined, "Meera"],
  ["Rekha Mausi", 21000, "cash", D(14, "20:44"), "दूधो नहाओ, पूतो फलो", undefined, "Meera"],
  ["Sunita Gupta", 1101, "upi", D(14, "20:31"), "Happy married life", true],
  ["Office friends, Infosys Pune", 15000, "upi", D(14, "20:12"), "From all fourteen of us. Come back soon!", true],
  ["Imran & Sana Sheikh", 5101, "upi", D(14, "19:58"), "Mubarak ho!", true],
  ["The Joshi family", 1100, "cash", D(14, "19:40"), "", undefined, "Meera"],
  ["Colonel R. S. Rathore", 5100, "cash", D(14, "19:36"), "Jai Hind and God bless", undefined, "Meera"],
  ["Neha", 501, "upi", D(14, "19:20"), "Love you both", false],
  ["Dadi & Dadu", 51000, "cash", D(13, "11:20"), "सदा सुखी रहो", undefined, "Rohan"],
  ["Nana ji", 25000, "cash", D(13, "11:05"), "सौभाग्यवती भव", undefined, "Ananya"],
  ["Aarav Mehta", 1001, "upi", D(13, "10:14"), "Sorry to miss the big day!", true],
  ["The D'Souza family", 3001, "upi", D(12, "18:47"), "God bless your home", true],
  ["Lakshmi Aunty", 2501, "upi", D(12, "16:02"), "Happy married life", true],
];
export const sampleGifts = (): Gift[] => ROWS.map(([from, amt, how, at, bless, bank, by], i) => ({ id: "g" + (i + 1), from, amt, how, at, bless, ...(how === "upi" ? { bank: bank ?? null } : { by }) }));

export const who = (g: Gift) => g.from || "No name on it";
/** A UPI gift that never reached the bank stays in the list but not in the total. */
export const counts = (g: Gift) => g.bank !== false;
export const sum = (l: Gift[]) => l.filter(counts).reduce((a, g) => a + g.amt, 0);
export const plural = (n: number) => `${n.toLocaleString("en-IN")} ${n === 1 ? "gift" : "gifts"}`;
export type Filter = "all" | "upi" | "cash" | "todo";
export function match(gifts: Gift[], f: Filter, search: string) {
  const q = search.trim().toLowerCase();
  return gifts.filter(g => (f === "all" || (f === "todo" ? g.bank === null : g.how === f)) && (!q || who(g).toLowerCase().includes(q) || g.bless.toLowerCase().includes(q)));
}
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o });
const DAY = fmt({ day: "numeric", month: "long" }), TIME = fmt({ hour: "numeric", minute: "2-digit" }), SHORT = fmt({ day: "numeric", month: "short" });
export const dayOf = (g: Gift) => DAY.format(new Date(g.at));
export const timeOf = (g: Gift) => TIME.format(new Date(g.at));
export const shortOf = (g: Gift) => `${SHORT.format(new Date(g.at))}, ${timeOf(g)}`;
