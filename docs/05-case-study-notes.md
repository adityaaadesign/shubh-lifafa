# 05 · Case-study notes

Material for the portfolio case study. The owner will sort and cut later; keep everything here.

## Converting envelope givers to the QR (2026-12-16)
The product only proves itself if guests who would hand over a cash envelope (or a boxed mixer) choose to scan instead. "No envelope? Scan here" only catches leftovers, so the scan has to beat the envelope at what guests care about: being remembered and being seen giving. Owner kept all seven ideas; to be sorted later.

1. **Your name never gets lost.** Envelopes are opened late at night by a relative with a notebook, and many have no name. Poster line: "Envelopes get mixed up. Your blessing won't." Every scan arrives with name and wish.
2. **Money with a meaning.** Cash in an envelope disappears. A scan goes "toward their first home" or "toward Kerala": the reel's point, future over mixers.
3. **Keep the stage handover.** People want the photo of handing over something. Empty Gulabi lifafas with a ₹1 coin sit at the QR stand: scan, pay, then hand over a sealed "digital shagun" envelope on stage. The ritual stays; the cash goes online.
4. **QR where envelopes already go.** Put the stand at the shagun table, beside the relative with the register. That relative becomes the advocate: "Scan here, it's recorded automatically."
5. **Thank them on the spot.** After sealing, the guest sees a thank-you from the couple (photo or short recorded line). Nobody gets thanked for an envelope.
6. **Catch gift-givers before the wedding, with no link.** Invite line: "Your presence is our present. If you wish to bless us, there's a shagun QR at the venue." No ask, no link, no begging.
7. **Measure it.** The couple logs physical envelopes in the same ledger, so the case study can state the digital share of all shagun (e.g. "62% came digitally").

## Story beats so far
- Origin: the "stop gifting mixers" reel (docs/00).
- Pivot 1: shagun-first over registry (docs/01–02).
- Pivot 2: WhatsApp link felt like begging → QR only at the venue (docs/04 round 4).
- No-pressure design: ₹1 coin tradition, amounts private, ₹101 as welcome as ₹1,101 (docs/04 rounds 3–5).

## Key point: cash and UPI in one ledger (2026-12-24, owner marked as important)
- **What we saw:** at an Indian wedding a family member sits with a register and writes who gave how much. Families keep it so they can give back fittingly at the other family's wedding.
- **The tension:** the product exists to move shagun from envelopes to UPI, so should it accept cash at all? The owner first questioned this.
- **The decision:** guide people to the QR first, but never pretend cash is gone. The same family member adds the cash gift to the ledger, and every entry is marked **Cash** or **UPI**.
- **Why it matters:** the family gets one complete record instead of a notebook plus an app; guests without UPI are still remembered by name; and it gives us the north-star number, the share of shagun given digitally vs in envelopes.
- **Design lesson:** digitise the register, not only the payment.

## Key point: why we did not add a payment gateway (2026-12-24, owner asked for this)
Guests pay the couple's own UPI ID directly. We never touch the money.

**Reasons**
1. **Trust.** At a wedding the money should go to the couple, not through an app nobody has heard of. "It goes straight to them" is easy for an elder to accept.
2. **The full shagun arrives.** A gateway usually takes a cut. ₹501 should reach the couple as ₹501.
3. **No holding other people's money.** Collecting and passing on funds brings in RBI Payment Aggregator rules (own licence or a licensed partner), plus refunds, disputes and settlement delays. Too much for a v1.
4. **Less setup.** The couple enters a UPI ID instead of going through merchant onboarding.
5. **Familiar for guests.** They finish in the UPI app they already use. No card form, no login.

**What it costs us (say this openly)**
- We can't see whether a payment succeeded. So the last screen says "sealed", never "paid", and the couple checks UPI entries against their bank.
- No cards or international payments, so NRI guests are not served in v1.
- iPhone has no system UPI app picker, so it needs a fallback.
- No cut of payments means revenue has to come from somewhere else.

**When we'd revisit:** if NRI guests or automatic confirmation turn out to matter in the pilot, through a licensed partner.

*Before publishing: check the current RBI rules and gateway fees and cite them. Points 2 and 3 rest on our research notes (docs/01), not a legal review.*

## How it could earn (2026-12-24, ideas for "how do you make money?"; nothing priced; owner likes 1, 2 and 3)
**Rule:** the shagun is never touched. We charge for things around it, and never the guest.

**Always free:** setup, QR, guest flow, basic posters, own-poster upload, full ledger, trusted person, Excel export.

1. **Printed kit, delivered:** standee, table card, ₹1-coin envelopes. Weddings already pay for print.
2. **Premium pack, one payment per wedding:** designer poster sets, matching sets for several functions, regional-language designs.
3. **Blessings book (owner's version):** a real book at the venue where guests handwrite blessings or marriage advice for the couple. 2–4 books depending on the size of the wedding. Sold before the wedding, alongside the printed kit. Placed beside the QR. No amounts in it. (Replaces the earlier idea of printing the digital blessings after the wedding; that could be an extra later.)
4. **Planners, venues, card printers:** they pay per wedding or yearly to offer it under their name. Also solves discovery; needs sales effort.
5. **Goal partners (later):** e.g. a travel company pays us if the couple books through us. Only if the couple asks for offers.
6. **NRI card gifts (later):** via a licensed gateway, with the fee shown.

**Never:** a cut of UPI shagun, ads in the guest flow, selling guest data, locking the couple's own records behind payment.

**Honest limits:** each couple marries once, so there is no subscription; income depends on reaching new weddings. The upside is that every wedding shows the product to hundreds of guests. Test willingness to pay in the pilot.

## The hero we did not choose: Break the seal (2026-12-25)
- **What it was:** the whole screen is a sealed envelope. Press the wax seal, it cracks, and the headline rises out on a card. Pictures: `docs/case-study/hero-1-sealed.png`, `hero-1-open.png`. Working version: `design/screens/hero-wild.html?h=1`.
- **Why not (owner's reason):** the pattern was repetitive in the bottom half of the hero.
- **What we chose:** Living water, `docs/case-study/hero-4-water.png`.
