"use client";
import NumberFlow from "@number-flow/react";
import { writeTo } from "@/lib/site";
import { clsx } from "clsx";
import { Check, Lock, Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppButtons } from "@/components/app-buttons";
import { Arch, Coin, Qr } from "@/components/bits";
import { MoneyInput } from "@/components/money-input";
import { Sheet } from "@/components/sheet";
import { UpiId } from "@/components/upi-id";
import { svg } from "@/lib/engines/qr-make";
import { langOf, rupees } from "@/lib/money";
import { payLink, useDevice } from "@/lib/upi";
import * as g from "./store";
import { total, useGuest, type Step } from "./store";

const HEADING: Partial<Record<Step, string>> = { amount: "h-amount", from: "h-from", seal: "h-seal", done: "h-done", open: "h-say", lost: "h-say", closed: "h-say", net: "h-say" };

export function Guest() {
  const s = useGuest(), main = useRef<HTMLElement>(null), device = useDevice(), was = useRef<Step>("loading");
  const { step, gift } = s, who = s.couple?.names.join(" & ") ?? "", sum = total(gift), writing = step === "amount" || step === "from";
  useEffect(() => g.begin(device !== "computer"), [device]);
  // A step that opens without movement gets its transitions back one frame later.
  useEffect(() => { if (!s.still || step === "loading") return; let f = requestAnimationFrame(() => { f = requestAnimationFrame(() => useGuest.setState({ still: false })); }); return () => cancelAnimationFrame(f); }, [s.still, step]);
  useEffect(() => { const old = was.current; was.current = step; const id = HEADING[step]; if (old !== step && old !== "loading" && id && !s.still) document.getElementById(id)?.focus({ preventScroll: true }); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const on = (...steps: Step[]) => ({ className: steps.includes(step) ? "on" : "", inert: !steps.includes(step) });
  const say = on("open", "loading", "lost", "closed", "net"), sealing = on("seal"), done = on("done");

  return (
    <main ref={main} data-step={step} className={clsx("guest", s.still && "still", s.burst && "burst", s.play && "play", !gift.coin && "no-coin")}>
      {/* The envelope is two layers with the same movement, so paper can slide between them */}
      <div className="env rear" aria-hidden="true">
        <i className="back" />
        <div className="slip"><b>{sum ? rupees(sum) : ""}</b><span>{gift.name && "from " + gift.name}</span><em lang={langOf(gift.bless)}>{gift.bless}</em><Coin className="slip-coin" /></div>
      </div>

      <Write on={writing} who={who} />

      <div className="env front" aria-hidden="true"><i className="pocket" /><i className="flap" /><i className="seal" /><Petals /></div>
      <button className="tap" type="button" tabIndex={-1} aria-hidden="true" onClick={g.start} />

      <section className={clsx("say", say.className)} inert={say.inert} aria-labelledby="h-say"><Say /></section>

      <section className={clsx("sealing", sealing.className)} inert={sealing.inert} aria-labelledby="h-seal">
        <h1 className="t-display" id="h-seal" tabIndex={-1}>Your envelope is ready</h1>
        <p className="note">We can't see your payment. Your UPI app shows if it went through.</p>
        <button type="button" className="btn btn-primary" onClick={() => g.seal(main.current!)}>Seal my envelope</button>
        <button type="button" className="btn btn-text" onClick={g.notYet}>I haven't paid yet</button>
      </section>

      <section className={clsx("done", done.className)} inert={done.inert} aria-labelledby="h-done"><Done who={who} /></section>
      <Letter />
      {s.couple && <Pay />}
    </main>
  );
}

const PETALS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 + .3, r = 9 + ((i * 7) % 5) * 1.6;
  return { "--a": `${i * 47}deg`, "--tx": `${(Math.cos(a) * r * 1.25).toFixed(1)}em`, "--ty": `${(Math.sin(a) * r * .8 + 3).toFixed(1)}em`, "--d": `${970 + (i % 4) * 30}ms` } as React.CSSProperties;
});
const Petals = () => <span className="petals">{PETALS.map((p, i) => <i key={i} style={p} />)}</span>;

