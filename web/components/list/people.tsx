"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Sheet } from "@/components/sheet";
import { current, signOut, useCouple, useGifts, usePeople, useSession, type Person } from "@/lib/stores";
import { plural } from "@/lib/gifts";
import { emailKey, goodEmail } from "@/lib/cloud/keys";

const FULL = "Write their full email address, like name@gmail.com.";

/** Sends the address of the list: the share sheet on phones, a copied message elsewhere. */
async function tell(p: { name: string; email: string }, names: string, partner: boolean) {
  const here = location.origin + "/couple-setup#signin", text = `${partner ? "Our shagun list is ready." : `${names} added you to their shagun list.`} Sign in with Google as ${p.email}: ${here}`;
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); toast(`Link copied. Paste it in a message to ${p.name}.`); }
  } catch (e) { if ((e as Error).name !== "AbortError") toast(`Tell ${p.name} to open ${here.replace(/https?:\/\//, "")}`); }
}

function EmailField({ id, label, value, set, wrong, hint }: { id: string; label: string; value: string; set(v: string): void; wrong: string; hint?: string }) {
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} autoFocus={id !== "hp"} type="email" inputMode="email" placeholder="name@gmail.com" maxLength={120} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={value} onChange={e => set(e.target.value)} aria-invalid={!!wrong || undefined} aria-describedby={`${id}-e ${id}-h`} /><p className="error" id={`${id}-e`} role="alert">{wrong}</p>{hint && <p className="hint" id={`${id}-h`}>{hint}</p>}</div>;
}
/** Whose address this already is, so nobody is added twice. */
const useTaken = () => { const { people, mate, own, owner } = usePeople(), couple = current(useCouple()); return (e: string) => { const k = emailKey(e); return k === emailKey(own) ? "own" : k === emailKey(owner) ? couple.one : mate && k === emailKey(mate) ? couple.two : people.find(p => emailKey(p.email) === k)?.name ?? null; }; };

export function PeopleList({ onRemove }: { onRemove(p: Person): void }) {
  const couple = current(useCouple()), { people, mate, mateIn, owner, setMate } = usePeople(), { user, role } = useSession(), taken = useTaken(), [fixing, setFixing] = useState(false), [value, setValue] = useState(""), [wrong, setWrong] = useState("");
  const names = `${couple.one} & ${couple.two}`, two = couple.two, isMate = role === "mate", open = (f: boolean) => { setFixing(f); setValue(""); setWrong(""); };
  function saveMate(e: React.FormEvent) {
    e.preventDefault(); e.stopPropagation(); const n = goodEmail(value), t = n && taken(n);
    if (!n) return setWrong(FULL); if (t) return setWrong(t === "own" ? `That's your own address. Write ${two}'s.` : t === two ? `${two} already has this one. Write the new one.` : `That's ${t}'s address. Write a different one.`);
    setMate(n); open(false); toast(`${two} is added. Now send the link.`);
  }
  const out = user && <div className="does"><button className="btn btn-text btn-small" onClick={signOut}>Sign out</button></div>;
  return (
    <div>
      <p className="who">You two can do everything</p>
      <ul className="people">
        <li><div className="line"><b>{couple.one}</b><span>{isMate ? "Signed in" : "You"}</span></div><p className="mail">{owner}</p>{!isMate && out}</li>
        <li><div className="line"><b>{two}</b><span>{isMate ? "You" : !mate ? "Not added yet" : mateIn ? "Signed in" : "Not signed in yet"}</span></div>{mate && <p className="mail">{mate}</p>}
          {isMate ? out : fixing ? <form className="fix" noValidate onSubmit={saveMate}><EmailField id="mate" label={`${two}'s ${mate ? "new " : ""}Google email`} value={value} set={v => { setValue(v); setWrong(""); }} wrong={wrong} hint={mate ? "The old address will stop working." : undefined} /><div className="does"><button className="btn btn-text btn-small">Save</button><button type="button" className="btn btn-text btn-small" onClick={() => open(false)}>Cancel</button></div></form>
            : <div className="does">{mate && !mateIn && <button className="btn btn-text btn-small" onClick={() => tell({ name: two, email: mate }, names, true)}>Send the link</button>}<button className="btn btn-text btn-small" onClick={() => open(true)}>{mate ? "Change email" : "Add email"}</button></div>}</li>
      </ul>
      {people.length ? <><p className="who later">Helping you</p><ul className="people">{people.map(p => (
        <li key={p.email}><div className="line"><b>{p.name}</b><span>{p.joined ? "Signed in" : "Not signed in yet"}</span></div><p className="mail">{p.email}</p>
          <div className="does">{!p.joined && <button className="btn btn-text btn-small" onClick={() => tell(p, names, false)}>Send the link</button>}<button className="btn btn-text btn-small" onClick={() => onRemove(p)}>Remove</button></div></li>))}</ul></> : <p className="quiet later">No one else can see your list.</p>}
    </div>
  );
}

