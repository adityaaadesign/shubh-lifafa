"use client";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Back, Title } from "@/components/bits";
import { CoupleBar } from "@/components/couple-bar";
import { Sheet } from "@/components/sheet";
import { day, guestLink, SAMPLE, type Couple } from "@/lib/couple";
import { LifafaHindi } from "@/lib/engines/hindi";
import { ShagunPoster as P, type Look, type PosterWords, type Tongue } from "@/lib/engines/poster-art";
import { current, useAwake, useCouple, useSession } from "@/lib/stores";
import { useSteps } from "@/lib/use-steps";
import { useWide } from "@/lib/use-wide";

type Own = { src: string; ratio: number };
type Design = Look | "own";
type S = { design: Design; lang: Tongue; names: Tongue; one: string; two: string; h1: string; h2: string; date: string; line: string; size: "A4" | "A3"; photo: string | null; own: Own | null; qr: { x: number; y: number; w: number } };
const ALL = ["p1", "p1b", "p2", "p2b", "p3"] as const, LOOKS = Object.entries(P.names) as [Look, string][], KEEP = "lifafa:poster";

const who = (c: Couple) => c.one + c.two + c.date;
function begin(c: Couple): S {
  const s: S = { design: "pond", lang: "both", names: "both", one: c.one, two: c.two, h1: "", h2: "", date: day(c.date), line: "", size: "A4", photo: null, own: null, qr: { x: 58, y: 66, w: 34 } };
  try { const m = JSON.parse(localStorage.getItem(KEEP)!); if (m?.of === who(c)) Object.assign(s, m.s); } catch { /* start fresh */ }
  return s;
}
function keep(c: Couple, { photo: _p, own: _o, qr: _q, ...s }: S) { // pictures are too big to keep
  try { localStorage.setItem(KEEP, JSON.stringify({ of: who(c), s: { ...s, design: s.design === "own" ? "pond" : s.design } })); } catch { /* private mode */ }
}
const wideOwn = (s: S) => !!s.own && s.own.ratio > 1;
const minQr = (s: S) => (wideOwn(s) ? 22 : 30); // % of the poster's width: at least 63 mm on A4, either way up
function inside(s: S, qr: S["qr"]): S["qr"] {
  const w = Math.max(minQr(s), Math.min(60, qr.w)), ratio = s.own?.ratio ?? 210 / 297;
  return { w, x: Math.max(0, Math.min(100 - w, qr.x)), y: Math.max(0, Math.min(100 - w * ratio, qr.y)) };
}
/** Hindi names are filled in from the English ones until the couple write their own. */
const hindi = (s: S, k: "h1" | "h2") => s[k] || (LifafaHindi.has(s.one + s.two) ? "" : LifafaHindi.guess(k === "h1" ? s.one : s.two).trim());

export function Maker() { const awake = useAwake(), couple = current(useCouple()), router = useRouter(), helper = useSession(s => s.role === "helper"); useEffect(() => { if (helper) router.replace("/ledger"); }, [helper, router]); return awake && !helper ? <Desk key={who(couple) + couple.id} couple={couple} /> : <div className="phone setup" />; }

