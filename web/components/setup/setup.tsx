"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
import { ArrowUpDown } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { AppButtons } from "@/components/app-buttons";
import { Back, Coin, Private, Qr, Title } from "@/components/bits";
import { MoneyInput } from "@/components/money-input";
import { Sheet } from "@/components/sheet";
import { day, guestLink, type Couple } from "@/lib/couple";
import { svg } from "@/lib/engines/qr-make";
import { digits, num, tidy } from "@/lib/money";
import { mobile, pretty } from "@/lib/phone";
import { canKeep, settle, useAwake, useCouple } from "@/lib/stores";
import { checkLink, useDevice } from "@/lib/upi";
import { useSteps } from "@/lib/use-steps";
import { GOALS, rules, type Answers } from "./rules";

const ALL = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "signin"] as const;
type Step = (typeof ALL)[number];
const PART: Partial<Record<Step, number>> = { c2: 1, c3: 2, c4: 2, c5: 3, c6: 4, c7: 4, c8: 5 };
const slide = { enter: (w: number) => ({ opacity: 0, x: 28 * w }), still: { opacity: 1, x: 0 }, leave: (w: number) => ({ opacity: 0, x: -20 * w }) };

export function Setup() { return useAwake() ? <Flow /> : <div className="phone setup" />; }

