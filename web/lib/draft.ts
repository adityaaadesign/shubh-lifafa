/** Names typed on the first page go into the envelope's draft, unless one is already made on this device. Kept apart from stores.ts so the first page stays light. */
export function startDraft(one: string, two: string) {
  try {
    if (localStorage.getItem("lifafa:in")) return; let d: { done?: boolean } = {}; try { d = JSON.parse(localStorage.getItem("lifafa:couple")!) ?? {}; } catch { /* nothing there yet */ }
    if (!d.done) localStorage.setItem("lifafa:couple", JSON.stringify({ ...d, one, two }));
  } catch { /* private mode: they type the names again */ }
}