function Desk({ couple }: { couple: Couple }) {
  const router = useRouter(), wide = useWide(), [s, setS] = useState(() => begin(couple)), set = (x: Partial<S>) => setS(o => ({ ...o, ...x }));
  const { step, go, back } = useSteps<(typeof ALL)[number]>("p1", ALL);
  useMemo(() => P.carry(guestLink(couple)), [couple]);
  useEffect(() => keep(couple, s), [couple, s]);
  const words = useMemo<PosterWords>(() => ({ one: s.one, two: s.two, hin: [hindi(s, "h1"), hindi(s, "h2")].filter(Boolean).join(" & "), date: s.date, lang: s.lang, names: s.names, line: s.line, photo: s.photo, qrMode: "plain" }), [s]);
  const own = s.design === "own", now = <Poster look={s.design} words={words} s={s} />, home = () => (wide || step === "p1") ? router.push("/ledger") : back("p1");
  const thumbs = (
    <div className="thumbs" role="group" aria-label="Poster designs">
      {LOOKS.map(([k, name]) => <button key={k} className="thumb" aria-pressed={s.design === k} onClick={() => set({ design: k })}><Poster look={k} words={words} s={s} /><span>{name}</span></button>)}
      <button className="thumb" aria-pressed={own} onClick={() => set({ design: "own" })}><div className="plus" aria-hidden="true"><Plus size={24} /></div><span>Your own</span></button>
    </div>
  );
  const speak = <div className="opt tongue"><Tongues label="Names" value={s.names} on={names => set({ names })} /><Tongues label="Other words" value={s.lang} on={lang => set({ lang })} /></div>;
  const change = <div className="two">{s.design === "arches" && <Upload label={s.photo ? "Change photo" : "Add a photo"} onPick={photo => set({ photo })} />}{!own && <button className="btn btn-secondary" onClick={() => go("p2b")}>Change words</button>}</div>;
  const screen = wide && (step === "p1" || step === "p2" || step === "p2b") ? "desk" : step === "p2b" ? "p2" : step;

  return (
    <>
      <CoupleBar at="poster" />
      <main className="maker" data-app="poster">
        {screen === "desk" && <section className="screen on" id="desk"><div className="desk pdesk">
          <div className="left"><div className="stagep big">{now}</div></div>
          <div className="right"><Title>Make your poster</Title>{thumbs}{!own && speak}{change}<button className="btn btn-primary" onClick={() => go(own ? "p1b" : "p3")}>Next</button></div>
        </div></section>}
        {screen === "p1" && <section className="screen on" id="p1"><div className="phone setup"><div className="top"><Back onClick={home} /></div>
          <div className="main ed"><Title>Pick a poster</Title><div className="stagep">{now}</div>{thumbs}</div>
          <div className="low"><button className="btn btn-primary" onClick={() => go(own ? "p1b" : "p2")}>{own ? "Add your QR to it" : "Customise this one"}</button></div></div></section>}
        {screen === "p2" && <section className="screen on" id="p2"><div className="phone setup"><div className="top"><Back onClick={() => back("p1")} /></div>
          <div className="main ed"><div className="stagep sm">{now}</div>{speak}{change}</div>
          <div className="low"><button className="btn btn-primary" onClick={() => go("p3")}>Next</button></div></div></section>}
        {screen === "p1b" && <section className="screen on" id="p1b"><div className="phone setup"><div className="top"><Back onClick={() => back("p1")} /></div>
          <div className="main ed"><Title>Put your QR on it</Title><div className="stagep own-stage"><Poster look="own" words={words} s={s} move={qr => set({ qr: inside(s, qr) })} /></div>
            <div className="opt"><p className="hint-c" aria-live="polite">{s.qr.w <= minQr(s) ? "This is the smallest size we allow." : "Drag the QR to an empty spot."}</p>
              <div className="two"><button className="btn btn-secondary" disabled={s.qr.w <= minQr(s)} onClick={() => set({ qr: inside(s, { ...s.qr, w: s.qr.w - 4 }) })}>Smaller</button><button className="btn btn-secondary" disabled={s.qr.w >= 60} onClick={() => set({ qr: inside(s, { ...s.qr, w: s.qr.w + 4 }) })}>Bigger</button></div>
              <Upload quiet label={s.own ? "Upload a different picture" : "Upload your poster"} onPick={(src, ratio) => setS(o => { const n = { ...o, own: { src, ratio }, design: "own" as const }; return { ...n, qr: inside(n, n.qr) }; })} /></div></div>
          <div className="low"><button className="btn btn-primary" disabled={!s.own} onClick={() => go("p3")}>Next</button></div></div></section>}
        {screen === "p3" && <section className="screen on" id="p3"><div className="phone setup"><div className="top"><Back onClick={() => back("p1")} /></div>
          <div className="main ed"><Title>Print your poster</Title><div className="stagep mid">{now}</div>
            <div className="sizes" role="group" aria-label="Paper size">{([["A4", "For the shagun table"], ["A3", "For the entrance"]] as const).map(([z, t]) => <button key={z} className="size" aria-pressed={s.size === z} onClick={() => set({ size: z })}><b>{z}</b><span>{t}</span></button>)}</div>
            <p className="private">Before you print many, scan one with another phone. It should open your envelope.</p>
            {couple === SAMPLE && <p className="test-note">This is a sample poster. Make your envelope first to get a QR of your own.</p>}</div>
          <div className="low"><button className="btn btn-primary" onClick={() => window.print()}>Save as PDF</button><button className="btn btn-text" onClick={() => router.push("/ledger")}>Go to your shagun list</button></div></div></section>}
        <Words open={step === "p2b"} onClose={() => back("p2")} s={s} set={set} />
      </main>
      <style>{`@page { size: ${s.size}${own && wideOwn(s) ? " landscape" : ""}; margin: 0; }`}</style>
      {createPortal(<div className="print-only" aria-hidden="true">{now}</div>, document.body)}
    </>
  );
}

function Poster({ look, words, s, move }: { look: Design; words: PosterWords; s: S; move?(qr: S["qr"]): void }) {
  const html = useMemo(() => (look === "own" ? "" : P.draw(look, words)), [look, words]);
  if (look !== "own") return <div className={"pst " + look} dangerouslySetInnerHTML={{ __html: html }} />;
  const o = s.own ?? { src: STAND_IN, ratio: 210 / 297 };
  return <div className="pst own" style={{ "--ratio": o.ratio, "--ratio-n": o.ratio } as React.CSSProperties}><img className="pic" alt="Your poster" src={o.src} />{move ? <Drag s={s} move={move} /> : <div className="qrp" style={spot(s)} dangerouslySetInnerHTML={{ __html: P.qr("pond", "plain", "#F7F1E5") }} />}</div>;
}
const spot = (s: S) => ({ left: s.qr.x + "%", top: s.qr.y + "%", width: s.qr.w + "%" });

