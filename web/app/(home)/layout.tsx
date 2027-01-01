import type { Metadata, Viewport } from "next";
import { fonts } from "@/lib/fonts";
import { share } from "@/lib/share";
import "@/styles/components.css";
import "@/styles/poster.css";
import "@/styles/landing.css";
import "@/styles/hero-live.css";
import "@/styles/iphone.css";
import "@/styles/home.css";
import "@/styles/home-buttons.css";

export const metadata: Metadata = {
  ...share("Shubh Lifafa: wedding shagun by UPI, with a blessing", "Put a QR poster at your wedding. Guests scan it, send shagun by UPI and write a blessing."),
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#14463B" };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={fonts}><body>{children}</body></html>;
}