export function AddPerson({ onAdded, children }: { onAdded?(): void; children(form: React.ReactNode, button: React.ReactNode): React.ReactNode }) {
  const couple = current(useCouple()), save = usePeople(s => s.add), taken = useTaken(), [name, setName] = useState(""), [email, setEmail] = useState(""), [wrong, setWrong] = useState({ name: "", email: "" });
  function add(e: React.FormEvent) {
    e.preventDefault(); const n = goodEmail(email), who = name.trim(), t = n && taken(n);
    const w = { name: who ? "" : "Write their name.", email: !n ? FULL : t === "own" ? "That's your own address. Write theirs." : t ? `That's ${t}'s address. Write a different one.` : "" };
    setWrong(w); if (w.name || w.email) { document.getElementById(w.name ? "hn" : "hp")?.focus(); return; }
    save({ name: who, email: n }); setName(""); setEmail("");
    toast(`${who} is added. Now send the link.`, { action: { label: "Send", onClick: () => tell({ name: who, email: n }, `${couple.one} & ${couple.two}`, false) } }); onAdded?.();
  }
  return <form noValidate onSubmit={add} style={{ display: "contents" }}>{children(<>
    <div className="field"><label htmlFor="hn">Name</label><input id="hn" maxLength={60} autoComplete="off" autoCapitalize="words" value={name} onChange={e => { setName(e.target.value); setWrong(w => ({ ...w, name: "" })); }} aria-invalid={!!wrong.name || undefined} aria-describedby="hn-e" /><p className="error" id="hn-e" role="alert">{wrong.name}</p></div>
    <EmailField id="hp" label="Google email" value={email} set={v => { setEmail(v); setWrong(w => ({ ...w, email: "" })); }} wrong={wrong.email} />
    <div className="can"><p><b>They can</b> see every gift and amount, and add cash gifts.</p><p><b>They can't</b> change your UPI ID, add people or download the list.</p></div></>,
    <button className="btn btn-primary">Add to your list</button>)}</form>;
}

export function RemovePerson({ person, open, onClose }: { person: Person | null; open: boolean; onClose(): void }) {
  const n = useGifts(s => s.gifts.filter(g => g.by === person?.name).length), drop = usePeople(s => s.remove);
  if (!person) return null; const p = person.name;
  return (
    <Sheet open={open} onClose={onClose} title={`Remove ${p}?`}>
      <p className="lead">{p} won't be able to open your list any more.{n ? ` The ${n === 1 ? "gift" : plural(n)} ${p} added ${n === 1 ? "stays" : "stay"}.` : ""}</p>
      <div className="acts"><button className="btn btn-primary" onClick={() => { const undo = drop(person); onClose(); toast(`${p} is removed.`, { action: { label: "Undo", onClick: undo } }); }}>Remove</button><button className="btn btn-secondary" onClick={onClose}>Keep</button></div>
    </Sheet>
  );
}
