"use client";
import { useEffect, useRef, useState } from "react";
import { start } from "@/lib/engines/hero-live";
import { Compare } from "./compare";

/** The first screen: a flower rangoli of thousands of petals that parts under the finger and settles back. */
export function Hero() {
  const hero = useRef<HTMLElement>(null), [past, setPast] = useState(false);
  useEffect(() => {
    const h = hero.current!, b = new URLSearchParams(location.search).get("b"); if (b) document.documentElement.dataset.b = b; start(h);
    const see = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: "-76px 0px 0px" }); see.observe(h);
    return () => see.disconnect();
  }, []);
  return (
    <>
      <header className="nav">
        <a className="logo" href="#main"><b lang="hi">शुभ लिफ़ाफ़ा</b><span>Shubh Lifafa</span></a>
        <a className="enter" href="/couple-setup#signin">Sign in</a>
      </header>
      <div className={"bar" + (past ? " on" : "")} inert={!past}>
        <a className="logo" href="#main"><b lang="hi">शुभ लिफ़ाफ़ा</b></a>
        <a className="bar-go" href="/couple-setup">Make your envelope</a>
      </div>
      <main id="main" ref={hero} className="hero" data-h="petals" suppressHydrationWarning>
        <canvas aria-hidden="true" />
        <div className="in">
          <h1><span>A little from</span> <span>everyone, all</span> <span>for you two</span></h1>
          <p className="tell">Guests pay by UPI and leave a blessing. It goes straight to you.</p>
          <div className="ways"><a className="btn" href="/couple-setup">Make your envelope</a><a className="btn try" href="/guest">Try it as a guest</a></div>
          <p className="new">Shagun is the money guests give at an Indian wedding. UPI is how India pays by phone.</p>
        </div>
      </main>
      <Compare />
    </>
  );
}