/** The QR follows the finger and stops at the paper's edge. */
function Drag({ s, move }: { s: S; move(qr: S["qr"]): void }) {
  const hold = useRef<{ id: number; box: DOMRect; dx: number; dy: number } | null>(null), svg = useMemo(() => P.qr("pond", "plain", "#F7F1E5"), []), { x, y } = s.qr;
  return <div className="qrp" style={spot(s)} tabIndex={0} role="group" aria-label="QR code. Drag it, or use the arrow keys." dangerouslySetInnerHTML={{ __html: svg }}
    onPointerDown={e => { if (hold.current) return; const box = e.currentTarget.parentElement!.getBoundingClientRect(); hold.current = { id: e.pointerId, box, dx: e.clientX - box.left - (x / 100) * box.width, dy: e.clientY - box.top - (y / 100) * box.height }; e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={e => { const h = hold.current; if (h?.id === e.pointerId) move({ ...s.qr, x: ((e.clientX - h.box.left - h.dx) / h.box.width) * 100, y: ((e.clientY - h.box.top - h.dy) / h.box.height) * 100 }); }}
    onPointerUp={() => { hold.current = null; }} onPointerCancel={() => { hold.current = null; }}
    onKeyDown={e => { const m = ({ ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] } as Record<string, number[]>)[e.key]; if (m) { e.preventDefault(); move({ ...s.qr, x: x + m[0], y: y + m[1] }); } }} />;
}

function Tongues({ label, value, on }: { label: string; value: Tongue; on(t: Tongue): void }) {
  return <><span className="lbl">{label}</span><div className="picks" role="group" aria-label={label}>{([["both", "Both"], ["en", "English"], ["hi", "हिन्दी"]] as const).map(([k, t]) => <button key={k} className="pick" lang={k === "hi" ? "hi" : undefined} aria-pressed={value === k} onClick={() => on(k)}>{t}</button>)}</div></>;
}

function Upload({ label, quiet, onPick }: { label: string; quiet?: boolean; onPick(src: string, ratio: number): void }) {
  const [wrong, setWrong] = useState("");
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return setWrong("That file isn't a picture. Choose a JPG or PNG.");
    const r = new FileReader(); r.onload = () => { const im = new Image(), src = r.result as string; im.onload = () => { setWrong(""); onPick(src, im.naturalWidth / im.naturalHeight); }; im.onerror = () => setWrong("That picture won't open. Try another JPG or PNG."); im.src = src; }; r.readAsDataURL(f);
  };
  return <span className="upload"><label className={"btn up " + (quiet ? "btn-text btn-small" : "btn-secondary")}><input className="vh" type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} />{label}</label>{wrong && <span className="error" role="alert">{wrong}</span>}</span>;
}

function Words({ open, onClose, s, set }: { open: boolean; onClose(): void; s: S; set(x: Partial<S>): void }) {
  const f = (k: "one" | "two" | "h1" | "h2" | "date" | "line", max: number, value: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => <input value={value} maxLength={max} autoComplete="off" onChange={e => set({ [k]: e.target.value.trimStart() })} {...more} />;
  return (
    <Sheet open={open} onClose={onClose} title="Words on the poster" className="maker">
      <div className="flds">
        <fieldset className="pairs"><legend>Names in English</legend>{f("one", 24, s.one, { "aria-label": "First name" })}{f("two", 24, s.two, { "aria-label": "Second name" })}</fieldset>
        <fieldset className="pairs"><legend>Names in Hindi</legend>{f("h1", 24, hindi(s, "h1"), { lang: "hi", "aria-label": "First name in Hindi", "aria-describedby": "wh1" })}{f("h2", 24, hindi(s, "h2"), { lang: "hi", "aria-label": "Second name in Hindi", "aria-describedby": "wh1" })}<p className="hint" id="wh1">We filled these in. Please check the spelling.</p></fieldset>
        <div className="field"><label htmlFor="w3">Date</label>{f("date", 28, s.date, { id: "w3" })}</div>
        <div className="field"><label htmlFor="w4">Your line <small>(in English)</small></label>{f("line", 48, s.line, { id: "w4", placeholder: P.copy.en.ask })}</div>
      </div>
      <button className="btn btn-primary" onClick={onClose}>Done</button>
    </Sheet>
  );
}

// A stand-in for a poster the couple already had made.
const STAND_IN = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="840" height="1188"><rect width="210" height="297" fill="#F3D9CF"/><path d="M0 0H210V120C160 150 50 150 0 120Z" fill="#B9573F"/><g fill="none" stroke="#F3D9CF" stroke-width="1"><circle cx="105" cy="58" r="34"/><circle cx="105" cy="58" r="30"/></g><text x="105" y="68" font-family="Georgia,serif" font-size="28" text-anchor="middle" fill="#F3D9CF">A R</text><text x="105" y="172" font-family="Georgia,serif" font-size="17" text-anchor="middle" fill="#7A3322">Ananya weds Rohan</text><text x="105" y="186" font-family="Georgia,serif" font-size="8" text-anchor="middle" fill="#7A3322">14 February 2027, Jaipur</text></svg>`);
