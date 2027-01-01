"use client";
import { useState } from "react";
import { Sheet } from "@/components/sheet";
import { plural } from "@/lib/gifts";
import { deleteEnvelope, signOut, useGifts } from "@/lib/stores";

/** Deleting the envelope for good. It can't be undone, so they type a word first. */
export function DeleteEnvelope({ open, onClose, onExcel }: { open: boolean; onClose(): void; onExcel(): void }) {
  const n = useGifts(s => s.gifts.length), [word, setWord] = useState(""), [wrong, setWrong] = useState(""), [at, setAt] = useState<"ask" | "busy" | "gone">("ask");
  const close = () => { if (at === "busy") return; if (at === "gone") { signOut(); return; } setWord(""); setWrong(""); onClose(); };
  async function go(e: React.FormEvent) {
    e.preventDefault(); if (at !== "ask") return;
    if (word.trim().toLowerCase() !== "delete") { setWrong("Type the word delete."); document.getElementById("del")?.focus(); return; }
    setAt("busy"); setWrong(""); if (await deleteEnvelope()) setAt("gone"); else { setAt("ask"); setWrong("It isn't fully deleted yet. Check your internet, then tap the button again."); }
  }
  if (at === "gone") return <Sheet open={open} onClose={close} title="Your envelope is deleted"><p className="lead">The gifts and the people you added are gone too. Take your posters down.</p><div className="acts"><button className="btn btn-primary" onClick={close}>Close</button></div></Sheet>;
  return (
    <Sheet open={open} onClose={close} title="Delete your envelope?">
      <form noValidate onSubmit={go} className="wipe">
        <p className="lead">{n ? `This deletes the envelope and ${n === 1 ? "its one gift" : `all ${plural(n)}`}, with every name and blessing.` : "This deletes the envelope and everyone you added."} <b>You can't undo it.</b></p>
        <p className="lead">Posters you have printed will stop saving gifts.</p>
        {n > 0 && <button type="button" className="btn btn-text btn-small" onClick={onExcel} disabled={at === "busy"}>Download the list first</button>}
        <div className="field"><label htmlFor="del">Type delete to confirm</label><input id="del" value={word} maxLength={12} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" onChange={e => { setWord(e.target.value); setWrong(""); }} aria-invalid={!!wrong || undefined} aria-describedby="del-e" /><p className="error" id="del-e" role="alert">{wrong}</p></div>
        <div className="acts"><button className="btn btn-primary" disabled={at === "busy"}>{at === "busy" ? "Deleting" : "Delete envelope"}</button><button type="button" className="btn btn-secondary" onClick={close} disabled={at === "busy"}>Keep it</button></div>
      </form>
    </Sheet>
  );
}
