import type { NextConfig } from "next";

// Cloudflare gets plain files in out/ (its redirects and headers are in public/_redirects and public/_headers). Vercel, the old address, still runs the server build.
const onVercel = !!process.env.VERCEL;
const shared: NextConfig = {
  distDir: process.env.NEXT_PUBLIC_EMU ? ".next-test" : ".next", // the copy that talks to the test backend sits beside the real one
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: __dirname },
  experimental: { globalNotFound: true },
};
const config: NextConfig = !onVercel ? { ...shared, output: "export", images: { unoptimized: true } } : {
  ...shared,
  env: { NEXT_PUBLIC_SITE: "https://shubh-lifafa.vercel.app" }, // until the old address forwards to the new one
  images: { formats: ["image/webp"], minimumCacheTTL: 86400 },
  // The site's older addresses keep working, printed posters included.
  redirects: async () => [
    { source: "/heroes", destination: "/", permanent: false },
    { source: "/landing", destination: "/", permanent: false },
    ...["guest", "couple-setup", "poster-maker", "ledger"].map(p => ({ source: `/${p}.html`, destination: `/${p}`, permanent: false })),
  ],
  headers: async () => [
    { source: "/:path+", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }, // search engines may list the first page and nothing else
    { source: "/(.*)", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "no-referrer" }] },
    { source: "/art/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
  ],
};
export default config;
