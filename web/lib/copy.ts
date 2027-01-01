/** Copies text. Browsers inside other apps often refuse the modern way, so the old way is tried too. Says whether it worked. */
export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the old way */ }
  const was = document.activeElement as HTMLElement | null, t = document.createElement("textarea");
  t.value = text; t.readOnly = true; t.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  (was?.closest("[role=dialog]") ?? document.querySelector("[role=dialog]") ?? document.body).append(t); // an open sheet keeps the cursor inside itself
  try { t.focus({ preventScroll: true }); t.setSelectionRange(0, text.length); return document.execCommand("copy"); } catch { return false; }
  finally { t.remove(); was?.focus?.({ preventScroll: true }); }
}
