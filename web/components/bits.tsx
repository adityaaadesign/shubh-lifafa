import { clsx } from "clsx";
import { ChevronLeft, Lock } from "lucide-react";
import { useEffect, useRef } from "react";

export function Coin({ className }: { className?: string }) {
  return (
    <svg className={clsx("coin", className)} viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="26" fill="#E2C27A" /><circle cx="28" cy="28" r="26" fill="none" stroke="#9A7628" strokeWidth="2" />
      <circle cx="28" cy="28" r="20.5" fill="none" stroke="#9A7628" strokeWidth="1.3" /><path d="M12 20a17 17 0 0 1 10-8" stroke="#F3E2B4" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <text x="28" y="35" textAnchor="middle" style={{ fontFamily: "var(--font-ui)" }} fontWeight="700" fontSize="19" fill="#5A4212">₹1</text>
    </svg>
  );
}
export const Arch = () => (
  <svg className="arch" viewBox="0 0 312 90" aria-hidden="true">
    <path d="M0 90V60C0 40 40 30 80 26C120 22 140 12 156 0C172 12 192 22 232 26C272 30 312 40 312 60V90Z" fill="#F7F1E5" />
    <path d="M8 90V62C8 46 44 37 82 33C120 29 142 20 156 9C170 20 192 29 230 33C268 37 304 46 304 62V90" fill="none" stroke="#9A7628" strokeWidth="1.25" />
  </svg>
);
export const Pocket = () => (
  <svg className="pocket" viewBox="0 0 360 70" aria-hidden="true">
    <clipPath id="pocket-clip"><path d="M0 12C70 16 130 22 180 36C230 22 290 16 360 12V70H0Z" /></clipPath>
    <image href="/art/looks/a-pocket.webp" y="2" width="360" height="70" preserveAspectRatio="xMidYMid slice" clipPath="url(#pocket-clip)" />
    <path className="e-edge" d="M0 12C70 16 130 22 180 36C230 22 290 16 360 12" />
  </svg>
);
export const Private = ({ children }: { children: React.ReactNode }) => <p className="private"><Lock size={16} aria-hidden="true" />{children}</p>;
export const Back = ({ onClick }: { onClick(): void }) => <button type="button" className="back" aria-label="Back" onClick={onClick}><ChevronLeft size={26} aria-hidden="true" /></button>;

/** A screen's title. When a new screen arrives it takes the focus, so a screen reader reads it out. */
let first = true;
export function Title({ children, className }: { children: React.ReactNode; className?: string }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (first) { first = false; return; } h.current?.focus({ preventScroll: true }); }, []);
  return <h2 ref={h} tabIndex={-1} className={className}>{children}</h2>;
}
export function Qr({ svg, className }: { svg: string; className?: string }) { return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />; }
