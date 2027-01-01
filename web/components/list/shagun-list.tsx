"use client";
import NumberFlow from "@number-flow/react";
import { clsx } from "clsx";
import { ChevronRight, Eye, EyeOff, Search } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Arch, Back, Pocket, Title } from "@/components/bits";
import { CoupleBar } from "@/components/couple-bar";
import { MoneyInput } from "@/components/money-input";
import { Sheet } from "@/components/sheet";
import { day } from "@/lib/couple";
import { counts, dayOf, match, plural, shortOf, sum, timeOf, who, type Filter, type Gift } from "@/lib/gifts";
import { asMoney, digits, langOf, num, rupees } from "@/lib/money";
import { byWho, current, signOut, useAwake, useCouple, useGifts, usePeople, useSession, type Person } from "@/lib/stores";
import { useSteps } from "@/lib/use-steps";
import { useWide } from "@/lib/use-wide";
import { EMAIL, writeTo } from "@/lib/site";
import { DeleteEnvelope } from "./delete";
import { Excel } from "./excel";
import { AddPerson, PeopleList, RemovePerson } from "./people";

const ALL = ["l1", "l2", "l3", "h1", "h3", "h2", "h3b", "e1", "x1", "desk", "lsdesk"] as const, PAGE = 100;
type Step = (typeof ALL)[number];
const alias = (s: Step): Step => (s === "desk" ? "l1" : s === "lsdesk" ? "h3" : s); // addresses the wide layouts used to have

/** Every change can be undone from the line that reports it. */
function change(text: string, fn: (g: Gift[]) => Gift[]) { const undo = useGifts.getState().change(fn); toast(text, { action: { label: "Undo", onClick: undo } }); }
function setBank(g: Gift, bank: boolean | null) { change(`${who(g)}: ${bank ? "in your bank." : bank === false ? "not counted." : "to check again."}`, l => l.map(x => (x.id === g.id ? { ...x, bank } : x))); }
function remove(g: Gift) { change(`Removed ${who(g)}, ${rupees(g.amt)}.`, l => l.filter(x => x.id !== g.id)); }

export function ShagunList() {
  const awake = useAwake(), router = useRouter(), { user, id, trouble } = useSession(), out = awake && !!user && !id && !trouble;
  useEffect(() => { if (out) router.replace("/couple-setup#signin"); }, [out, router]); // signed in, but no envelope to open
  if (awake && trouble && !id) return <div className="phone setup"><div className="main mid"><div className="center"><Title>Your list didn't open</Title><p className="lead">Check your internet, then try again. Nothing is lost.</p></div></div><div className="low"><button className="btn btn-primary" onClick={() => location.reload()}>Try again</button></div></div>;
  return awake && !out ? <List /> : <div className="phone led on-pond"><div className="pond" /></div>;
}
/** A helper can't tick the bank or remove what others added, so those buttons aren't there for them. */
const useHelper = () => useSession(s => s.role === "helper");