/* ── The closed envelope, and everything that can be wrong with it ── */
function Say() {
  const step = useGuest(s => s.step), couple = useGuest(s => s.couple), names = couple?.names ?? [], who = names.join(" & ");
  const [title, line, button] = ({
    loading: ["Opening the envelope", "", ""], lost: ["We can't find this envelope", "Scan the poster again, or ask at the shagun table.", ""],
    closed: [`${who} have closed their envelope`, "You can still bless them in person.", ""], net: ["The internet is slow here", "Find a better signal, then try again.", "Try again"],
  } as Partial<Record<Step, string[]>>)[step] ?? [who, [couple?.date, couple?.place].filter(Boolean).join(", "), "Give shagun"];
  const named = title === who, long = Math.max(who.length / 2, ...names.map(n => n.length)) > 20, word = Math.max(...who.split(/\s/).map(w => w.length));
  return (
    <>
      <h1 id="h-say" tabIndex={-1} lang={named ? langOf(who) : "en"} className={clsx("t-display names", named && [who.length > 18 && "mid", long && "long", word > 20 && "longest"])}>{title}</h1>
      <p className="when t-muted">{line}</p>
      {button && <button type="button" className="btn btn-primary" onClick={g.start}>{button}</button>}
    </>
  );
}

/* ── The card: amount, then name and blessing ── */
function Write({ on, who }: { on: boolean; who: string }) {
  const s = useGuest(), { gift } = s, form = useRef<HTMLFormElement>(null), amount = useRef<HTMLInputElement>(null), name = useRef<HTMLInputElement>(null), sum = total(gift);
  const panel = useRef<"amount" | "from">("amount"), turned = useRef(false); // the last card stays while the envelope closes over it
  if ((s.step === "amount" || s.step === "from") && s.step !== panel.current) { panel.current = s.step; turned.current = on && !s.still; }
  const at = panel.current, long = who.length > 40;
  useEffect(() => { form.current?.scrollTo(0, 0); }, [at]);
  useEffect(() => { if (s.custom && !s.typed && s.step === "amount") amount.current?.focus(); }, [s.custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const wrong = g.next();
    if (!wrong) (document.activeElement as HTMLElement)?.blur?.(); else if (wrong === "name") name.current?.focus(); else if (s.custom) amount.current?.focus(); else form.current?.querySelector<HTMLElement>(".amount-tile")?.focus();
  };
  return (
    <form ref={form} className={clsx("write", on && "on")} inert={!on} noValidate onSubmit={submit}>
      <div className="card">
        <Arch />
        <div className="body" style={{ "--dx": s.way < 0 ? "-14px" : "14px" } as React.CSSProperties}>
          {at === "amount" ? (
            <section key="amount" className={clsx("panel", turned.current && "turn")} aria-labelledby="h-amount">
              <div className="head"><h1 className="t-display t-deva deva" id="h-amount" tabIndex={-1}><span lang="hi">शगुन</span><span className="sr"> Choose an amount</span></h1><p className={clsx("for t-blessing", long && "long")}>for {who}</p></div>
              <div className="pick-amount">
                <div className="amount-tiles" role="group" aria-label="Amount">
                  {[100, 500, 1000].map(n => <button key={n} type="button" className="amount-tile" aria-pressed={!s.custom && gift.base === n} onClick={() => g.pickAmount(n)}>{rupees(n)}</button>)}
                </div>
                {s.custom ? <div className="field amount"><label htmlFor="amt">Your amount</label><div className="prefix-box"><MoneyInput input={amount} id="amt" enterKeyHint="next" aria-invalid={!!s.wrongAmount || undefined} aria-describedby="e-amount" value={s.typed} onValue={g.typeAmount} /></div></div>
                  : <button type="button" className="btn btn-text" onClick={g.otherAmount}>Other amount</button>}
                <p className="error" id="e-amount" role="alert">{s.wrongAmount}</p>
              </div>
              <button type="button" className="coin-row" aria-pressed={gift.coin} onClick={g.flipCoin}><Coin /><span><span className="t">Add the ₹1 coin</span><span className="s">So it never ends at zero</span></span><span className="sw" aria-hidden="true"><Check size={16} strokeWidth={3} color="#F7F1E5" /></span></button>
              <div className="sum">
                <p className={clsx("total", !sum && "none")} aria-live="polite"><span>Your shagun</span><b>{sum ? <NumberFlow value={sum} locales="en-IN" format={{ style: "currency", currency: "INR", maximumFractionDigits: 0 }} willChange /> : "Pick an amount"}</b></p>
                <p className="private"><Lock size={16} aria-hidden="true" /><span>Hidden from other guests. <a href="/privacy#guests" target="_blank" rel="noopener">Privacy</a></span></p>
              </div>
              <button type="submit" className="btn btn-primary">Next</button>
            </section>
          ) : (
            <section key="from" className={clsx("panel", turned.current && "turn")} aria-labelledby="h-from">
              <h1 className="t-display h-card" id="h-from" tabIndex={-1}>Who is it from?</h1>
              <Name input={name} />
              <div className="bless"><p className="lbl" id="l-bless">A blessing, if you like</p>
                <div className="picks" role="group" aria-labelledby="l-bless">
                  {g.BLESSINGS.map(b => <button key={b.text} type="button" className="pick" lang={b.lang} aria-pressed={!gift.own && gift.bless === b.text} onClick={() => g.pickBlessing(b.text)}>{b.text}</button>)}
                </div>
                <button type="button" className={clsx("btn btn-text", gift.own && "has")} id="own-open" onClick={g.openLetter}><span data-own-label lang={langOf(s.words)}>{gift.own ? s.words : "Your own"}</span><Pencil className="pen" size={17} aria-hidden="true" /></button>
              </div>
              <div className="go"><button type="submit" className="btn btn-primary">Pay <span>{rupees(sum)}</span> by UPI</button><button type="button" className="btn btn-text" onClick={g.back}>Change amount</button></div>
            </section>
          )}
        </div>
      </div>
    </form>
  );
}
function Name({ input }: { input: React.RefObject<HTMLInputElement | null> }) {
  const wrong = useGuest(s => s.wrongName), [t, setT] = useState(useGuest.getState().gift.name);
  return <div className="field"><label htmlFor="nm">Your name</label><input ref={input} id="nm" placeholder="The Sharma family" autoComplete="name" autoCapitalize="words" enterKeyHint="done" maxLength={60} value={t} aria-invalid={!!wrong || undefined} aria-describedby="e-name" onChange={e => { setT(e.target.value); g.typeName(e.target.value); }} /><p className="error" id="e-name" role="alert">{wrong}</p></div>;
}
function Letter() {
  const open = useGuest(s => s.letter), words = useGuest(s => s.words), left = 60 - words.length;
  return (
    <Sheet open={open} onClose={g.closeLetter} title="Your blessing" className="letter" alwaysBottom>
      <div className="field">
        <label className="sr" htmlFor="own-words">Your own blessing</label>
        <span className="own" lang={langOf(words)} data-words={words || "Your blessing"}><textarea id="own-words" rows={1} placeholder="Your blessing" maxLength={60} enterKeyHint="done" value={words} onChange={e => g.write(e.target.value)} data-first
          onKeyDown={e => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); g.closeLetter(); } }} /></span>
        <p className="hint" id="left" aria-live="polite">{left <= 15 ? `${left} letters left` : ""}</p>
      </div>
      <button type="button" className="btn btn-primary" onClick={g.closeLetter}>Done</button>
    </Sheet>
  );
}

