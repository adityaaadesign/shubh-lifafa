// Turns the case study page into one Framer code component: node build.mjs -> CaseStudy.tsx
import { readFileSync as R, writeFileSync as W } from "node:fs";
const url = Object.fromEntries(R("urls.txt", "utf8").trim().split("\n").map(l => { const i = l.indexOf(" "); return [l.slice(0, i).split("/").pop(), JSON.parse(l.slice(i)).url]; }));
let h = R("../index.html", "utf8"), css = R("../case-study.css", "utf8");
h = h.slice(h.indexOf('<section class="wrap" data-section="Opening">'), h.indexOf('<dialog id="full"'));
h = h.replace(/(src|srcset)="img\/([^"]+)"/g, (_, a, f) => { if (!url[f]) throw f; return `${a}="${url[f]}"`; })
  .replace(/<(img|source)([^>]*)>/g, "<$1$2 />").replace(/class=/g, "className=").replace(/tabindex="0"/g, "tabIndex={0}").replace("(max-width: 699px)", "(max-width: 809px)").replace(/srcset=/g, "srcSet=")
  .replace(/(width|height)="(\d+)"/g, "$1={$2}").replace(/style="--r:(\.\d+)"/g, 'style={{ "--r": "$1" } as any}')
  .replace(/<a ([^>]*href="https)/g, '<a target="_blank" rel="noopener" $1').replace(/<!--.*?-->/gs, "");
css = css.replace(/\/\*.*?\*\//gs, "").replace("background: var(--page); color: var(--ink)", "color: var(--ink)")
  .replace(/\.sl-case \.wrap \{[^}]*\}/, ".sl-case .wrap { width: 100%; }").replace(/\.sl-case (h1|\.top|\.name) \{[^}]*\}/g, "")
  .replace(".sl-case .facts { color: var(--soft); margin-top: 28px;", ".sl-case .facts { color: var(--soft);").replace("margin-inline: -12px;", "").replace(" .sl-case .bar { padding-right: 12px; }", "")
  .replace("@container (min-width: 1168px)", "@container (min-width: 960px)").replace(/#pause/g, ".pause").replace(/#sound/g, ".sound").replace('img[src*="poster"]', ".posters img").replace(/\.compare \.posters img/g, ".posters figure:not(:first-child) img")
  .replace(/\s*\.sl-case \.full \{ width: min\(100%, 320px\); border-radius: 36px; \}/, "").replaceAll("(max-width: 699px)", "(max-width: 599px)")
  .concat("\n@media (max-width: 809px) { .sl-case .full { width: min(100%, 320px); border-radius: 36px; } }")
  .replace(/\n\s*\n+/g, "\n").trim();
const facts = R("../index.html", "utf8").match(/<p class="facts">(.*?)<\/p>/)[1].replace("<a ", '<a target="_blank" rel="noopener" '); const film = R("../index.html", "utf8").match(/id="film"[^>]*aria-label="([^"]+)"/)[1];
W("CaseStudy.tsx", `import { useEffect, useRef, useState } from "react"
import { useIsStaticRenderer } from "framer"

const FILM = "${url["film-loop-v6.mp4"]}"
const FILM_WITH_SOUND = "${url["shubh-lifafa-film-v6.mp4"]}"
const POSTER = "${url["poster-v5.jpg"]}"

const css = \`
${css}
\`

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
                <p className="facts">${facts}</p>
                <div className="film">
                    <div className="screen">
                        <video ref={film} src={FILM} poster={POSTER} width={1920} height={1080} muted loop playsInline preload="metadata" aria-label="${film}" />
                        <button type="button" className={wanted ? "pause" : "pause off"} aria-label={wanted ? "Pause the film" : "Play the film"} onClick={() => setWanted(!wanted)}>
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path className="i-pause" d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /><path className="i-play" d="M6 3l11 7-11 7z" /></svg>
                        </button>
                    </div>
                    <div className="bar"><button type="button" className="sound" onClick={watch}>Watch with sound</button></div>
                </div>
            </div>
${h.trimEnd()}
            <dialog ref={dialog} aria-label="Film with sound" onClose={stop} onClick={(e: any) => { if (e.target === dialog.current) { dialog.current?.close(); stop() } }}>
                <video ref={loud} controls playsInline preload="none" src={FILM_WITH_SOUND} poster={POSTER} width={1920} height={1080} />
                <button type="button" onClick={() => { dialog.current?.close(); stop() }}>Close</button>
            </dialog>
        </article>
    )
}
`);
