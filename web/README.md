# Shubh Lifafa, the Next.js site

Next.js (App Router) + TypeScript. Screens are React; the look is the "Lifafa garden" tokens in `styles/tokens.css`.

- `app/(home)` landing, `app/(guest)` the guest page, `app/(couple)` setup, posters and Shagun list. Each group has its own root layout, so their styles never mix.
- `components/` screens. `components/guest/store.ts` holds the guest flow; `load()` and `deliver()` there are the two places for a server.
- `lib/engines/` the QR maker, posters, Hindi names, Excel file and petals, moved over unchanged from `design/system/`.
- Libraries: motion, vaul, Radix (dialog, accordion), sonner, zustand, react-hook-form + zod, number-flow, lucide.

```
npm run dev      # http://localhost:5190
npm test         # old poster links, QR codes and the Excel file stay identical
npm run build && npm start
node tests/walk.mjs   # with the site running: walks every screen in Chrome, pictures in shots/
```
`npm run dev` talks to the live backend. To try things without touching it, run the test backend and `sh tests/serve.sh` (below).

## Where it runs

Cloudflare Pages, at https://shubh-lifafa.pages.dev. `npx next build` writes plain files to `out/`; `public/_redirects` and `public/_headers` set the redirects and headers. `npm start` serves `out/` the same way on http://localhost:5190 (`tests/static.mjs`). The old address, shubh-lifafa.vercel.app, stays so that printed posters keep working.

## Backend (Firebase, free plan)

- `lib/cloud/config.ts` says which backend; `couple.ts` is sign-in and live list; `send.ts` is the guest's one gift. `firestore.rules` decides who may do what.
- Tests use a backend on this computer, never the real one: `sh tests/backend.sh`, then `sh tests/serve.sh` (port 5191), then `node tests/rules.mjs`, `together.mjs`, `edge.mjs`, `walk.mjs`, `scan.mjs`.
- `config.ts` points at the real project, `shubh-lifafa` (database in Mumbai). These values are public by design. To change rules: `firebase deploy --only firestore:rules -P shubh-lifafa`. Pushing to `main` puts the site live, so only on the owner's yes.

## Since 2027-01-01
- `lib/site.ts` holds the site's address and contact email. The visit counter only counts on that address.
- Visit totals: Firebase console, Firestore, `counts`, one record per day in India. `opened` home page, `tried` guest page, `sealed` envelopes, `started` envelopes, `signed` in. They include people trying the sample envelope.
- `tests/launch.mjs` checks deleting, counting, the privacy page and what links and search engines are told.
- `tests/old-posters.mjs` opens links made by the first site, and one saved by the December version, in today's guest page.
- `tests/share-picture.mjs` makes `public/share.jpg`.
- If you change what is kept, change `app/(home)/privacy/page.tsx` with it.
- Publish `firestore.rules` before a version of the site that needs them.
