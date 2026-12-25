import { z } from "zod";
import { day, UPI } from "@/lib/couple";
import { digits, tidy } from "@/lib/money";
import { mobile } from "@/lib/phone";

export const GOALS = ["Our first home", "Honeymoon", "Something else"] as const;
export type Answers = { one: string; two: string; date: string; upi: string; goal: string; title: string; amount: string; phone: string; code: string; mate: string };

/** Every answer the couple give, and what to say when one is missing. Each screen checks only its own fields.
    `saved` is the number of an envelope already on this device, when they are signing in. */
export const rules = (saved: () => string | null) => z.object({
  one: z.string(), two: z.string(), date: z.string(), upi: z.string(), goal: z.string(), title: z.string(), amount: z.string(), phone: z.string(), code: z.string(), mate: z.string(),
}).superRefine((a, ctx) => {
  const say = (field: keyof Answers, message: string) => { if (message) ctx.addIssue({ code: "custom", path: [field], message }); };
  const upi = a.upi.replace(/\s/g, ""), phone = mobile(a.phone), mate = mobile(a.mate), known = saved();
  say("one", tidy(a.one) ? "" : "Write a name.");
  say("two", tidy(a.two) ? "" : "Write a name.");
  say("date", day(a.date) && a.date >= "2025" && a.date < "2036" ? "" : "Pick the wedding date.");
  say("upi", !upi ? "Write your UPI ID." : !upi.includes("@") ? "A UPI ID has an @ in it, like name@bank." : !UPI.test(upi) ? "That doesn't look like a UPI ID. Check it in your app." : "");
  say("title", a.goal !== GOALS[2] || tidy(a.title) ? "" : "Write what you're saving for.");
  say("amount", +digits(a.amount) >= 100 ? "" : "Write an amount, like 5,00,000.");
  say("phone", !phone ? "Write a 10-digit mobile number." : known !== null && phone !== known ? "No envelope with this number on this device." : "");
  say("code", /^\d{6}$/.test(a.code) ? "" : "Write 6 digits.");
  say("mate", !mate ? "Write a 10-digit mobile number." : mate === phone ? "That's your own number." : "");
});
