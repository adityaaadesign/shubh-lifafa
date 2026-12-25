import { preload } from "react-dom";
import { Guest } from "@/components/guest/guest";

export default function GuestPage() {
  for (const p of ["p-pocket", "p-flap", "g-seal"]) preload(`/art/looks/${p}.webp`, { as: "image", fetchPriority: "high" });
  return (
    <>
      <Guest />
      <noscript><p className="noscript">This page needs JavaScript. Turn it on in your browser, or give your shagun at the shagun table.</p></noscript>
    </>
  );
}