function List() {
  const wide = useWide(), router = useRouter(), { gifts, clear } = useGifts(), people = usePeople(), helper = useHelper(), example = useSession(s => !s.id), [hide, setHide] = useState(false), [open, setOpen] = useState<string | null>(null), [leaving, setLeaving] = useState<Person | null>(null);
  const opened = useRef(open); opened.current = open; const going = useRef(leaving); going.current = leaving;
  const { step, way, go, back } = useSteps<Step>("l1", ALL, s => { s = alias(s); if (helper && ["h1", "h2", "h3", "h3b", "e1", "x1"].includes(s) && s !== "h1") return "l1"; if (s === "x1" && !useSession.getState().id) return "l1"; return s === "l3" && !opened.current ? "l1" : s === "h3b" && !going.current ? "h3" : s; });
  useEffect(() => { if (["l2", "h1", "h3b", "x1"].includes(step)) toast.dismiss(); }, [step]); // an old note would sit on the sheet's buttons
  const [q, setQ] = useState(""), [f, setF] = useState<Filter>("all"), [n, setN] = useState(PAGE), search = useDeferredValue(q);
  const shown = match(gifts, f, search), last = useRef<Gift | undefined>(undefined), found = gifts.find(g => g.id === open); if (found) last.current = found; const gift = found ?? last.current;
  const seeGift = (g: Gift) => { setOpen(g.id); go("l3"); }, seePoster = () => router.push("/poster-maker"), dropGift = (g: Gift) => { remove(g); back("l1"); };
  const sees = [people.mate ? "You two" : "You", ...people.people.map(p => p.name)], list = { gifts, shown, q: search, f, n, hide, onMore: () => setN(n + PAGE), onOpen: seeGift };
  const pond = <Pond gifts={gifts} hide={hide} onHide={() => setHide(!hide)} />, tools = <Tools {...{ q, f, gifts }} setQ={v => { setQ(v); setN(PAGE); }} setF={v => { setF(v); setN(PAGE); }} />;
  const empty = <div className="nobody"><b>Your shagun list is ready</b>{helper ? "Gifts appear here as guests send them. You can add the cash envelopes." : <>When a guest scans your poster and seals their envelope, the gift appears here. You add the cash.<div className="nobody-acts"><button className="btn btn-secondary" onClick={seePoster}>See your poster</button></div></>}</div>;
  const removing = <RemovePerson person={leaving} open={step === "h3b"} onClose={() => back("h3")} />, askRemove = (p: Person) => { setLeaving(p); go("h3b"); };
  const halfGone = useCouple(s => !!s.done && !!s.closing) && !helper && <div className="half-gone" role="status"><p><b>Deleting didn't finish</b>Your posters no longer save gifts.</p><button className="btn btn-secondary btn-small" onClick={() => go("x1")}>Finish deleting</button></div>;
  const deleting = <DeleteEnvelope open={step === "x1"} onClose={() => back(wide ? "h3" : "l1")} onExcel={() => go("e1")} />;

  if (wide) {
    const second = ["h2", "h3", "h3b", "e1", "x1"].includes(step);
    return <>
      <CoupleBar at={second ? "people" : "list"} onList={() => second && go("l1")} onPeople={() => !second && go("h3")} />
      <main data-app="ledger">
        {second ? <section className="screen on"><div className="desk ledger share"><div className="side"><div data-pond="">{pond}</div></div><div className="cols">
          <section><Title>Who can see it</Title><PeopleList onRemove={askRemove} /><AddPerson>{(form, button) => <><h3>Add someone you trust</h3>{form}{button}</>}</AddPerson></section>
          <section><h2>Download as Excel</h2><Excel hide={hide}>{(body, button, note) => <>{body}{button}{note}</>}</Excel><p className="help">Questions or feedback: <a href={writeTo("shagun list")}>{EMAIL}</a>. <a href="/privacy" target="_blank" rel="noopener">Privacy</a></p>{!example && <button className="btn btn-text btn-small wipe-it" onClick={() => go("x1")}>Delete envelope</button>}</section></div></div></section>
          : <section className="screen on"><div className="desk ledger"><div className="side">{pond}<AddCash className="add" title={<h3>Add a cash gift</h3>} /></div>
            <div className="reg">{halfGone}{gifts.length ? <>{tools}<div className="wrap"><Table {...list} /></div></> : <div className="wrap mid">{empty}</div>}{example && gifts.length > 0 && <div className="foot"><button className="btn btn-text btn-small" onClick={clear}>Clear the sample gifts</button></div>}</div></div></section>}
        <Sheet open={step === "l3" && !!found} onClose={() => back("l1")} title="One gift" hideTitle>{gift && <div className="slip in-sheet"><GiftCard g={gift} hide={hide} onRemove={dropGift} /></div>}</Sheet>
        {removing}{deleting}
      </main></>;
  }

  const at: Step = ["l2", "h1", "x1"].includes(step) ? "l1" : step === "h3b" ? "h3" : step;
  const page = (title: string, up: Step, body: React.ReactNode, low?: React.ReactNode) => <div className="setup fill"><div className="top"><Back onClick={() => back(up)} /></div><div className="main"><Title>{title}</Title>{body}</div>{low && <div className="low">{low}</div>}</div>;
  return (
    <MotionConfig reducedMotion="user">
      <main data-app="ledger">
        <motion.div key={at} className={clsx("phone led", at === "l1" && "on-pond")} initial={{ opacity: 0, x: way * 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .22, ease: [.23, 1, .32, 1] }}>
          {at === "l1" && <><div className="scroll">{pond}{halfGone}{gifts.length ? <>{tools}<Rows {...list} /></> : empty}</div>
            <div className="low"><div className="pairlow"><button className="btn btn-primary" onClick={() => go("l2")}>Add cash gift</button><button className="btn btn-secondary" onClick={() => go("h1")}>More</button></div></div></>}
          {at === "l3" && gift && <div className="slip"><Back onClick={() => back("l1")} /><motion.div className="card" initial={{ y: 90 }} animate={{ y: 0 }} transition={{ type: "spring", duration: .6, bounce: .15 }}><Arch /><div className="body"><GiftCard g={gift} hide={hide} onRemove={dropGift} /></div></motion.div><Pocket /></div>}
          {at === "h3" && page("Who can see it", "l1", <PeopleList onRemove={askRemove} />, <button className="btn btn-secondary" onClick={() => go("h2")}>Add someone</button>)}
          {at === "h2" && <AddPerson onAdded={() => back("h3")}>{(form, button) => page("Add someone you trust", "h3", <><p className="lead snug">A sister, a cousin, a parent: whoever is looking after the envelopes.</p>{form}</>, button)}</AddPerson>}
          {at === "e1" && <Excel hide={hide}>{(body, button, note) => page("Download as Excel", "l1", body, <>{note}{button}</>)}</Excel>}
        </motion.div>
        <Sheet open={step === "l2"} onClose={() => back("l1")} title="Add a cash gift"><AddCash className="add" onDone={() => back("l1")} /></Sheet>
        <Sheet open={step === "h1"} onClose={() => back("l1")} title="Your shagun list">
          <div className="menu">
            {!helper && <><Item t="Who can see it" s={people.people.length ? new Intl.ListFormat("en-GB").format(sees) : `Only ${people.mate ? "you two" : "you"}`} onClick={() => go("h3")} />
            <Item t="Download as Excel" s={gifts.length ? plural(gifts.length) : "Nothing to download yet"} onClick={() => go("e1")} />
            <Item t="Your poster" s="Print it, or try the QR" onClick={seePoster} />
            </>}
            <a href={writeTo("shagun list")}><span><b>Write to us</b><i>{EMAIL}</i></span><ChevronRight size={22} aria-hidden="true" /></a>
            {!helper && !example && <Item t="Delete envelope" s="With every gift in it, for good" onClick={() => go("x1")} />}
            {example && gifts.length > 0 && <Item t="Clear the sample gifts" s="Start with an empty list" onClick={() => { clear(); back("l1"); }} />}
            {helper && <Item t="Sign out" s="The list closes on this phone" onClick={signOut} />}
          </div><button className="btn btn-text" onClick={() => back("l1")}>Close</button>
        </Sheet>
        {removing}{deleting}
      </main>
    </MotionConfig>
  );
}
const Item = ({ t, s, onClick }: { t: string; s: string; onClick(): void }) => <button onClick={onClick}><span><b>{t}</b><i>{s}</i></span><ChevronRight size={22} aria-hidden="true" /></button>;

