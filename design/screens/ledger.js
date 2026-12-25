/* Shagun ledger: one list of gifts, every screen on the board drawn from it.
   Plain script (no modules) so the board also opens straight from the file system. */
(() => {
  const APP = window.LIFAFA, MINE = APP && !APP.sample, small = t => t.charAt(0).toLowerCase() + t.slice(1), KEEP = "lifafa:gifts"; // APP: the real pages, not the board
  const GOAL = APP ? APP.goal && { name: small(APP.goal.title), amount: APP.goal.amount } : { name: "our first home", amount: 500000 };
  const WED = APP ? LifafaCouple.day(APP.date, { day: "numeric", month: "long" }) : "14 February";
  const PAGE = 100;

  // from, amount, how, when, blessing, in the bank? (UPI only: true, false, or null = not checked yet), added by (cash only)
  const D = (d, t) => `2027-02-${d}T${t}:00+05:30`;
  const DEMO = [
    ["The Sharma family", 501, "upi", D(14, "21:42"), "सदा सुखी रहो", null],
    ["Priya & Karan", 2101, "upi", D(14, "21:30"), "Happy married life", null],
    ["Dr. Subramaniam Venkataraghavan & family", 5001, "upi", D(14, "21:18"), "Wishing you a long life together, full of laughter, good food and many trips to Kerala.", null],
    ["Gupta Uncle & Aunty", 11000, "cash", D(14, "21:05"), "", , "Meera"],
    ["Jo", 101, "upi", D(14, "20:55"), "", true],
    ["The Patil family, Nashik", 2100, "cash", D(14, "20:51"), "खूप खूप शुभेच्छा", , "Meera"],
    ["", 500, "cash", D(14, "20:50"), "", , "Meera"],
    ["Rekha Mausi", 21000, "cash", D(14, "20:44"), "दूधो नहाओ, पूतो फलो", , "Meera"],
    ["Sunita Gupta", 1101, "upi", D(14, "20:31"), "Happy married life", true],
    ["Office friends, Infosys Pune", 15000, "upi", D(14, "20:12"), "From all fourteen of us. Come back soon!", true],
    ["Imran & Sana Sheikh", 5101, "upi", D(14, "19:58"), "Mubarak ho!", true],
    ["The Joshi family", 1100, "cash", D(14, "19:40"), "", , "Meera"],
    ["Colonel R. S. Rathore", 5100, "cash", D(14, "19:36"), "Jai Hind and God bless", , "Meera"],
    ["Neha", 501, "upi", D(14, "19:20"), "Love you both", false],
    ["Dadi & Dadu", 51000, "cash", D(13, "11:20"), "सदा सुखी रहो", , "Rohan"],
    ["Nana ji", 25000, "cash", D(13, "11:05"), "सौभाग्यवती भव", , "Ananya"],
    ["Aarav Mehta", 1001, "upi", D(13, "10:14"), "Sorry to miss the big day!", true],
    ["The D'Souza family", 3001, "upi", D(12, "18:47"), "God bless your home", true],
    ["Lakshmi Aunty", 2501, "upi", D(12, "16:02"), "Happy married life", true],
  ].map(row => gift(...row));
  function gift(from, amt, how, at, bless = "", bank, by) { return { id: "g" + (gift.n = (gift.n || 0) + 1), from, amt, how, at, bless, bank: how === "upi" ? bank ?? null : undefined, by }; }
  function big() {
    const a = ["Sharma", "Gupta", "Patil", "Iyer", "Khan", "Singh", "Reddy", "Banerjee", "Joshi", "Fernandes", "Mehta", "Nair"], b = ["Asha", "Vikram", "Sunil", "Fatima", "Harpreet", "Kavita", "Arjun", "Leela", "Manoj", "Rita"], m = [101, 501, 501, 1101, 1101, 2101, 5101, 11000, 21000], out = [];
    for (let i = 0; i < 640; i++) { const how = i * 7 % 10 < 6 ? "upi" : "cash"; out.push(gift(i % 3 ? `${b[i * 3 % 10]} ${a[i * 5 % 12]}` : `The ${a[i * 5 % 12]} family`, m[i * 11 % 9], how, new Date(Date.parse(D(14, "23:00")) - i * 7 * 60000).toISOString(), i % 4 ? "" : "Happy married life", i < 24 ? null : true, "Meera")); }
    return out;
  }
  const SETS = { demo: () => DEMO.map(g => ({ ...g })), big, one: () => [{ ...DEMO[0] }], none: () => [] };

  const start = new URLSearchParams(location.search);
  const s = { set: SETS[start.get("gifts")] ? start.get("gifts") : "demo", gifts: [], sel: null, hide: start.has("hide"), said: null, saidIn: "" };
  if (MINE) s.set = "none";
  s.gifts = SETS[s.set]();
  if (APP) try { const m = JSON.parse(localStorage.getItem(KEEP)); if (m && m.mine === !!MINE) { s.gifts = m.gifts; s.set = m.set; gift.n = m.n; } } catch { /* start fresh */ }
  const store = () => { if (APP) try { localStorage.setItem(KEEP, JSON.stringify({ gifts: s.gifts, set: s.set, n: gift.n, mine: !!MINE })); } catch { /* private mode */ } };
  // Each phone keeps its own search, filter and page.
  const views = { list: { q: "", f: "all", n: PAGE }, find: { q: "gupta", f: "all", n: PAGE }, check: { q: "", f: "todo", n: PAGE }, desk: { q: "", f: "all", n: PAGE }, helper: { q: "", f: "all", n: PAGE } };

  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const num = n => n.toLocaleString("en-IN");
  const rs = n => s.hide ? "₹••••" : "₹" + num(n);
  const who = g => g.from || "No name on it";
  const fmt = o => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o });
  const day = fmt({ day: "numeric", month: "long" }), time = fmt({ hour: "numeric", minute: "2-digit" }), short = fmt({ day: "numeric", month: "short" });
  const dayOf = g => { const d = day.format(new Date(g.at)); return d === WED ? `${d}, the wedding` : d; };
  const hindi = t => /[\u0900-\u097F]/.test(t) ? ` lang="hi"` : "";
  const counts = g => g.bank !== false; // a UPI gift that never reached the bank is kept in the list but not in the total
  const sum = l => l.filter(counts).reduce((a, g) => a + g.amt, 0);
  const todo = () => s.gifts.filter(g => g.bank === null);
  const gifts = n => `${num(n)} ${n === 1 ? "gift" : "gifts"}`;

  const ICON = {
    eye: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>`,
    find: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>`,
    back: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  function pond(k) {
    const title = k === "helper" ? "Ananya &amp; Rohan's shagun" : "Your shagun", dream = k === "helper" ? "their first home" : GOAL?.name;
    const total = sum(s.gifts), upi = s.gifts.filter(g => g.how === "upi"), cash = s.gifts.filter(g => g.how === "cash"), pct = GOAL ? Math.min(100, Math.round(total / GOAL.amount * 100)) : 0;
    if (!s.gifts.length) return `<div class="pond"><h2>${title}</h2><p class="sum"><b>${rs(0)}</b></p><p>Nothing yet</p></div>`;
    return `<div class="pond"><h2>${title}</h2>
      <p class="sum${total >= 1e7 ? " big" : ""}"><b>${rs(total)}</b><button class="eye" data-hide aria-pressed="${s.hide}" aria-label="${s.hide ? "Show amounts" : "Hide amounts"}">${ICON.eye}${s.hide ? `<path d="M4 20L20 4"/>` : ""}</svg></button></p>
      <p><b>${rs(sum(upi))}</b> by UPI</p><p><b>${rs(sum(cash))}</b> in cash</p><p>${!GOAL ? "" : pct >= 100 ? `Enough for ${dream}` : pct ? `${pct}% of the way to ${dream}` : `Toward ${dream}`}</p></div>`;
  }

  function match(v) {
    const q = v.q.trim().toLowerCase();
    return s.gifts.filter(g => (v.f === "all" || (v.f === "todo" ? g.bank === null : g.how === v.f)) && (!q || who(g).toLowerCase().includes(q) || g.bless.toLowerCase().includes(q)));
  }
  const picks = (k, v) => {
    const n = todo().length, l = [["all", "All"], ["upi", "UPI"], ["cash", "Cash"]];
    if (k !== "helper" && (n || v.f === "todo")) l.push(["todo", `To check <b>${n}</b>`]);
    return l.map(([f, t]) => `<button class="pick" data-filter="${f}" aria-pressed="${v.f === f}">${t}</button>`).join("");
  };
  const tag = g => g.how === "cash" ? `<i>Cash</i>` : g.bank === null ? `<i class="todo">UPI, to check</i>` : g.bank ? `<i>UPI</i>` : `<i>Not in bank</i>`;
  const row = g => `<li class="${counts(g) ? "" : "is-out"}"><button class="gift" data-open="${g.id}"><span class="who"><b>${esc(who(g))}</b>${g.bless ? `<i${hindi(g.bless)}>${esc(g.bless)}</i>` : ""}</span><span class="amt"><b>${rs(g.amt)}</b>${tag(g)}</span></button></li>`;
  const checkRow = g => `<li class="tocheck"><div class="line"><b>${esc(who(g))}</b><b>${rs(g.amt)}</b></div><span class="at">${short.format(new Date(g.at))}, ${time.format(new Date(g.at))}</span><div class="pair"><button class="btn btn-secondary" data-bank="no" data-id="${g.id}">Not there</button><button class="btn btn-secondary" data-bank="yes" data-id="${g.id}">It's in</button></div></li>`;
  const none = v => APP && !s.gifts.length ? `<div class="nobody"><b>Your shagun list is ready</b>Add a cash gift, or fill it with samples to look around.<br><br><button class="btn btn-secondary" data-gifts="demo">Fill with sample gifts</button></div>` : v.f === "todo" && !v.q ? `<div class="nobody"><b>All checked</b>Every UPI gift is matched with your bank.</div>`
    : `<div class="nobody"><b>${v.q ? `No one called “${esc(v.q.trim())}”` : "None yet"}</b>${v.q ? "Try a shorter part of the name, or how it was written on the envelope." : ""}</div>`;
  const more = (v, n) => n > v.n ? `<div class="more"><button class="btn btn-secondary" data-more>Show ${num(Math.min(PAGE, n - v.n))} more</button></div>` : "";

  function rows(v) {
    const all = match(v); if (!all.length) return none(v);
    const l = all.slice(0, v.n);
    if (v.f === "todo") return `<p class="ask-bank">Open your bank app and look for these. We can't see your bank, so only you can tell.</p><ul class="gifts">${l.map(checkRow).join("")}</ul>${more(v, all.length)}`;
    let out = "", d = "";
    if (v.q.trim()) return `<h3 class="day">${gifts(all.length)}, ${rs(sum(all))}</h3><ul class="gifts">${l.map(row).join("")}</ul>${more(v, all.length)}`;
    l.forEach(g => { const x = dayOf(g); if (x !== d) { out += `${d ? "</ul>" : ""}<h3 class="day">${x}</h3><ul class="gifts">`; d = x; } out += row(g); });
    return out + "</ul>" + more(v, all.length);
  }
  function table(v) {
    const all = match(v); if (!all.length) return none(v);
    return `<table class="tbl"><thead><tr><th>From</th><th>Blessing</th><th>When</th><th>How</th><th style="text-align:right">Amount</th></tr></thead><tbody>${all.slice(0, v.n).map(g => `<tr class="${counts(g) ? "" : "is-out"}"><td class="n">${esc(who(g))}</td><td class="w"${hindi(g.bless)}>${esc(g.bless)}</td><td class="t">${short.format(new Date(g.at))}, ${time.format(new Date(g.at))}</td><td class="t">${g.how === "cash" ? "Cash" : g.bank === null ? `UPI, in your bank?<div class="acts2"><button data-bank="yes" data-id="${g.id}">It's in</button><button data-bank="no" data-id="${g.id}">Not there</button></div>` : g.bank ? "UPI" : "UPI, not in bank"}</td><td class="a">${rs(g.amt)}</td></tr>`).join("")}</tbody></table>${more(v, all.length)}`;
  }

  const form = k => `<div class="field"><label for="${k}-n">Name or family</label><input id="${k}-n" data-in="from" maxlength="80" autocomplete="off" aria-describedby="${k}-nh"><p class="hint" id="${k}-nh">Leave empty if there's no name on it.</p></div>
    <div class="field amount"><label for="${k}-a">Amount</label><div class="prefix-box"><input id="${k}-a" data-in="amt" inputmode="numeric" maxlength="12" autocomplete="off" aria-describedby="${k}-e"></div><p class="error" id="${k}-e" role="alert" hidden></p>
      <div class="quick" role="group" aria-label="Common amounts">${[501, 1100, 2100, 5100].map(n => `<button type="button" data-quick="${n}" aria-pressed="false">${num(n)}</button>`).join("")}</div></div>
    <div class="field"><label for="${k}-b">What they wrote <small>(optional)</small></label><input id="${k}-b" data-in="bless" maxlength="140" autocomplete="off"></div>`;

  function slip() {
    const g = s.gifts.find(x => x.id === s.sel) || s.gifts.find(x => x.from === "Rekha Mausi") || s.gifts[0];
    if (!g) return `<div class="nobody"><b>No gift chosen</b>Tap a gift in the list.</div>`;
    const at = `${day.format(new Date(g.at))}, ${time.format(new Date(g.at))}`;
    return `<h2>${esc(who(g))}</h2><p class="big">${rs(g.amt)}</p>${g.bless ? `<p class="wish"${hindi(g.bless)}>${esc(g.bless)}</p>` : ""}
      <p class="facts">${g.how === "cash" ? `Cash, added by ${esc(g.by || "you")}` : "Sent by UPI"}<br>${at}</p>
      ${g.how === "upi" ? `<div class="bank"><p>${g.bank === null ? "Is it in your bank?" : g.bank ? "It's in your bank" : "Not in your bank"}<small>${g.bank === false ? "Kept here, but not counted in the total." : g.bank ? "You checked this one." : "We can't see your bank, so only you can tell."}</small></p>
        ${g.bank === null ? `<div class="pair"><button class="btn btn-secondary" data-bank="no" data-id="${g.id}">Not there</button><button class="btn btn-primary" data-bank="yes" data-id="${g.id}">It's in</button></div>` : `<button class="btn btn-text btn-small" data-bank="undo" data-id="${g.id}">Change this</button>`}</div>`
        : `<div class="bank"><button class="btn btn-text btn-small" data-remove="${g.id}">Remove this gift</button></div>`}`;
  }

  const said = where => s.said && (APP || s.saidIn === where) ? `<span>${esc(s.said.text)}</span><button data-undo>Undo</button>` : "";
  function paint() {
    $$("[data-pond]").forEach(e => { e.innerHTML = pond(e.dataset.pond); });
    $$("[data-view]").forEach(e => {
      const k = e.dataset.view, v = views[k];
      $("[data-picks]", e).innerHTML = picks(k, v);
      $("[data-rows]", e).innerHTML = k === "desk" ? table(v) : rows(v);
      const i = $("[data-q]", e); if (i !== document.activeElement) i.value = v.q;
      e.classList.toggle("has-none", !s.gifts.length);
      const blank = $("[data-blank]", e), tools = $("[data-tools]", e);
      if (blank) blank.hidden = !!s.gifts.length; if (tools) tools.hidden = !s.gifts.length; $("[data-rows]", e).hidden = !s.gifts.length && !!blank;
    });
    $$("[data-slip]").forEach(e => { e.innerHTML = slip(); });
    $$("[data-said]").forEach(e => { e.innerHTML = said(e.dataset.said); });
    $$("[data-gifts]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.gifts === s.set)));
    store(); document.dispatchEvent(new Event("ledger:paint"));
  }
  // Every change can be undone from the line that reports it.
  function change(where, text, fn) { const before = s.gifts.map(g => ({ ...g })); fn(); s.said = { text, before }; s.saidIn = where; paint(); }
  const area = e => e.closest("[data-area]")?.dataset.area || "list";

  function addGift(box) {
    const get = k => $(`[data-in="${k}"]`, box), amt = Number(get("amt").value.replace(/\D/g, "")), err = $(".error", box);
    err.hidden = !!amt; err.textContent = amt ? "" : "Write the amount."; get("amt").toggleAttribute("aria-invalid", !amt); if (!amt) { get("amt").setAttribute("aria-invalid", "true"); get("amt").focus(); return; }
    const last = s.gifts.reduce((m, g) => Math.max(m, Date.parse(g.at)), Date.parse(D(14, "21:42")));
    const g = gift(get("from").value.trim(), amt, "cash", new Date(MINE ? Date.now() : last + 60000).toISOString(), get("bless").value.trim(), undefined, "you");
    change(area(box), `Added ₹${num(amt)}${g.from ? ` from ${g.from}` : ", no name"}.`, () => { s.gifts.unshift(g); });
    $$("[data-in]", box).forEach(i => { i.value = ""; }); $$("[data-quick]", box).forEach(b => b.setAttribute("aria-pressed", "false"));
    get("from").focus({ preventScroll: true }); // ready for the next envelope in the pile
  }

  document.addEventListener("click", e => {
    const t = q => e.target.closest(q); let b;
    if (t("[data-hide]")) { s.hide = !s.hide; paint(); return; }
    if ((b = t("[data-gifts]"))) { s.set = b.dataset.gifts; s.gifts = SETS[s.set](); s.sel = null; s.said = null; Object.values(views).forEach(v => { v.n = PAGE; }); paint(); return; }
    if ((b = t("[data-filter]"))) { const v = views[b.closest("[data-view]").dataset.view]; v.f = b.dataset.filter; v.n = PAGE; const host = b.closest("[data-picks]"); paint(); $(`[data-filter="${v.f}"]`, host)?.focus({ preventScroll: true }); return; }
    if ((b = t("[data-more]"))) { views[b.closest("[data-view]").dataset.view].n += PAGE; paint(); return; }
    if ((b = t("[data-open]"))) { s.sel = b.dataset.open; paint(); return; }
    if ((b = t("[data-bank]"))) {
      const g = s.gifts.find(x => x.id === b.dataset.id), a = b.dataset.bank;
      change(area(b), a === "yes" ? `${who(g)}: in your bank.` : a === "no" ? `${who(g)}: not counted.` : `${who(g)}: to check again.`, () => { g.bank = a === "yes" ? true : a === "no" ? false : null; }); return;
    }
    if ((b = t("[data-remove]"))) { const g = s.gifts.find(x => x.id === b.dataset.remove); change(area(b), `Removed ${who(g)}, ₹${num(g.amt)}.`, () => { s.gifts = s.gifts.filter(x => x !== g); s.sel = null; }); return; }
    if (t("[data-undo]")) { s.gifts = s.said.before; s.said = null; paint(); return; }
    if ((b = t("[data-quick]"))) { const box = b.closest("[data-add]"); $('[data-in="amt"]', box).value = num(Number(b.dataset.quick)); $$("[data-quick]", box).forEach(x => x.setAttribute("aria-pressed", String(x === b))); $(".error", box).hidden = true; return; }
    if ((b = t("[data-save]"))) addGift(b.closest("[data-add]"));
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("[data-in]")) { e.preventDefault(); addGift(e.target.closest("[data-add]")); } });
  document.addEventListener("input", e => {
    const i = e.target;
    if (i.matches("[data-q]")) { const v = views[i.closest("[data-view]").dataset.view]; v.q = i.value; v.n = PAGE; paint(); }
    if (i.matches('[data-in="amt"]')) { const n = i.value.replace(/\D/g, "").slice(0, 8); i.value = n ? num(Number(n)) : ""; const box = i.closest("[data-add]"); $$("[data-quick]", box).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.quick === n))); if (n) { $(".error", box).hidden = true; i.removeAttribute("aria-invalid"); } }
  });

  // Shells: the parts of each screen that never change while typing.
  const tools = (k, label) => `<div class="tools" data-tools><div class="find">${ICON.find}<input type="search" data-q aria-label="${label}" placeholder="Find a name"></div><div class="picks" data-picks role="group" aria-label="Show"></div></div>`;
  $$("[data-shell]").forEach(e => {
    const k = e.dataset.shell;
    if (["list", "find", "check", "helper"].includes(k)) e.innerHTML = `<div class="scroll"><div data-pond="${k}"></div>${tools(k, "Find a name")}<div data-rows></div><div class="nobody" data-blank hidden><b>Your shagun list is ready</b>Each gift appears here when a guest scans your poster. You can add cash yourself.<br><br><button class="btn btn-secondary">See your poster</button>${APP ? `<button class="btn btn-text" data-gifts="demo">Fill with sample gifts</button>` : ""}</div></div><div class="low"><p class="said" data-said="${k}" aria-live="polite"></p>${k === "check" ? "" : k === "helper" ? `<button class="btn btn-primary">Add cash gift</button>` : `<div class="pairlow"><button class="btn btn-primary">Add cash gift</button><button class="btn btn-secondary">More</button></div>`}</div>`;
    if (k === "add") e.innerHTML = `<div class="scroll" inert><div data-pond></div></div><div class="scrim" aria-hidden="true"></div><div class="sheet" role="dialog" aria-labelledby="add-h" data-add><span class="grab" aria-hidden="true"></span><h2 id="add-h">Add a cash gift</h2><p class="said" data-said="add" aria-live="polite"></p><div class="add">${form("p")}</div><div class="acts"><button class="btn btn-primary" data-save>Add gift</button><button class="btn btn-text">Done</button></div></div>`;
    if (k === "gift") e.innerHTML = `<div class="slip"><button class="back" aria-label="Back">${ICON.back}</button><div class="card"><svg class="arch" viewBox="0 0 312 90" aria-hidden="true"><use href="#arch"/></svg><div class="body"><div data-slip style="display:contents"></div><p class="said" data-said="gift" aria-live="polite"></p></div></div><svg class="pocket" viewBox="0 0 360 70" aria-hidden="true"><use href="#pocket"/></svg></div>`;
    if (k === "empty") e.innerHTML = `<div class="scroll"><div class="pond"><h2>Your shagun</h2><p class="sum"><b>₹0</b></p><p>Nothing yet</p></div><div class="nobody"><b>Your shagun list is ready</b>Each gift appears here when a guest scans your poster. You can add cash yourself.<br><br><button class="btn btn-secondary">See your poster</button></div></div><div class="low"><div class="pairlow"><button class="btn btn-primary">Add cash gift</button><button class="btn btn-secondary">More</button></div></div>`;
    if (k === "desk") e.innerHTML = `<div class="side"><div data-pond></div><div class="add" data-add><h3>Add a cash gift</h3>${form("d")}<button class="btn btn-primary" data-save>Add gift</button></div></div><div class="reg">${tools(k, "Find a name")}<div class="wrap" data-rows></div><div class="foot"><p class="said" data-said="desk" aria-live="polite"></p></div></div>`;
  });
  paint();
  window.ShagunLedger = { set: () => s.set, gifts: () => s.gifts, goal: GOAL, rupees: rs, paint }; // for share-and-save.js
})();
