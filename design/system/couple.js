/* One couple, kept on this device until there is a server, and the link their poster carries.
   The link holds only what guests may see: names, date, UPI ID and the goal's title. Never the goal amount or a phone number.
   It sits after the # so browsers don't send it to any server. Exposes window.LifafaCouple. */
(() => {
  const KEY = "lifafa:couple", UPI = /^[a-z0-9._-]{2,120}@[a-z][a-z0-9.-]{1,40}$/i;
  const blank = () => ({ one: "", two: "", date: "", upi: "", goal: null, phone: "", mate: "", done: false });
  const SAMPLE = { one: "Ananya", two: "Rohan", date: "2027-02-14", upi: "", goal: { title: "Our first home", amount: 500000 }, phone: "9876543210", mate: "9011043786", done: false, sample: true };
  const get = () => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); } };
  const set = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch { return false; } };
  const day = (iso, o = { day: "numeric", month: "long", year: "numeric" }) => /^\d{4}-\d\d-\d\d$/.test(iso || "") ? new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z")) : "";
  // Short link, simple QR. The usual goals are one digit, and a word in an Indian script takes about 1.4 letters each instead of 9.
  const GOALS = ["", "Our first home", "Honeymoon"];
  const small = s => {
    if (/^[\x20-\x7e]*$/.test(s) && s[0] !== "*") return encodeURIComponent(s).replace(/~/g, "%7E").replace(/%20/g, "+").replace(/%40/g, "@");
    const n = [...s].map(c => c.codePointAt(0)), page = (n.find(c => c > 127) || 0) >> 7, one = page < 256 && n.every(c => c < 128 || c >> 7 === page);
    const bytes = one ? [page, ...n.map(c => c < 128 ? c : 128 + (c & 127))] : [255, ...new TextEncoder().encode(s)];
    return "*" + btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const big = s => {
    if (s[0] !== "*") return decodeURIComponent(s.replace(/\+/g, " "));
    const [page, ...b] = [...atob(s.slice(1).replace(/-/g, "+").replace(/_/g, "/"))].map(c => c.charCodeAt(0));
    return page === 255 ? new TextDecoder().decode(new Uint8Array(b)) : b.map(c => String.fromCodePoint(c < 128 ? c : page * 128 + (c & 127))).join("");
  };
  const pack = (c, goal = true) => { const t = goal && c.goal?.title || "", i = GOALS.indexOf(t); return [small(c.one), small(c.two), c.date.replace(/^20|-/g, ""), small(c.upi), i > 0 ? i : small(t)].join("~"); };
  function link(c) { // relative to the page we are on, so it works locally and online
    const base = new URL("guest" + (/\.html$/.test(location.pathname) ? ".html" : ""), location.href).href.split("#")[0].split("?")[0];
    const full = base + "#e=" + pack(c); return !c.upi ? base : full.length <= 200 ? full : base + "#e=" + pack(c, false); // past 213 letters it no longer fits our QR
  }
  function read(hash) {
    try {
      const [one, two, date, upi, title] = hash.slice(3).split("~").map(s => big(s).replace(/\s+/g, " ").trim().slice(0, 120));
      if (!one || !two || !UPI.test(upi)) return null;
      const at = /^\d{6}$/.test(date) ? `20${date.slice(0, 2)}-${date.slice(2, 4)}-${date.slice(4)}` : "", goal = GOALS[title] ?? title;
      return { names: [one, two], date: day(at), upi, thanks: "Thank you for blessing us.", ...(goal ? { goal: { title: goal, at: 0, perPercent: 500 } } : {}) };
    } catch { return null; }
  }
  /* iPhones have no "choose an app" step: a plain upi:// link opens whichever app iOS likes, often WhatsApp.
     So there we name the app. Each has its own address and takes the same details. */
  const iphone = /iPhone|iPod/.test(navigator.userAgent) || new URLSearchParams(location.search).get("on") === "iphone";
  const APPS = [["Google Pay", "gpay://upi/pay", "gpay", 23], ["PhonePe", "phonepe://pay", "phonepe", 25], ["Paytm", "paytmmp://pay", "paytm", 18], ["BHIM", "bhim://upi/pay", "bhim", 17]]; // last number: logo height that makes the four look the same size;
  const apps = upi => APPS.map(([name, to, file, high]) => { const a = document.createElement("a"), logo = new Image(); a.className = "btn btn-secondary"; logo.src = `../art/upi/${file}.svg`; logo.alt = name; logo.style.height = high + "px"; a.append(logo); a.href = to + upi.slice(upi.indexOf("?")); return a; });
  const current = () => { const c = get(); return c.done ? c : SAMPLE; };
  window.LifafaCouple = { iphone, apps, get, set, blank, current, link, read, day, UPI, SAMPLE };
})();
