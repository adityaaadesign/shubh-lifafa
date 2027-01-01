import type { ReactNode } from "react";

/** `paper`: the bottom of the screen is pale, so the home bar is black.
    An iPhone 17 Pro, 402 x 874 points of screen. Everything inside is sized from the phone's own width (--u is one point). */
export function IPhone({ children, paper }: { children: ReactNode; paper?: boolean }) {
  return (
    <span className="iph">
      <span className="iph-body">
        <i className="iph-key k1" /><i className="iph-key k2" /><i className="iph-key k3" /><i className="iph-key k4" /><i className="iph-key k5" />
        <span className={"iph-glass" + (paper ? " on-paper" : "")}>
          {children}
          <span className="iph-status" aria-hidden="true">
            <b>9:41</b><i />
            <svg viewBox="0 0 76 14" fill="currentColor">
              <rect y="8.5" width="3.2" height="4.5" rx="1" /><rect x="4.9" y="6.2" width="3.2" height="6.8" rx="1" /><rect x="9.8" y="3.6" width="3.2" height="9.4" rx="1" /><rect x="14.7" y="1" width="3.2" height="12" rx="1" />
              <g transform="translate(25 1)"><path d="M8 2.2c2.5 0 4.8 1 6.5 2.6l1.2-1.3A11 11 0 0 0 8 .4 11 11 0 0 0 .3 3.5l1.2 1.3A9.3 9.3 0 0 1 8 2.2Zm0 3.5c1.6 0 3 .6 4.1 1.6l1.2-1.3A7.8 7.8 0 0 0 8 3.9a7.8 7.8 0 0 0-5.3 2.1l1.2 1.3A6 6 0 0 1 8 5.7Zm0 3.4c.7 0 1.3.2 1.8.6L8 11.6 6.2 9.7c.5-.4 1.1-.6 1.8-.6Z" /></g>
              <rect x="48.5" y=".5" width="24" height="12.5" rx="4" fill="none" stroke="currentColor" strokeOpacity=".45" /><rect x="50.2" y="2.2" width="20.6" height="9.1" rx="2.5" /><path d="M74 4.8v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity=".5" />
            </svg>
          </span>
          <i className="iph-home" />
        </span>
      </span>
    </span>
  );
}
