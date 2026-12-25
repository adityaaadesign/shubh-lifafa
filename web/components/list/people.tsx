"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Sheet } from "@/components/sheet";
import { current, useCouple, useGifts, usePeople, type Person } from "@/lib/stores";
import { plural } from "@/lib/gifts";
import { anyMobile, pretty } from "@/lib/phone";

const TEN = "Write a 10-digit mobile number.";

/** Sends the couple's helper the address of the list: the share sheet on phones, a copied message elsewhere. */
async function tell(p: { name: string; phone: string }, names: string, partner: boolean) {
  const here = location.origin + "/ledger", text = `${partner ? "Our shagun list is ready." : `${names} added you to their shagun list.`} Sign in with your number, ${pretty(p.phone)}: ${here}`;
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); toast(`Link copied. Paste it in a message to ${p.name}.`); }
  } catch (e) { if ((e as Error).name !== "AbortError") toast(`Tell ${p.name} to open ${here.replace("https://", "")}`); }
}

function PhoneField({ id, label, value, set, wrong, hint, code }: { id: string; label: string; value: string; set(v: string): void; wrong: string; hint?: string; code?: boolean }) {
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} autoFocus={id !== "hp"} {...(code ? { inputMode: "numeric", maxLength: 7, autoComplete: "one-time-code" } : { type: "tel", inputMode: "tel", maxLength: 20, autoComplete: "off" })} value={value} onChange={e => set(e.target.value)} aria-invalid={!!wrong || undefined} aria-describedby={`${id}-e ${id}-h`} /><p className="error" id={`${id}-e`} role="alert">{wrong}</p>{hint && <p className="hint" id={`${id}-h`}>{hint}</p>}</div>;
}

export function PeopleList({ onRemove }: { onRemove(p: Person): void }) {
  const couple = current(useCouple()), { people, mate, own, put } = usePeople(), [fixing, setFixing] = useState<"" | "me" | "code" | "mate">(""), [value, setValue] = useState(""), [wrong, setWrong] = useState(""), [next, setNext] = useState("");
  const names = `${couple.one} & ${couple.two}`, two = couple.two, open = (f: typeof fixing) => { setFixing(f); setValue(""); setWrong(""); };
  const taken = (n: string, mine: string) => people.find(p => p.phone === n)?.name ?? (n === mate && mine !== "mate" ? two : null);
  function saveMe(e: React.FormEvent) {
    e.preventDefault();
    if (fixing === "code") { // your own number only changes once a code sent to the new one is right, so a typing mistake can't lock you out
      if (!/^\d{6}$/.test(value.replace(/\s/g, ""))) return setWrong("Write 6 digits.");
      put({ own: next }); if (couple.done) useCouple.getState().put({ phone: next }); open(""); toast("Your number is changed. Sign in with the new one from now on."); return;
    }
    const n = anyMobile(value), t = taken(n, "me"); if (!n || n === own || t) return setWrong(!n ? TEN : n === own ? "That's the number you have now." : `That's ${t}'s number.`);
    setNext(n); open("code");
  }
  function saveMate(e: React.FormEvent) {
    e.preventDefault(); const n = anyMobile(value), t = taken(n, "mate"); if (!n || n === own || t) return setWrong(!n ? TEN : n === own ? "That's your own number." : `That's ${t}'s number.`);
    put({ mate: n }); if (couple.done) useCouple.getState().put({ mate: n }); open(""); toast(`${two}'s number is saved. Now send the link.`);
  }
  const acts = (save: string, cancel = true) => <div className="does"><button className="btn btn-text btn-small">{save}</button>{cancel && <button type="button" className="btn btn-text btn-small" onClick={() => open("")}>Cancel</button>}</div>;
  const type = (v: string) => { setValue(v); setWrong(""); };
  return (
    <div>
      <p className="who">You two can do everything</p>
      <ul className="people">
        <li><div className="line"><b>{couple.one}</b><span>You</span></div><p>{pretty(own)}</p>
          {fixing === "me" || fixing === "code" ? <form className="fix" noValidate onSubmit={saveMe}><PhoneField key={fixing} id="me" code={fixing === "code"} label={fixing === "me" ? "Your new mobile number" : "Code"} value={value} set={type} wrong={wrong} hint={fixing === "me" ? "We'll send a code to it. Your old number works until then." : "This is a test version, so no message was sent. Type any 6 digits."} />{acts(fixing === "me" ? "Send code" : "Change my number")}</form>
            : <div className="does"><button className="btn btn-text btn-small" onClick={() => open("me")}>Change number</button></div>}</li>
        <li><div className="line"><b>{two}</b><span>{mate ? "Not signed in yet" : "No number yet"}</span></div>{mate && <p>{pretty(mate)}</p>}
          {fixing === "mate" ? <form className="fix" noValidate onSubmit={saveMate}><PhoneField id="mate" label={`${two}'s ${mate ? "new " : ""}mobile number`} value={value} set={type} wrong={wrong} hint={mate ? "The old number will stop working." : undefined} />{acts("Save number")}</form>
            : <div className="does">{mate && <button className="btn btn-text btn-small" onClick={() => tell({ name: two, phone: mate }, names, true)}>Send the link</button>}<button className="btn btn-text btn-small" onClick={() => open("mate")}>{mate ? "Change number" : "Add number"}</button></div>}</li>
      </ul>
      {people.length ? <><p className="who later">Helping you</p><ul className="people">{people.map(p => (
        <li key={p.phone}><div className="line"><b>{p.name}</b><span>{p.joined ? "Signed in" : "Not signed in yet"}</span></div><p>{pretty(p.phone)}</p>
          <div className="does">{!p.joined && <button className="btn btn-text btn-small" onClick={() => tell(p, names, false)}>Send the link</button>}<button className="btn btn-text btn-small" onClick={() => onRemove(p)}>Remove</button></div></li>))}</ul></> : <p className="quiet later">No one else can see your list.</p>}
    </div>
  );
}

