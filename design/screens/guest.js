/* The guest page. State changes on the tap; the movement only shows it. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], main = $(".guest"), q = new URLSearchParams(location.search);
  const carried = location.hash.startsWith("#e=") ? location.hash : "", code = carried || q.get("to") || "ananya-rohan", show = q.get("show"), KEY = "lifafa:" + code, HOUR = 36e5, MAX = 100000; // UPI's usual limit for one person to person payment
  const rupees = n => "₹" + n.toLocaleString("en-IN"), clean = s => s.replace(/\s+/g, " ").trim();
  // UPI links only open on phones. Touch plus a phone-sized screen; iPads and computers get the QR.
  const phone = q.get("on") ? ["phone", "iphone"].includes(q.get("on")) : matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
  const fresh = () => ({ id: crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2), base: 0, coin: true, name: "", bless: "", own: false });
  let couple, d = fresh(), step = "loading", depth = 0, paying = false, timer, coinTouched = false;
  const total = () => d.base ? d.base + (d.coin ? 1 : 0) : 0;
  const text = (sel, t) => $$(sel).forEach(e => { e.textContent = t; });

  /* ── Memory: a phone may drop this page while the UPI app is open, so we keep the envelope for a while ── */
  const keep = (extra = {}) => { if (show) return; try { localStorage.setItem(KEY, JSON.stringify({ d, step, paying, at: Date.now(), ...extra })); } catch { /* private mode: the page still works, it just can't resume */ } };
  const recall = () => { if (show) return null; try { const m = JSON.parse(localStorage.getItem(KEY)); const age = Date.now() - m.at; return m.unsent || age < (m.paying || m.step === "done" || m.step === "seal" ? 12 * HOUR : HOUR / 2) ? m : null; } catch { return null; } };
  const forget = () => { try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } };

  /* ── Moving between steps ── */
  const ready = s => ({ from: d.base, pay: d.base && d.name, qr: d.base && d.name, seal: d.base && d.name })[s] !== undefined ? !!({ from: d.base, pay: d.base && d.name, qr: d.base && d.name, seal: d.base && d.name })[s] : true;
  function render(next, { still = false, back = false } = {}) {
    const was = step; step = next; clearTimeout(timer);
    if (still) { main.classList.add("still"); }
    main.classList.toggle("leaving", !["pay", "qr"].includes(next) && was === "pay");
    if (next !== "done") main.classList.remove("burst", "pressing");
    main.dataset.step = next; fill();
    $$("[data-for]", main).forEach(e => { if (e.classList.contains("panel")) return; const on = e.dataset.for.split(" ").includes(next); e.classList.toggle("on", on); e.inert = !on; });
    const writing = next === "amount" || next === "from", form = $(".write"); form.classList.toggle("on", writing); form.inert = !writing;
    if (writing) { const swap = (was === "amount" || was === "from") && was !== next; $$(".panel").forEach(p => { p.hidden = p.dataset.for !== next; p.classList.toggle("turn", swap); p.style.setProperty("--dx", back ? "-14px" : "14px"); }); if (swap) form.scrollTop = 0; if (next === "from") left(); }
    if (next !== was && next !== "loading") { const h = $({ amount: "#h-amount", from: "#h-from", pay: "#h-pay", qr: "#h-pay", seal: "#h-seal", done: "#h-done" }[next] || "#h-say"); if (!still) h.focus({ preventScroll: true }); }
    if (still) { void main.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => main.classList.remove("still"))); }
  }
  function go(next, opt) { if (next === step) return; if (!show) history.pushState({ step: next, depth: ++depth }, ""); render(next, opt); keep(); }
  const back = () => show || !depth ? render({ from: "amount", pay: "from", qr: phone ? "pay" : "from", seal: "pay" }[step] || "open", { back: true }) : history.back();
  let unwinding = null;
  addEventListener("popstate", e => {
    if (unwinding) { const f = unwinding; unwinding = null; f(); return; }
    depth = e.state?.depth || 0; if (["lost", "closed", "net", "loading"].includes(step)) return;
    if (step === "done") return; // a sealed envelope stays sealed
    let s = e.state?.step || "open"; if (!ready(s) || s === "done") s = "open"; paying = false; render(s, { back: true }); keep();
  });
  // After sealing, the steps behind us are dropped, so Back leaves the page and can never reopen the envelope.
  const settle = s => { if (show) return; const n = depth; depth = 0; const mark = () => history.replaceState({ step: s, depth: 0 }, ""); if (n) { unwinding = mark; history.go(-n); } else mark(); };

  /* ── What the screens say ── */
  function link(room = Infinity) { // a QR has limited room, so it drops the note first, then the name; the amount and UPI ID always stay
    const note = ("Shagun from " + d.name).normalize("NFKD").replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, 45), e = encodeURIComponent; // some UPI apps refuse other letters in the note
    const must = `upi://pay?pa=${e(couple.upi).replace("%40", "@")}&am=${total()}.00&cu=INR`, name = `&pn=${e(couple.names.join(" and "))}`, tn = `&tn=${e(note === "Shagun from" ? "Shagun" : note)}`;
    return [must + name + tn, must + name, must + `&pn=${e(couple.names[0])}`, must].find(l => l.length <= room) || must;
  }
  function fill() {
    if (!couple) return; const t = total(), who = couple.names.join(" & ");
    text("[data-couple]", who); text("[data-total]", t ? rupees(t) : ""); $(".total").classList.toggle("none", !t); if (!t) $(".total b").textContent = "Pick an amount";
    text("[data-from]", d.name && "from " + d.name); text("[data-blessing]", d.bless); $("[data-blessing]").lang = /[\u0900-\u097F]/.test(d.bless) ? "hi" : "en";
    main.classList.toggle("no-coin", !d.coin); $("#coin-row").setAttribute("aria-pressed", d.coin);
    const custom = !$("#own-amount").hidden; $$(".amount-tile").forEach(b => b.setAttribute("aria-pressed", !custom && +b.dataset.amount === d.base));
    $$(".pick").forEach(b => b.setAttribute("aria-pressed", !d.own && b.dataset.bless === d.bless));
    if (["pay", "qr"].includes(step) && t) {
      const l = link(); $("#pay-link").href = l; if (LifafaCouple.iphone) { $("#pay-link").hidden = true; $(".pick-app").hidden = false; $(".apps").replaceChildren(...LifafaCouple.apps(l)); $$(".apps a").forEach(a => { a.onclick = leaving; }); } const [id, bank] = couple.upi.split("@"); $$(".vpa").forEach(v => v.replaceChildren(id, document.createElement("wbr"), "@" + bank));
      if (step === "qr") { $(".qr").replaceChildren(LifafaQR.svg(link(210), `UPI QR code to pay ${rupees(t)} to ${who}`)); $(".fine").textContent = phone ? "Scan with any phone to pay. The blessing stays yours." : "Scan with your phone to pay."; $(".by-qr .paid").textContent = phone ? "They've paid" : "I've paid"; $(".by-qr [data-back]").textContent = "Back"; $(".by-qr .copy").hidden = phone; }
    }
  }
  function greet() {
    const who = couple.names.join(" & "), long = Math.max(who.length / 2, ...couple.names.map(n => n.length)), h = $("#h-say"); document.title = `Shagun for ${who}: Shubh Lifafa`;
    h.textContent = who; h.lang = /[\u0900-\u097F]/.test(who) ? "hi" : "en"; h.classList.toggle("mid", who.length > 18); h.classList.toggle("long", long > 20); h.classList.toggle("longest", Math.max(...who.split(/\s/).map(w => w.length)) > 20); $(".for").classList.toggle("long", long > 20);
    $(".when").textContent = [couple.date, couple.place].filter(Boolean).join(", "); $("#start").hidden = false; $("#start").textContent = "Give shagun";
  }
  function trouble(kind) {
    const who = couple?.names?.join(" & "), [h, p, b] = { lost: ["We can't find this envelope", "Scan the poster again, or ask at the shagun table.", ""], closed: [`${who} have closed their envelope`, "You can still bless them in person.", ""], net: ["The internet is slow here", "Find a better signal, then try again.", "Try again"] }[kind];
    render(kind, { still: true }); $("#h-say").textContent = h; $("#h-say").lang = "en"; $(".when").textContent = p; $("#start").hidden = !b; $("#start").textContent = b;
  }

  /* ── S1 ── */
  const start = () => step === "net" ? open() : step === "open" && go("amount"); $("#start").onclick = start; $(".tap").onclick = start;

  /* ── S2 amount ── */
  const wrong = (id, input, msg) => { $(id).textContent = msg; if (input) { msg ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid"); } };
  // Digits typed on any Indian keyboard, and "₹1,500.50" or "1 500"; paise are dropped, never read as rupees.
  const digits = s => s.replace(/[\u0966-\u0D6F]/g, c => { const n = (c.charCodeAt(0) - 0x966) % 0x80; return n < 10 ? n : c; }).replace(/[.]\d{0,2}\s*$/, "").replace(/[^0-9]/g, "");
  $$(".amount-tile").forEach(b => { b.onclick = () => { d.base = +b.dataset.amount; $("#own-amount").hidden = true; $("#other").hidden = false; $("#amt").value = ""; if (!coinTouched) d.coin = true; wrong("#e-amount", $("#amt"), ""); fill(); keep(); }; });
  $("#other").onclick = () => { $("#own-amount").hidden = false; $("#other").hidden = true; d.base = 0; fill(); $("#amt").focus(); };
  $("#amt").oninput = e => { const n = +digits(e.target.value); d.base = Number.isSafeInteger(n) ? n : MAX * 10; if (!coinTouched) d.coin = d.base % 10 === 0; /* ₹501 is already whole */ wrong("#e-amount", e.target, total() > MAX ? `UPI allows up to ${rupees(MAX)} at a time.` : ""); fill(); };
  $("#coin-row").onclick = () => { d.coin = !d.coin; coinTouched = true; if (!$("#own-amount").hidden) wrong("#e-amount", $("#amt"), total() > MAX ? `UPI allows up to ${rupees(MAX)} at a time.` : ""); fill(); keep(); };

  /* ── S3 name and blessing ── */
  const own = $("#own-words"), openOwn = $("#own-open"), letter = $(".letter"), hindi = t => /[\u0900-\u097F]/.test(t) ? "hi" : "en"; let put = ""; // own words, kept aside while a ready blessing is picked
  const left = () => {
    const n = 60 - own.value.length, line = $(".own"), label = $("[data-own-label]"), words = own.value.trim(); $("#left").textContent = n <= 15 ? `${n} letters left` : "";
    line.lang = label.lang = hindi(own.value); line.dataset.words = own.value || own.placeholder; label.textContent = words || "Your own"; openOwn.classList.toggle("has", !!words);
  };
  const wrote = () => { d.bless = clean(own.value); d.own = !!d.bless; left(); fill(); };
  openOwn.onclick = () => { if (put) { own.value = put; put = ""; wrote(); keep(); } letter.showModal(); own.focus(); own.setSelectionRange(own.value.length, own.value.length); };
  $("#own-done").onclick = () => letter.close(); letter.onclick = e => { if (e.target === letter) letter.close(); }; letter.onclose = () => { left(); keep(); };
  own.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); letter.close(); } };
  $("#nm").oninput = e => { d.name = clean(e.target.value); if (d.name) wrong("#e-name", e.target, ""); fill(); };
  $$(".pick").forEach(b => { b.onclick = () => {
    if (!d.own && d.bless === b.dataset.bless) { own.value = put; put = ""; wrote(); } else { put = own.value || put; own.value = ""; d.own = false; d.bless = b.dataset.bless; left(); fill(); } keep();
  }; });
  own.oninput = () => { put = ""; wrote(); };
  $(".write").onsubmit = e => {
    e.preventDefault();
    if (step === "amount") {
      const custom = !$("#own-amount").hidden, msg = !d.base ? (custom ? "Type an amount of ₹1 or more." : "Pick an amount, or type your own.") : total() > MAX ? `UPI allows up to ${rupees(MAX)} at a time.` : "";
      wrong("#e-amount", custom ? $("#amt") : null, msg); if (msg) { (custom ? $("#amt") : $(".amount-tile")).focus(); return; } document.activeElement.blur(); go("from");
    } else if (step === "from") {
      d.name = clean($("#nm").value); if (!d.name) { wrong("#e-name", $("#nm"), "Who should they thank?"); $("#nm").focus(); return; }
      document.activeElement.blur(); help(""); go(phone ? "pay" : "qr");
    }
  };
  $$("[data-back]").forEach(b => { b.onclick = back; });

  /* ── S4 pay ── */
  const help = (b, t) => { const h = $(".help"); h.replaceChildren(); $(".by-app .paid").hidden = !b; if (b) { const s = document.createElement("b"); s.textContent = b; h.append(s, t); } };
  const leaving = $("#pay-link").onclick = e => {
    if (show) { e.preventDefault(); go("seal"); return; } paying = true; keep(); clearTimeout(timer);
    timer = setTimeout(() => { if (!document.hidden && step === "pay") { help("No app opened?", "Copy the UPI ID and paste it in your app."); } }, 2500);
  };
  const returned = () => { if (document.hidden) { clearTimeout(timer); return; } if (paying && step === "pay") go("seal"); }; // back from the UPI app
  document.addEventListener("visibilitychange", returned);
  $$(".copy").forEach(b => { b.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(couple.upi); } catch { ok = false; } const t = ok ? "UPI ID copied" : "Hold the ID to copy it"; if (step === "qr") $(".copied").textContent = `${t}: ${couple.upi}`; else { paying = ok; keep(); help(t, ok ? `Paste it in your UPI app and pay ${rupees(total())}. Then come back here.` : `Pay ${rupees(total())} to it in your UPI app, then come back here.`); } }; });
  $("#show-qr").onclick = () => { $(".copied").textContent = ""; go("qr"); }; $$(".paid").forEach(b => { b.onclick = () => go("seal"); }); $(".scrim").onclick = back;
  addEventListener("keydown", e => { if (e.key === "Escape" && ["pay", "qr"].includes(step)) back(); });
  const sheet = $(".sheet"), grip = $(".grip"); let y0 = null, dy = 0, t0;
  grip.onpointerdown = e => { y0 = e.clientY; dy = 0; t0 = e.timeStamp; grip.setPointerCapture(e.pointerId); sheet.classList.add("drag"); };
  grip.onpointermove = e => { if (y0 === null) return; dy = e.clientY - y0; sheet.style.transform = `translateY(${dy > 0 ? dy : dy / 6}px)`; };
  grip.onpointerup = grip.onpointercancel = e => { if (y0 === null) return; y0 = null; sheet.classList.remove("drag"); void sheet.offsetWidth; sheet.style.transform = ""; if (dy > sheet.offsetHeight * .35 || dy / Math.max(1, e.timeStamp - t0) > .5) back(); };

  /* ── S5 seal, S6 sealed ── */
  async function deliver(rec) { if (!navigator.onLine) throw new Error("offline"); /* the server call goes here; rec.id lets it ignore a repeat */ return rec.id; }
  function sealed(rec) {
    const g = couple.goal; $(".quote").hidden = !couple.thanks; $(".q").textContent = couple.thanks ? `“${couple.thanks}”` : ""; $(".goal").hidden = !g;
    if (g) { const now = rec.pct ?? Math.min(100, Math.floor(g.at + total() / g.perPercent)); rec.pct = now; $(".g-t").textContent = g.title; const b = document.createElement("b"); b.textContent = now + "%"; $(".g-s").replaceChildren(...(now >= 100 ? ["We did it, with you"] : now < 1 ? ["Just begun, with you"] : [b, " there, with you"])); picture(now); }
  }
  /* The goal is a lotus of nine petals that opens as the couple get closer */
  function picture(now) {
    const art = $(".lotus"); art.innerHTML = [-4, 4, -3, 3, -2, 2, -1, 1, 0].map(i => `<img src="../art/looks/p-petal.webp" alt="" style="--i:${i};--n:${Math.abs(i)}">`).join("");
    art.style.setProperty("--at", 0); void art.offsetWidth; art.style.setProperty("--at", now / 100);
  }
  async function post(rec) {
    try { await deliver(rec); $(".unsent").textContent = rec.waited ? "Back online. Your blessing is on its way." : ""; d = { ...fresh(), name: rec.name }; keep({ step: "done", paying: false, pct: rec.pct }); } // the amount is wiped from this phone
    catch { rec.waited = true; $(".unsent").textContent = "No internet. Keep this page open and we'll send it when you're back."; keep({ step: "done", paying: false, unsent: rec }); addEventListener("online", () => post(rec), { once: true }); }
  }
  $("#seal-it").onclick = () => {
    if (step !== "seal") return; paying = false; const rec = { ...d, total: total() }; sealed(rec);
    main.classList.add("still", "pressing"); void main.offsetWidth; main.classList.remove("still"); void main.offsetWidth; main.classList.remove("pressing"); // the stamp starts high, then comes down
    render("done"); main.classList.add("burst"); settle("done"); post(rec);
    setTimeout(() => { if (step === "done") navigator.vibrate?.(18); }, 980);
  };
  $("#again").onclick = () => { paying = false; back(); };
  $("#another").onclick = () => { forget(); d = fresh(); coinTouched = false; $("#nm").value = own.value = $("#amt").value = put = ""; left(); $("#own-amount").hidden = true; $("#other").hidden = false; $(".unsent").textContent = ""; go("amount"); };
  $(".petals").innerHTML = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2 + .3, r = 9 + (i * 7 % 5) * 1.6; return `<i style="--a:${i * 47}deg;--tx:${(Math.cos(a) * r * 1.25).toFixed(1)}em;--ty:${(Math.sin(a) * r * .8 + 3).toFixed(1)}em;--d:${970 + i % 4 * 30}ms"></i>`; }).join("");

  /* ── Opening the page ── */
  async function load() { // stands in for the server
    if (q.get("net") === "slow") await new Promise(r => setTimeout(r, 3000)); if (q.get("net") === "off" || !navigator.onLine) throw new Error("offline"); if (carried) return LifafaCouple.read(carried); return Object.hasOwn(GUEST_SAMPLES, code) ? GUEST_SAMPLES[code] : null;
  }
  async function open() {
    render("loading", { still: true }); $("#h-say").textContent = "Opening the envelope"; $(".when").textContent = ""; $("#start").hidden = true;
    try { couple = await load(); } catch { trouble("net"); return; }
    if (!couple) return trouble("lost"); if (couple.closed) return trouble("closed");
    greet(); const m = recall(), s = history.state;
    if (show) { d = { ...d, base: 500, name: q.get("name") ?? "The Sharma family", bless: q.get("bless") ?? "सदा सुखी रहो" }; $("#nm").value = d.name; if (d.bless && !$$(".pick").some(b => b.dataset.bless === d.bless)) { d.own = true; own.value = d.bless; } if (show === "done") sealed({ ...d }); render(show, { still: true }); if (show === "done" && q.get("play")) setTimeout(() => { sealed({ ...d }); main.classList.add("play"); }, 500); return; }
    if (m) {
      d = { ...fresh(), ...(m.unsent || m.d) }; $("#nm").value = d.name; if (d.own) { own.value = d.bless; left(); } if (d.base && ![100, 500, 1000].includes(d.base)) { $("#own-amount").hidden = false; $("#other").hidden = true; $("#amt").value = d.base; }
      if (m.step === "done" || m.unsent) { sealed(m.unsent || { pct: m.pct }); render("done", { still: true }); history.replaceState({ step: "done", depth: 0 }, ""); if (m.unsent) post(m.unsent); return; }
      const to = m.paying ? "seal" : m.step === "qr" && phone ? "pay" : m.step; // they left to pay and the phone dropped this page
      if (["amount", "from", "pay", "qr", "seal"].includes(to) && ready(to)) { depth = s?.depth || 0; if (!s?.step || s.step !== to) { if (!s?.step) history.replaceState({ step: "open", depth: 0 }, ""); history.pushState({ step: to, depth: ++depth }, ""); } render(to, { still: true }); return; }
    }
    d = fresh(); depth = 0; history.replaceState({ step: "open", depth: 0 }, ""); render("open", { still: true });
  }
  addEventListener("hashchange", () => location.reload()); // another poster scanned in the same tab
  open();
})();