/* ── The total, on the pond ── */
function Money({ n, hide }: { n: number; hide: boolean }) { return hide ? <>₹••••</> : <NumberFlow value={n} locales="en-IN" format={{ style: "currency", currency: "INR", maximumFractionDigits: 0 }} />; }
function Pond({ gifts, hide, onHide }: { gifts: Gift[]; hide: boolean; onHide(): void }) {
  const { goal } = current(useCouple()), total = sum(gifts), upi = sum(gifts.filter(g => g.how === "upi")), pct = goal ? Math.min(100, Math.round((total / goal.amount) * 100)) : 0, dream = goal && goal.title.charAt(0).toLowerCase() + goal.title.slice(1);
  const example = useSession(s => !s.id), of = current(useCouple()), title = useHelper() ? `${of.one} & ${of.two}` : "Your shagun", hint = example && <p className="example">An example list. <a href="/couple-setup#signin">Sign in to see yours</a></p>;
  if (!gifts.length) return <div className="pond"><h2>{title}</h2><p className="sum"><b>₹0</b></p><p>Nothing yet</p>{hint}</div>;
  return <div className="pond"><h2>{title}</h2>
    <p className={clsx("sum", total >= 1e7 && "big")}><b><Money n={total} hide={hide} /></b><button className="eye" onClick={onHide} aria-pressed={hide} aria-label={hide ? "Show amounts" : "Hide amounts"}>{hide ? <EyeOff size={24} aria-hidden="true" /> : <Eye size={24} aria-hidden="true" />}</button></p>
    <p><b><Money n={upi} hide={hide} /></b> by UPI</p><p><b><Money n={total - upi} hide={hide} /></b> in cash</p>
    {goal && <p>{pct >= 100 ? `Enough for ${dream}` : pct ? `${pct}% of the way to ${dream}` : `Toward ${dream}`}</p>}{hint}</div>;
}

