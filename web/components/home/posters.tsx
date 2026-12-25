"use client";
import { useInView } from "motion/react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { create } from "zustand";
import { LifafaHindi } from "@/lib/engines/hindi";
import { ShagunPoster, type Look } from "@/lib/engines/poster-art";
import { useCouple } from "@/lib/stores";

const useLabel = create(() => ({ label: "Ananya & Rohan" }));
const LOOKS = Object.entries(ShagunPoster.names) as [Look, string][];

/** Names typed here go along to the envelope, unless one is already saved on this device. */
async function carryOn(one: string, two: string) {
  await useCouple.persist.rehydrate();
  if (!useCouple.getState().done) useCouple.getState().put({ one: one.trim(), two: two.trim() });
}

export function Posters() {
  const box = useRef<HTMLElement>(null), near = useInView(box, { once: true, margin: "700px" }); // the paintings are heavy, so they wait until the reader is near
  const [one, setOne] = useState("Ananya"), [two, setTwo] = useState("Rohan"), [mine, setMine] = useState(false);
  const a = useDeferredValue(one.trim()), b = useDeferredValue(two.trim());
  const all = [a, b].filter(Boolean), label = all.join(" & ") || "Your names";
  useEffect(() => { useLabel.setState({ label }); }, [label]);
  const words = useMemo(() => ({
    ...ShagunPoster.sample, one: a || b || "Your names", two: a ? b : "", lang: "both" as const,
    hin: LifafaHindi.has(a + b) ? "" : [a, b].filter(Boolean).map(LifafaHindi.guess).join(" & "),
  }), [a, b]);
  const type = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => { set(e.target.value); setMine(true); };
  const go = (e: React.MouseEvent) => { if (!mine) return; e.preventDefault(); const to = (e.currentTarget as HTMLAnchorElement).href; carryOn(one, two).finally(() => { location.href = to; }); };
  return (
    <section id="posters" ref={box} className="posters">
        <div className="wrap">
          <h2>See your names on it</h2>
          <p className="say">Pick a poster, or add our QR to your own.</p>
          <form className="your-names" onSubmit={e => e.preventDefault()}>
            <div className="field"><label htmlFor="n1">Your name</label><input id="n1" value={one} maxLength={24} autoComplete="off" onFocus={e => e.target.select()} onChange={type(setOne)} /></div>
            <div className="field"><label htmlFor="n2">Partner's name</label><input id="n2" value={two} maxLength={24} autoComplete="off" onFocus={e => e.target.select()} onChange={type(setTwo)} /></div>
          </form>
        </div>
        <ul className="wall" tabIndex={0} aria-label="Poster designs">
          {LOOKS.map(([k, name]) => (
            <li key={k}><div className="hang">{near ? <div className={"pst " + k} dangerouslySetInnerHTML={{ __html: ShagunPoster.draw(k, words) }} /> : <div className="unhung" />}</div><p>{name}</p></li>
          ))}
        </ul>
        {mine && all.length > 0 && <div className="wrap theirs"><a className="btn btn-primary" href="/couple-setup#c2" onClick={go}>Make this envelope</a></div>}
    </section>
  );
}
/** The last envelope on the page wears the same names. */
export function LastEnvelope() {
  const label = useLabel(s => s.label);
  return <div className="env-front"><p className="word" lang="hi">शगुन</p><p className={"names" + (label.length > 20 ? " long" : "")}>{label}</p></div>;
}
