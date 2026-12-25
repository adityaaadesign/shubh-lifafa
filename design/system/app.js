/* Joins the couple's screens into one flow. Runs last, after the page's own script. Addresses: #c2, #more and so on, so Back works. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], app = document.body.dataset.app, C = LifafaCouple, desk = matchMedia("(min-width: 900px)");
  const page = n => n + (/\.html$/.test(location.pathname) ? ".html" : ""), leave = n => { location.href = n; };
  const HOME = { setup: "c1", poster: desk.matches ? "desk" : "p1", ledger: "l1" }[app];
  // On a laptop the wide layout stands in for these, and the rest open on top of it.
  const WIDE = { poster: { p1: "desk", p2: "desk" }, ledger: { l1: "desk", l2: "desk", l3: "desk", h1: "desk", h2: "lsdesk", h3: "lsdesk", e1: "lsdesk" } }[app] || {}, OVER = ["p2b", "h3b"];
  let depth = history.state?.depth || 0, now = "", under = "";
  const known = id => id && $(`.screen#${CSS.escape(id)}`) ? id : HOME;
  function show(id, still) {
    id = known(id); if (id === "desk" && !desk.matches) id = app === "poster" ? "p1" : "l1"; if (id === "lsdesk" && !desk.matches) id = "h3"; const real = desk.matches && WIDE[id] || id, over = desk.matches && OVER.includes(id); if (!over) under = real; else under ||= { p2b: "desk", h3b: "lsdesk" }[id];
    $$(".screen").forEach(s => { s.classList.toggle("on", s.id === real || (over && s.id === under)); s.classList.toggle("over", over && s.id === id); s.inert = !s.classList.contains("on") || (over && s.id === under); });
    $$(".couple-bar a").forEach(a => a.toggleAttribute("aria-current", !!a.dataset.on?.split(" ").includes(under))); now = id;
    enter[id]?.(); if (!still) { scrollTo(0, 0); const h = $(`#${real} h2`); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }
  function go(id) { if (id === now) return; history.pushState({ depth: ++depth }, "", "#" + id); show(id); }
  const back = up => depth ? history.back() : up ? (history.replaceState({ depth: 0 }, "", "#" + up), show(up)) : leave(app === "setup" ? page("landing") : page("ledger"));
  addEventListener("popstate", () => { depth = history.state?.depth || 0; show(location.hash.slice(1), false); });
  desk.addEventListener("change", () => show(now, true));
  const enter = {}, on = (sel, fn) => document.addEventListener("click", e => { const b = e.target.closest(sel); if (b) fn(b, e); });
  const button = (screen, words, fn) => { const b = $$(`#${screen} button`).find(x => x.textContent.trim().startsWith(words)); if (!b) throw new Error(`No "${words}" on ${screen}`); b.addEventListener("click", fn); return b; };
  const UP = { h2: "h3", h3: "l1", e1: "l1", h1: "l1", l2: "l1", l3: "l1", h3b: "h3", p2: "p1", p1b: "p1", p3: "p1", p2b: "p2", c2: "c1", c3: "c2", c4: "c3", c5: "c3", c6: "c5", c7: "c6", c8: "c6" };
  on(".back", () => back(UP[now]));
  addEventListener("keydown", e => { if (e.key === "Escape" && ["p2b", "h3b", "h1", "l2", "c4"].includes(now) && !(desk.matches && WIDE[now])) back(UP[now]); });

  /* ── Setup ── */
  if (app === "setup") {
    const c = { ...C.blank(), ...C.get() }, F = id => document.getElementById(id), keep = () => { if (!C.set(c)) alert("This browser won't keep your envelope. Try without private mode."); }, tidy = s => s.replace(/\s+/g, " ").trim();
    const wrong = (i, msg) => { const box = i.closest(".field"); let p = $(".error", box); if (!p) { p = document.createElement("p"); p.className = "error"; p.id = i.id + "-e"; p.setAttribute("role", "alert"); box.append(p); i.setAttribute("aria-describedby", ((i.getAttribute("aria-describedby") || "") + " " + p.id).trim()); } p.textContent = msg; p.hidden = !msg; msg ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"); return !!msg; };
    const first = (...tests) => { let bad = null; tests.forEach(([i, msg]) => { if (wrong(i, msg) && !bad) bad = i; }); bad?.focus(); return !bad; };
    const phoneOk = t => { const n = t.replace(/[^\d+]/g, "").replace(/^(\+91|0091|91(?=\d{10}$)|0)/, ""); return /^[6-9]\d{9}$/.test(n) ? n : ""; }, pretty = n => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
    const paint = () => {
      const names = [c.one, c.two].filter(Boolean).join(" & "); $$(".env-front .names").forEach(e => { e.textContent = names; e.classList.toggle("long", names.length > 18); }); $$(".env-front .date").forEach(e => { e.textContent = C.day(c.date); });
      const two = c.two || "your partner"; $("#c8 h2").textContent = `Add ${two}'s number`; $("#c8 .lead").textContent = `Then ${two} can open your shagun list too, and do everything you can.`; $('#c8 label').textContent = `${two}'s mobile number`.replace(/^y/, "Y"); $("#ph2h").textContent = `We won't message ${two}. You send the link yourself.`; $("#c8 .btn-primary").textContent = `Add ${two}`;
    };
    const date = F("mdt"); date.type = "date"; date.min = "2025-01-01"; date.max = "2035-12-31";
    [["mn1", c.one, "Ananya"], ["mn2", c.two, "Rohan"], ["mdt", c.date], ["u1", c.upi, "name@bank"], ["ph", c.phone && pretty(c.phone), "98765 43210"], ["ph2", c.mate && pretty(c.mate), "98765 43210"], ["otp", "", "123456"]].forEach(([id, v, hint]) => { F(id).value = v || ""; if (hint) F(id).placeholder = hint; }); F("mn1").maxLength = F("mn2").maxLength = 24; F("u1").maxLength = 80; F("u1").autocomplete = "off"; F("otp").maxLength = 7;
    $$(".screen input").forEach(i => { i.addEventListener("input", () => { if ($(".error", i.closest(".field"))) wrong(i, ""); }); i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $(".low .btn-primary", i.closest(".screen")).click(); } }); });
    F("mn1").addEventListener("input", e => { c.one = tidy(e.target.value); paint(); }); F("mn2").addEventListener("input", e => { c.two = tidy(e.target.value); paint(); }); date.addEventListener("input", () => { c.date = date.value; paint(); });
    button("c1", "Start", () => go("c2")); button("c1", "I've already", () => sign());
    button("c2", "Swap", () => { [c.one, c.two] = [c.two, c.one]; F("mn1").value = c.one; F("mn2").value = c.two; paint(); });
    button("c2", "Next", () => { if (first([F("mn1"), c.one ? "" : "Write a name."], [F("mn2"), c.two ? "" : "Write a name."], [date, C.day(date.value) ? "" : "Pick the wedding date."])) { keep(); go("c3"); } });
    // The UPI app shows whose account it is. Phones open it; laptops show a code to scan with a phone.
    const touch = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600, upi = () => `upi://pay?pa=${encodeURIComponent(c.upi).replace("%40", "@")}&pn=${encodeURIComponent(`${c.one} & ${c.two}`)}&cu=INR`;
    const check = button("c3", "Check", () => {
      const v = F("u1").value.replace(/\s/g, ""); if (!first([F("u1"), !v ? "Write your UPI ID." : !v.includes("@") ? "A UPI ID has an @ in it, like name@bank." : !C.UPI.test(v) ? "That doesn't look like a UPI ID. Check it in your app." : ""])) return;
      c.upi = v; keep(); go("c4"); if (touch && !C.iphone) location.href = upi();
    });
    if (!touch) { check.textContent = "Check it with my phone"; $("#c3 .under").textContent = "You'll scan a code. You don't need to pay."; }
    if (C.iphone) { check.textContent = "Check this ID"; $("#c3 .under").textContent = "Your UPI app will show the name. You don't need to pay."; }
    enter.c4 = () => { if (!c.upi) return go("c3"); F("u2").value = c.upi; $("#c4 .main").inert = $("#c4 .low").inert = $("#c4 .top").inert = true; if (C.iphone) { let s = $("#c4 .apps"); if (!s) { s = document.createElement("div"); s.className = "apps"; $("#c4 .sheet .center").after(s); $("#c4 .lead").textContent = "Open your app to see whose account it is. It should be one of you."; } s.replaceChildren(...C.apps(upi())); } else if (!touch) { let s = $("#c4 .scan"); if (!s) { s = document.createElement("div"); s.className = "scan"; $("#c4 .sheet .center").after(s); $("#c4 .lead").textContent = "Scan this with your phone. Your UPI app shows whose account it is, and it should be one of you."; } s.replaceChildren(LifafaQR.svg(upi(), "Code that opens your UPI app")); } };
    button("c4", "Yes", () => go("c5")); button("c4", "No", () => { back("c3"); setTimeout(() => F("u1").focus(), 60); });
    const picks = $$("#c5 .pick"), amount = F("ga"), other = document.createElement("div"); other.className = "field"; other.innerHTML = `<label for="gt">What is it?</label><input id="gt" maxlength="40" placeholder="A trip to Ladakh">`; $("#c5 .picks").after(other); const title = F("gt");
    const pick = t => { picks.forEach(b => b.setAttribute("aria-pressed", String(b.textContent === t))); other.hidden = t !== "Something else"; }; const ready = c.goal && picks.find(b => b.textContent === c.goal.title); pick(!c.goal ? "Our first home" : ready ? c.goal.title : "Something else"); if (c.goal && !ready) title.value = c.goal.title; amount.value = c.goal ? c.goal.amount.toLocaleString("en-IN") : ""; amount.placeholder = "5,00,000";
    picks.forEach(b => { b.onclick = () => { pick(b.textContent); if (!other.hidden) title.focus(); }; }); amount.addEventListener("input", () => { const n = amount.value.replace(/\D/g, "").slice(0, 9); amount.value = n ? (+n).toLocaleString("en-IN") : ""; });
    title.addEventListener("input", () => wrong(title, ""));
    button("c5", "Add this", () => { const n = +amount.value.replace(/\D/g, ""), t = other.hidden ? picks.find(b => b.getAttribute("aria-pressed") === "true").textContent : tidy(title.value); if (first(...(other.hidden ? [] : [[title, t ? "" : "Write what you're saving for."]]), [amount, n >= 100 ? "" : "Write an amount, like 5,00,000."])) { c.goal = { title: t, amount: n }; keep(); go("c6"); } });
    button("c5", "Skip", () => { c.goal = null; keep(); go("c6"); });
    let signing = false, number = "";
    const h6 = [$("#c6 h2").textContent, $("#c6 .lead").textContent];
    function sign() { if (!c.done) { $("#c1 .lead").textContent = "No envelope is saved on this device yet. In this test version it stays on the phone or laptop where you made it."; return; } signing = true; go("c6"); }
    enter.c6 = () => { $("#c6 h2").textContent = signing ? "Open your envelope" : h6[0]; $("#c6 .lead").textContent = signing ? "Use the number you saved it with." : h6[1]; if (signing) F("ph").value = ""; };
    enter.c1 = enter.c5 = () => { signing = false; };
    button("c6", "Send code", () => { number = phoneOk(F("ph").value); if (first([F("ph"), !number ? "Write a 10-digit mobile number." : signing && number !== c.phone ? "No envelope with this number on this device." : ""])) go("c7"); });
    enter.c7 = () => { if (!number) return go("c6"); F("otp").value = ""; $("#c7 .lead").textContent = "This is a test version, so no message was sent. Type any 6 digits."; $("#c7 .btn-primary").textContent = signing ? "Open your envelope" : "Save your envelope"; };
    button("c7", "Save your", () => { if (!first([F("otp"), /^\d{6}$/.test(F("otp").value.replace(/\s/g, "")) ? "" : "Write 6 digits."])) return; if (signing) return leave(page("ledger")); c.phone = number; keep(); go("c8"); });
    button("c7", "Send it again", () => { $("#c7 .lead").textContent = "Still no message in the test version. Any 6 digits will do."; }); button("c7", "Change number", () => back("c6"));
    const finish = () => { if (!c.one || !c.two || !c.upi) return go("c2"); c.done = true; delete c.sample; keep(); go("c9"); };
    $("#c8 .btn-primary").addEventListener("click", () => { const n = phoneOk(F("ph2").value); if (first([F("ph2"), !n ? "Write a 10-digit mobile number." : n === c.phone ? "That's your own number." : ""])) { c.mate = n; finish(); } }); button("c8", "Skip", () => { c.mate = ""; finish(); });
    button("c9", "Make your poster", () => leave(page("poster-maker"))); button("c9", "See what", () => leave(C.link(c))); button("c9", "Do this later", () => leave(page("ledger")));
    // Straight to a later step with nothing filled in: start at the beginning.
    const need = { c3: c.one && c.two && c.date, c4: c.upi, c5: c.upi, c6: c.upi, c7: false, c8: c.phone, c9: c.done }, at = location.hash.slice(1); paint();
    if (at === "signin") { history.replaceState({ depth: 0 }, "", "#c1"); show("c1", true); sign(); } else { const ok = !(at in need) || need[at]; if (!ok) history.replaceState({ depth: 0 }, "", "#c1"); show(ok ? at : "c1", true); }
    return;
  }

  /* ── Poster ── */
  if (app === "poster") {
    const own = () => ShagunMaker.state().design === "own";
    button("p1", "Customise", () => go(own() ? "p1b" : "p2")); button("p2", "Change words", () => go("p2b")); button("p2", "Next", () => go("p3")); button("p2b", "Done", () => back("p2")); button("p1b", "Next", () => go("p3"));
    button("desk", "Change words", () => go("p2b")); button("desk", "Next", () => go(own() ? "p1b" : "p3"));
    button("p3", "Send to a print shop", () => leave(page("ledger"))).textContent = "Go to your shagun list";
    if (window.LIFAFA.sample) { const p = document.createElement("p"); p.className = "test-note"; p.textContent = "This is a sample poster. Make your envelope first to get a QR of your own."; $("#p3 .private").after(p); }
  }

  /* ── Ledger, people and Excel ── */
  if (app === "ledger") {
    button("l1", "Add cash", () => go("l2")); button("l1", "More", () => go("h1")); button("l1", "See your poster", () => leave(page("poster-maker"))); button("l2", "Done", () => back("l1")); button("h1", "Close", () => back("l1"));
    button("h1", "Who can see it", () => go("h3")); button("h1", "Download as Excel", () => go("e1")); button("h3", "Add someone", () => go("h2"));
    const poster = document.createElement("button"); poster.innerHTML = `<span><b>Your poster</b><i>Print it, or try the QR</i></span>`; poster.append($("#h1 .menu svg").cloneNode(true)); poster.onclick = () => leave(page("poster-maker")); $("#h1 .menu").append(poster);
    const clear = document.createElement("button"); clear.innerHTML = `<span><b>Clear the sample gifts</b><i>Start with an empty list</i></span>`; clear.dataset.gifts = "none"; clear.addEventListener("click", () => back("l1")); $("#h1 .menu").append(clear);
    const samples = () => { clear.hidden = ShagunLedger.set() !== "demo"; clear.style.display = clear.hidden ? "none" : ""; }; document.addEventListener("ledger:paint", samples); samples();
    on("[data-open]", () => go("l3")); on("#l3 [data-remove]", () => back("l1")); on("[data-leave]", () => go("h3b")); on("[data-keep], [data-remove-person]", () => { if (now === "h3b") back("h3"); });
    const added = () => { if (now === "h2" && !desk.matches && !$('#h2 [data-h="name"]').value && !$("#h2 [aria-invalid]")) back("h3"); }; on("#h2 [data-add-person]", added); document.addEventListener("keydown", e => { if (e.key === "Enter") added(); });
  }
  $$(".couple-bar [data-to]").forEach(a => { a.onclick = e => { e.preventDefault(); go(a.dataset.to); }; });
  $$("[data-guest]").forEach(a => { a.href = C.link(window.LIFAFA); });
  show(location.hash.slice(1), true);
})();
