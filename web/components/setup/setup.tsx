"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import { ArrowUpDown } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { AppButtons } from "@/components/app-buttons";
import { Back, Coin, Private, Qr, Title } from "@/components/bits";
import { GoogleButton, useBusy } from "@/components/google";
import { MoneyInput } from "@/components/money-input";
import { Sheet } from "@/components/sheet";
import { UpiId } from "@/components/upi-id";
import { copy } from "@/lib/copy";
import { day, guestLink, type Couple } from "@/lib/couple";
import { svg } from "@/lib/engines/qr-make";
import { digits, num, tidy } from "@/lib/money";
import { goodEmail } from "@/lib/cloud/keys";
import { count } from "@/lib/count";
import { canKeep, edit, saveEnvelope, useAwake, useCouple, usePeople, useSession } from "@/lib/stores";
import { checkLink, useDevice } from "@/lib/upi";
import { useSteps } from "@/lib/use-steps";
import { Enter } from "./enter";
import { GOALS, rules, type Answers } from "./rules";

const ALL = ["c1", "c2", "c3", "c4", "c5", "c6", "c8", "c9", "signin"] as const;
type Step = (typeof ALL)[number];
const PART: Partial<Record<Step, number>> = { c2: 1, c3: 2, c4: 2, c5: 3, c6: 4, c8: 5 };
const slide = { enter: (w: number) => ({ opacity: 0, x: 28 * w }), still: { opacity: 1, x: 0 }, leave: (w: number) => ({ opacity: 0, x: -20 * w }) };

export function Setup() { return useAwake() ? <Flow /> : <div className="phone setup" />; }