/* ── Paying ── */
function Pay() {
  const s = useGuest(), device = useDevice(), couple = s.couple!, open = s.step === "pay" || s.step === "qr", last = useRef<"pay" | "qr">("pay");
  if (s.step === "pay" || s.step === "qr") last.current = s.step; // keep the same side showing while the sheet slides away
  const who = couple.names.join(" & "), sum = total(s.gift), pay = { upi: couple.upi, names: couple.names, amount: sum, from: s.gift.name }, link = payLink(pay), phone = device !== "computer";
  const main = (b: "copy" | "paid") => `btn btn-${s.lead === b ? "primary" : "secondary"}`;
  return (
    <Sheet open={open} onClose={g.dismiss} alwaysBottom className="pay" title={<span className="sum-pay"><b>{rupees(sum)}</b><span>to {who}</span></span>}>
      {last.current === "pay" ? (
        <div className="by-app">
          <ol className="pay-steps"><li>Copy the UPI ID</li><li>Open your UPI app and paste it</li><li><span>Enter <b>{rupees(sum)}</b></span></li><li>Check the name, then pay</li></ol>
          <UpiId upi={couple.upi} />
          <button type="button" className={main("copy")} onClick={g.copyId}>Copy UPI ID</button>
          <div className="help" role="status">{s.help && <><b>{s.help.title}</b>{s.help.text}</>}</div>
          <button type="button" className={main("paid")} onClick={g.paid}>I've paid</button>
          <div className="pick-app"><p>Or open your app from here</p>
            {device === "iphone" ? <AppButtons link={link} onLeave={g.leaving} /> : <a className="btn btn-secondary" href={link} onClick={g.leaving}>Open a UPI app</a>}
            <p className="fine">If the app refuses, copy the UPI ID instead.</p></div>
          <button type="button" className="btn btn-text btn-small" onClick={g.showQr}>Show QR</button>
        </div>
      ) : (
        <div className="by-qr">
          <Qr className="qr" svg={svg(payLink(pay, 210), `UPI QR code to pay ${rupees(sum)} to ${who}`)} />
          <p className="fine">{phone ? "Open a UPI app on another phone and scan this. The blessing stays yours." : "Open a UPI app on your phone and scan this."}</p>
          <UpiId upi={couple.upi} />
          <button type="button" className="btn btn-secondary" onClick={g.paid}>{phone ? "They've paid" : "I've paid"}</button>
          <div className="more">{!phone && <button type="button" className="btn btn-text btn-small" onClick={g.copyId}>Copy UPI ID</button>}<button type="button" className="btn btn-text btn-small" onClick={g.back}>Back</button></div>
          <p className="copied" role="status">{s.copied}</p>
        </div>
      )}
    </Sheet>
  );
}

