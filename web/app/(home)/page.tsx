import type { Metadata } from "next";
import { Count } from "@/components/count";
import { Hero } from "@/components/home/hero";
import { LastEnvelope, Posters } from "@/components/home/posters";
import { Questions } from "@/components/home/questions";
import { Steps } from "@/components/home/steps";

import { EMAIL, writeTo } from "@/lib/site";

/** The only page search engines may list. */
export const metadata: Metadata = { robots: { index: true, follow: true }, alternates: { canonical: "/" } };

const GIFTS = [
  { from: "The Sharma family", wish: "सदा सुखी रहो", lang: "hi", amt: "₹501", how: "UPI" },
  { from: "Rekha Mausi", wish: "दूधो नहाओ, पूतो फलो", lang: "hi", amt: "₹21,000", how: "Cash" },
  { from: "Imran & Sana Sheikh", wish: "Mubarak ho!", amt: "₹5,101", how: "UPI" },
  { from: "The Patil family, Nashik", wish: "खूप खूप शुभेच्छा", lang: "mr", amt: "₹2,100", how: "Cash" },
  { from: "Office friends, Pune", wish: "From all fourteen of us. Come back soon!", amt: "₹15,000", how: "UPI" },
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#why">Skip to the page</a>
      <Count what="opened" />
      <Hero />

      <section id="why" className="why">
        <div className="wrap">
          <table className="versus">
            <caption className="sr">A paper envelope next to Shubh Lifafa</caption>
            <thead><tr>
              <th scope="col"><div aria-hidden="true"><div className="env-plain"><i>From</i><i /></div></div>Paper envelope</th>
              <th scope="col"><div aria-hidden="true"><div className="env-front"><p className="word" lang="hi">शगुन</p><p className="names">The Sharmas</p></div></div>Shubh Lifafa</th>
            </tr></thead>
            <tbody>
              <tr><td>No name on it</td><td>A name on every gift</td></tr>
              <tr><td>Cash to count</td><td>Money in your bank</td></tr>
              <tr><td>Forgotten in a year</td><td>A list you keep</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="day" className="day">
        <div className="wrap">
          <h2>What your guests do</h2>
          <p className="say">They don't need an app or an account. <a href="/guest">Try it yourself</a></p>
        </div>
        <Steps />
      </section>

      <Posters />

      <section id="ledger" className="book on-dark">
        <div className="wrap two">
          <div>
            <h2>All your shagun in one list</h2>
            <p>Every gift goes in, UPI and cash, with the name and the blessing. You can save the whole list in Excel.</p>
          </div>
          <table className="reg">
            <caption>An example list</caption>
            <thead><tr><th scope="col">From</th><th scope="col">Amount</th></tr></thead>
            <tbody>
              {GIFTS.map(g => <tr key={g.from}><td><b>{g.from}</b><span lang={g.lang}>{g.wish}</span></td><td><b>{g.amt}</b><span>{g.how}</span></td></tr>)}
            </tbody>
          </table>
        </div>
      </section>

      <section id="promise" className="promise">
        <div className="wrap">
          <h2>Your money stays yours</h2>
          <dl>
            <div><dt>We never touch the money</dt><dd>It goes straight to your bank account.</dd></div>
            <div><dt>Only you see the amounts</dt><dd>You, your partner and anyone you add. Other guests can't.</dd></div>
            <div><dt>It's free</dt><dd>We don't take a cut from any gift.</dd></div>
          </dl>
        </div>
      </section>

      <section id="questions" className="ask-us">
        <div className="wrap two"><h2>Questions</h2><Questions /></div>
      </section>

      <section className="last on-dark">
        <div className="wrap">
          <div className="holds"><LastEnvelope /></div>
          <h2>Now make yours</h2>
          <a className="btn btn-primary light" href="/couple-setup">Make your envelope</a>
        </div>
        <footer className="wrap"><span><b lang="hi">शुभ लिफ़ाफ़ा</b> Shubh Lifafa</span><span>Questions or feedback: <a href={writeTo("feedback")}>{EMAIL}</a></span><span><a href="/privacy">Privacy</a></span><span>Paintings adapted from the open collection of the Cleveland Museum of Art.</span></footer>
      </section>
    </>
  );
}