function Flow() {
  const couple = useCouple(), router = useRouter(), device = useDevice(), user = useSession(s => s.user), saved = useSession(s => !!s.id && s.role !== "helper"), saving = useBusy(), [had, setHad] = useState("");
  useState(() => edit(true)); useEffect(() => { edit(true); return () => edit(false); }, []);
  const c = useCouple.getState, put = (x: Partial<Couple>) => { if (!canKeep()) toast("This browser won't keep your envelope. Try without private mode."); c().put(x); };
  // Straight to a later step with nothing filled in: start at the beginning.
  const { step, way, go, back } = useSteps<Step>("c1", ALL, s => {
    const k = c(), ok = ({ c3: k.one && k.two && k.date, c4: k.upi, c5: k.upi, c6: k.upi, c8: k.id, c9: k.id } as Partial<Record<Step, unknown>>)[s];
    return !(s in { c3: 1, c4: 1, c5: 1, c6: 1, c8: 1, c9: 1 }) || ok ? s : "c1";
  });
  const known = c().goal && GOALS.includes(c().goal!.title as never);
  const form = useForm<Answers>({
    resolver: useMemo(() => zodResolver(rules(() => usePeople.getState().own)), []), reValidateMode: "onSubmit", shouldFocusError: false,
    defaultValues: { one: c().one, two: c().two, date: c().date, upi: c().upi, goal: !c().goal ? GOALS[0] : known ? c().goal!.title : GOALS[2], title: c().goal && !known ? c().goal!.title : "", amount: c().goal ? num(c().goal!.amount) : "", mate: c().mate },
  });
  const { register, watch, setValue, getValues, trigger, setFocus, clearErrors, formState: { errors } } = form;
  const a = watch(), one = tidy(a.one), two = tidy(a.two), names = [one, two].filter(Boolean).join(" & "), partner = two || "your partner";

  // Elders often tap twice, and the second tap lands on the next screen's button. Taps right after a change don't count.
  const fresh = !saved && step === "c2"; useEffect(() => { if (fresh) count("started"); }, [fresh]);
  const moved = useRef(0); useEffect(() => { moved.current = performance.now(); }, [step]); const calm = (f?: () => unknown) => () => { if (performance.now() - moved.current > 350) f?.(); };
  /** Checks this screen's own answers; puts the cursor in the first one that needs care. */
  async function good(...f: FieldPath<Answers>[]) {
    if (await trigger(f)) return true;
    const bad = f.find(x => form.getFieldState(x).error); if (bad) setFocus(bad); return false;
  }
  /** Google's window opens straight from the tap; then the envelope is saved under that account. */
  const save = () => saving.run(async () => {
    const r = await saveEnvelope(); if (!r.ok) return r.say; if (r.had) { setHad(r.had); return; }
    if (c().mate) go("c9"); else go("c8");
  });
  const link = () => checkLink(c().upi, `${c().one} & ${c().two}`);

  const submit: Partial<Record<Step, () => unknown>> = {
    c1: () => go("c2"),
    c2: async () => { if (await good("one", "two", "date")) { put({ one, two, date: a.date }); go("c3"); } },
    c3: async () => { if (await good("upi")) { put({ upi: getValues("upi").replace(/\s/g, "") }); go("c4"); } },
    c5: async () => { if (await good(...(a.goal === GOALS[2] ? ["title" as const] : []), "amount")) { put({ goal: { title: a.goal === GOALS[2] ? tidy(a.title) : a.goal, amount: +digits(a.amount) } }); go("c6"); } },
    c6: () => save(),
    c8: async () => { if (await good("mate")) { usePeople.getState().setMate(goodEmail(a.mate)); go("c9"); } },
    c9: () => router.push("/poster-maker"),
  };
  const field = (name: FieldPath<Answers>, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div className="field"><label htmlFor={name}>{label}</label>
      <input id={name} {...props} aria-invalid={!!errors[name] || undefined} aria-describedby={`${name}-h ${name}-e`} {...register(name, { onChange: e => { clearErrors(name); props.onChange?.(e); } })} />
      {hint && <p className="hint" id={`${name}-h`}>{hint}</p>}<Wrong id={`${name}-e`} text={errors[name]?.message} /></div>
  );
  const button = (words: React.ReactNode, kind = "primary", onClick?: () => void) => <button type={onClick ? "button" : "submit"} className={`btn btn-${kind}`} onClick={onClick && calm(onClick)}>{words}</button>;

  const at: Step = step === "c4" ? "c3" : step, plain = at === "c1" || at === "c9" || at === "signin";
  const ask: Partial<Record<Step, React.ReactNode>> = {
    c1: <div className="center"><Title>Make your shagun envelope</Title><p className="lead">Guests scan it at your wedding and send shagun straight to you.</p></div>,
    c2: <><Title>Who is getting married?</Title><div className="grp">
      {field("one", "Your name", { placeholder: "Ananya", autoComplete: "given-name", autoCapitalize: "words", maxLength: 24 })}
      {field("two", "Your partner's name", { placeholder: "Rohan", autoComplete: "off", autoCapitalize: "words", maxLength: 24 })}
      <button type="button" className="btn btn-text btn-small swap" onClick={() => { const { one: x, two: y } = getValues(); setValue("one", y); setValue("two", x); }}><ArrowUpDown size={16} aria-hidden="true" />Swap the order</button>
      {field("date", "Wedding date", { type: "date", min: "2025-01-01", max: "2035-12-31" })}</div></>,
    c3: <><Title>Where should shagun go?</Title>{field("upi", "UPI ID", { placeholder: "name@bank", autoCapitalize: "off", autoCorrect: "off", spellCheck: false, autoComplete: "off", inputMode: "email", maxLength: 80 }, "It's in your UPI app, under your profile.")}<Private>Shagun goes straight to this account. We never hold it.</Private></>,
    c5: <><Title>Saving for something?</Title><div className="grp">
      <div className="picks" role="group" aria-label="What are you saving for">{GOALS.map(g => <button key={g} type="button" className="pick" aria-pressed={a.goal === g} onClick={() => { setValue("goal", g); clearErrors(); if (g === GOALS[2]) setTimeout(() => setFocus("title")); }}>{g}</button>)}</div>
      {a.goal === GOALS[2] && field("title", "What is it?", { placeholder: "A trip to Ladakh", maxLength: 40 })}
      <div className="field amount"><label htmlFor="amount">How much would you like to reach?</label><div className="prefix-box"><MoneyInput id="amount" placeholder="5,00,000" value={a.amount} input={register("amount").ref} onValue={v => { setValue("amount", v); clearErrors("amount"); }} aria-invalid={!!errors.amount || undefined} aria-describedby="amount-h amount-e" /></div><p className="hint" id="amount-h">Guests see a percentage, never this amount.</p><Wrong id="amount-e" text={errors.amount?.message} /></div></div></>,
    c6: <><div><Title>{saved ? "Save your changes" : "Save your envelope"}</Title><p className="lead">{user ? `You're signed in as ${user.email}.` : "Your Google account keeps it safe and opens it on any phone. There's no password to make."}</p></div><Private>We see your name and email address, nothing else in your account.</Private></>,
    signin: <Enter onNew={() => go("c2")} />,
    c8: <><div><Title>Add {partner}</Title><p className="lead">Then {partner} can sign in too, and do everything you can.</p></div>{field("mate", `${partner}'s Google email`.replace(/^y/, "Y"), { type: "email", inputMode: "email", placeholder: "name@gmail.com", autoCapitalize: "off", autoCorrect: "off", spellCheck: false, autoComplete: "off", maxLength: 120 }, `We won't email ${partner}. You send the link yourself.`)}</>,
    c9: <div className="center"><Title>Your envelope is ready</Title><p className="lead">Next, put it on a poster so guests can scan it at the wedding.</p></div>,
  };
  const low: Partial<Record<Step, React.ReactNode>> = {
    c1: <>{button("Start")}{button("I've already made one", "text", () => go("signin"))}</>,
    c2: button("Next"),
    c3: <>{button("Check this ID")}<p className="under">A UPI app will show whose account it is. You don't need to pay.</p></>,
    c5: <>{button("Add this goal")}{button("Skip, no goal", "text", () => { put({ goal: null }); go("c6"); })}</>,
    c6: <><p className="error" role="alert">{saving.wrong}</p>{user ? <button className="btn btn-primary" disabled={saving.busy}>{saving.busy ? "Saving…" : saved ? "Save your changes" : "Save your envelope"}</button> : <GoogleButton busy={saving.busy} onClick={save} />}</>,
    c8: <>{button(`Add ${partner}`)}{button("Skip for now", "text", () => go("c9"))}</>,
    c9: <>{button("Make your poster")}{button("See what guests see", "secondary", () => { location.href = guestLink(c()); })}{button("Do this later", "text", () => router.push("/ledger"))}</>,
  };
  const UP: Partial<Record<Step, Step>> = { c2: "c1", c3: "c2", c4: "c3", c5: "c3", c6: "c5", signin: "c1" }, part = PART[step], coin = !!couple.upi && !["c1", "c2", "c3", "signin"].includes(at);

  return (
    <MotionConfig reducedMotion="user">
      <main data-app="setup">
        <form className="phone setup flow" noValidate onSubmit={e => { e.preventDefault(); if (!saving.busy) calm(submit[at])(); }}>
          <div className="top">{UP[at] ? <Back onClick={() => back(UP[at]!)} /> : <a className="wordmark-s" lang="hi" href="/">शुभ लिफ़ाफ़ा</a>}
            {part && <div className="parts" role="img" aria-label={`Step ${part} of 5`}>{[1, 2, 3, 4, 5].map(i => <i key={i} className={i <= part ? "on" : ""} />)}</div>}</div>
          <div className={clsx("main", plain && "mid")}>
            {/* One envelope all the way through: it fills in as they answer, and is sealed at the end */}
            {at === "c9" ? <motion.div className="sealed-env" initial={{ opacity: 0, scale: .94, rotate: 0 }} animate={{ opacity: 1, scale: 1, rotate: -3 }} transition={{ type: "spring", duration: .7, bounce: .25 }}><Sealed /></motion.div>
              : <div className="env-front" aria-hidden={at !== "c1" && at !== "c2" ? true : undefined}><p className="word" lang="hi">शगुन</p>
                {names ? <p className={clsx("names", names.length > 18 && "long")}>{names}</p> : <span className="blank" />}
                {day(a.date) ? <p className="date">{day(a.date)}</p> : <span className="blank short" />}
                <AnimatePresence>{coin && <motion.span className="stuck" initial={{ opacity: 0, scale: 1.7, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", duration: .5, bounce: .3 }}><Coin /></motion.span>}</AnimatePresence></div>}
            <AnimatePresence mode="wait" initial={false} custom={way}>
              <motion.div key={at} className="ask" custom={way} variants={slide} initial="enter" animate="still" exit="leave" transition={{ duration: .2, ease: [.23, 1, .32, 1] }}>{ask[at]}</motion.div>
            </AnimatePresence>
          </div>
          <div className={clsx("low", at === "c9" && "two")}>{low[at]}</div>
        </form>
        <Sheet open={!!had} onClose={() => router.push("/ledger")} title="You already have an envelope">
          <p className="lead">This Google account already has the envelope for {had}, so we opened that one. To change its names, date or UPI ID, make your changes here again and save.</p>
          <div className="acts"><button className="btn btn-primary" onClick={() => router.push("/ledger")}>Open your shagun list</button></div>
        </Sheet>
        <Sheet open={step === "c4"} onClose={() => back("c3")} title="Is it your account?">
          <p className="lead">{device === "computer" ? "Scan this with a UPI app on your phone. It shows whose account it is, and it should be one of you. Check the name, but don't pay." : "Paste the ID in a UPI app, as if you were paying. It shows whose account it is, and it should be one of you. Check the name, but don't pay."}</p>
          {device === "computer" && <Qr className="scan" svg={svg(link(), "UPI QR code to check whose account this is")} />}
          <div className="check-id"><UpiId upi={couple.upi} /><button type="button" className="btn btn-secondary" onClick={async () => toast(await copy(c().upi) ? "UPI ID copied" : "Couldn't copy it. Hold the UPI ID to copy it yourself.")}>Copy UPI ID</button></div>
          {device !== "computer" && <div className="check-id"><p className="fine">Or open your app from here. Some apps may refuse.</p>{device === "iphone" ? <AppButtons link={link()} /> : <a className="btn btn-secondary plain" href={link()}>Open a UPI app</a>}</div>}
          <p className="fine">Your own app may not show a name for your own ID. Then try it on a family member's phone.</p>
          <div className="acts"><button className="btn btn-primary" onClick={() => go("c5")}>Yes, that's us</button><button className="btn btn-secondary" onClick={() => { back("c3"); setTimeout(() => setFocus("upi"), 350); }}>No, change the ID</button></div>
        </Sheet>
      </main>
    </MotionConfig>
  );
}
const Wrong = ({ id, text }: { id: string; text?: string }) => <p className="error" id={id} role="alert">{text}</p>;

function Sealed() {
  const flap = "M0 0H300V14C282 32 236 50 190 58C171 61 160 80 150 100C140 80 129 61 110 58C64 50 18 32 0 14Z";
  return (
    <svg className="envelope" viewBox="0 0 300 150" aria-hidden="true">
      <defs><clipPath id="env-clip"><rect width="300" height="150" rx="5" /></clipPath><pattern id="lattice" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H18M0 0V18" stroke="#D1AA55" strokeWidth=".6" opacity=".16" /><circle cx="9" cy="9" r="1" fill="#D1AA55" opacity=".22" /></pattern></defs>
      <g clipPath="url(#env-clip)"><image href="/art/looks/a-envelope.webp" width="300" height="150" /><path d={flap} transform="translate(0 3)" fill="#08170F" opacity=".35" /><path className="e-flap" d={flap} /><path d={flap} fill="url(#lattice)" /></g>
      <path className="e-edge" d="M0 14C18 32 64 50 110 58C129 61 140 80 150 100C160 80 171 61 190 58C236 50 282 32 300 14" />
      <g className="stamp"><svg x="126" y="76" width="48" height="48" viewBox="0 0 60 60"><path className="seal-wax" d="M30 2C38 1 45 6 50 9C57 15 59 22 58 30C60 38 55 45 50 51C44 57 37 59 30 58C22 60 15 55 10 50C3 44 1 37 2 30C0 22 5 15 10 9C16 3 23 3 30 2Z" /><circle className="seal-inner" cx="30" cy="30" r="20" /><circle className="seal-ring" cx="30" cy="30" r="17.5" /></svg><image href="/art/looks/a-seal.webp" x="136.5" y="86.5" width="27" height="27" /></g>
    </svg>
  );
}