/* ── Sealed ── */
function Done({ who }: { who: string }) {
  const { step, couple, pct, unsent, play } = useGuest(), [at, setAt] = useState(0), goal = couple?.goal;
  useEffect(() => { if (step !== "done") { setAt(0); return; } setAt(0); const f = requestAnimationFrame(() => requestAnimationFrame(() => setAt(pct / 100))); return () => cancelAnimationFrame(f); }, [step, pct, play]);
  return (
    <>
      <div className="title"><h1 className="t-display" id="h-done" tabIndex={-1}>Sealed with love</h1><p className="t-display to">for {who}</p></div>
      <p className="unsent" role="status">{unsent}</p>
      {couple?.thanks && <p className="quote"><span className="q">“{couple.thanks}”</span></p>}
      {/* The goal is a lotus of nine petals that opens as the couple get closer */}
      {goal && <div className="goal">
        <div className="lotus" aria-hidden="true" style={{ "--at": at } as React.CSSProperties}>{[-4, 4, -3, 3, -2, 2, -1, 1, 0].map(i => <img key={i} src="/art/looks/p-petal.webp" alt="" style={{ "--i": i, "--n": Math.abs(i) } as React.CSSProperties} />)}</div>
        <p className="g-t">{goal.title}</p>
        <p className="g-s">{pct >= 100 ? "We did it, with you" : pct < 1 ? "Just begun, with you" : <><b>{pct}%</b> there, with you</>}</p>
      </div>}
      <p className="handover">Lifafas for the stage are at the shagun table.</p>
      <div className="foot"><p className="mark" lang="hi">शुभ लिफ़ाफ़ा</p><button type="button" className="btn btn-text" onClick={g.another}>Give another</button></div>
      <p className="write-us">Trouble with this page? <a href={writeTo("guest page")}>Write to Shubh Lifafa</a></p>
    </>
  );
}
