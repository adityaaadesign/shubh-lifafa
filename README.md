# Shubh Lifafa (शुभ लिफ़ाफ़ा)

Wedding shagun by UPI, with a blessing. Guests scan a poster at the wedding, pay the couple directly and seal an envelope. The couple keeps one private list. The app never holds money.

Live test version: https://shubh-lifafa.vercel.app

- `web/` the app (Next.js), see [web/README.md](web/README.md)
- `design/` design system, screens, painted art, film and case study
- `docs/` research, brief, flow and every design decision with its reason

The couple's side signs in with Google; guests need no account. Gifts are kept in Firebase (free plan), and `web/firestore.rules` decides who can read them.

Fonts, art and sound have their own licences; the sources are noted beside them.
