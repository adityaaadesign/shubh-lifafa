import { useEffect, useRef, useState } from "react"
import { useIsStaticRenderer } from "framer"

const FILM = "https://framerusercontent.com/assets/wEiM0qscXQSipjuHda9nxLe8A.mp4"
const FILM_WITH_SOUND = "https://framerusercontent.com/assets/TRGjdIbAxVifCwKZanMBYGFTn4.mp4"
const POSTER = "https://framerusercontent.com/images/4szB8TCaGM9SHiZOoc2dfhxCXRg.jpg"

const css = `
.sl-case { --page: #E8E1D0; --panel: #DDD4BF; --light: #F1ECDF; --ink: #332107; --soft: #665944; --line: rgb(51 33 7 / .16);
  color: var(--ink); font: 400 1.125rem/1.55 Switzer, system-ui, sans-serif; container-type: inline-size; overflow-x: clip; -webkit-font-smoothing: antialiased; }
.sl-case *, .sl-case *::before { box-sizing: border-box; }
.sl-case :is(h1, h2, p, dl, dd, ol, figure) { margin: 0; padding: 0; } .sl-case ol { list-style: none; }
.sl-case :is(img, video) { display: block; width: 100%; height: auto; }
.sl-case .wrap { width: 100%; }
.sl-case > section { padding-top: clamp(88px, 11cqi, 152px); }
.sl-case h2 { font-weight: 600; font-size: clamp(1.9rem, 3.8cqi, 3rem); line-height: 1.06; letter-spacing: -.04em; max-width: 21ch; margin-bottom: 28px; text-wrap: balance; }
.sl-case section > p { max-width: 34em; font-size: 1.25rem; text-wrap: pretty; } .sl-case section > p + p { margin-top: 16px; }
.sl-case a { color: inherit; text-underline-offset: 4px; }
.sl-case :is(a, button, .flow):focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
.sl-case .facts { color: var(--soft); font-size: 1.25rem; max-width: 34em; text-wrap: pretty; } .sl-case .facts a { color: var(--ink); font-weight: 500; white-space: nowrap; }
.sl-case .film { position: relative; margin-top: clamp(40px, 5cqi, 64px); } .sl-case .film video { aspect-ratio: 16 / 9; border-radius: 24px; border: 1px solid var(--line); background: var(--page); }
.sl-case .bar { display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; }
.sl-case :is(button, .go) { min-height: 48px; padding: 0 22px; border: 0; border-radius: 100px; background: var(--light); color: var(--ink); font: 500 1rem/1 Switzer, system-ui, sans-serif; cursor: pointer; display: inline-flex; align-items: center; text-decoration: none; transition: transform 160ms cubic-bezier(.23, 1, .32, 1), background-color 160ms ease; }
.sl-case :is(.sound, .go) { background: var(--ink); color: var(--page); } .sl-case button:active, .sl-case .go:active { transform: scale(.97); }
@media (hover: hover) { .sl-case button:hover { background: #fff; } .sl-case :is(.sound, .go):hover { background: #4a3413; } }
.sl-case .go { margin-top: 16px; }
.sl-case dialog { width: min(1280px, 100vw - 32px); max-width: none; padding: 0; border: 0; background: none; } .sl-case dialog video { border-radius: 16px; max-height: 84vh; background: var(--page); } .sl-case dialog::backdrop { background: rgb(30 19 3 / .86); } .sl-case dialog button { margin-top: 12px; }
.sl-case .screen { position: relative; } .sl-case .pause { position: absolute; right: 16px; bottom: 16px; width: 48px; padding: 0; justify-content: center; background: var(--ink); color: var(--page); transition: opacity 160ms ease, transform 160ms cubic-bezier(.23, 1, .32, 1), background-color 160ms ease; }
.sl-case .pause .i-play, .sl-case .pause.off .i-pause { display: none; } .sl-case .pause.off .i-play { display: inline; } .sl-case .pause:focus-visible { outline-color: var(--light); box-shadow: 0 0 0 8px var(--ink); }
@media (hover: hover) and (pointer: fine) { .sl-case .pause:hover { background: #4a3413; } .sl-case .pause:not(.off, :focus-visible) { opacity: 0; } .sl-case .screen:hover .pause { opacity: 1; } }
@container (max-width: 599px) { .sl-case .pause { right: 8px; bottom: 8px; } }
@media (prefers-reduced-motion: no-preference) { .sl-case dialog[open] { transition: opacity 240ms ease, transform 240ms cubic-bezier(.23, 1, .32, 1); @starting-style { opacity: 0; transform: scale(.97); } } }
.sl-case .compare { --g: clamp(32px, 5cqi, 64px); display: flex; gap: var(--g); max-width: 1040px; margin-top: clamp(40px, 5cqi, 64px); }
.sl-case .compare figure { flex: var(--r, 1) 1 0; min-width: 0; }
.sl-case .compare img, .sl-case .flow img { border-radius: 11% / 5.2%; box-shadow: 0 0 0 1px var(--line); } .sl-case .posters figure:not(:first-child) img { border-radius: 4px; }
.sl-case figcaption { margin-top: 14px; font-size: 1rem; line-height: 1.4; color: var(--soft); } .sl-case figure b { display: block; font-weight: 600; color: var(--ink); }
.sl-case .kept { position: relative; } .sl-case .compare .kept::before { content: ""; position: absolute; left: calc(var(--g) / -2 - 3px); width: 6px; border: solid #A3333A; border-width: 0 1.5px; inset-block: 0; }
.sl-case .flow { display: grid; grid-auto-flow: column; grid-auto-columns: min(58cqi, 172px); gap: 17px; overflow-x: auto; margin-top: clamp(56px, 7cqi, 88px); padding: 2px 2px 16px; scroll-snap-type: x proximity; }
.sl-case .flow li { scroll-snap-align: start; } .sl-case .flow b { display: block; margin-top: 12px; font-weight: 600; }
.sl-case .full { border-radius: 24px; margin-top: clamp(40px, 5cqi, 64px); }
.sl-case .rows { max-width: 1040px; border-bottom: 1px solid var(--line); } .sl-case .rows > div { border-top: 1px solid var(--line); padding-block: 24px; }
.sl-case dt { font-weight: 600; font-size: 1.625rem; line-height: 1.12; letter-spacing: -.04em; text-wrap: balance; } .sl-case dd { margin-top: 10px; color: var(--soft); max-width: 32em; }
.sl-case .end { margin-top: clamp(88px, 11cqi, 152px); padding-block: 28px 64px; border-top: 1px solid var(--line); color: var(--soft); font-size: 1rem; } .sl-case .end p { max-width: 70ch; }
@container (min-width: 760px) { .sl-case .rows > div { display: grid; grid-template-columns: 2fr 3fr; } .sl-case .rows dt { padding-right: 32px; } .sl-case .rows dd { margin: 0; padding-left: 36px; position: relative; }
  .sl-case .rows dd::before { content: ""; position: absolute; left: 0; inset-block: -24px; width: 6px; border: solid #A3333A; border-width: 0 1.5px; } }
@container (min-width: 960px) { .sl-case .flow { grid-auto-columns: minmax(0, 1fr); overflow: visible; } }
@container (max-width: 599px) {
  .sl-case section > p, .sl-case .facts { font-size: 1.125rem; }
  .sl-case .film {  } .sl-case .film video { border-radius: 16px; }
  .sl-case .compare { --g: 20px; display: grid; grid-template-columns: 1fr 1fr; row-gap: 36px; } .sl-case .compare .kept { grid-column: 1 / -1; padding-top: 36px; } .sl-case .compare .kept img { width: min(100%, 320px); }
  .sl-case .compare .kept::before { inset: 0 0 auto; width: auto; height: 6px; border-width: 1.5px 0; }
  }
@media (max-width: 809px) { .sl-case .full { width: min(100%, 320px); border-radius: 36px; } }
`

