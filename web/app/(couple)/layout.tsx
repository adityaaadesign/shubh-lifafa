import type { Metadata, Viewport } from "next";
import { fonts } from "@/lib/fonts";
import { share } from "@/lib/share";
import { Notes } from "@/components/notes";
import "@/styles/components.css";
import "@/styles/board.css";
import "@/styles/poster.css";
import "@/styles/ledger.css";
import "@/styles/share.css";
import "@/styles/app.css";
import "@/styles/sheet.css";
import "@/styles/maker.css";
import "@/styles/couple-plus.css";

export const metadata: Metadata = { ...share("Shubh Lifafa", "Make your envelope and keep your shagun list."), robots: { index: false }, formatDetection: { telephone: false } };
export const viewport: Viewport = { themeColor: "#12301F", viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function CoupleLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={fonts}><body className="couple">{children}<Notes /></body></html>;
}
