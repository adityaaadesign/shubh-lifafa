import { useSyncExternalStore } from "react";

type Pay = { upi: string; names: string[]; amount: number; from: string };

/** The payment link. A QR has limited room, so it drops the note first, then the name; the amount and UPI ID always stay. */
export function payLink({ upi, names, amount, from }: Pay, room = Infinity) {
  const e = encodeURIComponent;
  // some UPI apps refuse other letters in the note
  const note = ("Shagun from " + from).normalize("NFKD").replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, 45);
  const must = `upi://pay?pa=${e(upi).replace("%40", "@")}&am=${amount}.00&cu=INR`;
  const name = `&pn=${e(names.join(" and "))}`, tn = `&tn=${e(note === "Shagun from" ? "Shagun" : note)}`;
  return [must + name + tn, must + name, must + `&pn=${e(names[0])}`, must].find(l => l.length <= room) || must;
}
/** Opens a UPI app on the couple's ID, to see whose name it shows. Only an extra, apps may refuse links: pasting the ID always comes first. */
export const checkLink = (upi: string, names: string) => `upi://pay?pa=${encodeURIComponent(upi).replace("%40", "@")}&pn=${encodeURIComponent(names)}&cu=INR`;

/* iPhones have no "choose an app" step: a plain upi:// link opens whichever app iOS likes, often WhatsApp.
   So there we name the app. Each has its own address and takes the same details.
   The height makes the four logos look the same size. */
export const APPS = [
  { name: "Google Pay", to: "gpay://upi/pay", logo: "/art/upi/gpay.svg", height: 23 },
  { name: "PhonePe", to: "phonepe://pay", logo: "/art/upi/phonepe.svg", height: 25 },
  { name: "Paytm", to: "paytmmp://pay", logo: "/art/upi/paytm.svg", height: 18 },
  { name: "BHIM", to: "bhim://upi/pay", logo: "/art/upi/bhim.svg", height: 17 },
];
export const inApp = (to: string, upiLink: string) => to + upiLink.slice(upiLink.indexOf("?"));

/** UPI links only open on phones. Touch plus a phone-sized screen; iPads and computers get the QR. ?on=phone and ?on=iphone force it for testing. */
export type Device = "phone" | "iphone" | "computer";
function look(): Device {
  const on = new URLSearchParams(location.search).get("on");
  if (on === "iphone" || (!on && /iPhone|iPod/.test(navigator.userAgent))) return "iphone";
  if (on) return on === "phone" ? "phone" : "computer";
  return matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600 ? "phone" : "computer";
}
let seen: Device | undefined;
export const useDevice = () => useSyncExternalStore(() => () => {}, () => (seen ??= look()), () => "phone" as Device);
