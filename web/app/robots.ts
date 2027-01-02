import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
export const dynamic = "force-static";
// Nothing is blocked here on purpose: a search engine has to open a page to read that it must leave it out (next.config.ts).
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/" }, sitemap: SITE + "/sitemap.xml" }; }
