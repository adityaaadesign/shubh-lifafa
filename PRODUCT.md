# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
delegated: Next.js (App Router) + TypeScript, styled with CSS custom-property design tokens. Chosen because the product needs app parts (phone-OTP login, couple dashboard, ledger, export) as well as public guest pages, and it is a credible portfolio stack. The design system starts as plain HTML/CSS tokens and a live style-guide page that the app later consumes.

## Users
- **Guests (primary for the first surface):** 100–500 wedding guests of all ages, on their phones, often opening a WhatsApp link or scanning a QR at the venue. Job: give shagun (a cash gift with a blessing) to the couple quickly, privately, and in a way that still feels like the ritual of handing over an envelope.
- **Couple (owner):** sets up a page, optionally shares 1–3 "dreams" (honeymoon, first home), receives shagun, confirms receipt, thanks people.
- **Parents (co-admins):** often run the guest list; control what is visible, keep the family's lena-dena (who gave what) record. Many are 50+ and less app-fluent.

## Product Purpose
Replace duplicate wedding gifts ("the fourth mixer") with shagun that the couple actually wants, without breaking Indian gifting culture. Guests send shagun by UPI with a blessing, optionally toward a dream; the couple gets one private ledger and a thank-you loop. Success: a guest completes giving in under 20 seconds with no login, and families feel it honours the ritual rather than turning a wedding into a fundraiser.

## Positioning
Shagun-first, not registry-first. US-style registries failed in India because the default gift is cash; competitors (Hazlnut, Kiki) are Western registries plus UPI, while Shagunly and moi apps cover only payment or only record-keeping. Shagun combines the envelope ritual, private amounts, optional dreams, and a family ledger in one experience.

## Operating Context
- Guests open the link in WhatsApp's in-app browser or a phone browser, often at or just before the wedding, sometimes in a noisy venue.
- Payment happens in the guest's own UPI app (GPay, PhonePe, Paytm) via a `upi://pay` deep link, then they return.
- Physical shagun envelopes (lifafa) are still handed over at the venue; the couple logs these manually.
- Families keep a lena-dena record to reciprocate at future weddings.

## Capabilities and Constraints
- **We never hold money.** v1 pays the couple's UPI ID directly; the product only records. No payment gateway, no RBI licence in v1.
- **Amounts are private:** other guests see who blessed and their blessing, never how much. Only couple and parents see amounts.
- Guest flow: no account, no app install, under 20 seconds.
- Preset amounts follow shagun custom (ending in 1): ₹101, ₹501, ₹1,100, ₹2,100, plus custom.
- Dreams are optional and shown as invitation, never as a fundraising target.
- Terminology: "shagun", "blessing", "dream", "ledger"; never "payment", "donation", "crowdfund" in guest-facing copy.
- Undecided: whether dreams show by default; whether any progress number is shown to guests; whether parents see the ledger live.
- Out of v1: card/international payments, video blessings, return-gift reminders, regional languages (design must be Devanagari-ready now).

## Brand Commitments
- Working name: **Shagun** (may be renamed before launch).
- Must not feel like: a payments/fintech app; gaudy wedding-card bling (heavy gold, glitter, ornate clip-art); a generic Western registry with Indian names pasted in; cold or minimal.

## Evidence on Hand
- Research and competitor analysis: `docs/01-research.md`. Brief: `docs/02-product-brief.md`. Flow and screens: `docs/03-flow.md`. Origin: `docs/00-reel-transcript.md`.
- No real couples, testimonials, photos, logos, or usage numbers yet. Any demo couples, blessings, or amounts must be labelled sample data; never invent customer counts, press, or pricing.

## Product Principles
1. Ritual over transaction: giving should feel like handing over a lifafa, not checking out.
2. Generosity is private: never expose amounts or invite comparison.
3. Elders welcome: everything must work for a 60-year-old parent on a mid-range Android phone.
4. Twenty seconds for a guest: nothing that isn't needed.
5. Joy, not begging: dreams are an invitation, never a target.

## Accessibility & Inclusion
- WCAG 2.2 AA minimum; larger base text and 48px touch targets for older users.
- Devanagari-ready typography from day one (Hindi copy planned).
- Works on mid-range Android in WhatsApp's in-app browser, on slow venue networks.
- Respect reduced-motion for the ceremonial animations.
