import type { Metadata, Viewport } from "next";
import { fonts } from "@/lib/fonts";
import "@/styles/components.css";
import "@/styles/landing.css";
import "@/styles/home.css";

export const metadata: Metadata = { title: "Shubh Lifafa: nothing at this address", robots: { index: false } };
export const viewport: Viewport = { themeColor: "#14463B" };

/** The whole page for an address that doesn't exist. Built as 404.html, which Cloudflare shows for every unknown address. */
export default function NotFound() {
  return (
    <html lang="en" className={fonts}><body>
    <main className="lost">
      <div className="env-front"><p className="word" lang="hi">शगुन</p><span className="blank" /><span className="blank short" /></div>
      <h1>There's nothing at this address</h1>
      <p>If you scanned a poster, scan it once more.</p>
      <a className="btn btn-primary light" href="/">Go to the home page</a>
    </main>
    </body></html>
  );
}
