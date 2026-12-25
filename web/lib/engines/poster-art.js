import { matrix } from "./qr-make";
/* The four painted posters and their QR codes. One drawing for the maker, the options boards and print. */
  let N = 41; const Q = 4; // 33 modules plus a 4-module quiet margin all round; error correction level Q
  const D = "M4 4h7v1h-7zM13 4h1v1h-1zM15 4h1v1h-1zM18 4h1v1h-1zM22 4h4v1h-4zM27 4h1v1h-1zM30 4h7v1h-7zM4 5h1v1h-1zM10 5h1v1h-1zM12 5h3v1h-3zM17 5h5v1h-5zM24 5h1v1h-1zM27 5h2v1h-2zM30 5h1v1h-1zM36 5h1v1h-1zM4 6h1v1h-1zM6 6h3v1h-3zM10 6h1v1h-1zM12 6h3v1h-3zM16 6h3v1h-3zM22 6h3v1h-3zM28 6h1v1h-1zM30 6h1v1h-1zM32 6h3v1h-3zM36 6h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM10 7h1v1h-1zM14 7h1v1h-1zM16 7h1v1h-1zM18 7h2v1h-2zM22 7h2v1h-2zM25 7h1v1h-1zM28 7h1v1h-1zM30 7h1v1h-1zM32 7h3v1h-3zM36 7h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM10 8h1v1h-1zM13 8h3v1h-3zM20 8h3v1h-3zM25 8h4v1h-4zM30 8h1v1h-1zM32 8h3v1h-3zM36 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM13 9h4v1h-4zM18 9h3v1h-3zM22 9h1v1h-1zM25 9h1v1h-1zM27 9h1v1h-1zM30 9h1v1h-1zM36 9h1v1h-1zM4 10h7v1h-7zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM30 10h7v1h-7zM13 11h5v1h-5zM20 11h4v1h-4zM28 11h1v1h-1zM5 12h3v1h-3zM9 12h2v1h-2zM14 12h3v1h-3zM18 12h1v1h-1zM20 12h2v1h-2zM25 12h4v1h-4zM34 12h2v1h-2zM4 13h2v1h-2zM7 13h3v1h-3zM14 13h1v1h-1zM17 13h2v1h-2zM21 13h4v1h-4zM27 13h1v1h-1zM30 13h2v1h-2zM33 13h2v1h-2zM36 13h1v1h-1zM5 14h2v1h-2zM8 14h1v1h-1zM10 14h1v1h-1zM16 14h1v1h-1zM18 14h1v1h-1zM22 14h1v1h-1zM24 14h5v1h-5zM30 14h4v1h-4zM35 14h2v1h-2zM4 15h2v1h-2zM8 15h2v1h-2zM16 15h2v1h-2zM21 15h1v1h-1zM23 15h1v1h-1zM25 15h7v1h-7zM33 15h1v1h-1zM35 15h2v1h-2zM5 16h1v1h-1zM7 16h1v1h-1zM9 16h5v1h-5zM15 16h6v1h-6zM24 16h3v1h-3zM28 16h2v1h-2zM32 16h2v1h-2zM35 16h2v1h-2zM4 17h1v1h-1zM8 17h2v1h-2zM12 17h5v1h-5zM20 17h1v1h-1zM24 17h2v1h-2zM27 17h1v1h-1zM31 17h1v1h-1zM33 17h1v1h-1zM35 17h1v1h-1zM8 18h1v1h-1zM10 18h1v1h-1zM12 18h1v1h-1zM14 18h2v1h-2zM18 18h1v1h-1zM20 18h6v1h-6zM30 18h4v1h-4zM5 19h3v1h-3zM9 19h1v1h-1zM12 19h1v1h-1zM14 19h2v1h-2zM18 19h1v1h-1zM22 19h1v1h-1zM25 19h1v1h-1zM27 19h1v1h-1zM29 19h2v1h-2zM32 19h3v1h-3zM4 20h2v1h-2zM7 20h1v1h-1zM9 20h3v1h-3zM13 20h3v1h-3zM18 20h1v1h-1zM20 20h3v1h-3zM25 20h2v1h-2zM29 20h2v1h-2zM32 20h3v1h-3zM6 21h3v1h-3zM12 21h1v1h-1zM18 21h3v1h-3zM24 21h1v1h-1zM26 21h3v1h-3zM30 21h1v1h-1zM32 21h2v1h-2zM35 21h2v1h-2zM4 22h3v1h-3zM8 22h1v1h-1zM10 22h2v1h-2zM13 22h10v1h-10zM24 22h2v1h-2zM29 22h4v1h-4zM34 22h2v1h-2zM8 23h2v1h-2zM11 23h1v1h-1zM15 23h2v1h-2zM18 23h1v1h-1zM26 23h2v1h-2zM29 23h1v1h-1zM32 23h1v1h-1zM35 23h2v1h-2zM4 24h1v1h-1zM6 24h1v1h-1zM10 24h1v1h-1zM13 24h2v1h-2zM17 24h1v1h-1zM20 24h3v1h-3zM26 24h1v1h-1zM33 24h3v1h-3zM4 25h1v1h-1zM6 25h2v1h-2zM11 25h3v1h-3zM15 25h1v1h-1zM17 25h1v1h-1zM20 25h2v1h-2zM24 25h4v1h-4zM30 25h2v1h-2zM33 25h1v1h-1zM36 25h1v1h-1zM6 26h2v1h-2zM9 26h2v1h-2zM15 26h1v1h-1zM20 26h2v1h-2zM23 26h2v1h-2zM26 26h3v1h-3zM30 26h2v1h-2zM33 26h4v1h-4zM5 27h1v1h-1zM11 27h1v1h-1zM13 27h1v1h-1zM17 27h1v1h-1zM19 27h1v1h-1zM21 27h1v1h-1zM24 27h1v1h-1zM30 27h1v1h-1zM32 27h2v1h-2zM36 27h1v1h-1zM4 28h1v1h-1zM7 28h1v1h-1zM9 28h2v1h-2zM12 28h3v1h-3zM16 28h2v1h-2zM19 28h3v1h-3zM23 28h1v1h-1zM26 28h1v1h-1zM28 28h6v1h-6zM12 29h3v1h-3zM20 29h2v1h-2zM23 29h1v1h-1zM25 29h4v1h-4zM32 29h2v1h-2zM4 30h7v1h-7zM16 30h4v1h-4zM23 30h3v1h-3zM27 30h2v1h-2zM30 30h1v1h-1zM32 30h1v1h-1zM4 31h1v1h-1zM10 31h1v1h-1zM12 31h2v1h-2zM16 31h2v1h-2zM19 31h3v1h-3zM27 31h2v1h-2zM32 31h5v1h-5zM4 32h1v1h-1zM6 32h3v1h-3zM10 32h1v1h-1zM13 32h1v1h-1zM15 32h4v1h-4zM21 32h2v1h-2zM26 32h7v1h-7zM34 32h2v1h-2zM4 33h1v1h-1zM6 33h3v1h-3zM10 33h1v1h-1zM12 33h2v1h-2zM16 33h2v1h-2zM20 33h1v1h-1zM23 33h1v1h-1zM25 33h2v1h-2zM31 33h1v1h-1zM34 33h3v1h-3zM4 34h1v1h-1zM6 34h3v1h-3zM10 34h1v1h-1zM12 34h1v1h-1zM15 34h2v1h-2zM18 34h1v1h-1zM21 34h2v1h-2zM24 34h2v1h-2zM30 34h2v1h-2zM33 34h2v1h-2zM4 35h1v1h-1zM10 35h1v1h-1zM12 35h1v1h-1zM18 35h4v1h-4zM24 35h1v1h-1zM27 35h2v1h-2zM31 35h2v1h-2zM36 35h1v1h-1zM4 36h7v1h-7zM13 36h2v1h-2zM16 36h1v1h-1zM18 36h1v1h-1zM20 36h1v1h-1zM22 36h2v1h-2zM25 36h1v1h-1zM27 36h1v1h-1zM29 36h1v1h-1zM32 36h1v1h-1zM34 36h1v1h-1z";
  const ART = "/art/looks/", PIECES = "/art/pieces/";
  const on = new Set();
  D.replace(/M(\d+) (\d+)h(\d+)/g, (_, x, y, w) => { for (let i = 0; i < +w; i++) on.add((+x + i) + "," + y); });
  let eyes = [[Q, Q], [N - Q - 7, Q], [Q, N - Q - 7]];
  function carry(text) { const m = matrix(text); N = m.length + 2 * Q; eyes = [[Q, Q], [N - Q - 7, Q], [Q, N - Q - 7]]; on.clear(); m.forEach((r, y) => r.forEach((v, x) => { if (v) on.add((x + Q) + "," + (y + Q)); })); } // needs qr-make.js
  const inEye = (x, y) => eyes.some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  const f = n => +n.toFixed(3);

  // A box with its own radius on each corner: top left, top right, bottom right, bottom left.
  const box = (x, y, w, h, [a, b, c, d]) => `M${f(x + a)} ${f(y)}H${f(x + w - b)}${b ? `A${b} ${b} 0 0 1 ${f(x + w)} ${f(y + b)}` : ""}V${f(y + h - c)}${c ? `A${c} ${c} 0 0 1 ${f(x + w - c)} ${f(y + h)}` : ""}H${f(x + d)}${d ? `A${d} ${d} 0 0 1 ${f(x)} ${f(y + h - d)}` : ""}V${f(y + a)}${a ? `A${a} ${a} 0 0 1 ${f(x + a)} ${f(y)}` : ""}Z`;
  const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const flower = (x, y, r, n, p) => { let s = dot(x, y, r); for (let i = 0; i < n; i++) { const t = i / n * 2 * Math.PI; s += dot(x + Math.cos(t) * r, y + Math.sin(t) * r, p); } return s; };

  /* Each look has its own mark, corner eye and ink. The marks stay close to full size, and every eye keeps
     the 1:1:3:1:1 rhythm that scanners search for. */
  const STYLE = {
    pond: { ink: "#12301F", core: "#7A1B3C", pale: "#F3E3C0", // drops that run together, like water
      mark: (x, y, has) => { const u = has(x, y - 1), r = has(x + 1, y), d = has(x, y + 1), l = has(x - 1, y), c = (a, b) => a || b ? 0 : 0.5; return box(x, y, 1, 1, [c(u, l), c(u, r), c(d, r), c(d, l)]); },
      ring: (x, y) => box(x, y, 7, 7, [2.4, 2.4, 2.4, 2.4]) + box(x + 1, y + 1, 5, 5, [1.6, 1.6, 1.6, 1.6]), eye: (x, y) => flower(x, y, 1.12, 8, 0.44) },
    garden: { ink: "#4A0F15", core: "#1D4A2C", pale: "#F0D79A", // leaves
      mark: (x, y) => box(x, y, 1, 1, [0, 0.55, 0, 0.55]),
      ring: (x, y) => box(x, y, 7, 7, [0.3, 3, 0.3, 3]) + box(x + 1, y + 1, 5, 5, [0.2, 2.1, 0.2, 2.1]), eye: (x, y) => box(x - 1.5, y - 1.5, 3, 3, [0.1, 1.4, 0.1, 1.4]) },
    arches: { ink: "#173D2D", core: "#7C1F26", pale: "#173D2D", // cut stone, and little arches for eyes
      mark: (x, y) => { const c = 0.2; return `M${f(x + c)} ${y}h${1 - 2 * c}l${c} ${c}v${1 - 2 * c}l${-c} ${c}h${-(1 - 2 * c)}l${-c} ${-c}v${-(1 - 2 * c)}Z`; },
      ring: (x, y) => box(x, y, 7, 7, [3, 3, 0.2, 0.2]) + box(x + 1, y + 1, 5, 5, [2.1, 2.1, 0, 0]), eye: (x, y) => box(x - 1.5, y - 1.5, 3, 3, [1.4, 1.4, 0, 0]) },
    gold: { ink: "#0C2219", core: "#0C2219", pale: "#EBCF8B", // beads threaded side by side, like the beading round the lotus
      mark: (x, y, has) => { const l = has(x - 1, y) ? 0 : 0.5, r = has(x + 1, y) ? 0 : 0.5; return box(x, y + 0.03, 1, 0.94, [l && 0.47, r && 0.47, r && 0.47, l && 0.47]); },
      ring: (x, y) => box(x, y, 7, 7, [3, 3, 3, 3]) + box(x + 1, y + 1, 5, 5, [2.1, 2.1, 2.1, 2.1]), eye: (x, y) => flower(x, y, 1.2, 12, 0.38) },
  };
  const FILE = { pond: "a", garden: "b", arches: "c", gold: "d" };

  /* mode: "plain" pale ground and dark marks, "flower" the same with a painted centre, "open" pale marks straight on the dark poster */
  function qr(look, mode = "plain", patch = "") {
    const s = STYLE[look], open = mode === "open", hole = mode === "flower", ink = open ? s.pale : s.ink, core = open ? s.pale : s.core;
    const cut = (x, y) => hole && Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) < 4.3;
    const has = (x, y) => on.has(x + "," + y) && !inEye(x, y) && !cut(x, y);
    let marks = "", rings = "", cores = "";
    on.forEach(k => { const [x, y] = k.split(",").map(Number); if (has(x, y)) marks += s.mark(x, y, has); });
    eyes.forEach(([x, y]) => { rings += s.ring(x, y); cores += s.eye(x + 3.5, y + 3.5); });
    const c = hole ? `<image href="${ART}${FILE[look]}-centre.webp" x="${N / 2 - 3.9}" y="${N / 2 - 3.9}" width="7.8" height="7.8"/>` : "";
    return `<svg viewBox="0 0 ${N} ${N}" role="img" aria-label="QR code to the couple's envelope">${patch ? `<rect width="${N}" height="${N}" rx="2.5" fill="${patch}"/>` : ""}<path fill="${ink}" d="${marks}"/><path fill="${ink}" fill-rule="evenodd" d="${rings}"/><path fill="${core}" d="${cores}"/>${c}</svg>`;
  }

  const COPY = {
    en: { ask: "Bless us with shagun, the easy way.", fine: "Scan with your phone camera. Only we see the amount." },
    hi: { ask: "शगुन यहाँ भी दे सकते हैं", fine: "फ़ोन के कैमरे से स्कैन करें। राशि सिर्फ़ हमें दिखेगी।" },
  };
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // Letters, counted by width: a name in capitals or full of Ws takes more room than the usual one, and gets smaller type
  const len = t => { const l = [...new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(t)].map(g => g.segment), wide = l.reduce((a, c) => a + (/[WM@]/.test(c) ? 1.95 : /[mw]/.test(c) ? 1.5 : /[A-Z]/.test(c) ? 1.32 : 1), 0); return Math.max(l.length, wide / 1.12); };
  const fit = (chars, width, max) => Math.min(max, width / (Math.max(chars, 1) * 0.6)).toFixed(2) + "cqw";

  // One line when it fits, otherwise two; never cut off.
  function pair(cls, one, two, width, max, split, lang) {
    const a = `<p class="${cls}"${lang ? ` lang="${lang}"` : ""} style="font-size:`;
    if (!two) return `${a}${fit(len(one), width, max)}">${esc(one)}</p>`;
    const total = len(one) + len(two) + 3;
    if (!split && total <= 20) return `${a}${fit(total, width, max)}">${esc(one)} &amp; ${esc(two)}</p>`;
    return `${a}${fit(Math.max(len(one) + 2, len(two)), width, split ? max : max * 0.62)}">${esc(one)} &amp;<br>${esc(two)}</p>`;
  }
  function head(s, width, max, split) {
    const [h1, h2] = (s.hin || "").split("&").map(t => t.trim());
    const say = s.names || s.lang, hi = !!h1 && say !== "en", only = hi && say === "hi";
    const main = only ? pair("names", h1, h2, width, max, split, "hi") : pair("names", s.one, s.two, width, max, split);
    const total = hi ? len(s.hin) : 0;
    return main + (hi && !only ? `<p class="hin" lang="hi" style="font-size:${fit(total, width * 0.8, max * 0.66)}">${esc(s.hin)}</p>` : "") + `<p class="date">${esc(s.date)}</p>`;
  }
  const ask = s => { const en = `<span>${esc(s.line || COPY.en.ask)}</span>`, hi = `<span class="deva" lang="hi">${COPY.hi.ask}</span>`; return `<p class="ask">${s.lang === "en" ? en : s.lang === "hi" ? hi : en + hi}</p>`; };
  const fine = s => s.lang === "hi" ? `<p class="fine deva" lang="hi">${COPY.hi.fine}</p>` : `<p class="fine">${COPY.en.fine}</p>`;
  const bg = k => `<img class="bg" src="${ART}${FILE[k]}-poster.webp" alt="">`;
  const spot = (k, s) => `<div class="spot">${s.qrMode === "open" ? (k === "gold" ? `<i class="heart"></i>` : "") : `<img src="${ART}${FILE[k]}-ground.webp" alt="">`}<div class="qrp">${qr(k, s.qrMode)}</div></div>`;

  // Little arches: a cusped gold arch filled with a painting, the couple's photo, or paper.
  let uid = 0;
  function arch(src, x, y, w, h, label) {
    const id = "arch" + ++uid, r = w / 2, s = w * 0.1, p = `M${x} ${y + h}V${f(y + r * 1.05)}C${x} ${f(y + r * 0.62)} ${f(x + s)} ${f(y + r * 0.56)} ${f(x + w * 0.17)} ${f(y + r * 0.4)}C${f(x + w * 0.22)} ${f(y + r * 0.2)} ${f(x + w * 0.36)} ${f(y + r * 0.22)} ${f(x + w / 2)} ${y}C${f(x + w * 0.64)} ${f(y + r * 0.22)} ${f(x + w * 0.78)} ${f(y + r * 0.2)} ${f(x + w * 0.83)} ${f(y + r * 0.4)}C${f(x + w - s)} ${f(y + r * 0.56)} ${x + w} ${f(y + r * 0.62)} ${x + w} ${f(y + r * 1.05)}V${y + h}Z`;
    const inside = src ? `<clipPath id="${id}"><path d="${p}"/></clipPath><image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"${label ? ` role="img" aria-label="${esc(label)}"` : ""}/>` : `<path d="${p}" fill="#FBF6EA"/>`;
    return `${inside}<path d="${p}" fill="none" stroke="url(#foil)" stroke-width="2.2"/><path d="${p}" fill="none" stroke="#6B4A17" stroke-width=".25" opacity=".6"/>`;
  }
  const FOIL = `<defs><linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="210" y2="297"><stop offset="0" stop-color="#A9782E"/><stop offset=".3" stop-color="#EBCF8B"/><stop offset=".55" stop-color="#B58436"/><stop offset=".8" stop-color="#F0D898"/><stop offset="1" stop-color="#9C6C28"/></linearGradient></defs>`;
  const pic = n => `${PIECES}arch-${n}.webp`;

  const DRAW = {
    pond: s => `${bg("pond")}<div class="txt">${head(s, 80, 10.4)}${ask(s)}</div>${spot("pond", s)}${fine(s)}`,
    garden: s => `${bg("garden")}<div class="txt">${head(s, 80, 10.4)}${ask(s)}</div>${spot("garden", s)}${fine(s)}`,
    arches: s => `<svg class="bg" viewBox="0 0 210 297">${FOIL}<rect width="210" height="297" fill="#F7F1E5"/><rect x="5" y="5" width="200" height="287" fill="none" stroke="url(#foil)" stroke-width="1.2"/>${arch(pic("hoopoe"), 11, 97, 49, 66)}${arch(pic("vase"), 11, 170, 49, 116)}${arch(pic("parrot"), 150, 97, 49, 66)}${arch(s.photo || pic("bouquet"), 150, 170, 49, 116, s.photo ? `Photo of ${s.one} and ${s.two}` : "")}${arch(pic("lotus"), 11, 24, 33, 56)}${arch(pic("marigold"), 166, 24, 33, 56)}${arch("", 66, 112, 78, 174)}</svg><div class="txt">${head(s, 46, 9.4, true)}</div><div class="door">${ask(s)}<div class="qrp">${qr("arches", s.qrMode === "open" ? "plain" : s.qrMode)}</div>${fine(s)}</div>`,
    gold: s => `${bg("gold")}<div class="txt">${head(s, 80, 10.4)}</div>${spot("gold", s)}<div class="low2">${ask(s)}${fine(s)}</div>`,
  };
  export const ShagunPoster = {
    names: { pond: "Lotus pond", garden: "Royal garden", arches: "Little arches", gold: "Gold lotus" },
    copy: COPY, qr, carry, draw: (k, s) => DRAW[k](s),
    sample: { one: "Ananya", two: "Rohan", hin: "अनन्या & रोहन", date: "14 February 2027", lang: "both", line: "", photo: null, qrMode: "plain" },
  };
