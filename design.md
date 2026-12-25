# Shagun design system: token reference (v0, Lifafa garden)

> Read this first. It is the source of truth for every screen. Figma (where design now happens): https://www.figma.com/design/HsuCfeti4maVKujHSosnhb, page "Design system"; node IDs in `design/figma-ledger.json`. Live HTML style guide: `design/system/index.html`. Code: `design/system/tokens.css` and `design/system/components.css`. Decisions and their reasons: `docs/04-design-decisions.md`.

The system is built from the shagun envelopes families already buy: bottle-green paper, gold-foil line, a khadi card inside, a sindoor wax seal. Mobile-first (the guest's own phone at a wedding venue), elders welcome, Hindi as a first language. Base text 17 px, base spacing unit 4 px, sizes in rem.

Tokens come in three layers: **primitive** (raw values, named by what they are) → **semantic** (named by job) → **component** (used inside one component). Screens use semantic tokens, never primitives or raw values.

---

## Device frame

Every phone screen is drawn at Apple's **iPhone 17 / 17 Pro** size. Source: Apple screen specs as listed at useyourloaf.com/blog/iphone-17-screen-sizes.

| Thing | Value |
|---|---|
| Screen | 402 × 874 pt (1206 × 2622 px at @3x) |
| Status bar | 54 pt high, Dynamic Island 126 × 37 pt at 11 pt from the top, time 17 pt semibold |
| Safe area | top 62 pt (`--safe-top`), bottom 34 pt (`--safe-bottom`) with the home indicator 139 × 5 pt |
| Content edge | 24 pt (`space-screen`) |

Other sizes to check against: 393 × 852 (iPhone 16, 15), 440 × 956 (17 Pro Max). Most Indian guests use Android phones around 360–412 wide, so layouts stay fluid inside the frame, never fixed to 402.

## Colour

### Primitives

| Token | Hex | Notes |
|---|---|---|
| `green-950` | `#0C2219` | Pressed primary, deep shade |
| `green-900` | `#12301F` | Envelope lining; primary hover |
| `green-800` | `#173D2D` | **Brand.** Envelope paper, primary action, selected |
| `green-700` | `#24533F` | Art only |
| `green-200` | `#C9D5C4` | Soft text on green |
| `gold-300` | `#E2C27A` | Gold text on green; focus ring on green |
| `gold-400` | `#D1AA55` | Foil line art on green |
| `gold-600` | `#9A7628` | Control edges on paper |
| `gold-ink` | `#74561A` | Gold you can read on paper: links, the शगुन mark |
| `khadi-0` | `#FFFCF6` | Field fill |
| `khadi-50` | `#F7F1E5` | Card |
| `khadi-100` | `#EEE5D3` | Page (linen) |
| `khadi-300` | `#D8CAAE` | Decorative rules; disabled fill |
| `sindoor-700` | `#7C1F26` | Wax seal |
| `sindoor-500` | `#A3333A` | Errors; "your part" on the goal |
| `lotus-300` | `#EDB4AE` | Petals only |
| `lotus-100` | `#F8E1DC` | Petals only |
| `ink-900` | `#2A241C` | Text |
| `ink-600` | `#5C5243` | Secondary text |
| `ink-500` | `#7E7361` | Placeholder text |

### Semantic roles

| Role | Uses | For |
|---|---|---|
| `surface-page` | khadi-100 | Screen background |
| `surface-card` | khadi-50 | Cards, tiles, rows |
| `surface-field` | khadi-0 | Text inputs |
| `surface-envelope` | green-800 | Envelope, poster |
| `surface-lining` | green-900 | Inside the open flap |
| `surface-note` | green-800 at 7% | Privacy note |
| `text` | ink-900 | All reading text |
| `text-muted` | ink-600 | Secondary text |
| `text-placeholder` | ink-500 | Placeholders |
| `text-gold` | gold-ink | Text buttons, शगुन on paper |
| `text-on-envelope` | khadi-50 | Text on green |
| `foil` | gold-400 | Line art on green |
| `foil-hairline` | gold-600 | Hairlines on paper |
| `border-control` | gold-600 | Every control edge |
| `rule` | khadi-300 | Decorative dividers only |
| `action-bg` / `action-text` | green-800 / khadi-50 | Primary button |
| `action-bg-pressed` | green-950 | Primary, pressed |
| `action-bg-disabled` / `action-text-disabled` | khadi-300 / ink-600 | Disabled |
| `selected-bg` / `selected-text` | green-800 / gold-300 or khadi-50 | Selected tile, pick |
| `seal` | sindoor-700 | Wax seal |
| `danger` | sindoor-500 | Errors |
| `focus` / `focus-on-dark` | green-800 / gold-300 | Focus ring on paper / on green |

There is **no success colour**. We never hold the money and never see the bank, so we never show "success".

Proportion on a screen: about 60% khadi, 30% green, the rest gold and wax.

### Contrast (WCAG 2.1 AA, measured)

Text needs 4.5 : 1; large text (24 px, or 19 px bold) and control edges need 3 : 1. The lower of card and page is shown.

| Pair | Ratio | Use |
|---|---|---|
| ink-900 on khadi | 12.3 | Body text |
| khadi-50 on green-800 | 10.7 | Primary button, poster |
| green-800 on khadi | 9.6 | Focus ring, privacy note |
| gold-300 on green-800 | 7.0 | Gold text and focus on green |
| ink-600 on khadi | 6.1 | Secondary text |
| gold-ink on khadi | 5.4 | Links, शगुन |
| sindoor-500 on khadi | 5.4 | Errors |
| ink-500 on khadi-0 | 4.5 | Placeholder |
| gold-400 on green-800 | 5.5 | Line art, large gold text |
| gold-600 edge on khadi | 3.4 | Control edges |

Never for text or edges: khadi-300 on khadi (1.4), sindoor on green (1.2).

---

## Typography

| Family | Role | Fallback |
|---|---|---|
| **Rozha One** | Display: शगुन mark, couple names, screen questions | Tiro Devanagari Hindi, Georgia, serif |
| **Tiro Devanagari Hindi** | Blessings and the couple's words; italic for English | Georgia, serif |
| **Mukta** 400 / 500 / 600 / 700 | Everything you operate, and every amount | system-ui, sans-serif |

All three cover Devanagari, so Hindi never falls back to a system font. Self-hosted, `font-display: swap`.

Scale: base 17 px, minor third (×1.2).

| Token | Size | Line height | Font | Use |
|---|---|---|---|---|
| `text-4xl` | 61 px / 3.8125rem | 1.2 | Rozha One | Couple names; poster शगुन |
| `text-3xl` | 42 px / 2.625rem | 1.4 (Devanagari) | Rozha One | शगुन on a card |
| `text-2xl` | 29 px / 1.8125rem | 1.3 | Rozha One | Screen questions |
| `text-xl` | 24 px / 1.5rem | 1.3 | Rozha One or Tiro | Card headings, quotes |
| `text-lg` | 20 px / 1.25rem | 1.55 | Mukta 600 / 700 | Buttons, amount tiles |
| `text-md` | 17 px / 1.0625rem | 1.55 | Mukta 400 / 600 | Body and labels (default) |
| `text-xs` | 14 px / 0.875rem | 1.6 | Mukta 400 / 600 | Fine print; the floor |

Rules:
- **The शगुन lettering is the signature.** Rozha One, gold-ink on paper, gold-300 on green. Use it wherever the word shagun is the hero.
- **Amounts are always Mukta 700.** Display serifs blur commas and ones.
- **The couple's names are the largest text** on a screen, except where शगुन is the hero; then names sit beneath it in Tiro italic.
- Never below 14 px. Devanagari body line height 1.7; Devanagari display 1.4 (matras clip below that).
- Sentence case everywhere. No tracked capitals.

---

## Spacing

Scale (4 px base): `s-1` 4, `s-2` 8, `s-3` 12, `s-4` 16, `s-5` 24, `s-6` 32, `s-7` 48, `s-8` 64.

Screens use the **roles**, not raw steps:

| Role | Value | Between |
|---|---|---|
| `space-inline` | 8 | Tiles, picks, icon and label |
| `space-related` | 12 | Label and field, field and helper |
| `space-group` | 24 | Form groups |
| `space-section` | 32 | Sections; above the main button |
| `space-screen` | 24 | Screen edge, left and right |

---

## Shape

| Token | Radius | Components |
|---|---|---|
| `radius-paper` | 4 px | Envelope, card, poster, slip, goal card, coin tick |
| `radius-inner` | 8 px | Inside a control: app icon, privacy note |
| `radius-control` | 12 px | Buttons, fields, app rows, coin row |
| `radius-arch` | round top, 12 px bottom | Amount tiles only |
| `radius-pill` | 999 px | Blessing picks only |

Paper is nearly square; controls are soft. Hairline: 1.25 px. Minimum tap target: 48 px.

---

## Elevation

Two shadows, both like paper lying on linen. Everything else is flat.

| Token | CSS | Use |
|---|---|---|
| `shadow-none` | `none` | Everything not lying on something |
| `shadow-paper` | `0 1px 0 rgba(42,36,28,.06), 0 8px 24px -12px rgba(42,36,28,.35)` | Cards, goal, slip |
| `shadow-envelope` | `0 2px 0 rgba(12,34,25,.25), 0 22px 40px -18px rgba(12,34,25,.6)` | Envelope, poster |
| `drop-paper` / `drop-envelope` | `drop-shadow(...)` twins | SVG shapes |

No glows, no coloured shadows, no glass.

---

## Interaction states

| State | Look | Rule |
|---|---|---|
| Rest | Khadi fill, gold-600 edge | Edge 3 : 1 against the page |
| Pressed | Scale 0.97; primary to green-950 | Off under reduced motion |
| Selected | Green fill, khadi or gold text | Fill alone, no dot or tick beside it |
| Focus | 2.5 px ring, 3 px offset: green on paper, gold on green | Keyboard only; never sindoor |
| Disabled | khadi-300 fill, ink-600 text | Prefer saying what is missing |
| Error | Sindoor edge plus a message under the field | Says what to do; colour never alone |
| Hover | khadi-0 fill | Real pointers only |

---

## Motion (provisional)

| Token | Value |
|---|---|
| `ease-paper` | `cubic-bezier(.22,.8,.24,1)`: paper settling |
| `ease-press` | `cubic-bezier(.34,1.4,.5,1)`: seal stamp, slight overshoot |
| `dur-tap` | 140 ms |
| `dur-seal` | 300 ms |
| `dur-flap` | 520 ms |
| `dur-card` | 640 ms |

Reduced motion: flap, card and seal become instant, press scale turns off. Full motion rules come later.

---

## Components (provisional)

| Component | Spec |
|---|---|
| **Button, primary** | 56 px high, full width, green-800, khadi text, Mukta 600 20 px, double gold inner rule. One per screen. |
| **Button, secondary** | 56 px, transparent, gold-600 edge, ink text |
| **Button, text** | 48 px target, gold-ink, underlined |
| **Button, text small** | 14 px type, same 48 px target, 8 px side padding. Only for quiet help links under a primary button, like Copy ID and Show QR. |
| **Amount tile** | 92 px high, arch top, khadi-50, gold-600 edge, Mukta 700 20 px. Selected: green fill, khadi text, inner gold rule. Round amounts, ₹100 / ₹500 / ₹1,000 |
| **₹1 coin row** | Dashed gold edge, coin art, title + one line, tick box on the right. On by default |
| **Field** | Label above (17 px 600, says who sees it), 48 px input, khadi-0 fill, gold-600 edge, 12 px radius |
| **Checkbox** | 22 px box, 48 px row, green accent |
| **Blessing pick** | Pill, 48 px, Mukta 500 17 px; Hindi in Tiro. Selected: green fill |
| **Privacy note** | Lock icon + one line, green-800 on a 7% green tint, 14 px. Directly under the amount |
| **Goal card** | Arch window filling green to the percentage; title in Rozha 20 px; "63% there". Percent only, never rupees. After giving, never before |
| **Envelope front** | The addressed side, 2:1, green. शगुन, couple names (29 px; 20 px when the two names pass 20 characters), date. Dashed rules when blank; the ₹1 coin sits top right once the UPI ID is checked. Couple setup only. |
| **Field hint** | One 14 px muted line under a field. An error replaces it. |
| **Venue poster** | `system/poster-art.js` + `system/poster.css`. A4 shape, sized in cqw so one drawing serves thumbnail, preview and print. Four painted looks (Lotus pond, Royal garden, Little arches, Gold lotus) plus the couple's own upload. Each look has fixed colours. Names, dates and all Hindi are Rozha One. |
| **Poster QR** | No white box. The code rests on something from its own painting: lotus leaf, garden window, arch, heart of the gold lotus. Always dark marks on a pale ground, never light on dark. Each look has its own marks and corner eyes. Level Q, 4-module margin, code at least 62 mm wide on A4. On an uploaded poster it brings a cream patch. |
| **Envelope** | Lotus pond art (`art/looks/a-*.webp`): closed with gold-flower seal, front with names, pocket strip, ledger header band. The old line-drawn lotus, bud and leaf are gone. |
| **Ledger** | `system/ledger.css`. Pond header with one total, split UPI and cash; rows with name and blessing left, amount right, divided by the double red rule of Indian account books. States: UPI, to check / UPI / Not in bank (struck out, not counted) / Cash. |
| **People and Excel** | `system/share.css`. Named menu rows, people list in two groups, the couple and helpers (name, number, Signed in / Not signed in yet; Change number for both of the couple, your own needs a code), can / can't text, picture of the file's first rows. File made by `system/ledger-xlsx.js`. |
| **Payee line** | "to Ananya & Rohan", UPI ID on its own line beneath |
| **UPI app row** | 60 px, app icon (34 px, 8 px radius) + name. No arrow |

### Envelope parts (provisional, art to be redrawn)
Body (green, lattice, inset foil rule, line art in lower corners), ogee flap (its point is where the seal lands), lining, wax seal (sindoor, lotus press, never initials), mehrab card, pocket.

---

## Voice

We talk like a family elder at the shagun table: warm and short; we offer rather than ask. Hindi sits beside English at the same size.

| Say | Not |
|---|---|
| Give shagun | Pay now, Donate |
| Pay ₹501 by UPI | Continue |
| Only Ananya & Rohan see the amount. | Your data is secure |
| Paid? Seal your envelope. | Payment successful ✓ |
| Sealed with love | Sent, Payment received |
| UPI didn't open? Try again | Error: transaction failed |
| No app to download, no sign-up. | About 20 seconds |
| Toward our first home | Fund, campaign, target |

## Never

No decorative dots, no arrows glued to labels, no middle-dot meta in the interface, no em dashes in interface copy, no unmeasured claims, no success we can't see, no fake logos, no reassurance under every button, no tracked capitals or one-word accents in headings, no gradients, glows or glass.

## Not in v0
Ornaments and illustration, full motion, print and QR art (plain QR + one line in v0), dark mode, breakpoints beyond the phone.