function Flow() {
  const couple = useCouple(), router = useRouter(), device = useDevice(), signing = useRef(false), [nothing, setNothing] = useState(false), [resent, setResent] = useState(false), sent = useRef(false);
  const c = useCouple.getState, put = (x: Partial<Couple>) => { if (!canKeep()) toast("This browser won't keep your envelope. Try without private mode."); c().put(x); };
  // Straight to a later step with nothing filled in: start at the beginning.
  const { step, way, go, back } = useSteps<Step>("c1", ALL, s => {
    const k = c(), ok = ({ c3: k.one && k.two && k.date, c4: k.upi, c5: k.upi, c6: k.upi || signing.current, c7: sent.current, c8: k.phone, c9: k.done } as Partial<Record<Step, unknown>>)[s];
    return s === "signin" ? "c1" : ok === undefined || ok ? s : "c1";
  });
  const known = c().goal && GOALS.includes(c().goal!.title as never);
  const form = useForm<Answers>({
    resolver: useMemo(() => zodResolver(rules(() => (signing.current ? c().phone : null))), [c]), reValidateMode: "onSubmit", shouldFocusError: false,
    defaultValues: { one: c().one, two: c().two, date: c().date, upi: c().upi, goal: !c().goal ? GOALS[0] : known ? c().goal!.title : GOALS[2], title: c().goal && !known ? c().goal!.title : "", amount: c().goal ? num(c().goal!.amount) : "", phone: pretty(c().phone), code: "", mate: pretty(c().mate) },
  });
  const { register, watch, setValue, getValues, trigger, setFocus, clearErrors, formState: { errors } } = form;
  const a = watch(), one = tidy(a.one), two = tidy(a.two), names = [one, two].filter(Boolean).join(" & "), partner = two || "your partner";

  function signIn() { if (!c().done) { setNothing(true); return; } signing.current = true; setValue("phone", ""); go("c6"); }
  useEffect(() => { if (location.hash === "#signin") { history.replaceState({ depth: 0 }, "", "#c1"); signIn(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (step !== "c7") setResent(false); }, [step]);

  // Elders often tap twice, and the second tap lands on the next screen's button. Taps right after a change don't count.
  const moved = useRef(0); useEffect(() => { moved.current = performance.now(); }, [step]); const calm = (f?: () => unknown) => () => { if (performance.now() - moved.current > 350) f?.(); };
  /** Checks this screen's own answers; puts the cursor in the first one that needs care. */
  async function good(...f: FieldPath<Answers>[]) {
    if (await trigger(f)) return true;
    const bad = f.find(x => form.getFieldState(x).error); if (bad) setFocus(bad); return false;
  }
  const finish = (mate: string) => { if (!c().one || !c().two || !c().upi) return go("c2"); put({ mate, done: true, sample: undefined }); settle(); go("c9"); };
  const link = () => checkLink(c().upi, `${c().one} & ${c().two}`);

  const submit: Partial<Record<Step, () => unknown>> = {
    c1: () => { signing.current = false; go("c2"); },
    c2: async () => { if (await good("one", "two", "date")) { put({ one, two, date: a.date }); go("c3"); } },
    c3: async () => { if (await good("upi")) { put({ upi: getValues("upi").replace(/\s/g, "") }); go("c4"); if (device === "phone") location.href = link(); } },
    c5: async () => { if (await good(...(a.goal === GOALS[2] ? ["title" as const] : []), "amount")) { put({ goal: { title: a.goal === GOALS[2] ? tidy(a.title) : a.goal, amount: +digits(a.amount) } }); go("c6"); } },
    c6: async () => { if (await good("phone")) { sent.current = true; setValue("code", ""); go("c7"); } },
    c7: async () => { if (!(await good("code"))) return; if (signing.current) return router.push("/ledger"); put({ phone: mobile(getValues("phone")) }); go("c8"); },
    c8: async () => { if (await good("mate")) finish(mobile(a.mate)); },
    c9: () => router.push("/poster-maker"),
  };
  const field = (name: FieldPath<Answers>, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div className="field"><label htmlFor={name}>{label}</label>
      <input id={name} {...props} aria-invalid={!!errors[name] || undefined} aria-describedby={`${name}-h ${name}-e`} {...register(name, { onChange: e => { clearErrors(name); props.onChange?.(e); } })} />
      {hint && <p className="hint" id={`${name}-h`}>{hint}</p>}<Wrong id={`${name}-e`} text={errors[name]?.message} /></div>
  );
  const button = (words: React.ReactNode, kind = "primary", onClick?: () => void) => <button type={onClick ? "button" : "submit"} className={`btn btn-${kind}`} onClick={onClick && calm(onClick)}>{words}</button>;

  const at: Step = step === "c4" ? "c3" : step, plain = at === "c1" || at === "c9";
  const ask: Partial<Record<Step, React.ReactNode>> = {
    c1: <div className="center"><Title>Make your shagun envelope</Title><p className="lead" role="status">{nothing ? "No envelope is saved on this device yet. In this test version it stays on the phone or laptop where you made it." : "Guests scan it at your wedding and send shagun straight to you."}</p></div>,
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
    c6: <><div><Title>{signing.current ? "Open your envelope" : "Save your envelope"}</Title><p className="lead">{signing.current ? "Use the number you saved it with." : "Your number is how you get back in. There's no password."}</p></div>{field("phone", "Mobile number", { type: "tel", placeholder: "98765 43210", autoComplete: "tel" })}</>,
    c7: <><div><Title>Enter the code</Title><p className="lead" role="status">{resent ? "Still no message in the test version. Any 6 digits will do." : "This is a test version, so no message was sent. Type any 6 digits."}</p></div>
      <div className="field"><label htmlFor="code">Code</label>
        <OTPInput id="code" maxLength={6} pattern={REGEXP_ONLY_DIGITS} pasteTransformer={t => t.replace(/\D/g, "")} inputMode="numeric" autoComplete="one-time-code" value={a.code} onChange={v => { setValue("code", v); clearErrors("code"); }} onComplete={() => submit.c7!()} ref={register("code").ref} aria-invalid={!!errors.code || undefined} aria-describedby="code-e"
          containerClassName="otp" render={({ slots }) => slots.map((s, i) => <span key={i} className={clsx("otp-1", s.isActive && "on", errors.code && "bad")}>{s.char ?? (s.hasFakeCaret && <i />)}</span>)} />
        <Wrong id="code-e" text={errors.code?.message} /></div>
      <div className="links"><button type="button" className="btn btn-text btn-small" onClick={() => setResent(true)}>Send it again</button><button type="button" className="btn btn-text btn-small" onClick={() => back("c6")}>Change number</button></div></>,
    c8: <><div><Title>Add {partner}'s number</Title><p className="lead">Then {partner} can open your shagun list too, and do everything you can.</p></div>{field("mate", `${partner}'s mobile number`.replace(/^y/, "Y"), { type: "tel", placeholder: "98765 43210", autoComplete: "off" }, `We won't message ${partner}. You send the link yourself.`)}</>,
    c9: <div className="center"><Title>Your envelope is ready</Title><p className="lead">Next, put it on a poster so guests can scan it at the wedding.</p></div>,
  };
  const low: Partial<Record<Step, React.ReactNode>> = {
    c1: <>{button("Start")}{button("I've already made one", "text", signIn)}</>,
    c2: button("Next"),
    c3: <>{button(device === "phone" ? "Check in my UPI app" : device === "iphone" ? "Check this ID" : "Check it with my phone")}<p className="under">{device === "phone" ? "It opens your app with this ID. You don't need to pay." : device === "iphone" ? "Your UPI app will show the name. You don't need to pay." : "You'll scan a code. You don't need to pay."}</p></>,
    c5: <>{button("Add this goal")}{button("Skip, no goal", "text", () => { put({ goal: null }); go("c6"); })}</>,
    c6: button("Send code"),
    c7: button(signing.current ? "Open your envelope" : "Save your envelope"),
    c8: <>{button(`Add ${partner}`)}{button("Skip for now", "text", () => finish(""))}</>,
    c9: <>{button("Make your poster")}{button("See what guests see", "secondary", () => { location.href = guestLink(c()); })}{button("Do this later", "text", () => router.push("/ledger"))}</>,
  };
  const UP: Partial<Record<Step, Step>> = { c2: "c1", c3: "c2", c4: "c3", c5: "c3", c6: signing.current ? "c1" : "c5", c7: "c6", c8: "c6" }, part = signing.current ? undefined : PART[step], coin = !!couple.upi && !["c1", "c2", "c3"].includes(at);

  return (
    <MotionConfig reducedMotion="user">
      <main data-app="setup">
        <form className="phone setup flow" noValidate onSubmit={e => { e.preventDefault(); calm(submit[at])(); }}>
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
        <Sheet open={step === "c4"} onClose={() => back("c3")} title="Did you see your own name?">
          <p className="lead">{device === "iphone" ? "Open your app to see whose account it is. It should be one of you." : device === "phone" ? "Your UPI app shows whose account it is. It should be one of you." : "Scan this with your phone. Your UPI app shows whose account it is, and it should be one of you."}</p>
          {device === "iphone" ? <AppButtons link={link()} /> : device === "computer" && <Qr className="scan" svg={svg(link(), "Code that opens your UPI app")} />}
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
