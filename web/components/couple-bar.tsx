"use client";
import Link from "next/link";
import { guestLink } from "@/lib/couple";
import { current, signOut, useCouple, useSession } from "@/lib/stores";

type At = "list" | "people" | "poster";
/** The line across the top on computers. */
export function CoupleBar({ at, onList, onPeople }: { at: At; onList?(): void; onPeople?(): void }) {
  const couple = current(useCouple()), helper = useSession(s => s.role === "helper"), here = (k: At) => (at === k ? { "aria-current": "page" as const } : {});
  const stay = (f?: () => void) => (f ? { onClick: (e: React.MouseEvent) => { e.preventDefault(); f(); } } : {});
  return (
    <nav className="couple-bar" aria-label="Your envelope"><b lang="hi">शुभ लिफ़ाफ़ा</b>
      <Link href="/ledger" {...here("list")} {...stay(onList)}>Shagun list</Link>{helper ? <button type="button" onClick={signOut}>Sign out</button> : <><Link href="/ledger#h3" {...here("people")} {...stay(onPeople)}>People and Excel</Link>
      <Link href="/poster-maker" {...here("poster")}>Poster</Link><a href={guestLink(couple)} target="_blank" rel="noopener">What guests see</a></>}</nav>
  );
}
