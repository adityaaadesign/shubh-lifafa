"use client";
import { motion, useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IPhone } from "./iphone";

const STEPS = [
  { t: "Scan the poster", s: "Your envelope opens.", alt: "Phone showing Ananya and Rohan's sealed envelope with a Give shagun button" },
  { t: "Choose an amount", s: "We add ₹1 for good luck.", alt: "Phone showing amounts of 100, 500 and 1,000 rupees with a one rupee coin added" },
  { t: "Write a blessing", s: "Then they pay in their UPI app.", alt: "Phone asking who the shagun is from, with a blessing to pick" },
  { t: "Seal it", s: "They see your thank-you.", alt: "Phone showing the sealed envelope and a thank-you from the couple" },
];
const paper = (i: number) => i === 1 || i === 2;
const shot = (i: number) => `/art/screens/iphone-${i + 1}.webp`;

/** Computers: one phone stays put and changes screen as you read down. Phones: swipe through the four. */
export function Steps() {
  const [now, setNow] = useState(0);
  return (
    <div className="walk">
      <div className="walk-phone" aria-hidden="true">
        <IPhone paper={paper(now)}>
          {STEPS.map((s, i) => (
            <motion.span className="walk-screen" key={s.t} initial={false} animate={{ opacity: i <= now ? 1 : 0, y: i <= now ? 0 : 40 }} transition={{ type: "spring", duration: .7, bounce: 0 }}>
              <Image src={shot(i)} width={804} height={1748} sizes="345px" alt="" />
            </motion.span>
          ))}
        </IPhone>
      </div>
      <ol className="steps" tabIndex={0} aria-label="What guests do, in four steps">
        {STEPS.map((s, i) => <Step key={s.t} {...s} i={i} on={i === now} seen={() => setNow(i)} />)}
      </ol>
    </div>
  );
}
function Step({ t, s, alt, i, on, seen }: (typeof STEPS)[number] & { i: number; on: boolean; seen(): void }) {
  const li = useRef<HTMLLIElement>(null), mid = useInView(li, { margin: "-50% 0px -50% 0px" });
  useEffect(() => { if (mid) seen(); }, [mid]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <li ref={li} className={on ? "on" : ""}>
      <IPhone paper={paper(i)}><Image src={shot(i)} width={804} height={1748} sizes="(max-width: 999px) 68vw, 1px" alt={alt} /></IPhone>
      <h3>{t}</h3><p>{s}</p>
    </li>
  );
}
