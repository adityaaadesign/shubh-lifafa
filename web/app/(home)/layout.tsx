import type { Metadata, Viewport } from "next";
import { fonts } from "@/lib/fonts";
import "@/styles/components.css";
import "@/styles/poster.css";
import "@/styles/landing.css";
import "@/styles/hero-live.css";
import "@/styles/home.css";

export const metadata: Metadata = {
  title: "Shubh Lifafa: wedding shagun by UPI, with a blessing",
  description: "Put a QR poster at your wedding. Guests scan it, send shagun by UPI and write a blessing.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#14463B" };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={fonts}><body>{children}</body></html>;
}
