# Shubh Lifafa (शुभ लिफ़ाफ़ा)

Send shagun, the Indian wedding gift of money, by UPI and with a blessing. Guests scan a poster at the wedding, pay the couple directly and seal an envelope on their phone.

**[Try it as a guest](https://shubh-lifafa.pages.dev/guest)** · **[Open the site](https://shubh-lifafa.pages.dev)** · **[Read the case study](https://adybh.framer.website/studio/shubh-lifafa)**

It is a working test version, designed and built by Aditya Bhosale.

| The guest scans and pays | The couple sees every gift |
|---|---|
| ![A wedding poster with a QR code beside a phone showing the amount screen](design/social/x/pictures/3.jpg) | ![A phone showing the couple's list of gifts and how close their goal is](design/social/x/pictures/4.jpg) |

## Why

Couples can end up with three mixers when they are saving for a home. At Indian weddings guests already give money in an envelope, called shagun. Shubh Lifafa brings that envelope to the phone, so a gift can count towards something the couple wants.

## How it works

**The couple**
1. Sign in with Google, then add names, wedding date, UPI ID and a goal if they have one.
2. Pick a poster, or upload their own, and print it with its QR code.
3. See UPI and cash gifts in one private list, share it with people they trust, and save it as an Excel file.

**The guest**
1. Scan the poster. There is no app to install and no account to make.
2. Choose an amount, add a name and a blessing, and pay with a UPI app.
3. Seal the envelope.

## Rules the product keeps

- **It never holds money.** The payment goes from the guest's UPI app to the couple's UPI ID.
- **Amounts are private.** Guests see how close the goal is in %, never an amount. Only the couple and the people they add can read the list.
- **It can't confirm a payment.** The bank doesn't tell the site, so the couple checks UPI gifts against their account.

## Built with

Next.js, React and TypeScript. Firebase handles Google sign-in and stores the gifts. The site is built as plain files and runs on Cloudflare Pages.

## Run it

You need Node.js.

```
cd web
npm install
npm run dev
```

Then open http://localhost:5190. This talks to the live backend, so don't send made-up gifts to real couples. [web/README.md](web/README.md) explains the tests and the separate test backend.

## What is where

| Folder | What it holds |
|---|---|
| [`web/`](web) | The app: screens, database rules and tests |
| [`design/`](design) | Design system, early HTML screens, painted art, film, case study and social posts |
| [`docs/`](docs) | Research, brief, flow and [every design decision with its reason](docs/04-design-decisions.md) |

The Firebase values in `web/lib/cloud/config.ts` are meant to be public. [`web/firestore.rules`](web/firestore.rules) decides who can read or write what.

## Credits and use

The paintings come from the Cleveland Museum of Art's Open Access collection (CC0), listed in [design/art/sources.md](design/art/sources.md). The film's voice was made with [ElevenLabs](https://elevenlabs.io). Fonts, sounds and the UPI apps' logos belong to their owners.

There is no open-source licence. You are welcome to read the code, but please ask before you reuse it.
