import type { Metadata } from "next";
import { EMAIL, writeTo } from "@/lib/site";

// Every line here was checked against the code and firestore.rules. Change what we keep, and change this page with it.
export const metadata: Metadata = { title: "Privacy: Shubh Lifafa", description: "What Shubh Lifafa keeps, who can see it, and how to delete it." };

export default function Privacy() {
  return (
    <div className="policy">
      <header><a className="logo" href="/"><b lang="hi">शुभ लिफ़ाफ़ा</b><span>Shubh Lifafa</span></a></header>
      <main className="wrap">
        <h1>Privacy</h1>
        <p className="say">We keep what a couple needs for their shagun list. We don't sell it, and there are no adverts.</p>

        <h2>What we keep</h2>
        <h3 id="guests">If you are a guest</h3>
        <p>Your name as you typed it, the amount, your blessing and the time. You don't need an account, and we don't ask for a phone number or email.</p>
        <h3>If you are the couple</h3>
        <ul>
          <li>Your names, wedding date and UPI ID. If you are saving for something, its name and amount.</li>
          <li>The email address and account number of your Google account. Google's sign-in record also holds your Google name and photo. We don't use those two.</li>
          <li>The email address of your partner, and the names and email addresses of people you add. We also keep when they last opened the list.</li>
          <li>Cash gifts that you or your helpers write down: who gave, how much, the blessing, when, and who added it.</li>
        </ul>
        <h3>Visit counts</h3>
        <p>Five totals for each day: the home page opened, the guest page tried, an envelope sealed, an envelope started, and a sign-in. We store only the totals, with no names, amounts or UPI IDs. We don't use cookies for this. Your browser remembers what it has counted until you close the tab.</p>

        <h2>What we never see</h2>
        <p>Your bank account, your UPI PIN, or whether a payment went through. The money goes from the guest's UPI app to the couple's bank. It never comes to us.</p>

        <h2>Why we keep it</h2>
        <p>To show the couple their gifts and blessings, and to make sure only the right people can open the list. The counts show us which steps people reach.</p>

        <h2>Who can see it</h2>
        <ul>
          <li><b>The couple and the people they add</b> see every gift, amount and blessing.</li>
          <li><b>Guests</b> can't see gifts, amounts or who else gave. If there is a goal, they see how close it is, in %.</li>
          <li><b>Anyone with the poster or its link</b> can read the couple's names, wedding date, UPI ID and the name of their goal.</li>
          <li><b>We</b> can open the database, to fix a problem or to answer you.</li>
          <li><b>Google</b> runs the database and the sign-in. <b>Cloudflare</b> runs the website, and <b>Vercel</b> forwards our old web address to it. Like any website's hosts, they receive your IP address and browser type.</li>
        </ul>

        <h2>Where it is</h2>
        <p>The database is in Mumbai, on Google's servers. Google handles sign-in in the United States. Cloudflare and Vercel have servers in several countries.</p>

        <h2>What stays on your phone or computer</h2>
        <p><b>Guests:</b> your unfinished envelope, so you can go to your UPI app and come back. Once it reaches the couple, the amount and blessing are wiped. Your name stays in your browser until you clear its data for this site.</p>
        <p><b>Couples:</b> a copy of your list, so it opens without internet, and your poster settings. Signing out removes them. Close the list in other tabs first. A poster picture you upload is never sent to us.</p>

        <h2>How to delete it</h2>
        <ul>
          <li><b>One gift:</b> open it in your shagun list and tap Remove this gift. For a UPI gift, first say whether it is in your bank.</li>
          <li><b>Everything:</b> open More in your shagun list, then Delete envelope. On a computer it is under People and Excel. The envelope, the gifts and the people you added are deleted from our database. We keep only the envelope's code, so nobody else can use your posters.</li>
          <li><b>Your Google sign-in record:</b> write to us from that email address. Google says its copies go within 180 days of deletion.</li>
          <li><b>A gift you gave as a guest:</b> ask the couple, or write to us with your name and theirs.</li>
        </ul>
        <p>Until someone deletes it, the list stays. It has no end date yet.</p>

        <h2>Write to us</h2>
        <p>Shubh Lifafa is made by Aditya Bhosale. For questions or to delete something: <a href={writeTo("privacy")}>{EMAIL}</a></p>
        <p className="quiet">Last changed on 2 January 2027.</p>
      </main>
    </div>
  );
}
