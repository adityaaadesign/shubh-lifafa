# 03 · Flow & screens

## End-to-end flow
```
COUPLE                         GUEST                          COUPLE
──────                         ─────                          ──────
Sign up (phone OTP)
   ↓
Add names, date, UPI ID
   ↓
Add dreams (optional)
   ↓
Share link / QR  ──────────→  Opens link (no app)
                                 ↓
                              Taps "Give shagun"
                                 ↓
                              Picks ₹501 → "Kyoto" dream
                                 ↓
                              Writes blessing
                                 ↓
                              Pays in UPI app ──₹──→  Money lands in their bank
                                 ↓                      ↓
                              "Blessing sent 🪔"      Entry appears in ledger
                                                        ↓
                                                     Ticks "received"
                                                        ↓
                                                     Sends thank-you
                                                        ↓
                                                     Shares dream photos later
```

Rules: money goes guest → couple's UPI (we never touch it) · guests see names + blessings, never amounts · couple & parents see everything.

## Detailed steps
**1. Couple setup (~3 min):** phone OTP → names, date, city, cover photo → UPI ID (verified with ₹1 self-test) → optional 1–3 dreams (photo + rough amount) → optional invite parents → get link, WhatsApp message, printable QR.

**2. Share:** WhatsApp, invite card, QR on the envelope table.

**3. Guest (< 20 s, no login):** open link → "Give shagun" → amount (₹101 / ₹501 / ₹1,100 / ₹2,100 / custom) → "For the couple" (default) or a dream → blessing + name ("From the Sharma family") → UPI app opens prefilled → return to envelope-sealing moment.

**4. Visibility:** blessings wall shows names + blessings, never amounts · dream progress as a mood · couple/parents see all.

**5. Dashboard:** ledger (who, how much, which dream, blessing) · confirm received · add physical envelope · export PDF/Excel.

**6. Thank-you loop:** thank individually or all (one tap → WhatsApp) · post dream update with photos.

## v1 screens
| # | Screen | For |
|---|---|---|
| 1 | Landing page | Couples |
| 2 | Setup (4 steps) | Couple |
| 3 | Couple's public page | Guests |
| 4 | Give-shagun sheet (amount → dream → blessing) | Guests |
| 5 | Sealed-envelope success | Guests |
| 6 | Blessings wall | Everyone |
| 7 | Dashboard + ledger | Couple, parents |
| 8 | Thank-you + dream update | Couple → guests |
| 9 | Printable QR card | Venue |
