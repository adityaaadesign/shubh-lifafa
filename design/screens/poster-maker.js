/* Shagun poster maker: one state, every poster on the page drawn from it.
   Plain script (no modules) so the board also opens straight from the file system. */
(() => {
  const P = window.ShagunPoster, DESIGNS = P.names, COPY = P.copy;
  const SAMPLES = {
    demo: { one: "Ananya", two: "Rohan", h1: "", h2: "", date: "14 February 2027" },
    long: { one: "Aishwaryalakshmi", two: "Venkataramanan", h1: "ऐश्वर्यालक्ष्मी", h2: "वेंकटरमणन", date: "28 September 2027" },
    short: { one: "Om", two: "Jo", h1: "", h2: "जो", date: "1 May 2027" },
    hindi: { one: "अनन्या", two: "रोहन", h1: "", h2: "", date: "14 फ़रवरी 2027" },
  };
  const start = new URLSearchParams(location.search);
  const s = {
    design: DESIGNS[start.get("design")] ? start.get("design") : "pond",
    qrMode: "plain", // owner's pick, 2026-12-24: the QR rests in the art
    lang: ["both", "en", "hi"].includes(start.get("lang")) ? start.get("lang") : "both",
    names: ["both", "en", "hi"].includes(start.get("script")) ? start.get("script") : "both", // the names, apart from the other words
    line: "", photo: null, size: "A4", own: null, qr: { x: 58, y: 66, w: 34 },
    ...(SAMPLES[start.get("names")] || SAMPLES.demo),
  };

  // Hindi names are filled in from the English ones until the couple writes their own.
  const hindi = k => s[k] || (LifafaHindi.has(s.one + s.two) ? "" : LifafaHindi.guess(k === "h1" ? s.one : s.two).trim());
  const look = () => ({ ...s, hin: [hindi("h1"), hindi("h2")].filter(Boolean).join(" & ") });

  const APP = window.LIFAFA, KEEP = "lifafa:poster";
  if (APP) {
    P.carry(LifafaCouple.link(APP)); if (!APP.sample) Object.assign(s, { one: APP.one, two: APP.two, h1: "", h2: "", date: LifafaCouple.day(APP.date) });
    try { const m = JSON.parse(localStorage.getItem(KEEP)); if (m && m.of === APP.one + APP.two + APP.date) Object.assign(s, m.s); } catch { /* start fresh */ }
  }
  const store = () => { if (APP) try { const { design, lang, line, size, one, two, h1, h2, names, date } = s; localStorage.setItem(KEEP, JSON.stringify({ of: APP.one + APP.two + APP.date, s: { design: design === "own" ? "pond" : design, lang, line, size, one, two, h1, h2, names, date } })); } catch { /* private mode */ } };

  const wide = () => !!s.own && s.own.ratio > 1;
  const minQr = () => wide() ? 22 : 30; // % of the poster's width: at least 63 mm on A4, either way up

  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  function draw(el) {
    const pick = el.dataset.poster, d = pick === "current" ? s.design : pick;
    el.className = "pst " + d;
    if (d === "own") {
      const o = s.own || { src: el.dataset.sample || SAMPLE_OWN, ratio: 210 / 297 };
      el.style.setProperty("--ratio", o.ratio); el.style.setProperty("--ratio-n", o.ratio);
      const drag = el.hasAttribute("data-edit");
      el.innerHTML = `<img class="pic" alt="Your poster" src="${o.src}"><div class="qrp" ${drag ? 'tabindex="0" role="group" aria-label="QR code. Drag it, or use the arrow keys."' : ""} style="left:${s.qr.x}%;top:${s.qr.y}%;width:${s.qr.w}%">${P.qr("pond", "plain", "#F7F1E5")}</div>`;
    } else el.innerHTML = P.draw(d, look());
  }

  // A stand-in for a poster the couple already had made.
  const SAMPLE_OWN = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="840" height="1188"><rect width="210" height="297" fill="#F3D9CF"/><path d="M0 0H210V120C160 150 50 150 0 120Z" fill="#B9573F"/><g fill="none" stroke="#F3D9CF" stroke-width="1"><circle cx="105" cy="58" r="34"/><circle cx="105" cy="58" r="30"/></g><text x="105" y="68" font-family="Georgia,serif" font-size="28" text-anchor="middle" fill="#F3D9CF">A R</text><text x="105" y="172" font-family="Georgia,serif" font-size="17" text-anchor="middle" fill="#7A3322">Ananya weds Rohan</text><text x="105" y="186" font-family="Georgia,serif" font-size="8" text-anchor="middle" fill="#7A3322">14 February 2027, Jaipur</text></svg>`);

  function render() {
    store();
    $$("[data-poster]").forEach(draw);
    $$("[data-set]").forEach(b => { const [k, v] = b.dataset.set.split(":"); b.setAttribute("aria-pressed", String(s[k] === v)); });
    $$("[data-out]").forEach(o => { o.textContent = { design: s.design === "own" ? "Your own" : DESIGNS[s.design], names: `${s.one} & ${s.two}` }[o.dataset.out]; });
    $$("[data-photo]").forEach(b => { b.hidden = s.design !== "arches"; });
    $$("[data-photo-label]").forEach(b => { b.textContent = s.photo ? "Change photo" : "Add a photo"; });
    $$("[data-field]").forEach(i => { if (i !== document.activeElement) i.value = i.dataset.field === "line" ? (s.line || COPY.en.ask) : /^h[12]$/.test(i.dataset.field) ? hindi(i.dataset.field) : s[i.dataset.field]; });
    $$("[data-smaller]").forEach(b => { b.disabled = s.qr.w <= minQr(); });
    $$("[data-qr-note]").forEach(n => { n.textContent = s.qr.w <= minQr() ? "This is the smallest size we allow." : "Drag the QR to an empty spot."; });
    let page = document.getElementById("page-size");
    if (!page) { page = document.createElement("style"); page.id = "page-size"; document.head.append(page); }
    page.textContent = `@page { size: ${s.size}${s.design === "own" && wide() ? " landscape" : ""}; margin: 0; }`;
  }

  const clampQr = () => {
    const ratio = s.own ? s.own.ratio : 210 / 297;
    s.qr.w = Math.max(minQr(), Math.min(60, s.qr.w));
    s.qr.x = Math.max(0, Math.min(100 - s.qr.w, s.qr.x));
    s.qr.y = Math.max(0, Math.min(100 - s.qr.w * ratio, s.qr.y));
  };
  const readImage = (file, done, note) => {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { note.textContent = "That file isn't a picture. Choose a JPG or PNG."; note.hidden = false; return; }
    const r = new FileReader();
    r.onload = () => { const im = new Image();
      im.onload = () => { note.hidden = true; done(r.result, im); };
      im.onerror = () => { note.textContent = "We couldn't open that picture. Try another JPG or PNG."; note.hidden = false; };
      im.src = r.result; };
    r.readAsDataURL(file);
  };

  document.addEventListener("click", e => {
    const set = e.target.closest("[data-set]");
    if (set) { const [k, v] = set.dataset.set.split(":"); s[k] = v; render(); return; }
    const sample = e.target.closest("[data-names]");
    if (sample) { Object.assign(s, SAMPLES[sample.dataset.names]); $$("[data-names]").forEach(b => b.setAttribute("aria-pressed", String(b === sample))); render(); return; }
    if (e.target.closest("[data-bigger]")) { s.qr.w += 4; clampQr(); render(); }
    if (e.target.closest("[data-smaller]")) { s.qr.w -= 4; clampQr(); render(); }
    if (e.target.closest("[data-print]")) window.print();
  });
  document.addEventListener("input", e => {
    const k = e.target.dataset.field; if (!k) return;
    s[k] = e.target.value.trimStart(); render();
  });
  document.addEventListener("change", e => {
    const t = e.target, note = t.closest("[data-upload]")?.querySelector(".error"); if (!note) return;
    if (t.matches("[data-photo-input]")) readImage(t.files[0], src => { s.photo = src; render(); }, note);
    if (t.matches("[data-own-input]")) readImage(t.files[0], (src, im) => { s.own = { src, ratio: im.naturalWidth / im.naturalHeight }; s.design = "own"; clampQr(); render(); }, note);
    t.value = "";
  });
  // Drag the QR: it follows the finger and stops at the paper's edge.
  let hold = null;
  document.addEventListener("pointerdown", e => {
    const q = e.target.closest("[data-edit] .qrp"); if (!q || hold) return;
    const box = q.parentElement.getBoundingClientRect();
    hold = { q, box, id: e.pointerId, dx: e.clientX - box.left - s.qr.x / 100 * box.width, dy: e.clientY - box.top - s.qr.y / 100 * box.height };
    q.setPointerCapture(e.pointerId); e.preventDefault(); q.focus({ preventScroll: true });
  });
  document.addEventListener("pointermove", e => {
    if (!hold || e.pointerId !== hold.id) return;
    s.qr.x = (e.clientX - hold.box.left - hold.dx) / hold.box.width * 100;
    s.qr.y = (e.clientY - hold.box.top - hold.dy) / hold.box.height * 100;
    clampQr(); hold.q.style.left = s.qr.x + "%"; hold.q.style.top = s.qr.y + "%";
  });
  for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, e => { if (hold && e.pointerId === hold.id) { hold = null; render(); } });
  document.addEventListener("keydown", e => {
    if (!e.target.matches?.("[data-edit] .qrp")) return;
    const m = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (!m) return;
    e.preventDefault(); s.qr.x += m[0]; s.qr.y += m[1]; clampQr();
    const host = e.target.parentElement; render(); host.querySelector(".qrp").focus({ preventScroll: true });
  });

  render();
  window.ShagunMaker = { state: () => s };
})();
