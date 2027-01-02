# Design decisions log

One line of reasoning per decision. This feeds the portfolio case study.

## 2026-12-16: Visual direction "Lifafa garden" (design system v0.1)

| Decision | Why |
|---|---|
| Ground the look in real shagun envelopes (owner's inspo in `design/inspo/`) instead of the 6 abstract directions | Guests already know this object, so the product feels familiar to elders on first sight |
| Bottle green `#173D2D` as the brand colour, not maroon or red | Every inspo envelope used it, and it avoids the maroon-and-gold wedding-card cliché |
| Gold only as line art and hairlines, never as fills | Big gold areas read as "gaudy bling" (one of the owner's four no-gos) |
| Khadi card for anything the guest reads or types on | Text needs a calm, high-contrast surface (ink on khadi is 13.7:1) |
| Sindoor `#7C1F26` reserved for the wax seal and focus ring | A single warm accent marks "this is yours" |
| Mehrab (cusped arch) as the one signature shape | Taken from the inspo flaps; used once per screen so it stays special |
| Lotus leaf drawn as a lily pad at an angle | The first, round version read as a wheel or chakra at small sizes |
| Rozha One + Tiro Devanagari Hindi + Mukta | All three cover Devanagari, so Hindi blessings never fall back to a system font. Each family has one job |
| 17px base, 48px+ targets, 14px floor | Elders reading at arm's length on mid-range Android |
| Control borders in gold-600 `#9A7628` | The first border colour was 1.4:1. Controls need 3:1 to be findable |

## Guest flow

| Decision | Why |
|---|---|
| The envelope is the interface: arrive, open, fill, seal, sent | Turns a transaction into the ritual the reel was about |
| Couple's names are the largest text; our wordmark stays small | It is their day and their link |
| Preset amounts ₹101 / ₹501 / ₹1,100 / ₹2,100 | The shubh amounts families already give, ending in 1 |
| CTA "Bless with ₹1,100", not "Pay" | Names the act and the amount, so the UPI app holds no surprise |
| "Did it go through?" screen after UPI | A plain UPI deep link can't confirm payment (we never hold money). Asking honestly beats a fake success tick |
| Escape hatches: "try again" and "scan a QR" | UPI app handoffs fail often on cheap phones |
| Guest's own initials on the closing wax seal | Makes the blessing feel personally signed |
| Sent screen shows the guest's wall entry with no amount | Proves the privacy promise instead of just stating it |
| Dream picker left off the guest card for now | The screen is already full. Revisit: it could go on the sent screen or the arrival screen |

## Motion (for Rive)
One artboard and one state machine: idle-sealed → opening → open → sealing → sent. Inputs: `open`, `seal`, and text runs for the initials. Target under 60 KB. Reduced motion: 200ms cross-fades. Full timings are in `design/system/index.html`.

## Open questions
- Where do dreams appear in the guest flow?
- Hindi UI toggle: auto-detect from the browser, or a visible switch?
- Haptics on seal: does the WhatsApp in-app browser allow `navigator.vibrate`?

## 2026-12-16: Round 2, three options (owner: "A feels generic; illustrations are bad; amount and name fonts are bad")
Same five-step flow in each; colour, type, imagery and controls change. Overview: `design/screens/index.html`.

| Option | Palette | Type | UI idea |
|---|---|---|---|
| A. Lifafa garden (kept) | bottle green, gold line, khadi, sindoor | Rozha One, Tiro, Mukta | Card rises from the envelope pocket; 2×2 amount chips |
| B. Haveli | sindoor red, forest green, gold, ivory | Cormorant Garamond, Kalam (handwriting), Martel Sans | The screen is the envelope; one big amount with shubh quick picks; name as a handwritten signature; blessing on lined paper |
| C. Gulabi | sage, rose, ivory, sage-deep | Bodoni Moda (names), Noto Serif Devanagari, Baloo 2 (controls and amounts) | Arches window; amounts in arch tiles; one-tap blessing picks; each blessing gets an arch on the wall |

Decisions inside the round:
- Imagery is real art cropped from the inspo (`design/assets/inspo-crops/`). **These are placeholders only**: they're other studios' designs, so they must be replaced with original, commissioned or generated art before launch. A crop that included a monogram and one that included a brand logo were dropped.
- Cormorant's old-style figures made ₹1,100 read as "₹I,IOO", so B forces lining numerals.
- Bodoni's small comma made ₹1,100 read as "₹1.100", so C sets amounts in Baloo 2 and keeps Bodoni for names. Rule: **amounts always use a UI face with clear figures.**
- B and C both have a plain "Open" button as well as the tappable envelope, for elders who won't think to tap a seal.
- C's one-tap blessing picks cut typing for elders. Worth borrowing into whichever option wins.

## 2026-12-16: Round 3, A and C kept; B dropped
Owner feedback: the flow "feels like begging"; guests who give ₹101 may feel judged; there's no way to see who has blessed; the couple's initials on the seal feel odd.

| Change | Why |
|---|---|
| "Whatever you give is a blessing." under the couple's name | Says out loud that small amounts are welcome |
| Sample state shows ₹101 selected, button "Bless with ₹101" | The design is tested on the smallest gift, not the biggest |
| Privacy note with a lock, placed right under the amounts | The reassurance sits where the worry happens, not in fine print under the button |
| "Show my name to other guests" checkbox | Lets anyone give quietly; they show as "A guest" |
| New screen 1b, "Who has blessed": names, relation, blessing, time; never amounts; no ranking | Social proof without comparison. ₹101 and ₹11,000 look identical |
| "Blessed by Dadi & Dadu, the Sharma family… and 125 others" on the arrival screen | Familiar names make it feel like family, not a payment page |
| Initials removed from all wax seals; A uses a gold lotus, C a rose blossom | Initials felt odd to the owner; a motif reads as ritual, not branding |
| A: amount chips and fields moved from Rozha One to Mukta | Owner found the display font on controls bad; display type stays for names and शगुन |

## 2026-12-16: Round 4, the venue-QR pivot (owner decision)
- **No WhatsApp link.** Sending a shagun link in the invite reads as "pay us". Instead, the link lives only in a **QR on posters at the venue**: the entry gate and beside the couple on stage (couple's photo + QR + a soft line such as "Shagun, the easy way" / "Want to bless with shagun? Scan here"). Guests who want to give, scan. Nobody is asked.
- **Gulabi (C) is the direction.** Lifafa garden (A) is retired as an option. C felt too minimal; richness should come from Rive motion and real illustration, not more UI.
- **Public "blessed by" list removed.** At the venue it adds nothing and invites comparison. Replaced by a **goal** ("toward their dream"), shown to guests as a percentage only, never rupee totals.
- **Presets drop the high end.** ₹101 / ₹501 / ₹1,101 (+ any amount). ₹2,100 read as pressure.
- **"Did it go through?" screen**: a plain UPI deep link can't confirm payment. Proposed: drop the screen; after returning from the UPI app the guest lands straight on "Seal your envelope" with a small "UPI didn't open? Try again / copy UPI ID" link. Goal % then counts guest-sealed shagun, reconciled by the couple against their bank. (Pending owner OK.)
- **Amount picker reworked**: four options in `design/screens/amount-options.html` (pick a lifafa · write on the envelope with a keypad · round amount + the ₹1 coin · toward their dream). Awaiting pick.
- **Moving off static HTML** for the prototype: a Vite web app with the Rive web runtime, so Rive state machines drive the real flow. Rive editor still has no file open.
- **Amount picker shortlist (round 4b):** owner picked "round amount + the ₹1 coin" (option 3) from the first four. Four new directions built around the coin in `design/screens/amount-options-2.html`: the coin is the seal (₹1 coin fixed on the lifafa, as real shagun envelopes have), the thali (katoris on a brass plate, coin on the rim), say it as a sentence (EN/हिंदी blessing with the amount as a word), count it up (−/+ in ₹100 steps from ₹100). Awaiting pick.

## 2026-12-16: Round 5, picker locked, UPI return, QR, conversion
- **Amount picker locked:** round amounts ₹100 / ₹500 / ₹1,000 + "Type another amount" + the ₹1 coin (on by default, tap to remove). From amount-options-2.html, "Shortlisted".
- **No "Did it go through?" screen.** Returning from the UPI app lands on "Seal your envelope", with a small "UPI didn't open? Try again" link. We trust the guest; the couple reconciles in the dashboard.
- **Themed QR, generated by us.** Poster QR points to the couple's Shagun page (not straight to UPI, which would skip the goal and blessing). Built in-product with qr-code-styling (open-source JS, MIT): couples choose from a few Gulabi presets (dot shape, corners, colours, centre motif). Rules: dark-on-light, strong contrast, quiet zone, error correction H when a motif sits in the middle, test-scan every preset. Static QR only; no third-party "dynamic QR" redirects that can expire or paywall.
- **The real goal is conversion:** move envelope givers (and boxed-gift givers) to the QR. Success metric = digital share of all shagun, measured by the couple logging physical envelopes in the same ledger.

## 2026-12-16: Rive, first pass
- File: "A envolope that opens and takes a amount" (owner's Rive file). Owner's example artboard "Envelope" left untouched; new artboard **"Shagun Gulabi"** (360×760, phone size).
- Built: arches band with blossoms, sage lifafa with blush ogee flap and gold edge, ivory arch-topped card ("Shagun / for Ananya & Rohan"), the **₹1 coin as the seal**, shadow, screen and "Shagun sent" text.
- Animations: Idle (2 s float loop) → Open (1.2 s: flap folds, open flap flips up, card rises) → Seal and Send (2.5 s: card sinks, flap closes, coin presses on with a spring, envelope dips then flies up and away, "Shagun sent" fades in).
- State machine "Shagun SM" with view model "Shagun": triggers `open` and `seal`, string `amount` (unused yet). Tap envelope fires open; tap card fires seal (demo). On the site, the page fires `seal` after the guest returns from UPI.
- Gaps: default Rive font (no Bodoni/Devanagari yet; needs TTF uploads), the amount picker stays HTML around the Rive canvas.
- **QR direction changed:** owner wants AI-art QR codes (Stable Diffusion + ControlNet "QR Code Monster"), not styled-dot QRs. Tools: QRBTF, Hovercode AI QR, QR Diffusion, Hugging Face "QR Code AI Art Generator", Canva "QR Code AI Art" app. Must test-scan every result.

## 2026-12-16: Guest flow v0.3 (guest-flow-v3.html); Rive parked
- Owner rejected the Rive first pass; animation is parked until screens and the design system are done. AI-art QR parked for v2/v3.
- Final guest set: 0 poster (venue) · 1 arrive (envelope, names, dream goal %) · 2 amount (locked ₹1-coin picker) · 3 name + blessing (+ amount summary, "Pay ₹501 by UPI") · 4 pay by UPI (app buttons for iPhone, "UPI didn't open? Try again", copy UPI ID) · 5 seal ("Paid? Seal your envelope", one tap) · 6 sent (thank-you from couple, goal moves, "pick up a lifafa at the shagun table" for the stage handover).
- Couple avatar on the thank-you is a photo, never initials.

## 2026-12-16: Theme locked to Lifafa garden
- After seeing both side by side, owner chose **Lifafa garden** (bottle green, gold line-art lotus/bud/leaf, red wax seal with lotus, khadi linen; Rozha One / Tiro Devanagari / Mukta) over Gulabi. Gulabi is retired; its screens stay for the case study.
- All locked decisions carried over in `guest-flow-v4.html`: venue poster (now green + lattice + foil, like the envelope), dream goal %, ₹100/₹500/₹1,000 + ₹1 coin picker in arched tiles, name + blessing, UPI app buttons with inline help, one-tap seal (wax lotus seal; the ₹1 coin goes inside), sent with couple's thank-you photo (no initials) and the lifafa-at-the-table handover.
- Owner calls this v0 and expects many iterations. Next: choose what goes into the design system, then couple screens.

## 2026-12-16: Design system v0 scope + screen fixes
- **v0 includes:** colour, type, spacing/corners/shadows, envelope parts (provisional, art to be redrawn), components (provisional), voice. **Later:** ornaments/illustration (owner may supply art), motion, print/QR (plain QR + one line in v0; AI-art QR in v2/v3).
- **Spacing roles** (tokens.css): inline 8, related 12, group 24, section 32, screen edge 24. Screens use roles, not raw steps.
- **Corners:** paper 4 (envelope, card, poster), control 12 (one radius for buttons, fields, rows; replaces 10/12/14), inner 8 (concentric inside controls), arch (amount tiles), pill (blessing picks). **Shadows:** two only, paper and envelope; every pressable scales to 0.97 (from the emil design-engineering skill).
- **The शगुन lettering (Rozha One) is the signature.** Owner loved it on the amount card; now also on arrive (top), the poster (headline, names drop to italic Tiro beneath) and the design system header.
- Screen fixes: arrive drops the goal card (goal now only on Sent); "Who is it from?" decluttered (no sub line, no summary row; amount lives in the button, "Change amount" link); Sent decluttered (thank-you as plain words, no boxed card).
- Owner feedback logged: seal-screen typeface good but illustration bad (redo later); UPI page to be reimagined → `design/screens/upi-options.html`: A shagun slip + one button, B "someone else pays" QR for elders, C app sheet over the envelope.
- New components moved into components.css: amount tiles, ₹1 coin row, blessing picks, checkbox, privacy note, goal card.

## 2026-12-16: Unslop pass folded into the design system
- Ran unslop-anything (light case, 19/24). Removed: decorative dots on amount tiles, "›" arrows on UPI rows, middle-dot payee line, unmeasured "About 20 seconds", "Sent with love" (now "Sealed with love": we can't see the bank).
- Design system now owns these: UPI app row + payee line moved into components.css (screens no longer style them locally); Voice table gained the two new rows; new **Never** section (dots, glued arrows, middle dots, em dashes, unmeasured claims, unseen success, fake logos, reassurance under every button, tracked caps, gradients/glows/glass). Every new screen is checked against it.

## 2026-12-16: Design system audited against two design-system skills
References: albertzhangz10/design-system-skill (token reference, guidelines, component specs with Rest/Hover/Pressed/Focus/Disabled) and dylantarre/design-system-skills (color-contrast, focus-states, type/spacing/radius/shadow/motion scales, token structure, dark mode).
- **Contrast** measured for 30 real pairs on both card and page. Fixed: placeholder 4.1 → 4.5 (new ink-500 #7E7361); focus ring was sindoor (1.2:1 on green, and identical to the error colour) → green-800 on paper (9.6:1), gold-300 on green (7.0:1).
- **Type** moved to one ratio, minor third ×1.2 from 17: 14, 17, 20, 24, 29, 42, 61 (was 14/16/17/20/24/32/44/60). 16 px labels merged into 17. Line height now falls with size (1.6 / 1.55 / 1.3 / 1.2; Devanagari 1.7 body, 1.4 display). Still rem, so it follows the phone's text size.
- **Spacing/radius/shadow**: removed off-scale values in components (6, 9, 10, 14 px gaps; 6 px and 26 px radii; 12/15/16/18 px font sizes); one --radius-arch; --shadow-none and drop-shadow twins of the two shadows; card/envelope no longer use raw shadows.
- **States** added for every pressable: focus-visible on all (was 3 of 9 components), disabled, field error, hover only on real pointers, press scale off under reduced motion. Picks and checkbox raised to the 48 px floor.
- **Deliberately not adopted**: a success colour (we never see the bank); a 5–7 step shadow scale (two paper shadows are the brand); dark mode and breakpoints (v0 is the guest's phone; revisit for the couple dashboard).

## 2026-12-16: design.md written; design moves to Figma
- `design.md` (repo root) is the token reference: colour (20 primitives, 30 semantic), contrast, type (7 steps, ×1.2), spacing roles, shape, elevation, states, motion, components, voice, never.
- Figma file **Shagun** (personal drafts, vulcan's team), page "Design system": variable collections Primitives / Color / Spacing / Radius with scopes and `var(--…)` code syntax; 15 text styles; 2 effect styles (Shadow/Paper, Shadow/Envelope); component sets Button (7 variants incl. focus, disabled), Amount tile, Blessing pick (English/Hindi), Field (rest, filled, focus, error), Checkbox, Coin row, plus Privacy note, Goal card, Payee line, UPI app row, all bound to variables. A documented frame above them mirrors the HTML style guide.
- From now on screens are designed in Figma through the MCP; the HTML mockups stay for the case study.
- Revised the same day on owner feedback: the Figma page is a design system, not a documentation page. Removed the documentation frame; the page holds only the components. Foundations live in the file's local styles and variables (what the right panel shows with nothing selected): 50 colour styles (named roles + Palette) bound to colour variables, 15 text styles bound to a new Typography collection (font family, style, size, line height: 23 variables), 2 effect styles. The HTML style guide and design.md remain the written documentation.

## 2026-12-16: Guest flow moved into Figma
- Figma page "Guest flow": 0 Poster, 1 Arrive, 2 Amount, 3 From, 4 Pay by UPI, 5 Seal, 6 Sealed (360×760 phones) plus one desktop frame (1280×800).
- Built only from the design system: component instances (Button, Amount tile, Coin row, Field, Checkbox, Blessing pick, Privacy note, Payee line, UPI app row, Goal card), text and colour styles, spacing/radius variables, auto layout throughout. New shared pieces: Status bar, Display/Couple 42 text style, text properties on components, and placeholder art components (envelope, card arch, pocket, petal, lotus, QR).
- **Desktop / iPad decision:** no separate guest layouts. On a big screen the phone column sits centred; the pay step swaps app buttons for a QR with the amount filled in, because UPI apps don't open on a computer. Couple screens will get real desktop layouts.
- Fixes during review: Text button now hugs its label and keeps its underline; screen 4's help links stack; curly quotes on the thank-you; dropped a desktop line that only explained the screen.

## 2026-12-16: Pay by UPI = one button on a sheet over the envelope
- Explored A (shagun slip), B (someone else pays), C (sheet over the envelope); owner picked C, then asked for a more minimal sheet. Four sheet versions made; owner picked **"Just the button"**: ₹501, "to Ananya & Rohan", one **Pay with UPI** button.
- **No per-app buttons.** Tapping hands over to the phone's own UPI app picker (Android). Fewer choices, and we never guess which apps a guest has. Open point: iPhone has no system picker, so it needs a small fallback when we build.
- Two quiet links below: **Copy ID** and **Show QR** (shortened from "Copy UPI ID" and "Someone else pays"; Show QR is what the option does: a QR for a family member's phone).
- New system piece: **Text small** link variant (14 px fine-print type, underlined). It keeps the 48 px tap target because elders use this.

## 2026-12-16: Coin row fixed so it doesn't jump
- Bug: in Figma the On tick box was 14 px wide (the checkmark's own width) and the Off box 24×24, so the text width differed, "zero." wrapped only when off, and the row grew 74 → 96 px on toggle. Fixed to one 24×24 box (radius-paper) in both states; subtitle set to 14 px to match the code, which was already right.
- Screen 2 card gap tightened from space-related (12) to space-inline (8) so Next clears the envelope pocket.

## 2026-12-16: Back to HTML; Figma paused
- The Figma MCP on the free Starter plan allows 20 calls a month, and it ran out. Rather than wait a month, design continues in HTML and the .md files. The Figma file is kept as a frozen snapshot for the case study.
- Ported to `guest-flow-v4.html` (now v0.6): screen 4 is the sheet over the envelope (₹501, to Ananya & Rohan, Pay with UPI, small Copy ID / Show QR links); new 4b Show QR sheet ("Scan to pay ₹501", QR, UPI ID, "They've paid, seal my envelope", Back); desktop/iPad QR fallback frame. The coin row and small text link were already right in code.

## 2026-12-16: iPhone status bar in the mockups
- Replaced the plain "9:41 / 5G" bar with an iOS status bar built to Apple's iPhone 17 / 17 Pro measurements: 54 pt bar, Dynamic Island, 17 pt semibold time in the left ear, signal / Wi-Fi / battery on the right, system black. Apple's own artwork is only in its Figma/Sketch UI kit, so this is a faithful rebuild, not the official file. Phone frames went to 360×783 (iPhone 17 proportions) with 48 px corners. One shared rule in components.css, so all screens and old variants updated together.

## 2026-12-16: One device standard, iPhone 17 / 17 Pro
- The 360 × 760 frame wasn't a real phone. All phone screens are now 402 × 874 pt (iPhone 17 and 17 Pro, 6.3"), the size Apple's status bar spec is written for. Added the home indicator and safe-area tokens (`--safe-top` 62, `--safe-bottom` 34); every button was measured clear of the bottom 34 pt.
- Card, arch and pocket now size from the frame instead of fixed 312 / 360 px, so layouts also hold on 360-wide Android phones, which most Indian guests use. Recorded in design.md under Device frame.

## 2026-12-16: S2 and S3 spaced on one rhythm
- With the taller iPhone 17 frame, both card screens had about 220 px spare and a mix of one-off margins (2, 4, 6, 10, 12, 14 px). Content is now in groups with equal token gaps: S2 header / amount / ₹1 coin / total + privacy / Next at 32 (space-section); S3 heading / name / blessing / pay at 48 (s-7). Inside a group: 8 or 12. The privacy note moved to token padding and radius too.

## 2026-12-16: Guest side v1 frozen
- Owner signed off the guest side as **v1**. Frozen copy, with the design system as it was, in `design/releases/guest-v1/` (open `guest-flow.html`). The working file `design/screens/guest-flow-v4.html` keeps evolving; v1 stays as the reference and for the case study. Known open points carried forward: owner not fully happy with S2/S3, iPhone has no UPI app picker, envelope art is placeholder.

## 2026-12-24: Couple side v1 scope (brainstorm, nothing designed yet)
Agreed with the owner:
- **Short setup.**
- **Poster maker:** several designs to pick from, customisable, plus upload your own poster.
- **Ledger** with every gift marked **Cash** or **UPI**. The family member who receives an envelope records who gave it and how much, as they already do in the paper register. No separate "table mode": it is one small "Add cash gift" entry in the ledger.
- **Trusted person, not a parents' mode.** The couple does the work, or adds someone they trust, who may be a parent.
- **Export.**

Proposed, not yet confirmed by the owner:
- Start with 3 poster designs; layout and QR size stay fixed so every poster scans; on uploads our QR sits on a white patch with a minimum size.
- A trusted person can see the ledger and add cash gifts; only the couple can change the UPI ID or add people.
- UPI entries are what the guest told us (we can't see the bank), so the couple can tick them off against their own bank. Cash entries were counted by hand.
- Cash gifts count toward the goal %.
- **Confirmed by the owner (same day):** the trusted person sees the whole ledger, all amounts included, not only the cash gifts they added.

## 2026-12-24: Couple setup v0.1 drawn (`design/screens/couple-setup.html`, awaiting owner review)
Eight phone screens plus one mistake state and one computer layout: Start, Names and date, UPI ID, Is it yours, Goal, Save, Code, Ready.
- **The envelope is the progress bar.** It starts blank; names and date are written on, the ₹1 coin is stuck on once the UPI ID is checked, and it ends sealed, the same envelope guests open on S1.
- **The UPI ID is checked, not just typed.** A wrong ID sends every gift to a stranger. We can't look up an account, so "Check in my UPI app" opens their app with the ID, they read the account name there, and tell us if it is theirs. To test at build: that the main UPI apps show the name before any payment, including when paying your own ID; on a computer it needs a QR.
- **Sign-up comes last** (mobile number and code, no password), once there is something worth saving. Added by the designer: the couple needs a way back in. Build note: keep the answers when the UPI app takes over the screen. Text-message codes cost money per message.
- **Name order can be swapped**, since families care whose name comes first.
- **One goal, skippable.** It asks for an amount because guests see a %, and says guests never see that amount.
- **Ready leads to the poster**, because the poster's QR is the guests' only way in.
- New system pieces: Envelope front, field hint.

## 2026-12-24: Poster maker v0.1, a working page (`design/screens/poster-maker.html`, awaiting owner review)
- **Flow:** P1 Pick, P2 Customise (P2b Change words), P3 Print; branch P1b Your own poster. One computer layout.
- **Three designs, each a real wedding object:** Jharokha (carved window, takes the couple's photo), Lifafa (the envelope), Toran (the garland over the door). Their own names are on every design from the start, so they choose a finished poster, not a template.
- **What they can change:** design, colour (4), language (English, Hindi, both), names, date, one line, photo. **What they can't:** layout, QR colour, QR size below 63 mm on A4. The one job of the poster is to scan.
- **Own poster:** JPG, PNG or WebP; drag the QR, arrow keys also work; Bigger/Smaller buttons for people who find dragging hard.
- **Names can be typed in any script**; we don't translate them. Long names go to two lines and shrink, never cut off.
- **Checked:** 11 poster combinations printed to PDF (A4, A3, landscape upload): one page each, correct size, QR decoded from every PDF. Found and fixed: extra print pages, Hindi small print touching the lotus, a stranded last word.
- **Not checked:** a real printer, a real phone camera at a distance, print-shop bleed. The QR address is a placeholder.
- **Skill search** (find-skills: QR code, poster design, print PDF, wedding): nothing over 40 installs, none installed.

## 2026-12-24: Owner feedback on the poster maker
- **Drawings rejected: too minimal, only lines.** Art on the posters, guest side and couple side must be as rich as the references in `design/inspo/` (painted lotus, filled gold, dense foliage, jharokha arches). How to make it is being chosen by the owner; finish the poster maker before starting the ledger.
- **Hindi type locked: Rozha One for all Hindi text**, as in अनन्या & रोहन on the Jharokha and Toran posters. Only the size may change. To apply: Lifafa names, the Hindi poster lines and the guest blessing picks still use Tiro Devanagari Hindi.

## 2026-12-24: Four painted looks (`design/screens/art-looks.html`, awaiting owner's pick)
- **Why:** the owner rejected line drawings and asked for looks A–D made from old Indian paintings, made our own, not copied from the inspo.
- **Source:** Cleveland Museum of Art Open Access, all CC0 (free for commercial use). List and links in `design/art/sources.md`.
- **Rule: only plants and birds.** No gods and no people are cropped into our art. A sacred figure behind a payment QR would be disrespectful, and the couple may be of any faith.
- **A Lotus pond, B Royal garden, C Little arches, D Gold lotus.** Each shown as an A4 poster, an envelope and the guest's first screen.
- **What makes it ours:** A recolours the lotuses pink on bottle green; B cuts a new skyline on sindoor; C holds paintings in our own gold arches with the QR in the largest; D turns a cloth canopy into gold foil with the QR at its heart.
- **Hindi is Rozha One everywhere here.** The same change on the older screens waits for the pick.
- **Checked:** QR decoded on all four (69–80 mm wide on A4), no overlapping text, no sideways scroll at 390 and 820 px. **Not checked:** a real print, long names, other colours.
- **Skills:** canvas-design and ai-image-generator installed (both passed all three skills.sh audits). canvas-design guided the art (`design/art/philosophy.md`); ai-image-generator needs an API key, so it is unused.

## 2026-12-24: Poster maker v0.2, four painted looks and a QR for each
- **Owner's pick:** all four looks go in the poster maker, with "Your own" (upload) as the fifth. Jharokha, Lifafa and Toran are retired with the line drawings.
- **Owner's feedback:** the QR popped too much on its white box, and the date font didn't match the names.
- **QR idea: a place to rest, not a box.** Lotus pond: a lotus leaf. Royal garden: a garden window with the branch growing over its foot. Little arches: the tallest arch. Gold lotus: the heart of the flower. The marks change too: water drops, leaves, cut stone with arch-shaped corners, and gold-lotus beads.
- **Two QR styles in the maker:** Simple (default) and With a flower (a painted centre).
- **Rejected: light QR straight on the dark poster.** It blends most, but an ordinary scanner read it 0 times out of 72. Kept on `screens/qr-looks.html` as a record only.
- **Scan test** (72 simulated photos each: small, blurred, tilted, dim, flash; zxing reader). Plain black on white 57, Lotus pond 56, Gold 56, Royal garden 54, Little arches 52. With a flower: 59 (garden), 53 (gold), 51 (arches), 48 (pond). Gold first scored 43, so its beads and corners were made fuller.
- **Date is now Rozha One**, like the names.
- **Colour choice removed:** each painting has its own colours. **Photo kept** in Little arches (bottom right arch). **New field:** names in Hindi, optional.
- **Checked:** 12 name and language combinations without overlaps, 8 PDFs one page each, right size and readable. **Not checked:** real phones, a real print.

## 2026-12-24: Lotus pond everywhere, poster maker closed, ledger v0.1
- **Owner's picks:** Lotus pond for the guest and couple screens; all four designs stay as posters; QR style 1, resting in the art, is the only one. The "with a flower" switch is removed from the maker.
- **Applied to:** guest flow S0 to S6, couple setup C1 to C8, style guide. Line-drawn lotus, bud and leaf removed. Hindi and dates now Rozha One there too. The frozen guest v1 in `design/releases/` is untouched.
- **Ledger (`screens/ledger.html`), working page.** L1 ledger, L1b find a name, L1c before the first gift, L2 add cash, L3 one gift, L4 check with the bank, computer/iPad.
- **Why search comes first:** families keep the register to look up, years later, what someone gave before going to that family's wedding. (From general knowledge of the custom, to confirm with real families.)
- **The double red rule** before the amounts comes from Indian account books, so it reads as a register and not a bank app.
- **UPI gifts start as "to check".** We never see the bank. "It's in" confirms; "Not there" keeps the gift and blessing but takes it out of the total. Unchecked gifts do count in the total, and the "To check" button shows how many are left.
- **Add cash is built for a pile of envelopes:** form clears, cursor returns to the name, Enter saves, last entry can be undone. Name can be empty, because some envelopes have none.
- **Hide amounts (eye):** the ledger gets opened in a crowded hall; amounts are private.
- **Cash counts toward the goal %**, as proposed earlier.
- **Checked:** 22 click tests, 640 gifts (62 ms to draw), long names, typed code stays text, phone buttons 48 px or taller. **Not checked:** real phones, screen readers, real families.
- **Preview server** changed to `design/serve.py`: the default Python one dropped files when a page asked for many at once.

## 2026-12-24: Ledger accepted as v1; trusted person and Excel v0.1 (`screens/share-and-save.html`, awaiting owner review)
- **Way in:** a "More" button beside "Add cash gift" on the ledger, also there before the first gift, because the helper is added before the wedding.
- **Trusted person:** name and mobile number. "They can / They can't" is written before the button, since this person sees every amount. More than one person can be added.
- **The link opens nothing by itself.** Only a number the couple added can sign in (with a code), so a forwarded message is harmless. The couple sends it from their own phone, in any app. This is not the guest link; guests still only use the poster QR.
- **What a helper can't do:** change the UPI ID, add people, check gifts against the bank, or download. The last two are the designer's proposal: only the couple can see their bank, and the file is easy to pass on.
- **Removing someone** keeps the gifts they typed in, and says so.
- **Excel file:** made on the device, nothing uploaded. Summary sheet (formulas over the Gifts sheet) and Gifts sheet (from, amount, how, when, blessing, in your bank, added by). Rupees with Indian commas, dates in India time. Names are stored as text, so a name starting with = can't run as a formula. The page warns that the file shows every amount.
- **Checked:** click tests, wrong/own/repeated/foreign numbers, long names; files with 19, 1, 640 and deliberately awkward gifts opened in real Excel without repair, and its recalculated totals match the ledger. **Not checked:** real phones, Google Sheets, real text messages.
- **Open, answered 2026-12-25 below:** setup saves one mobile number, so only one of the couple can sign in. Does the partner get a full sign-in of their own?

## 2026-12-25: The partner gets a full sign-in (owner's decision)
- **Setup gains C8 Partner's number**, after the code and before Ready (now C9). It comes after the envelope is saved, so skipping loses nothing.
- **Full access for both:** no main account and helper account inside a marriage. "Who can see it" lists "You two can do everything" apart from "Helping you".
- **No message goes out from us.** The couple sends the link; the partner signs in with a code to their own number.
- **Change number** is always there, because a wrong digit would give a stranger full access. The old number stops working at once. If setup was skipped, the empty field waits in the same place.
- **The partner can't be removed**, only the number changed.
- **Checked:** 16 click tests (wrong, own and helper's numbers, cancel, sign-in, old number refused, skipped in setup), older tests still pass. **Not checked:** real text messages, real phones.
- **Your own number can be changed too** (added the same day). It only changes after a code sent to the new number is right; the old one works until then, so a typing mistake can't lock anyone out. Lost the old SIM and signed out: the partner changes it for you.

## 2026-12-25: Couple side closed as v1 (owner asked to wrap up)
- Setup C1 to C9, poster maker, ledger, trusted person and Excel. Everything in the agreed v1 couple scope is drawn; poster maker, ledger and trusted person are working pages.
- **Dropped from the first screen list (docs/03):** WhatsApp link, public blessings wall, 1 to 3 dreams, parents' mode.
- **From the brief, never designed:** landing page for couples; thank-you loop. Guests give no contact details, so a thank-you can't reach them unless that changes.

## 2026-12-25: Planning the last pieces (nothing built yet)
- **Owner's decisions:** landing page yes, in the current theme. Remove "Show my name to other guests" from S3 (not done yet). Host on Vercel once complete; final changes before the real launch come from the owner.
- **Chosen the same day:** thank-you stays as it is, the on-screen message after sealing (S6), nothing more. Product name: **Shubh Lifafa** (शुभ लिफ़ाफ़ा). Trademark and web address not checked; lifafa.com is a rewards company. Phone, Vercel and payment tests come later, at the owner's request.
- **Risk found, to test before the build:** a developer guide (github.com/robinsaharaya/upipay) says opening Google Pay or PhonePe from a web link to a *personal* UPI ID often gives warnings, an editable amount or a risk block. In-app browsers (Instagram, WhatsApp) can block the link too. Our S4 depends on this link. Test on real phones first; fallbacks to weigh: show QR, copy UPI ID.
- **Direct competitors not in docs/01:** Nyutabook, Botam, ShagunQR, Shubh Shagun, all built around a wedding QR and UPI. The name "Shagun" is crowded.

## 2026-12-25: Named Shubh Lifafa; landing page v0.1 (`screens/landing.html`, awaiting owner review)
- **Name applied** to all boards and the logo line. शगुन stays on envelopes and cards, because there it means the gift, not us. The frozen guest v1 is untouched.
- **S3:** "Show my name to other guests" removed. S3 now asks two things, name and blessing.
- **The first screen is a lifafa:** a card with an arch top rises from a lotus pocket as wide as the window, posters tucked beside it. Same card and pocket guests see, so the site and the product look like one thing.
- **Headline "Every blessing, with a name on it":** other products also offer a wedding QR and UPI, so it leads with the record of who blessed them, the thing envelopes lose.
- **They try it before signing up:** type two names and all four posters change.
- **Real pictures** of S1, S2, S3 and S6 (`design/art/screens/`). No invented numbers, reviews or logos.
- **Honest answers** in the questions: we can't see the bank; cash envelopes are welcome.
- **Says it is free:** posters, guest page, ledger, Excel. Follows the always-free list in docs/05.
- **Checked:** 320, 390, 820, 1120 and 1440 px wide, long, short, empty and Hindi names. **Not checked:** a real phone. Buttons lead to the setup board for now.

### Owner's notes on the landing page, same day
- **Lotus pocket looked zoomed in.** It was a poster strip stretched across the window. Painted a new wide pond with many small flowers, lower in the middle so the pocket's V cuts none of them (`art/scripts/widepond.py`).
- **Logo:** Hindi and English were in two typefaces. Rozha One draws both scripts, so both now use it, English under Hindi.
- **Sign in** is an outlined button, not underlined text, and quieter than "Make our envelope".
- **Too much text:** 448 words down to 280, in easier English.
- **Unslop check run:** 0 findings in code; report in `.unslop-anything/visits/2026-12-25-0057-landing.md`.

### Owner's second round on the hero, same day
- **"See what guests see" removed.** It only jumped to the next section.
- **Two tucked posters removed.** They brought red, orange and blue into a green, pink and gold screen. The posters have their own section.
- **Broken corner on the arch card fixed.** The headline's negative margin was dragging the card up over its own arch. The same fix gives the headline room below the arch.
- **New "Why Shubh Lifafa?" section** right after the hero: paper envelope against ours, four short lines each. No invented numbers.
- **Four hero options and four logo options** in `screens/hero-options.html`, waiting for the owner's pick: 1 Lotus pond, 2 Big envelope, 3 Phone in the pond, 4 Big Hindi name. Logos: A Hindi only, B English only, C side by side, D lotus and English. New paintings `art/looks/h-*.webp`, made by `art/scripts/heroart.py`.

### Third round: the envelope hero
- **Picked by the owner:** the Big envelope idea and the side-by-side logo (Hindi, gold line, English).
- **His notes:** the envelope was too big and too plain, the text beside it did not line up, and the outlined Sign in looked odd.
- **Alignment rule:** the paragraph and the button are exactly as wide as the headline. In the side layout the button and the envelope stand on the same line.
- **Richer envelopes, same colours:** gold foil lotus on the flap and a double gold frame. Green, cream and gold versions, and an open one in two layers so a card can slide out (`art/scripts/envelopes.py`).
- **To choose from** in `screens/hero-options-2.html`: 1 Open envelope, 2 Three envelopes, 3 Envelopes with names, 4 Cream envelope in the pond. Sign in: A just the words, B solid, C soft, D with a lotus.

### Fourth round: the moving hero
- **Owner's notes:** the third round still had the template layout (headline, line, button, picture) and read as AI slop. He wants a changed layout, interaction and motion, and several options.
- **Settled:** Sign in is C, the soft tint. No lotus beside it.
- **Idea behind all four:** the envelope is no longer a picture beside the words. It is the screen, and the visitor can do something with it.
- **To choose from** in `screens/hero-options-3.html` (page `hero-wild.html`, code `system/hero-wild.css` and `.js`, parts by `art/scripts/envelope_parts.py`):
  1. Break the seal: the screen is a sealed envelope. Press the seal and the headline comes out on the card. It opens by itself after 3.6 seconds.
  2. Walk into the pond: scrolling parts the flowers, opens the envelope, and the card grows into the next section.
  3. Envelopes in orbit: a ring of guests' envelopes turns around the headline. Drag or arrow keys.
  4. Living water: the headline lies on the pond floor and the water bends it. Envelopes float and can be thrown.
- **Rules kept:** plain code, no library. Only position, size and fade move. People who turn motion off get a still version. The looping ones have a Pause button.

### The hero: Living water (picked 2026-12-25)
- **Picked by the owner:** number 4. Built into the landing page.
- **No Pause button.** One is needed only when something keeps moving by itself for more than five seconds. So the water now moves for under five seconds, goes still, and wakes when someone touches it or moves the mouse. Calmer to read, and it saves battery.
- **Sign in contrast:** the light tint measured 2.0:1 where a lily pad sat behind it, against the 4.5:1 needed. Now a soft dark tint, 7:1 or better at every size checked. The intro line went from 3.4:1 to above 5:1 by moving and dimming the lily pads.
- **The why section** now also says what the product is, in one sentence.
- **Heading:** the owner wants a new one. Six options in `screens/hero-options-4.html`.
- **Heading picked by the owner:** C, "Never lose a blessing again". Centred, because the stepped lines left a hole beside short words.
- **Five cards, symmetrical (owner's ask):** a garland with equal gaps, lowest in the middle, left mirroring right. On tall screens they sit two, one, two. The lotus and lily pads behind are centred as well. Cards return to their exact places when the water rests.
- **Layout corrected from the owner's drawing (same day, replaces the centred garland):** heading left aligned on the same edge as the logo and the small text. The five cards wrap around it, down the right side and then along the bottom to the left, evenly spaced. On tall screens they form two staggered columns starting beside "again".

## 2026-12-25: Guest page works end to end (`screens/guest.html`, awaiting owner review)
- **One envelope, on screen from first tap to wax seal.** Opening, writing, paying and sealing all happen to the same object, so the ritual is the navigation. Built from the painted parts of the hero we did not choose.
- **Motion:** arriving, the seal lifts, flap opens to the gold lining, envelope sinks, card rises (about 1.2 s). Sealing, coin and gift drop in, flap folds, wax lands with petals (about 1.3 s), then the thank-you. Every movement can be interrupted; nobody waits for it. Reduced motion skips it.
- **Changed from the drawn S4:** behind the pay sheet the envelope is open with the gift half in, not sealed. It is only sealed after paying.
- **No amount is picked in advance.** The guest chooses; we don't suggest.
- **₹1 coin switches itself off** when a typed amount already doesn't end in zero (₹501 stays ₹501). The guest can still add it.
- **"Only the couple sees the amount" became "Other guests never see the amount"**, because a trusted person can see it too.
- **"Give another envelope"** added on the last screen: families share a phone.
- **Privacy on the phone:** a half-finished gift is remembered 30 minutes, a payment in progress 12 hours; the amount is erased once sealed and delivered.
- **Edge cases handled:** no UPI app opens; payment cancelled; phone drops the page during payment; Back at any step; Back after sealing; repeated taps; reload; scanning again after sealing; offline when opening and when sealing; wrong QR; envelope closed; empty, zero, paise, Hindi digits, over ₹1,00,000; blank name; code typed as a name; long, Hindi and very short names; no goal, no message, no date; goal reached; computer or iPad; private mode; keyboard only; keyboard open; small phones.
- **Not tested:** real phones, real UPI apps, screen readers. No server yet, so nothing is really delivered.

## 2026-12-25: Guest screens, new looks (options, waiting for the owner's pick)
Owner's notes: too plain, too much text, the goal looked like a box filling up, "Payment didn't go through? Pay again" too long. The flow is right and stays.
- **Words cut on every screen.** Among them: "Paid? Seal your envelope." became "Paid?" with the button "Seal my envelope"; "Payment didn't go through? Pay again" became "Not yet"; "Type another amount" became "Other amount"; "Other guests never see the amount." became "Hidden from other guests". "No app to download, no sign-up." and "Your blessing goes in with the ₹1 coin." are gone.
- **Three looks** on the real page (`guest.html?look=`), side by side in `screens/guest-looks.html`: `inside` (the phone is the envelope, recommended), `night` (envelope over dark water), `morning` (envelope on a lily leaf). `linen` is the look before this.
- **Four goal pictures** (`?goal=`): `bloom` (one lotus opens), `pond` (one more lotus stands up for each tenth), `garland` (marigolds strung), `moon` (rises over the pond). A gilded gold flower was tried and dropped: it read as a pie chart.
- New painted parts `p-*.webp`, made by `art/scripts/guestart.py` from the same museum lotuses.

## 2026-12-25: Look A, "Inside the envelope", chosen by the owner
- **The phone is the lifafa.** The seal breaks, the flap lifts and the whole screen opens; the same thing closes at the end. It is now the only look in `guest.html` + `guest.css`; the picker page and the other looks are gone, pictures in `docs/case-study/guest-three-looks.png` and `guest-goal-ideas.png`.
- **Goal = one lotus opening.** Closed means just begun, open means done, so it reads without a bar.
- **शुभ लिफ़ाफ़ा moved to the last screen**, small, so the first screen belongs to the couple.
- On a computer or tablet the envelope stands in the middle at phone width.

### Owner's small changes, round 1 (2026-12-25)
- **Bottom edge while writing is now the mouth of the lifafa.** It was a flat strip with a straight gold line. The owner sketched a dip; it became the same V as the opening flap, with lotuses following the curve, so the card visibly sits inside the envelope. On both the amount and the name screens (`p-mouth.webp`, made by `art/scripts/mouth.py`).
- **Own blessing is a line to write on, not a pill.** Pills are for ready-made words; your own words get an open line like the inside of a card. One tap less than before. Picking a ready blessing puts typed words aside, and tapping it off brings them back.
- **Give shagun hover fixed.** With a mouse the cream button turned dark green and its green text disappeared. Now it lightens on hover and darkens on press. Phones only get the press.

### Owner's small changes, round 2 (2026-12-25)
- **No strip under the card any more.** The straight strip and then the envelope mouth both read as a separate block stuck on the bottom. Now the lotuses are painted on the foot of the card itself and fade into the paper (`edge=paper`, default; art by `art/scripts/foot.py`). Two others are kept to choose from in `screens/guest-edges.html`: `pond` (whole card, lotuses melting into the dark behind it) and `gold` (the title's gold flower rising at the foot).
- **Own blessing is short.** 60 letters instead of 140, on a short line that grows only as words are typed. The line fades out like a pen stroke.
- **unslop detector:** nothing found. **antislop, measured parts:** 115 pieces of text on 10 screens and 2 phone sizes, lowest contrast 6.04 to 1 (4.5 needed); every control named, 44px or taller, with a hand cursor; no sideways scroll; no long dashes. Not covered: real phones, screen readers.
- **find-skills:** the closest new one was `form-design` (1.4K installs). Its advice was read, nothing was installed.

### Owner's small changes, round 3 (2026-12-25)
- **Foot of the card: the gold flower.** Owner's pick of the three. The lotus foot, the pond and the envelope mouth are removed; the three together are kept as a picture in `docs/case-study/guest-under-card.png`.
- **Write your own blessing: four directions, waiting for the pick** (`screens/guest-own.html`). A, a quiet link that opens a short line, like Other amount. B, a dashed box, like the ₹1 coin. C, one small card that holds whichever blessing is chosen and can be edited. D, a button that opens a big card for writing. In all four, own words are kept if a ready blessing is tapped by mistake.

## Online test version (2026-12-25)

- **Own blessing: "Your own" with a pencil (owner's pick D).** Tried four ways in: a link, a line in the list, a note already open, and a button that opens a big card. The button won because the page stays short for the many guests who tap a ready blessing, and the few who write get a whole card to write on. Label cut from "Write your own" to "Your own"; the pencil says the rest. Picture: `docs/case-study/guest-own-blessing-ideas.png`.
- **The couple side became real pages.** The boards showed every screen side by side. Online there is one screen at a time, Back works, and a laptop gets the wide layouts. The boards stay as they are for the case study.
- **The poster link carries the envelope.** There is no server yet, so names, date, UPI ID and the goal's title travel inside the link. The goal amount and phone numbers never do. The link is kept short on purpose: fewer letters make a simpler QR, which scans from further away. Indian scripts are packed to about 1.4 letters each instead of 9.
- **Honest test version.** The code screen says no message was sent. The ledger starts empty, and sample gifts come only when asked for.
- **Not real yet:** gifts don't reach the ledger, helpers can't sign in, an envelope lives only on the device that made it.

### Owner's first phone test (2026-12-25)
- **iPhone opened WhatsApp for every UPI payment.** iOS has no "choose an app" step for UPI links; it picks one app itself. So on iPhones the pay sheet names the apps (Google Pay, PhonePe, Paytm, BHIM), each opened by its own address. Android keeps one button, because it does ask. Same change where the couple check their own UPI ID. **App addresses are from public sources and not tried on a real iPhone yet.** (2026-12-30: the owner says payments work on their own iPhone.)
- **The UPI ID is now always on the pay sheet with a Copy button.** It is the way that can't be blocked. We did not add "save the QR picture": UPI apps cap payments from a saved QR picture at ₹2,000, too low for many gifts.
- **Poster names have their own language choice** (Both, English, Hindi), apart from the other words. Hindi names are filled in on the device from the English ones (`system/hindi.js`; names are never sent anywhere) and the couple checks the spelling.
- **"Ledger" became "Shagun list"** everywhere people read it. File names keep the old word.
- **Landing, second section:** from a heading, a paragraph and four rows to two envelopes and three rows of two to five words.
- **Landing hero: Living water is dropped.** Owner: cluttered on a phone, floating cards look generic, and "Never lose a blessing again" doesn't say what the product is. Kept: the green and the faded gold flower. Five new directions in `screens/heroes.html`, each with one idea and one movement: 1 a live QR on a lotus leaf, 2 write your names and a lotus grows for each letter, 3 the word शगुन standing in the pond, 4 the ₹1 coin that drops into the amount, 5 the faded flower lights up with the QR at its heart. Hero 1 stands on the landing page until the owner picks.

### Hero, round 2 (2026-12-25)
- **Round 1 (leaf QR, names, शगुन, coin, flower) rejected.** Owner: it reused what the site already had. The QR and the names have their own sections, and the hero doesn't need the word shagun.
- **New rule for the hero:** one new material from a real wedding, one gesture that suits it, and a headline that says what the product does.
- 1 **Marigold door**: garlands hang as an arch; brush them and they swing. 2 **Silk**: the green ground becomes a woven sari; pull it. 3 **Petals**: a flower rangoli of thousands of petals; sweep it and it settles back. Many small gifts make one picture, which is what the product does. 4 **Lamp**: the headline is carved in gold and you carry the light. 5 **Mirror work**: stitched mirrors turn toward you.
- Everything rests when nobody touches it, apart from the lamp's flicker. Reduced motion shows the finished picture. Without WebGL the words and the gold flower remain. No library added.
- **Petals picked** after the owner tried it on his phone. The title "Every guest's gift, in one place" didn't feel right to him; four new ones to choose from.
- **"Make our envelope" became "Make your envelope".** Owner: the site is speaking to the couple, so it is theirs, not ours. Same change on every button and page title in the couple's pages. "Our" stays where the couple is the one speaking: "Our first home", the poster, the message to a partner.
- **Title: "A little from everyone, all for you two"** (owner's pick over "The wedding envelope, now on UPI"). It says what the petals show: many small gifts, one picture. It doesn't name the product, so the line under it does: "Guests pay by UPI and leave a blessing. It goes straight to you."
- **Sealing is now one movement.** Before: the envelope closed, stopped, then jumped up, with the words fading in over the wax and the lotuses cut off along a line. Now the envelope rises to its last place while the flap folds, the wax lands there, and only then do the words come. About 1.4 seconds instead of 2.1.
- **UPI apps show their logos**, not names: Google Pay, PhonePe, Paytm, BHIM, on the guest's pay sheet and the couple's "Did you see your own name?" check. Files in `design/art/upi/`. BHIM's small line of words is left off because nobody could read it at this size. Screen readers still hear the names.
- **Phones get a smaller scale.** Owner: too cluttered in a phone browser. Words 17 to 15, headings 29 to 24, buttons 56 to 48 high; the gaps stay the same, so there is more air. The floor: 13 for any word, 44 for anything tapped, 16 in a field (iPhones zoom in below that). On a real phone the wedding date and goal amount had been hidden under the button; now they show. Laptops did not change.
- **Unslop and antislop on every live screen.** Found and fixed: landing page pictures showed the old guest design in a drawn phone; "3 of 3" came three steps before the end (now "of 5"); an answer claimed "The text is big".
- **The sealed screen never scrolls.** Owner: having to scroll a thank-you felt odd. The lotus and gaps size themselves to the height of the screen. I first cut the couple's names and our name; the owner wanted both kept: who you blessed, and whose product it is. So the names joined the title ("Sealed with love, for Ananya & Rohan") and our name shares the bottom row with "Give another".

## Case study v0.1 (2026-12-25)
- **Decisions are laid out like a family register**, with the double red line between what was left out and what was kept. It is the product's own object, and it lets pictures carry the argument. Owner asked for 2 to 3 lines per section.
- **All product pictures come from the live site.** Rejected versions come from the old boards. Haveli and Gulabi are not shown: their pictures were cropped from other studios' work.
- **Claims checked:** gateway fee (Razorpay, 2% plus GST) and RBI net worth (Rs 15 crore at application), both linked on the page. QR numbers are from our own simulated photos, and it says so. It also says no real wedding has used it.

## Case study v0.2 (2026-12-25)
- **Rebuilt on the owner's case-study kit** (`case-study-kit/`). From 14 sections to an opening, context, four decisions and a reflection. Every section is under 50 words and every heading is a full claim.
- **Tried and kept designs sit side by side**, in full colour at one height, with the register's double red line before the one that was kept.
- **Facts first:** the text comes from the table in docs/06. The old page is kept as `design/case-study/v0-1.html`.

## Case study v0.3 and the film (2026-12-25)
- **Looks like the owner's portfolio** (adybh.framer.website): its beige, two browns, Switzer, big rounded panels. The green theme is gone from the page, so the product's screens are the only strong colour.
- **A film at the top**, for people who won't read. Silent loop, pauses off screen, a Pause button, still when motion is turned off, "Watch with sound" opens the full one.
- **Back on the page:** the payment gateway reasoning and the three envelope looks. **New:** four lessons.

### Owner's notes on the film and title, same day
- **No Claude and no time frame in the title line** (it took about 2 days of work, with a holiday in between).
- **First film rejected: too generic, looked AI-made.** Replaced by a 3D film with the ₹1 coin as the hero (docs/06).

### Film v3 and page order (owner, 2026-12-25)
- **The film only shows how the app works and why it is useful, both sides.** No mistakes, no rejected choices.
- **The page follows the same order:** the app first (guest side, couple side), then "Why it works this way" with the choices.
- **Sounds:** the computer-made ones were not good. Real recordings, a different one for each action.

### Film sound, round 3 (owner, 2026-12-25)
- **A sound on every tap, slide and petal was rejected: too obvious, too much.** The picture stays; the sound was redone.
- **Now: music only, one calm piece, no effects.** It follows the film only by getting fuller or thinner. Guides read: earshot `real-sound` (music leads, 2 to 5 effects at most, nothing on slides or cuts) and the Murch sound method.
- **Then the owner picked a kalimba track, kept low** (2026-12-25): "Kalimba Relaxation Music", Kevin MacLeod, CC BY 4.0. A spoken voiceover comes next, captions later. Script: `design/film/voiceover.md`.

### Film v4: the problem comes first (owner, 2026-12-25)
- **v3 only showed the app, so nobody learned why it exists.** The reel's problem now opens the film: gifts nobody needs pile up until it is too much for one home.
- **Then the goal:** what the couple want is a first home. Shagun by UPI goes straight to them, and each gift builds the house.
- **Then the guest side, then the couple side, both short.** Posters are at the wedding; guests scan if they'd like to give.
- **Voiceover (2026-12-25):** a warm Indian English woman's voice made with VoiceStudio, over quiet kalimba. The voice says the story and leaves silence as the seal lands. Non-commercial voice licence: fine for the portfolio, not for product adverts.
- **That voice was rejected as unnatural.** Lines had been recorded one by one, which sounds stiff. Now whole passages are read in one flow, with three voices for the owner to choose from.
- **Sound round 4 (2026-12-25): no voice, no music.** The owner rejected every AI voice and the kalimba, and asked for whooshes and pops that are not the typical ones. Each sound is now a thing from a wedding: silk, envelope paper, coins, petals, glass bangles, beads, steel, hand drums, wax. Each scene change has its own material. The house is built by nine pops that climb in pitch; the seal gets a breath in, a beat of nothing, then wax and a low drum.
- **Sound round 5 (2026-12-25):** the owner asked for the very first sounds back, with Laura (ElevenLabs) speaking. The first soundtrack's own code is rerun on the new film's timing. The effects dip while she talks and come forward between lines.
- **Voice reads the captions (2026-12-26):** the owner wants Laura to say the words on screen, lightly reworded so they sound spoken. Picture, effects and music unchanged. She says the product name (owner OK to send it to ElevenLabs) but not the designer credit or the Hindi blessing. Script and timing: `design/film/mix-captions.py`.
- **Calmer film (2026-12-26, awaiting owner):** the owner found the 50-second film far too fast for the voice, wanted it under a minute, and loves the visuals. So the words were cut from about 130 to 77, Laura was recorded first, and the text and picture were timed to her (56.5 s). Gone: the dinner set as its own moment, "4 air fryers, 2 mixers", "Their home is closer", setting a goal, picking a poster. She no longer says the product name; it stays on screen. Times live in one file, `design/film/calm-plan.json`. **Second pass, same day:** the owner found the pauses between the falling gifts too long and the music too forward. The gifts now land back to back (54 s in all) and the music is 7 dB quieter.

## Next.js rebuild (2026-12-25)
- **Same look, sturdier build.** The owner asked for the live site in Next.js with popular libraries, and more polish. The approved look, words and rules stay; only behaviour and movement changed.
- **One envelope through setup.** It used to be redrawn on each step. Now it stays still, fills in as the couple answer, gets its ₹1 coin once the UPI ID is checked, and is sealed at the end. Only the question beside it moves.
- **Sheets follow the finger** (vaul) on phones and become a centred card on computers. The phone's Back button closes them.
- **Undo lives in a note** (sonner), at the bottom, or at the top while the cash sheet is open so it never covers "Add gift".
- **Landing:** on computers one phone stays in view and changes screen as you read the four steps. Names typed on the posters go along into setup. "Try it yourself" opens the sample guest page.
- **Old links are promises.** Printed posters can't be reprinted, so tests compare every link, QR code and Excel file with the first site's own code.


## Edge cases (2026-12-25)

545 checks through Playwright MCP (`web/tests/edge.mjs`). What they changed:
- **A dot is a dot.** ₹1,500.50 used to turn into ₹1,50,050. Amount fields now keep the paise while typing and drop them in the total. The cursor also stays put when a digit is fixed in the middle.
- **A second tap doesn't count.** Elders often double tap, and the second tap landed on the next screen's button. Taps within a third of a second of a change are ignored.
- **The list open in two tabs** no longer loses a gift.
- **Damaged saved data** no longer stops a page from opening.
- **Wedding dates** before 2025 or after 2035 are refused. A pasted SMS code may contain a space.
- **Faded steps on the landing page** were too pale to read; only the heading's colour marks the current step now.
- **Lotus pond's leaf is 10% bigger** (2026-12-25). Long names scanned badly. Spacing the dots apart was tried first and didn't help. The real cause was the empty margin: the code's corners met the leaf's dark edge. Long names now read in 50 of 72 tries, up from 24. The code's size and its flowing drops are unchanged (`web/tests/scan.mjs`).

## Google sign-in and a real list (2026-12-25)

Owner's call: only Google sign-in on the couple's side, no phone number, and a free backend. Connected to the real backend on 2026-12-26 and tried with a real Google sign-in and a test gift, then put live the same day.
- **Google replaces the phone and the code.** There's no SMS to pay for, no code to type and no password. It still comes last in setup, after the envelope is made. Partner and helpers are added by their Google email.
- **Guests still need no account.** Their phone hands in one gift and can't read any. The rules are in `web/firestore.rules`.
- **Firebase, free plan.** Google sign-in, a database and live updates in one place, with no server of ours to run.
- **The poster link carries the envelope's 8-letter name.** Names, date and UPI ID stay in the link too, so a guest can open it and pay even if our backend is down. Scanning didn't get worse (176 of 216, was 177).
- **A helper** sees gifts and adds cash. They can't tick the bank, remove what others added, download, make posters or add people. The database refuses it too, not only the screen.
- **Goal %** no longer adds the guest's own gift at once: the jump would have given the goal's amount away.
- **Undo** reverses only that one change, so a gift that arrives in between isn't lost.
- **No signal in the hall:** cash can still be added and is sent later. A guest's blessing is kept and tried again.
- **Signed out,** the list says it's an example. Signing out leaves nothing of the list on the phone.
- **Posters made before this** still open and pay, but the blessing can't reach a list, and the guest is told so. Couples who made an envelope earlier are moved in when they first sign in, and need to print a new poster.

### Case study title (2026-12-26, owner's pick)
"Making a UPI payment feel like a wedding envelope" is now **"A first home instead of a third mixer"**. The old title described how the payment feels. The product answers the reel: money goes to what the couple is saving for instead of repeated gifts. The envelope is how, so it stays inside the page. The line under the title says what the product is, with "a goal like their first home", because the goal is optional.

## Paying: copy the UPI ID first (2027-01-01)
- **Why:** NPCI rules say a UPI app must not allow a payment to a personal UPI ID that starts from a link. Our "Pay with UPI" button and the iPhone app logos are such links. They worked on one iPhone; we don't know how strictly each app applies the rule.
- **Guest page:** "Copy UPI ID" is the main button on every phone, with four steps above it. The app buttons stay as a second choice, with "If the app refuses, copy the UPI ID instead."
- **One main button at a time:** first "Copy UPI ID", then "I've paid" once they have copied or come back.
- **Coming back no longer jumps to the seal.** People who paste an ID may return to check the amount, so the pay screen stays as they left it.
- **We never say a payment went through.** The seal screen says we can't see it. If an app refused, we ask them to check that no money was sent before they try again, so nobody pays twice.
- **Show QR** tells people to scan from inside a UPI app. A plain camera may open the same kind of link.
- **Couple setup:** the ID is checked by pasting it, or by scanning on a computer. The link is an extra.
- **Not tested yet:** real payments in the four apps. The test sheet is `10-phone-test.md`.

## Ready for strangers (2027-01-01)
- **Deleting is possible, and hard to do by accident.** The couple type "delete" first, and can download the list before. New gifts are refused from the first step, so none is left behind. If it stops halfway, the list says so and offers to finish.
- **A deleted envelope leaves its code behind, and nothing else.** The code is on printed posters. If someone else could take it, guests' gifts would land in a stranger's list.
- **Guests who scan an old poster see that the envelope is closed,** before they pay. When the server can't be reached, they are told after sealing instead.
- **A UPI gift can be removed** once the couple have said whether it is in their bank. Before this, a guest's name could not be taken off the list.
- **Visits are counted by us:** five totals a day, no cookies, no outside company. It can't say where people came from, and someone could inflate it.
- **Two ways in on the first screen:** "Make your envelope" and "Try it as a guest", with one line on what shagun and UPI are for people outside India.
- **Links show one picture for everyone.** The couple's names stay out of it because they never reach our server.
- **Search engines may list the first page only.**
- More than one UPI ID: planned, not built. See `11-more-than-one-upi-id.md`.
- **On phones the rangoli comes first again.** The second button and the note had landed on top of it. Both buttons now share one row, the note is two lines in a dark box (three lines looked like too much to read), and the flower starts below the last word, so a finger can reach it.
- **First screen buttons: plain paper and a ribbon (owner's pick).** The three buttons looked unlike each other and unlike the theme. Four new outlines were rejected as only a change of shape, and eight rich ideas (`design/screens/button-ideas.html`: envelope, seal, toran, silk and more) as too much. Kept: Sign in as a small red silk ribbon hanging from the top edge, "Make your envelope" as a plain button the colour of parchment (#E3D4B4, darker than before), and "Try it as a guest" as a link, so there is one main button.
- **"What your guests do" shows real iPhones, in black (2027-01-02, owner's pick).** The old phones were too short and wide, with no status bar or home bar. The frame now follows iPhone 17 Pro proportions, and the screens are new pictures of today's guest page at that size. Orange was tried first to match the social posts; the owner chose black. On a laptop the phone stays still and its screen changes; on a phone you swipe through four.
- **Hosting moves from Vercel to Cloudflare Pages (2027-01-02).** Every page is already a plain file, and sign-in and gifts live in Firebase, so nothing needs a server. Vercel's free plan is for non-commercial use, and its rules count asking visitors for payment as commercial. The owner wants to spend nothing. The address becomes shubh-lifafa.pages.dev; the old one has to keep working because posters carry it.
