# Shubh Lifafa, the Next.js site

Next.js (App Router) + TypeScript. Screens are React; the look is the "Lifafa garden" tokens in `styles/tokens.css`.

- `app/(home)` landing, `app/(guest)` the guest page, `app/(couple)` setup, posters and Shagun list. Each group has its own root layout, so their styles never mix.
- `components/` screens. `components/guest/store.ts` holds the guest flow; `load()` and `deliver()` there are the two places for a server.
- `lib/engines/` the QR maker, posters, Hindi names, Excel file and petals, moved over unchanged from `design/system/`.
- Libraries: motion, vaul, Radix (dialog, accordion), sonner, zustand, react-hook-form + zod, input-otp, number-flow, lucide.

```
npm run dev      # http://localhost:5190
npm test         # old poster links, QR codes and the Excel file stay identical
npm run build && npm start
node tests/walk.mjs   # with the site running: walks every screen in Chrome, pictures in shots/
```
On this computer, set `npm_config_cache=D:/Apps/npm-cache` before installing.
