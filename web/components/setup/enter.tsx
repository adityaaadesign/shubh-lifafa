"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Title } from "@/components/bits";
import { GoogleButton, useBusy } from "@/components/google";
import { openEnvelope, signIn, signOut, useSession } from "@/lib/stores";
import type { Found } from "@/lib/cloud/couple";

const ROLE = { owner: "You made this one", mate: "Your partner made this one", helper: "You help with this one" };
/** Opening an envelope that is already made: one tap, then straight to the list. */
export function Enter({ onNew }: { onNew(): void }) {
  const router = useRouter(), { user, id, found } = useSession(), { busy, wrong, run } = useBusy(), [pick, setPick] = useState<Found[] | null>(null);
  const many = pick ?? (user && !id && found && found.length > 1 ? found : null), none = !!user && !id && !busy && !!found && !found.length;
  useEffect(() => { if (id && !pick && !busy) router.replace("/ledger"); }, [id, pick, busy, router]);
  const go = () => run(async () => { const r = await signIn(); if (!r.ok) return r.say; if (r.found.length > 1) setPick(r.found); });
  return <>
    <div className="center"><Title>{many ? "Which envelope?" : none ? "No envelope yet" : "Open your shagun list"}</Title>
      <p className="lead" role="status">{many ? "You can open more than one." : none ? `There's no envelope for ${user!.email}. Use another account, or make a new envelope.` : "Use the Google account you saved it with, or the one you were added with."}</p></div>
    {many ? <div className="menu">{many.map(f => <button key={f.id} type="button" onClick={() => run(async () => { await openEnvelope(f.id); router.replace("/ledger"); })}><span><b>{f.names}</b><i>{ROLE[f.role]}</i></span></button>)}</div>
      : <div className="enter">{none ? <><button type="button" className="btn btn-primary" onClick={onNew}>Make an envelope</button><button type="button" className="btn btn-text" onClick={signOut}>Use another account</button></>
        : <><GoogleButton busy={busy} onClick={go} /><p className="error" role="alert">{wrong}</p><button type="button" className="btn btn-text" onClick={onNew}>Make a new envelope</button></>}</div>}
  </>;
}