export function AddPerson({ onAdded, children }: { onAdded?(): void; children(form: React.ReactNode, button: React.ReactNode): React.ReactNode }) {
  const couple = current(useCouple()), { people, mate, own, put } = usePeople(), [name, setName] = useState(""), [phone, setPhone] = useState(""), [wrong, setWrong] = useState({ name: "", phone: "" });
  function add(e: React.FormEvent) {
    e.preventDefault(); const n = anyMobile(phone), who = name.trim();
    const w = { name: who ? "" : "Write their name.", phone: !n ? TEN : n === own ? "That's your own number." : n === mate ? `That's ${couple.two}'s number.` : people.some(p => p.phone === n) ? "This number is already added." : "" };
    setWrong(w); if (w.name || w.phone) { document.getElementById(w.name ? "hn" : "hp")?.focus(); return; }
    put({ people: [...people, { name: who, phone: n, joined: false }] }); setName(""); setPhone("");
    toast(`${who} is added. Now send the link.`, { action: { label: "Send", onClick: () => tell({ name: who, phone: n }, `${couple.one} & ${couple.two}`, false) } }); onAdded?.();
  }
  return <form noValidate onSubmit={add} style={{ display: "contents" }}>{children(<>
    <div className="field"><label htmlFor="hn">Name</label><input id="hn" maxLength={60} autoComplete="off" autoCapitalize="words" value={name} onChange={e => { setName(e.target.value); setWrong(w => ({ ...w, name: "" })); }} aria-invalid={!!wrong.name || undefined} aria-describedby="hn-e" /><p className="error" id="hn-e" role="alert">{wrong.name}</p></div>
    <PhoneField id="hp" label="Mobile number" value={phone} set={v => { setPhone(v); setWrong(w => ({ ...w, phone: "" })); }} wrong={wrong.phone} />
    <div className="can"><p><b>They can</b> see every gift and amount, and add cash gifts.</p><p><b>They can't</b> change your UPI ID, add people or download the list.</p></div></>,
    <button className="btn btn-primary">Add to your list</button>)}</form>;
}

export function RemovePerson({ person, open, onClose }: { person: Person | null; open: boolean; onClose(): void }) {
  const n = useGifts(s => s.gifts.filter(g => g.by === person?.name).length), { people, put } = usePeople();
  if (!person) return null; const p = person.name;
  return (
    <Sheet open={open} onClose={onClose} title={`Remove ${p}?`}>
      <p className="lead">{p} won't be able to open your list any more.{n ? ` The ${n === 1 ? "gift" : plural(n)} ${p} added ${n === 1 ? "stays" : "stay"}.` : ""}</p>
      <div className="acts"><button className="btn btn-primary" onClick={() => { const before = people; put({ people: people.filter(x => x.phone !== person.phone) }); onClose(); toast(`${p} is removed.`, { action: { label: "Undo", onClick: () => put({ people: before }) } }); }}>Remove</button><button className="btn btn-secondary" onClick={onClose}>Keep</button></div>
    </Sheet>
  );
}
