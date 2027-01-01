"use client";
import { useEffect, useState } from "react";

/** For comparing button looks on this computer only. Delete once one is chosen. */
const LOOKS = [["", "1 Silk"], ["slim", "2 Slim"], ["red", "3 Red"], ["cream", "4 Cream"]];
export function Compare() {
  const [here, setHere] = useState(false), [look, setLook] = useState("");
  useEffect(() => { setHere(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)); setLook(new URLSearchParams(location.search).get("b") ?? ""); }, []);
  useEffect(() => { if (look) document.documentElement.dataset.b = look; else delete document.documentElement.dataset.b; }, [look]);
  return here ? <div className="compare" role="group" aria-label="Compare buttons">{LOOKS.map(([k, n]) => <button key={n} type="button" aria-pressed={look === k} onClick={() => { const u = new URL(location.href); if (k) u.searchParams.set("b", k); else u.searchParams.delete("b"); location.assign(u); }}>{n}</button>)}</div> : null;
}
