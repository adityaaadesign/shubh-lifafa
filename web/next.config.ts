import type { NextConfig } from "next";

const config: NextConfig = {
  distDir: process.env.NEXT_PUBLIC_EMU ? ".next-test" : ".next", // the copy that talks to the test backend sits beside the real one
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: __dirname },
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
