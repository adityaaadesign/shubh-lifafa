import type { Metadata } from "next";
import { SITE } from "./site";

/** The title, line and picture that WhatsApp, LinkedIn and X show for a link. A poster's link shows the same ones: the couple's names never reach our server, so they can't appear there. */
export const share = (title: string, description: string): Metadata => {
  const images = [{ url: "/share.jpg", width: 1200, height: 630, alt: "A green envelope painted with lotuses, with the words: A little from everyone, all for you two" }];
  return { metadataBase: new URL(SITE), title, description, openGraph: { type: "website", siteName: "Shubh Lifafa", locale: "en_IN", title, description, images }, twitter: { card: "summary_large_image", title, description, images } };
};