/**
 * The Shubh Lifafa case study.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1040
 */
export default function ShubhLifafaCaseStudy(props: any) {
    const still = useIsStaticRenderer()
    const film = useRef<HTMLVideoElement>(null)
    const loud = useRef<HTMLVideoElement>(null)
    const dialog = useRef<HTMLDialogElement>(null)
    const [wanted, setWanted] = useState(true)
    const [seen, setSeen] = useState(false)
    const [open, setOpen] = useState(false)

    // Still for people who turn motion off, and only playing while it is on screen
    useEffect(() => {
        if (still || !film.current) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setWanted(false)
        const io = new IntersectionObserver((e) => setSeen(e[0].isIntersecting), { threshold: 0.25 })
        io.observe(film.current)
        return () => io.disconnect()
    }, [still])
    useEffect(() => {
        const v = film.current
        if (!v) return
        if (wanted && seen && !open) v.play().catch(() => {})
        else v.pause()
    }, [wanted, seen, open])

    const watch = () => {
        dialog.current?.showModal()
        setOpen(true)
        if (loud.current) {
            loud.current.currentTime = 0
            loud.current.play().catch(() => {})
        }
    }
    const stop = () => {
        loud.current?.pause()
        setOpen(false)
    }

    return (
        <article className="sl-case" lang="en" style={{ width: "100%", ...props.style }}>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="wrap">
                <p className="facts">Wedding guests give money by UPI, straight to the couple, for a goal like their first home. I designed it and built a working test version. <a target="_blank" rel="noopener" href="https://shubh-lifafa.vercel.app/guest">Try it as a guest</a></p>
                <div className="film">
                    <div className="screen">
                        <video ref={film} src={FILM} poster={POSTER} width={1920} height={1080} muted loop playsInline preload="metadata" aria-label="A film of the app: wedding gifts pile up, but the couple are saving for a first home. Guests scan a poster, give 501 rupees by UPI with a blessing and seal it, and every gift lands in the couple's list" />
                        <button type="button" className={wanted ? "pause" : "pause off"} aria-label={wanted ? "Pause the film" : "Play the film"} onClick={() => setWanted(!wanted)}>
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path className="i-pause" d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /><path className="i-play" d="M6 3l11 7-11 7z" /></svg>
                        </button>
                    </div>
                    <div className="bar"><button type="button" className="sound" onClick={watch}>Watch with sound</button></div>
                </div>
            </div>
<section className="wrap" data-section="Opening">
    <h2>It started with a reel about too many mixers</h2>
    <p>I saw <a target="_blank" rel="noopener" href="https://www.instagram.com/p/Dfr2SJdRjFu/">a reel</a> asking people to stop gifting mixers and chip in for the couple’s home instead. We already give money at weddings: shagun, in an envelope.</p>
    <p>Some envelopes have no name on them, though. UPI would keep the name, but asking can feel like begging, a small gift can feel judged, and a payment can fail.</p>
  </section>

  <section className="wrap" data-section="Guest side">
    <h2>A guest scans the poster, pays by UPI and seals the envelope</h2>
    <p>Scanning opens an envelope in the phone’s browser. The guest chooses an amount, adds a name and a blessing, and pays in their own UPI app. Then they come back and seal it.</p>
    <p>Guests include grandparents, so there’s nothing to install and no account to make.</p>
    <p>If the couple set a goal, the last screen shows it as a lotus that opens as they get closer. Guests see the percentage, never the total in rupees.</p>
    <ol className="flow" tabIndex={0} aria-label="The guest's six screens">
      <li><img src="https://framerusercontent.com/images/5akbpUzuo20mOcdeV1mSsYY0wcs.webp" width={640} height={1391} loading="lazy" alt="Sealed envelope with the couple's names and a Give shagun button" /><b>Open</b></li>
      <li><img src="https://framerusercontent.com/images/gSIcZSVGqcH9fMd1YuauDeFoy5M.webp" width={640} height={1391} loading="lazy" alt="Choosing 500 rupees and the one rupee coin" /><b>Choose</b></li>
      <li><img src="https://framerusercontent.com/images/s62HGrGDPqG7xXGwZ3jKiBADiZQ.webp" width={640} height={1391} loading="lazy" alt="Writing a name and picking a blessing" /><b>Bless</b></li>
      <li><img src="https://framerusercontent.com/images/N8GHV59GdjNGsgiUzvdKCWOQoSA.webp" width={640} height={1391} loading="lazy" alt="Paying with Google Pay, PhonePe, Paytm or BHIM" /><b>Pay</b></li>
      <li><img src="https://framerusercontent.com/images/AWvCwVIpHPh5iuiqgPb9UcpR6qY.webp" width={640} height={1391} loading="lazy" alt="Paid? Seal my envelope" /><b>Seal</b></li>
      <li><img src="https://framerusercontent.com/images/Kkg5rQftkBFpWM4TAOP1wNdLmM.webp" width={640} height={1391} loading="lazy" alt="Sealed with love, for Ananya and Rohan" /><b>Thanked</b></li>
    </ol>
  </section>

  <section className="wrap" data-section="Couple side">
    <h2>The couple makes one envelope and keeps one list</h2>
    <p>They add their names, their UPI ID and a goal if they have one. That makes a poster to print.</p>
    <p>Their list shows who gave, how much and the blessing. Family can help add cash gifts, and it downloads as an Excel file.</p>
    <ol className="flow" tabIndex={0} aria-label="Six of the couple's screens">
      <li><img src="https://framerusercontent.com/images/7FxVOXubVCzx1mYYhxOdlowW4g.webp" width={640} height={1391} loading="lazy" alt="The couple types their names and wedding date" /><b>Names</b></li>
      <li><img src="https://framerusercontent.com/images/tWn7FtBpuXlfAQEhN3rXHte5Vg.webp" width={640} height={1391} loading="lazy" alt="Choosing a goal, their first home" /><b>Goal</b></li>
      <li><img src="https://framerusercontent.com/images/iOzgqHgwC0mR6uXHzUvSmnFoJdM.webp" width={640} height={1391} loading="lazy" alt="The finished envelope, ready for a poster" /><b>Ready</b></li>
      <li><img src="https://framerusercontent.com/images/iWctb470PtcCCsHjpEiYG17iY8.webp" width={640} height={1391} loading="lazy" alt="The shagun list with cash and UPI gifts" /><b>List</b></li>
      <li><img src="https://framerusercontent.com/images/1s6VHCuZRJaIZnXhbVqUwpXmlmQ.webp" width={640} height={1391} loading="lazy" alt="Adding a family member who can help" /><b>Helper</b></li>
      <li><img src="https://framerusercontent.com/images/7FKsOW9QxrrlEiuzQngEtc0dpRo.webp" width={640} height={1391} loading="lazy" alt="Downloading the list as an Excel file" /><b>Excel</b></li>
    </ol>
  </section>

  <section className="wrap" data-section="Poster">
    <h2>I put the QR on a venue poster, so nobody is asked for money</h2>
    <p>My first version was a link in the WhatsApp invite. To me it read as “pay us”. A poster doesn’t ask anyone, so only guests who want to give will scan it.</p>
    <p>But now every gift depends on that QR scanning, so I tested each design on 72 simulated photos.</p>
    <div className="compare posters">
      <figure style={{ "--r": ".46" } as any}><img src="https://framerusercontent.com/images/7ZnECpHmDqg6Q5FttORsiBfqhII.webp" width={603} height={1311} loading="lazy" alt="Early guest page, opened from a WhatsApp link" /><figcaption><b>Tried: a WhatsApp link</b> It landed with the invite, before anyone chose to give.</figcaption></figure>
      <figure style={{ "--r": ".707" } as any}><img src="https://framerusercontent.com/images/vQxAyBwswlvqQRQ6eL3kfi5idwQ.webp" width={640} height={905} loading="lazy" alt="Poster with a pale QR code directly on dark green" /><figcaption><b>Tried: a pale QR on green</b> It blended in best, but scanned 0 times out of 72.</figcaption></figure>
      <figure className="kept" style={{ "--r": ".707" } as any}><img src="https://framerusercontent.com/images/UG9E5uuL5cIlVpVZMqpZFJeerc.webp" width={640} height={905} loading="lazy" alt="Poster with a dark QR code resting on a pale lotus leaf" /><figcaption><b>Kept: a dark QR on a lotus leaf</b> It scanned 56 times. Plain black on white managed 57.</figcaption></figure>
    </div>
  </section>

  <section className="wrap" data-section="Amount">
    <h2>Guests can’t see each other’s amounts, and their buttons stop at ₹1,000</h2>
    <p>An early version offered ₹2,100 and listed everyone who had blessed the couple. Even without amounts, I thought that list would invite comparison.</p>
    <p>So I removed both, and picked no amount in advance. The ₹1 coin stayed, because shagun, a gift of money, traditionally ends in one.</p>
    <div className="compare">
      <figure><img src="https://framerusercontent.com/images/rkSw9kZeklhP32F1u2zWovYPkgc.webp" width={603} height={1311} loading="lazy" alt="Early amount screen going up to 2,100 rupees" /><figcaption><b>Tried: buttons up to ₹2,100</b> The top one could read as a hint to give more.</figcaption></figure>
      <figure><img src="https://framerusercontent.com/images/PCPZ04HbqCIl3XmYaRLcYdqPQw.webp" width={603} height={1311} loading="lazy" alt="Early screen listing everyone who has blessed the couple" /><figcaption><b>Tried: a list of who gave</b> Only names and wishes, but guests could still compare.</figcaption></figure>
      <figure className="kept"><img src="https://framerusercontent.com/images/gSIcZSVGqcH9fMd1YuauDeFoy5M.webp" width={640} height={1391} loading="lazy" alt="Final amount screen with three amounts and a one rupee coin" /><figcaption><b>Kept: three amounts and a coin</b> “Hidden from other guests” sits under the total.</figcaption></figure>
    </div>
  </section>

  <section className="wrap" data-section="Payment">
    <h2>My single pay button opened WhatsApp on an iPhone, so the app logos came back</h2>
    <p>I had cut a list of UPI apps down to one button. Android asks which app to use, but the iPhone chose for you.</p>
    <p>So iPhones got four logos, and a UPI ID to copy if none open. I haven’t confirmed this on a real iPhone yet.</p>
    <div className="compare">
      <figure><img src="https://framerusercontent.com/images/C6FfVVSwiQMJ7fTzJQfGAjdTm1I.webp" width={603} height={1311} loading="lazy" alt="A long list of UPI apps with letter icons" /><figcaption><b>Tried: a list of apps</b> Four rows to read before you could pay.</figcaption></figure>
      <figure><img src="https://framerusercontent.com/images/NxzO6cSWO1b47ql3P65vN2UsjRg.webp" width={603} height={1311} loading="lazy" alt="One Pay with UPI button" /><figcaption><b>Tried: one button</b> Simple to look at, but it opened the wrong app.</figcaption></figure>
      <figure className="kept"><img src="https://framerusercontent.com/images/N8GHV59GdjNGsgiUzvdKCWOQoSA.webp" width={640} height={1391} loading="lazy" alt="Four UPI logos and a UPI ID to copy" /><figcaption><b>Kept: logos and an ID to copy</b> You look for your app’s logo instead of reading.</figcaption></figure>
    </div>
  </section>

  <section className="wrap" data-section="List">
    <h2>I put cash in the same list, so the couple gets one record</h2>
    <p>I wasn’t sure a UPI product should accept cash. But a list with half the gifts is no use to a family. So cash goes in too, and someone they trust can help add it.</p>
    <p>UPI gifts say “to check” until the couple finds them in their bank.</p>
    <picture>
      <source media="(max-width: 809px)" srcSet="https://framerusercontent.com/images/iWctb470PtcCCsHjpEiYG17iY8.webp" width={640} height={1391} />
      <img className="full" src="https://framerusercontent.com/images/pjXdOKvQAY1pjVnFnYCKV2F6Q.webp" width={2000} height={1250} loading="lazy" alt="The couple's list on a laptop: each gift is marked cash or UPI, with a form beside it to add a cash gift" />
    </picture>
  </section>

  <section className="wrap" data-section="Smaller choices">
    <h2>Three smaller choices</h2>
    <dl className="rows">
      <div><dt>We never touch the money</dt><dd>Guests pay the couple’s own UPI ID, so ₹501 arrives as ₹501. A payment gateway could confirm each gift, but it takes about 2% plus tax. Without one we can’t see the payment, so the last screen says “sealed”, never “paid”.</dd></div>
      <div><dt>The phone is the envelope</dt><dd>I tried three looks. In two, you watch an envelope on a screen. In the one I kept, the flap opens and closes around you.</dd></div>
      <div><dt>The couple signs in with Google</dt><dd>My first version asked for a mobile number and a texted code, but texts cost money. Google is free. It does mean family helpers need a Google account too.</dd></div>
    </dl>
  </section>

  <section className="wrap" data-section="Learned">
    <h2>What I learned</h2>
    <p>I cut the app list too early. It was helping people reach the right app, and I only found out by trying my single button on a real iPhone.</p>
    <p>The WhatsApp link, the guest list and the ₹2,100 button did what I built them to do. I still removed them, because they could make a guest feel pushed.</p>
  </section>

  <section className="wrap" data-section="Next">
    <h2>It isn’t proven until a wedding uses it</h2>
    <p>This is a working test version. Gifts reach the couple’s list and family helpers can sign in, but no real couple has used it.</p>
    <p>Next, I’d test payments on five phones. Then I’d run one wedding and measure how much shagun came by UPI instead of envelopes.</p>
    <p><a target="_blank" rel="noopener" className="go" href="https://shubh-lifafa.vercel.app">Open the test version</a></p>
  </section>

  <footer className="wrap end">
    <p>Names and gifts shown are samples. The art is made from paintings in the Cleveland Museum of Art’s open collection (CC0). Gateway fee: <a target="_blank" rel="noopener" href="https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/">Razorpay pricing</a>, checked December 2026.</p>
    <p>Film voice: made with ElevenLabs (<a target="_blank" rel="noopener" href="https://elevenlabs.io/">elevenlabs.io</a>).</p>
  </footer>
            <dialog ref={dialog} aria-label="Film with sound" onClose={stop} onClick={(e: any) => { if (e.target === dialog.current) { dialog.current?.close(); stop() } }}>
                <video ref={loud} controls playsInline preload="none" src={FILM_WITH_SOUND} poster={POSTER} width={1920} height={1080} />
                <button type="button" onClick={() => { dialog.current?.close(); stop() }}>Close</button>
            </dialog>
        </article>
    )
}