/* ── Find and filter ── */
function Tools({ q, f, gifts, setQ, setF }: { q: string; f: Filter; gifts: Gift[]; setQ(v: string): void; setF(v: Filter): void }) {
  const todo = gifts.filter(g => g.bank === null).length, all: [Filter, React.ReactNode][] = [["all", "All"], ["upi", "UPI"], ["cash", "Cash"]];
  if (todo || f === "todo") all.push(["todo", <>To check <b>{todo}</b></>]);
  return <div className="tools"><div className="find"><Search size={22} aria-hidden="true" /><input type="search" value={q} onChange={e => setQ(e.target.value)} aria-label="Find a name" placeholder="Find a name" /></div>
    <div className="picks" role="group" aria-label="Show">{all.map(([k, t]) => <button key={k} className="pick" aria-pressed={f === k} onClick={() => setF(k)}>{t}</button>)}</div></div>;
}

/* ── The register ── */
type Shown = { gifts: Gift[]; shown: Gift[]; q: string; f: Filter; n: number; hide: boolean; onMore(): void; onOpen(g: Gift): void };
const cash = (g: Gift, hide: boolean) => (hide ? "₹••••" : rupees(g.amt));
const None = ({ q, f }: Pick<Shown, "q" | "f">) => f === "todo" && !q.trim() ? <div className="nobody"><b>All checked</b>Every UPI gift is matched with your bank.</div> : <div className="nobody"><b>{q.trim() ? `No one called “${q.trim()}”` : "None yet"}</b>{q.trim() && "Try a shorter part of the name, or how it was written on the envelope."}</div>;
const More = ({ shown, n, onMore }: Shown) => shown.length > n ? <div className="more"><button className="btn btn-secondary" onClick={onMore}>Show {num(Math.min(PAGE, shown.length - n))} more</button></div> : null;
const Pair = ({ g }: { g: Gift }) => useHelper() ? null : <div className="pair"><button className="btn btn-secondary" onClick={() => setBank(g, false)}>Not there</button><button className="btn btn-secondary" onClick={() => setBank(g, true)}>It's in</button></div>;

