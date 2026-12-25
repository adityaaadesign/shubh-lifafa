import type { Metadata, Viewport } from "next";
import { fonts } from "@/lib/fonts";
import "@/styles/components.css";
import "@/styles/guest.css";
import "@/styles/sheet.css";
import "@/styles/guest-plus.css";

export const metadata: Metadata = { title: "Give shagun: Shubh Lifafa", robots: { index: false }, formatDetection: { telephone: false } };
export const viewport: Viewport = { themeColor: "#12301F", viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function GuestLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={fonts}><body>{children}</body></html>;
}
