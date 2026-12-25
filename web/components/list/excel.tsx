"use client";
import { useState } from "react";
import { Private } from "@/components/bits";
import { day } from "@/lib/couple";
import { ShagunXlsx } from "@/lib/engines/ledger-xlsx";
import { plural, who } from "@/lib/gifts";
import { rupees } from "@/lib/money";
import { current, useCouple, useGifts } from "@/lib/stores";

/** The whole list as a real Excel file, made on this device. Nothing is uploaded. */
export function Excel({ hide, children }: { hide: boolean; children(body: React.ReactNode, button: React.ReactNode, note: React.ReactNode): React.ReactNode }) {
  const gifts = useGifts(s => s.gifts), c = current(useCouple()), [saved, setSaved] = useState<{ file: string; gifts: unknown } | null>(null), check = gifts.filter(g => g.bank === null).length;
  function download() {
    const file = `${c.one}-${c.two}-shagun.xlsx`.replace(/[\\/:*?"<>|\s]+/g, "-"), today = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());
    const goal = c.goal && { name: c.goal.title.charAt(0).toLowerCase() + c.goal.title.slice(1), amount: c.goal.amount };
    const url = URL.createObjectURL(new Blob([ShagunXlsx.build(gifts, { names: `${c.one} & ${c.two}`, date: day(c.date), goal, today })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: file }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000); setSaved({ file, gifts });
  }
  const none = !gifts.length;
  return children(none ? <p className="lead">There are no gifts to download yet. Come back after the first one.</p> : <>
    <div className="peek" aria-hidden="true"><table><thead><tr><th>From</th><th>Amount</th><th>How</th></tr></thead><tbody>{gifts.slice(0, 5).map(g => <tr key={g.id}><td>{who(g)}</td><td>{hide ? "₹••••" : rupees(g.amt)}</td><td>{g.how === "cash" ? "Cash" : "UPI"}</td></tr>)}</tbody></table></div>
    <div className="grp"><p className="lead">{plural(gifts.length)}, with names, amounts and blessings. A second sheet adds up the totals.</p>
      {check > 0 && <p className="lead">{plural(check)} still to check with your bank. {check === 1 ? "It's" : "They're"} marked in the file.</p>}
      <Private>The file shows every amount. Anyone you send it to can read them.</Private></div></>,
    none ? null : <button className="btn btn-primary" onClick={download}>Download</button>,
    <p className="under quiet" role="status">{saved?.gifts === gifts ? `Saved as ${saved.file}` : ""}</p>);
}
