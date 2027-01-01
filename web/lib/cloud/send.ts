/* The guest's two questions to the server: "here is my gift" and "how close is the goal?" They need no account and can read nothing else. */
import { CONFIG, DOCS, REST } from "./config";

export type Sent = { id: string; name: string; total: number; bless: string };
/** The server said no, so trying again won't help. */
export class Refused extends Error {}

export async function sendGift(envelope: string, g: Sent) {
  const text = (v: string) => ({ stringValue: v });
  const r = await fetch(`${REST}:commit?key=${CONFIG.apiKey}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(15000), keepalive: true,
    body: JSON.stringify({ writes: [{
      update: { name: `${DOCS}/envelopes/${envelope}/gifts/${g.id}`, fields: { from: text(g.name), amt: { integerValue: String(g.total) }, how: text("upi"), bless: text(g.bless), bank: { nullValue: null } } },
      updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }],
    }] }),
  });
  if (r.ok) return;
  if (r.status === 400 || r.status === 403 || r.status === 404) throw new Refused(String(r.status));
  throw new Error(String(r.status)); // busy or down: worth another try
}
/** How close the goal is, in %, or "gone" when the couple have deleted their envelope. */
export async function goalAt(envelope: string): Promise<number | "gone" | null> {
  try {
    const r = await fetch(`${REST}/open/${envelope}?key=${CONFIG.apiKey}`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) return null;
    const f = (await r.json()).fields; return f?.gone?.booleanValue ? "gone" : Number(f?.pct?.integerValue ?? 0);
  } catch { return null; }
}