function Rows(p: Shown) {
  const helper = useHelper();
  const { shown, q, f, n, hide, onOpen } = p, date = current(useCouple()).date, wed = day(date, { day: "numeric", month: "long" }), list = shown.slice(0, n);
  if (!shown.length) return <None q={q} f={f} />;
  if (f === "todo") return <><p className="ask-bank">{helper ? "The couple check these in their bank app." : "Open your bank app and look for these. We can't see your bank, so only you can tell."}</p>
    <ul className="gifts"><AnimatePresence initial={false}>{list.map(g => <motion.li key={g.id} className="tocheck" exit={{ opacity: 0, height: 0, paddingBlock: 0 }} transition={{ duration: .22, ease: [.23, 1, .32, 1] }}><div className="line"><b>{who(g)}</b><b>{cash(g, hide)}</b></div><span className="at">{shortOf(g)}</span><Pair g={g} /></motion.li>)}</AnimatePresence></ul><More {...p} /></>;
  const row = (g: Gift) => <li key={g.id} className={counts(g) ? "" : "is-out"}><button className="gift" onClick={() => onOpen(g)}><span className="who"><b>{who(g)}</b>{g.bless && <i lang={langOf(g.bless)}>{g.bless}</i>}</span>
    <span className="amt"><b>{cash(g, hide)}</b><i className={g.bank === null ? "todo" : ""}>{g.how === "cash" ? "Cash" : g.bank === null ? "UPI, to check" : g.bank ? "UPI" : "Not in bank"}</i></span></button></li>;
  if (q.trim()) return <><h3 className="day">{plural(shown.length)}, {hide ? "₹••••" : rupees(sum(shown))}</h3><ul className="gifts">{list.map(row)}</ul><More {...p} /></>;
  const days: [string, Gift[]][] = []; list.forEach(g => { const d = dayOf(g); if (days.at(-1)?.[0] === d) days.at(-1)![1].push(g); else days.push([d, [g]]); });
  return <>{days.map(([d, l]) => <section key={d + l[0].id}><h3 className="day">{d === wed ? `${d}, the wedding` : d}</h3><ul className="gifts">{l.map(row)}</ul></section>)}<More {...p} /></>;
}
function Table(p: Shown) {
  const helper = useHelper(), { shown, n, hide, onOpen } = p; if (!shown.length) return <None {...p} />;
  return <><table className="tbl"><thead><tr><th>From</th><th>Blessing</th><th>When</th><th>How</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead><tbody>{shown.slice(0, n).map(g => (
    <tr key={g.id} className={counts(g) ? "" : "is-out"}><td className="n"><button onClick={() => onOpen(g)}>{who(g)}</button></td><td className="w" lang={langOf(g.bless)}>{g.bless}</td><td className="t">{shortOf(g)}</td>
      <td className="t">{g.how === "cash" ? "Cash" : g.bank === null ? helper ? "UPI, to check" : <>UPI, in your bank?<div className="acts2"><button onClick={() => setBank(g, true)}>It's in</button><button onClick={() => setBank(g, false)}>Not there</button></div></> : g.bank ? "UPI" : "UPI, not in bank"}</td><td className="a">{cash(g, hide)}</td></tr>))}</tbody></table><More {...p} /></>;
}

/* ── One gift ── */
function GiftCard({ g, hide, onRemove }: { g: Gift; hide: boolean; onRemove(g: Gift): void }) {
  const helper = useHelper(), mine = !helper || byWho(g) === "you";
  return <><Title>{who(g)}</Title><p className="big">{cash(g, hide)}</p>{g.bless && <p className="wish" lang={langOf(g.bless)}>{g.bless}</p>}
    <p className="facts">{g.how === "cash" ? `Cash, added by ${byWho(g)}` : "Sent by UPI"}<br />{dayOf(g)}, {timeOf(g)}</p>
    <div className="bank">{g.how === "cash" ? mine && <button className="btn btn-text btn-small" onClick={() => onRemove(g)}>Remove this gift</button> : helper ? <p>{g.bank === null ? "The couple still have to check this one" : g.bank ? "It's in their bank" : "Not in their bank"}</p> : <>
      <p>{g.bank === null ? "Is it in your bank?" : g.bank ? "It's in your bank" : "Not in your bank"}<small>{g.bank === false ? "Kept here, but not counted in the total." : g.bank ? "You checked this one." : "We can't see your bank, so only you can tell."}</small></p>
      {g.bank === null ? <Pair g={g} /> : <><button className="btn btn-text btn-small" onClick={() => setBank(g, null)}>Change this</button><button className="btn btn-text btn-small" onClick={() => onRemove(g)}>Remove this gift</button></>}</>}</div></>;
}

/* ── Adding cash: ready for the next envelope in the pile as soon as one is in ── */
function AddCash({ className, title, onDone }: { className: string; title?: React.ReactNode; onDone?(): void }) {
  const [from, setFrom] = useState(""), [amt, setAmt] = useState(""), [bless, setBless] = useState(""), [wrong, setWrong] = useState(""), name = useRef<HTMLInputElement>(null), money = useRef<HTMLInputElement>(null), { gifts, add } = useGifts(), mine = useSession(s => !!s.id);
  const type = (v: string) => { setAmt(asMoney(v, 8)); setWrong(""); };
  function save(e: React.FormEvent) {
    e.preventDefault(); const n = +digits(amt); if (!n) { setWrong("Write the amount."); money.current?.focus(); return; }
    const last = gifts.reduce((m, g) => Math.max(m, Date.parse(g.at)), Date.parse("2027-02-14T21:42:00+05:30"));
    const undo = add({ from: from.trim(), amt: n, how: "cash", at: new Date(mine ? Date.now() : last + 60000).toISOString(), bless: bless.trim() });
    toast(`Added ${rupees(n)}${from.trim() ? ` from ${from.trim()}` : ", no name"}.`, { position: onDone ? "top-center" : "bottom-center", action: { label: "Undo", onClick: undo } });
    setFrom(""); setAmt(""); setBless(""); name.current?.focus({ preventScroll: true });
  }
  useEffect(() => { setWrong(""); }, []);
  return <form className={className} noValidate onSubmit={save}>{title}
    <div className="field"><label htmlFor="cn">Name or family</label><input ref={name} id="cn" maxLength={80} autoComplete="off" autoCapitalize="words" value={from} onChange={e => setFrom(e.target.value)} aria-describedby="cn-h" /><p className="hint" id="cn-h">Leave empty if there's no name on it.</p></div>
    <div className="field amount"><label htmlFor="ca">Amount</label><div className="prefix-box"><MoneyInput input={money} id="ca" most={8} value={amt} onValue={type} aria-invalid={!!wrong || undefined} aria-describedby="ca-e" /></div><p className="error" id="ca-e" role="alert">{wrong}</p>
      <div className="quick" role="group" aria-label="Common amounts">{[501, 1100, 2100, 5100].map(n => <button key={n} type="button" aria-pressed={amt === num(n)} onClick={() => type(String(n))}>{num(n)}</button>)}</div></div>
    <div className="field"><label htmlFor="cb">What they wrote <small>(optional)</small></label><input id="cb" maxLength={140} autoComplete="off" value={bless} onChange={e => setBless(e.target.value)} /></div>
    <button className="btn btn-primary">Add gift</button>{onDone && <button type="button" className="btn btn-text" onClick={onDone}>Done</button>}</form>;
}
