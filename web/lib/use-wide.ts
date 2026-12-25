import { useSyncExternalStore } from "react";

/** True on laptops and big tablets, where the couple's pages have room for everything side by side. */
export function useWide(query = "(min-width: 900px)") {
  return useSyncExternalStore(
    f => { const m = matchMedia(query); m.addEventListener("change", f); return () => m.removeEventListener("change", f); },
    () => matchMedia(query).matches, () => false);
}
