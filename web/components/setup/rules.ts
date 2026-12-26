import { z } from "zod";
import { day, UPI } from "@/lib/couple";
import { digits, tidy } from "@/lib/money";
import { emailKey, goodEmail } from "@/lib/cloud/keys";

export const GOALS = ["Our first home", "Honeymoon", "Something else"] as const;
export type Answers = { one: string; two: string; date: string; upi: string; goal: string; title: string; amount: string; mate: string };

/** Every answer the couple give, and what to say when one is missing. Each screen checks only its own fields.
    `own` is the address they signed in with. */
export const rules = (own: () => string) => z.object({
  one: z.string(), two: z.string(), date: z.string(), upi: z.string(), goal: z.string(), title: z.string(), amount: z.string(), mate: z.string(),
}).superRefine((a, ctx) => {
  const say = (field: keyof Answers, message: string) => { if (message) ctx.addIssue({ code: "custom", path: [field], message }); };
  const upi = a.upi.replace(/\s/g, ""), mate = goodEmail(a.mate);
  say("one", tidy(a.one) ? "" : "Write a name.");
  say("two", tidy(a.two) ? "" : "Write a name.");
  say("date", day(a.date) && a.date >= "2025" && a.date < "2036" ? "" : "Pick the wedding date.");
  say("upi", !upi ? "Write your UPI ID." : !upi.includes("@") ? "A UPI ID has an @ in it, like name@bank." : !UPI.test(upi) ? "That doesn't look like a UPI ID. Check it in your app." : "");
  say("title", a.goal !== GOALS[2] || tidy(a.title) ? "" : "Write what you're saving for.");
  say("amount", +digits(a.amount) >= 100 ? "" : "Write an amount, like 5,00,000.");
  say("mate", !mate ? "Write their full email address, like name@gmail.com." : emailKey(mate) === emailKey(own()) ? "That's your own address. Write your partner's." : "");
});
