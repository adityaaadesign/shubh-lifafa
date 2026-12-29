# 06 · Case study facts and rules

The case study (`design/case-study/index.html`) is written only from this table. Rules: `case-study-kit/1-case-study-writing/01-rules-on-one-page.md`. Finished example: mayureshbhosale.xyz/work/superwallet.

## The story, from headings alone
1. A first home instead of a third mixer
2. It started with a reel about too many mixers
3. A guest scans the poster, pays by UPI and seals the envelope
4. The couple makes one envelope and keeps one list
5. I put the QR on a venue poster, so nobody is asked for money
6. Guests can't see each other's amounts, and their buttons stop at ₹1,000
7. My single pay button opened WhatsApp on an iPhone, so the app logos came back
8. I put cash in the same list, so the couple gets one record
9. Three smaller choices (never touching the money, the phone as envelope, Google sign-in)
10. What I learned
11. It isn't proven until a wedding uses it

## Facts
| Decision | What the design really does | The problem it solves | What it cost | Source |
|---|---|---|---|---|
| QR on a venue poster | The poster is the guests' only way in | A link in the invite reads as "pay us" | Every gift depends on the QR scanning | docs/04 round 4 |
| Dark QR on a lotus leaf | 56 of 72 simulated photos read; plain black on white 57; pale on green 0 | A QR that blends in may not scan | The pale one looked better | docs/04 poster maker v0.2 |
| Amounts hidden, ₹2,100 button and guest list removed | ₹100, ₹500, ₹1,000, other amount, ₹1 coin; none picked in advance | Small gifts can feel judged | Not recorded | docs/04 rounds 3 to 5, guest page |
| App logos on iPhone | Four logos, a UPI ID to copy, Show QR; Android keeps one button | The single button opened WhatsApp on an iPhone | More to look at | docs/04 first phone test |
| Cash and UPI in one list | Every gift is marked; UPI starts as "to check" | We can't see the bank; half a list is no use | The couple checks by hand | docs/04 ledger, docs/05 |
| Google sign-in for the couple | One button, last in setup; partner and helpers are added by Google email; guests never sign in | A texted code costs money and one more screen; the first test version never sent one | Everyone on the couple's side needs a Google account | docs/04 Google sign-in |

Gateway sum: 2% of ₹501 is ₹10.02, plus 18% GST is ₹11.82, so about ₹12 (Razorpay pricing, checked December 2026).

## Not proven, so the page says so or leaves it out
- Payment on an iPhone: the owner checked it on their own iPhone and it works (told 2026-12-30). Tapping an app logo opened the app. One phone; which UPI app is not noted.
- No real wedding has used it. Gifts reach the couple's list and helpers can sign in, tried only with test envelopes. Live since 2026-12-26.
- Nobody was asked how the link, the guest list or the ₹2,100 button felt. The page gives that as the designer's own view.
- The owner showed it to 3 or 4 people, who liked it (2026-12-26). Not on the page: we need what each person did or said first.
- The QR numbers are simulated photos, not real phones.
- Nameless envelopes, and grandparents finding the steps familiar, come from general knowledge of the custom, not from interviews.

## Left out of the page (kept in `design/case-study/v0-1.html`)
Sealing motion as stills (the film shows it), goal lotus, setup, poster maker, trusted person, landing heroes, how it could earn.

## The film, v4, now on the page (50.2 s, `design/film/story.*`)
- **Order:** gifts pile up (4 air fryers, 2 mixers), the couple want a first home, shagun by UPI straight to them, the poster at the wedding, the guest's side, the couple's side.
- **Sound:** Laura (ElevenLabs, free plan: **the elevenlabs.io credit must stay on the page, no commercial use**), plus the original code-made whooshes, hits and plucked string. `sound-classic.py`, `mix-laura.py`. No kalimba any more, so no Kevin MacLeod credit.
- **Files:** `film/film-v6.mp4` (with sound; the calmer 54-second cut, 2026-12-26; earlier: `film/film-v5.mp4`, `film/film-captions.mp4`, `film/film-laura.mp4`), `film/film-loop-v6.mp4` (silent), `film/poster-v5.jpg`.
- The voice says every gift lands in the list. The new version does it (checked against the real backend, 2026-12-26); live since that day.

## Older film, v3, no longer on the page (49.5 s, `design/film/tour.*`)
The owner rejected v2 (`reel.*`): it showed mistakes and rejected ideas. **The film shows only what the app is and how it works, for the couple and the guest. Never mistakes, tests or rejected versions; those belong lower on the page.**
- **Order:** envelope, couple makes it, poster at the wedding, guest scans, amount and blessing, pay, seal, the couple's list, end title.
- **Screens are the real app.** `node clips.mjs` films it picture by picture (couple pages from `site/`). Only change: the guest's goal is set to 30%, to match the couple's list.
- **A gift reaching the list is the intended experience.** The test version has no server.
- **Envelope faults fixed:** flap folds slowly and bends; plain inside, so the gold circle isn't doubled; no slip peeking out.
- **How:** `node render-tour.mjs`, or `node render-tour.mjs part 15 19` to redo those seconds. Needs the preview server and the internet. Recordings (CC0) are listed in `design/film/sounds.md`. **Effects were rejected; the film now has only a low kalimba track** (Kevin MacLeod, CC BY 4.0, `sound-kalimba.py`). Checked by measuring, not by ear.

## Next
- Mark each section Awesome, Boring, Confusing or Don't believe, with a real person.
- Put it on the Framer site.
