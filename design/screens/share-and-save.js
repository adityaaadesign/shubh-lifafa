/* The last couple-side screens: someone to help, and the Excel file. Runs after ledger.js and shares its gifts. */
(() => {
  const L = window.ShagunLedger, APP = window.LIFAFA, MINE = APP && !APP.sample, ONE = MINE ? APP.one : "Ananya", TWO = MINE ? APP.two : "Rohan", NAMES = `${ONE} & ${TWO}`, KEEP = "lifafa:people";
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const BACK = `<button class="back" aria-label="Back"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const GO = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const people = MINE ? [] : [{ name: "Meera", phone: "9822014365", joined: true }, { name: "Kunal", phone: "9890055217", joined: false }];
  const mate = { name: TWO, phone: MINE ? APP.mate : "9011043786", joined: false }; // the partner: full access; phone is "" if setup skipped it
  let own = MINE ? APP.phone : "9876543210", next = ""; // your number, and the new one waiting for its code
  if (MINE) try { const m = JSON.parse(localStorage.getItem(KEEP)); if (m) { people.push(...m.people); mate.phone = m.mate; own = m.own; } } catch { /* start fresh */ }
  const store = () => { if (MINE) try { localStorage.setItem(KEEP, JSON.stringify({ people, mate: mate.phone, own })); } catch { /* private mode */ } };
  let leaving = null, fixing = "", note = "", file = "";

  // Indian numbers however they are typed: 98220 14365, 098220 14365, +91 98220 14365. Other countries need their + code.
  function phone(t) {
    const d = t.replace(/[^\d+]/g, "");
    if (/^\+(?!91)\d{8,15}$/.test(d)) return d;
    const n = d.replace(/^(\+91|0091|91(?=\d{10}$)|0)/, "");
    return /^[6-9]\d{9}$/.test(n) ? n : "";
  }
  const show = n => n[0] === "+" ? n : `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
  const first = p => p.name;
  const theirs = p => L.gifts().filter(g => g.by === p.name).length;
  const count = n => `${n.toLocaleString("en-IN")} ${n === 1 ? "gift" : "gifts"}`;

  const addForm = k => `<div class="field"><label for="${k}-hn">Name</label><input id="${k}-hn" data-h="name" maxlength="60" autocomplete="off" aria-describedby="${k}-hne"><p class="error" id="${k}-hne" data-e="name" role="alert" hidden></p></div>
    <div class="field"><label for="${k}-hp">Mobile number</label><input id="${k}-hp" data-h="phone" type="tel" inputmode="tel" maxlength="20" autocomplete="off" aria-describedby="${k}-hpe"><p class="error" id="${k}-hpe" data-e="phone" role="alert" hidden></p></div>`;
  const CAN = `<div class="can"><p><b>They can</b> see every gift and amount, and add cash gifts.</p><p><b>They can't</b> change your UPI ID, add people or download the list.</p></div>`;

  const person = p => `<li><div class="line"><b>${esc(p.name)}</b><span>${p.joined ? "Signed in" : "Not signed in yet"}</span></div><p>${show(p.phone)}</p>
    <div class="does">${p.joined ? "" : `<button class="btn btn-text btn-small" data-tell="${p.phone}">Send the link</button>`}<button class="btn btn-text btn-small" data-leave="${p.phone}">Remove</button></div></li>`;
  const partner = k => {
    const partnerName = esc(mate.name), form = fixing === "mate" || !mate.phone;
    return `<li><div class="line"><b>${partnerName}</b><span>${!mate.phone ? "No number yet" : mate.joined ? "Signed in" : "Not signed in yet"}</span></div>${mate.phone ? `<p>${show(mate.phone)}</p>` : ""}
    ${form ? `<div class="fix" data-mate="mate"><div class="field"><label for="${k}-mp">${partnerName}'s ${mate.phone ? "new " : ""}mobile number</label><input id="${k}-mp" data-h="phone" type="tel" inputmode="tel" maxlength="20" autocomplete="off" aria-describedby="${k}-mpe"><p class="error" id="${k}-mpe" data-e="phone" role="alert" hidden></p>${mate.phone ? `<p class="hint">The old number will stop working.</p>` : ""}</div>
      <div class="does"><button class="btn btn-text btn-small" data-mate-save>Save number</button>${mate.phone ? `<button class="btn btn-text btn-small" data-mate-cancel>Cancel</button>` : ""}</div></div>`
    : `<div class="does">${mate.joined ? "" : `<button class="btn btn-text btn-small" data-tell="${mate.phone}">Send the link</button>`}<button class="btn btn-text btn-small" data-mate-fix="mate">Change number</button></div>`}</li>`;
  };
  // Your own number only changes once a code sent to the new one is right, so a typing mistake can't lock you out.
  const me = k => `<li><div class="line"><b>${esc(ONE)}</b><span>You</span></div><p>${show(own)}</p>${fixing === "me" || fixing === "code" ? `<div class="fix" data-mate="me"><div class="field"><label for="${k}-me">${fixing === "me" ? "Your new mobile number" : "Code"}</label><input id="${k}-me" data-h="phone" ${fixing === "me" ? 'type="tel" inputmode="tel" maxlength="20" autocomplete="tel"' : 'inputmode="numeric" maxlength="7" autocomplete="one-time-code"'} aria-describedby="${k}-mee ${k}-meh"><p class="error" id="${k}-mee" data-e="phone" role="alert" hidden></p><p class="hint" id="${k}-meh">${fixing === "me" ? "We'll send a code to it. Your old number works until then." : `We sent 6 digits to ${show(next)}.`}</p></div>
      <div class="does"><button class="btn btn-text btn-small" data-mate-save>${fixing === "me" ? "Send code" : "Change my number"}</button><button class="btn btn-text btn-small" data-mate-cancel>Cancel</button></div></div>` : `<div class="does"><button class="btn btn-text btn-small" data-mate-fix="me">Change number</button></div>`}</li>`;
  const list = k => `<p class="who">You two can do everything</p><ul class="people">${me(k)}${partner(k)}</ul>
    ${people.length ? `<p class="who">Helping you</p><ul class="people">${people.map(person).join("")}</ul>` : `<p class="quiet">No one else can see your list.</p>`}`;

  function sheetFor(p) {
    const n = theirs(p);
    return `<h2 id="rm-h">Remove ${esc(first(p))}?</h2><p class="lead">${esc(first(p))} won't be able to open your list any more.${n ? ` The ${n === 1 ? "gift" : count(n)} ${esc(first(p))} added ${n === 1 ? "stays" : "stay"}.` : ""}</p><div class="acts"><button class="btn btn-primary" data-remove-person="${p.phone}">Remove</button><button class="btn btn-secondary" data-keep>Keep</button></div>`;
  }
  function save() {
    const g = L.gifts(), check = g.filter(x => x.bank === null).length;
    if (!g.length) return `<p class="lead">There are no gifts to download yet. Come back after the first one.</p>`;
    return `<p class="lead">${count(g.length)}, with names, amounts and blessings. A second sheet adds up the totals.</p>
      ${check ? `<p class="lead">${count(check)} still to check with your bank. ${check === 1 ? "It's" : "They're"} marked in the file.</p>` : ""}
      <p class="private"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>The file shows every amount. Anyone you send it to can read them.</p>`;
  }

  function paint() {
    store();
    $$("[data-list]").forEach((e, i) => { e.innerHTML = list("l" + i); });
    $$("[data-note]").forEach(e => { e.textContent = note; });
    $$("[data-save-body]").forEach(e => { e.innerHTML = save(); });
    $$("[data-download]").forEach(e => { e.hidden = !L.gifts().length; });
    $$("[data-file]").forEach(e => { e.textContent = file; });
    $$("[data-who-sees]").forEach(e => { const us = mate.phone ? "you two" : "you"; e.textContent = people.length ? new Intl.ListFormat("en-GB").format([us.replace("y", "Y"), ...people.map(p => p.name)]) : `Only ${us}`; });
    $$("[data-how-many]").forEach(e => { const n = L.gifts().length; e.textContent = n ? count(n) : "Nothing to download yet"; });
    const p = people.find(x => x.phone === leaving) || people[0];
    $$("[data-rm]").forEach(e => { e.innerHTML = p ? sheetFor(p) : `<h2 id="rm-h">No one to remove</h2><p class="lead">Add someone on H2 to try this.</p>`; });
  }
  const pick = (box, q) => $$(q, box).find(e => box.matches("[data-mate]") || !e.closest("[data-mate]")); // on the computer layout the partner's field sits in the same column
  function wrong(box, k, msg) { const i = pick(box, `[data-h="${k}"]`), e = pick(box, `[data-e="${k}"]`); e.textContent = msg; e.hidden = !msg; if (msg) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); return !!msg; }

  function addPerson(box) {
    const name = $('[data-h="name"]', box).value.trim(), raw = pick(box, '[data-h="phone"]').value, n = phone(raw);
    const a = wrong(box, "name", name ? "" : "Write their name.");
    const b = wrong(box, "phone", !n ? "Write a 10-digit mobile number." : n === own ? "That's your own number." : n === mate.phone ? `That's ${mate.name}'s number.` : people.some(p => p.phone === n) ? "This number is already added." : "");
    if (a || b) { pick(box, `[data-h="${a ? "name" : "phone"}"]`).focus(); return; }
    people.push({ name, phone: n, joined: false }); note = `${name} is added. Now send the link.`;
    ["name", "phone"].forEach(k => { pick(box, `[data-h="${k}"]`).value = ""; }); paint();
  }
  function saveMe(box) {
    const at = box.closest("[data-list]"), field = $("input", box), n = phone(field.value), other = [mate, ...people].find(p => n && p.phone === n);
    if (fixing === "code") {
      if (wrong(box, "phone", /^\d{6}$/.test(field.value.replace(/\s/g, "")) ? "" : "Write the 6 digits from the message.")) { field.focus(); return; }
      own = next; next = fixing = ""; note = "Your number is changed. Sign in with the new one from now on."; paint(); return;
    }
    if (wrong(box, "phone", !n ? "Write a 10-digit mobile number." : n === own ? "That's the number you have now." : other ? `That's ${other.name}'s number.` : "")) { field.focus(); return; }
    next = n; fixing = "code"; paint(); $('[data-mate="me"] input', at).focus();
  }
  function saveMate(box) {
    if (box.dataset.mate === "me") return saveMe(box);
    const n = phone($('[data-h="phone"]', box).value), other = people.find(p => p.phone === n);
    if (wrong(box, "phone", !n ? "Write a 10-digit mobile number." : n === own ? "That's your own number." : other ? `That's ${other.name}'s number.` : "")) { $('[data-h="phone"]', box).focus(); return; }
    if (n !== mate.phone) { mate.phone = n; mate.joined = false; note = `${mate.name}'s number is saved. Now send the link.`; }
    fixing = ""; paint();
  }
  function signIn(box) {
    const n = phone($('[data-h="phone"]', box).value), p = [mate, ...people].find(x => x.phone === n);
    if (wrong(box, "phone", !n ? "Write a 10-digit mobile number." : !p ? `This number isn't added. Ask ${NAMES.replace("&", "or")} to add it.` : "")) return;
    p.joined = true; note = ""; paint();
  }
  const HERE = APP ? new URL("ledger", location.href).href.split(/[?#]/)[0] : "https://shubhlifafa.example/ledger";
  async function tell(p) {
    const text = `${p === mate ? "Our shagun list is ready." : `${NAMES} added you to their shagun list.`} Sign in with your number, ${show(p.phone)}: ${HERE}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text }); note = ""; }
      else { await navigator.clipboard.writeText(text); note = `Link copied. Paste it in a message to ${p.name}.`; }
    } catch (e) { if (e.name === "AbortError") return; note = `Tell ${p.name} to open ${HERE.replace("https://", "")}`; }
    paint();
  }
  const FILE = `${ONE}-${TWO}-shagun.xlsx`.replace(/[\\/:*?"<>|\s]+/g, "-");
  function download() {
    const about = { names: NAMES, date: APP ? LifafaCouple.day(APP.date) : "14 February 2027", goal: L.goal, today: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date()) };
    const url = URL.createObjectURL(new Blob([window.ShagunXlsx.build(L.gifts(), about)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: FILE });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    file = `Saved as ${FILE}`; paint();
  }

  const top = `<div class="top">${BACK}</div>`;
  const SHELL = {
    more: `<div class="scroll" inert><div data-pond></div></div><div class="scrim" aria-hidden="true"></div><div class="sheet" role="dialog" aria-labelledby="more-h"><span class="grab" aria-hidden="true"></span><h2 id="more-h">Your shagun list</h2>
      <div class="menu"><button><span><b>Who can see it</b><i data-who-sees></i></span>${GO}</button><button><span><b>Download as Excel</b><i data-how-many></i></span>${GO}</button></div><div class="acts"><button class="btn btn-text">Close</button></div></div>`,
    add: `<div class="setup fill" data-person>${top}<div class="main"><div><h2>Add someone you trust</h2><p class="lead">A sister, a cousin, a parent: whoever is looking after the envelopes.</p></div>${addForm("p")}${CAN}</div><div class="low"><button class="btn btn-primary" data-add-person>Add to your list</button></div></div>`,
    people: `<div class="setup fill">${top}<div class="main"><h2>Who can see it</h2><div data-list></div></div><div class="low"><p class="under" data-note aria-live="polite"></p><button class="btn btn-secondary">Add someone</button></div></div>`,
    remove: `<div class="setup fill" inert>${top}<div class="main"><h2>Who can see it</h2><div data-list></div></div></div><div class="scrim" aria-hidden="true"></div><div class="sheet" role="dialog" aria-labelledby="rm-h"><span class="grab" aria-hidden="true"></span><div data-rm class="rm"></div></div>`,
    signin: `<div class="setup fill" data-person><div class="top"></div><div class="main"><div class="env-front"><p class="word" lang="hi">शगुन</p><p class="names">Ananya &amp; Rohan</p><p class="date">14 February 2027</p></div><div><h2>Help with the shagun</h2><p class="lead">Ananya &amp; Rohan added you to their shagun list. Sign in with the number they added.</p></div><div class="field"><label for="s-hp">Your mobile number</label><input id="s-hp" data-h="phone" type="tel" inputmode="tel" maxlength="20" value="98900 55217" aria-describedby="s-hpe"><p class="error" id="s-hpe" data-e="phone" role="alert" hidden></p></div></div><div class="low"><button class="btn btn-primary" data-signin>Send code</button></div></div>`,
    save: `<div class="setup fill">${top}<div class="main"><h2>Download as Excel</h2><div class="peek" data-peek aria-hidden="true"></div><div data-save-body class="grp"></div></div><div class="low"><p class="under" data-file aria-live="polite"></p><button class="btn btn-primary" data-download>Download</button></div></div>`,
    desk: `<div class="side"><div data-pond></div></div><div class="cols"><section data-person><h2>Who can see it</h2><div data-list></div><p class="quiet" data-note aria-live="polite"></p><h3>Add someone you trust</h3>${addForm("d")}${CAN}<button class="btn btn-primary" data-add-person>Add to your list</button></section><section><h2>Download as Excel</h2><div class="peek" data-peek aria-hidden="true"></div><div data-save-body class="grp"></div><button class="btn btn-primary" data-download>Download</button><p class="quiet" data-file aria-live="polite"></p></section></div>`,
  };
  $$("[data-share]").forEach(e => { e.innerHTML = SHELL[e.dataset.share]; });

  // A small true picture of the file: its first rows, as Excel will show them.
  function peek() {
    const g = L.gifts().slice(0, 5);
    $$("[data-peek]").forEach(e => { e.hidden = !g.length; e.innerHTML = `<table><thead><tr><th>From</th><th>Amount</th><th>How</th></tr></thead><tbody>${g.map(x => `<tr><td>${esc(x.from || "No name on it")}</td><td>${L.rupees(x.amt)}</td><td>${x.how === "cash" ? "Cash" : "UPI"}</td></tr>`).join("")}</tbody></table>`; });
  }

  document.addEventListener("click", e => {
    const t = q => e.target.closest(q); let b;
    if ((b = t("[data-add-person]"))) addPerson(b.closest("[data-person]"));
    else if ((b = t("[data-signin]"))) signIn(b.closest("[data-person]"));
    else if ((b = t("[data-tell]"))) tell([mate, ...people].find(p => p.phone === b.dataset.tell));
    else if ((b = t("[data-mate-fix]"))) { const at = b.closest("[data-list]"); fixing = b.dataset.mateFix; note = ""; paint(); $(`[data-mate="${fixing}"] input`, at).focus(); }
    else if (t("[data-mate-cancel]")) { fixing = next = ""; paint(); }
    else if ((b = t("[data-mate-save]"))) saveMate(b.closest("[data-mate]"));
    else if ((b = t("[data-leave]"))) { leaving = b.dataset.leave; paint(); }
    else if (t("[data-keep]")) { leaving = null; paint(); }
    else if ((b = t("[data-remove-person]"))) { const i = people.findIndex(p => p.phone === b.dataset.removePerson), [p] = people.splice(i, 1); leaving = null; note = `${p.name} is removed.`; paint(); }
    else if (t("[data-download]")) download();
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("[data-h]")) { e.preventDefault(); const m = e.target.closest("[data-mate]"); if (m) return saveMate(m); const box = e.target.closest("[data-person]"); if ($("[data-signin]", box)) signIn(box); else addPerson(box); } });
  document.addEventListener("input", e => { if (e.target.matches("[data-h]")) wrong(e.target.closest("[data-mate], [data-person]"), e.target.dataset.h, ""); });
  document.addEventListener("ledger:paint", () => { file = ""; paint(); peek(); });
  L.paint();
})();
