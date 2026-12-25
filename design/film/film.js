const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LENGTH = 47.5, X = 1390; // seconds; X = where the object stands, right of the words
const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, p) => a + (b - a) * p;
const out = x => 1 - (1 - x) ** 4, io = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2, inn = x => x ** 3, land = x => 1 - Math.exp(-7 * x) * Math.cos(9 * x) * (1 - x); // land = settles with a little give
const k = (t, at, dur, e = out) => e(clamp((t - at) / dur));
const put = (el, x, y, s = 1, r = 0, o = 1) => { el.style.visibility = o <= .001 ? "hidden" : "visible"; el.style.opacity = o; el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg) scale(${s})`; };
const rupee = n => "₹" + Math.round(n).toLocaleString("en-IN");

/* Words. in, out, line, smaller line */
const CAPS = [
  [.15, 2.35, "Wedding gifts come in envelopes.", ""],
  [2.5, 4.75, "Some arrive with no name.", ""],
  [5.1, 8.6, "Shubh Lifafa", "Making a UPI payment feel like a wedding envelope"],
  [9.0, 11.5, "A poster asks nobody for money.", "Guests who want to give, scan"],
  [11.7, 14.0, "The prettiest QR never scanned.", "0 of 72 simulated photos"],
  [14.2, 16.9, "On a lotus leaf, it did.", "56 of 72"],
  [17.3, 19.9, "₹2,100 felt like a hint to give more.", ""],
  [20.1, 23.9, "So I took it away, and hid every amount.", ""],
  [24.3, 27.5, "On an iPhone, one button opened the wrong app.", ""],
  [27.7, 30.6, "So the logos you know came back.", ""],
  [31.0, 34.7, "Then you seal it.", "With your name and a blessing inside"],
  [35.4, 38.7, "Cash and UPI, in one list.", ""],
  [38.9, 42.0, "The couple checks each UPI gift with their bank.", ""],
];
const words = s => s.split(" ").map(w => `<span class="w"><i>${w}</i></span>`).join(" ");
$("#caps").innerHTML = CAPS.map(c => `<div class="cap"><h2>${words(c[2])}</h2>${c[3] ? `<p>${words(c[3])}</p>` : ""}</div>`).join("");
const caps = $$(".cap").map((el, i) => ({ el, a: CAPS[i][0], b: CAPS[i][1], w: [...el.querySelectorAll("i")] }));

const PILE = [["cream", "Rekha Mausi", -6, -40, 150, -9], ["green", "Priya & Karan", 5, 50, 95, -9], ["cream", "Gupta Uncle & Aunty", -3, -20, 40, .35], ["green", "The Patil family", 7, 30, -20, .95], ["cream", "", -4, 0, -80, 2.45]];
$("#pile").innerHTML = PILE.map(p => `<div class="e ${p[0]}">${p[1]}</div>`).join("");
const pile = $$("#pile .e");
$("#petals").innerHTML = "<i></i>".repeat(12); const petals = $$("#petals i");

// The couple's list, straight from the sample wedding in the product
const ROWS = [["The Sharma family", "सदा सुखी रहो", 501, "UPI, to check", "UPI"], ["Gupta Uncle & Aunty", "", 11000, "Cash"], ["Jo", "", 101, "UPI"], ["No name on it", "", 500, "Cash"], ["Rekha Mausi", "दूधो नहाओ, पूतो फलो", 21000, "Cash"]];
$("#rows").innerHTML = ROWS.map(r => `<div class="row"><p>${r[0]}${r[1] ? `<small lang="hi">${r[1]}</small>` : ""}</p><p>${rupee(r[2])}<span class="how"><small class="${r[4] ? "todo" : ""}">${r[3]}</small>${r[4] ? `<small>${r[4]}</small>` : ""}</span></p></div>`).join("");
const rows = $$(".row"), how = rows[0].querySelectorAll(".how small");

// The envelope: two layers with one movement, so paper can slide between them. open: 0 shut, 1 open. wax: 0 off, 1 pressed
function envelope(x, y, s, r, open, wax, o = 1) {
  put($("#rear"), x, y, s, r, o); put($("#front"), x, y, s, r, o);
  $(".flap").style.transform = `scaleY(${Math.max(0, 1 - open * 2)})`; $(".flap").style.visibility = open < .5 && o > .001 ? "visible" : "hidden";
  $(".flapin").style.transform = `scaleY(${Math.max(0, open * 2 - 1)})`;
  const w = $(".wax").style; w.opacity = clamp(wax * 4); w.transform = `scale(${lerp(1.9, 1, wax)}) rotate(${lerp(16, 0, wax)}deg)`;
}

function seek(t) {
  t = Math.min(Math.max(t, 0), LENGTH);
  for (const c of caps) {
    const on = t >= c.a - .05 && t < c.b + .35; c.el.style.visibility = on ? "visible" : "hidden"; if (!on) continue;
    const q = k(t, c.b, .3, inn); c.el.style.opacity = 1 - q; c.el.style.transform = `translateY(calc(-50% - ${q * 26}px))`;
    c.w.forEach((w, i) => { w.style.transform = `translateY(${(1 - k(t, c.a + i * .055, .6)) * 112}%)`; });
  }
  // The count under the QR
  caps[5].w.at(-3).textContent = Math.round(56 * k(t, 14.5, 1.3, io));

  /* 1. The pile */
  const away = k(t, 4.75, .75, inn); $("#pile").style.visibility = t < 5.6 ? "visible" : "hidden"; $("#pile").style.transform = `translate(${X}px, ${570 + away * 1000 - k(t, 0, 4.7, x => x) * 16}px)`;
  pile.forEach((e, i) => { const [, , r, x, y, at] = PILE[i], p = k(t, at, .85, land), d = at < 0 ? 1 : p; e.style.transform = `translate(${x}px, ${lerp(-1100, y, d)}px) rotate(${lerp(r * 4, r, d)}deg)`; e.style.setProperty("--fade", i < 4 ? .55 * k(t, 3.1, .5, io) : 0); });

  /* 2. Our envelope rises, opens, and lets the poster out. Later it takes the gift in and is sealed */
  $("#rear").style.zIndex = $("#front").style.zIndex = t > 34.5 ? 5 : ""; // from here it flies over the list and lands in it
  if (t < 12) { const up = k(t, 4.95, 1.0, land), down = k(t, 9.15, .9, inn); envelope(X, lerp(1600, 560, up) + down * 1100 + Math.sin(t * 1.4) * 5, .56, lerp(6, -2, up) + down * 5, k(t, 8.35, .65, io), 1 - k(t, 8.1, .22), t > 4.9 && t < 10.2 ? 1 : 0); }
  else {
    const up = k(t, 30.75, .8), shut = k(t, 32.35, .6, io), wax = k(t, 32.95, .28, inn), hit = t > 33.23 ? Math.exp(-(t - 33.23) * 9) * Math.sin((t - 33.23) * 38) : 0, small = k(t, 35.0, .75, io), back = k(t, 42.25, 1.0, land);
    if (t < 42) envelope(lerp(X, X - 170, small), lerp(lerp(1700, 640, up), 430, small) + hit * 10, lerp(.56, .1, small), lerp(0, -4, small), 1 - shut, wax, t > 30.7 && t < 35.76 ? 1 - k(t, 35.62, .14, x => x) : 0);
    else envelope(960, lerp(1700, 400, back) + Math.sin(t * 1.4) * 5, .62, lerp(-5, 0, back), 0, 1, 1);
  }
  const burst = clamp((t - 33.23) / 1.5); $("#petals").style.visibility = burst > 0 && burst < 1 ? "visible" : "hidden"; $("#petals").style.transform = `translate(${X}px, 668px)`;
  petals.forEach((p, i) => { const a = i / 12 * 6.283 + .3, d = out(burst) * (330 + i % 3 * 110); p.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * .8 + burst * burst * 190}px) rotate(${a * 57 + 90 + burst * 150}deg) scale(${.7 + i % 3 * .2})`; p.style.opacity = 1 - inn(burst); });

  /* 3. The poster: a pale QR fails, a lotus leaf opens under it, it scans */
  { const rise = k(t, 8.75, 1.15), leave = k(t, 16.75, .8, inn), near = k(t, 11.4, 1.1, io);
    put($("#poster"), X, lerp(700, 560, rise) - near * 95 - leave * 1500, lerp(.42, .9, rise) + near * .32, 0, t > 8.7 && t < 17.6 ? 1 : 0);
    { const down = k(t, 9.15, .9, inn), sc = lerp(.42, .9, rise), y = lerp(700, 560, rise), floor = 560 + down * 1100 + 230; $("#poster").style.clipPath = t < 9.9 ? `inset(-200px -200px ${Math.max(-200, 1046 - ((floor - y) / sc + 523))}px)` : "none"; } // still inside the envelope below its foot
    $(".leaf").style.clipPath = `circle(${k(t, 13.95, .8, io) * 46}% at 50% 57.6%)`;
    const s = $(".scan"), seen = k(t, 11.7, .4), ok = k(t, 14.75, .35, land); s.style.opacity = seen; s.style.transform = `scale(${lerp(1.25, 1, seen) * lerp(1, .93, ok) + (t < 13.4 && t > 13 ? Math.sin((t - 13) * 47) * .012 : 0)})`;
    const line = $(".scan b").style; line.opacity = t > 14.75 ? 0 : 1; line.top = `${(Math.sin((t - 11.7) * 4.2 - 1.57) + 1) / 2 * 98}%`; }

  /* 4. The amount */
  { const up = k(t, 16.95, .9), gone = k(t, 23.75, .5, inn);
    put($("#card"), X, lerp(1700, 905, up) - k(t, 20.0, .8, io) * 345 - gone * 40, 1 - gone * .06, 0, t > 16.9 && t < 24.3 ? 1 - gone : 0);
    const fall = clamp((t - 19.35) / .8), h = $("#hint").style; h.transform = `translate(${fall * 90}px, ${fall * fall * 1000}px) rotate(${fall * 38}deg) scale(${1 + .08 * k(t, 18.5, .3) * (1 - fall)})`; h.background = t > 18.5 ? "#A3333A" : ""; h.color = t > 18.5 ? "#FFFCF6" : ""; h.borderColor = t > 18.5 ? "#A3333A" : "";
    const swap = k(t, 20.1, .45, io); $(".chips").style.opacity = t > 20.1 ? 1 - swap : 1; $$(".tiles u").forEach((u, i) => { const p = k(t, 20.25 + i * .09, .6); u.style.opacity = p; u.style.transform = `translateY(${(1 - p) * 50}px)`; });
    const pick = k(t, 21.15, .3), P = $("#pick"); P.style.background = pick > 0 ? "#173D2D" : ""; P.style.color = pick > 0 ? "#F7F1E5" : ""; P.style.scale = 1 - .06 * Math.sin(Math.PI * clamp((t - 21.05) / .22)); $("#pick s").style.transform = `translateY(${lerp(180, 0, k(t, 21.2, .5))}px)`;
    const r = k(t, 21.2, .5); $(".sum").style.opacity = r; const drop = k(t, 21.75, .6, land); $(".coinrow").style.opacity = k(t, 20.5, .5); const c = $("#coin1").style; c.opacity = t > 21.75 ? 1 : 0; c.transform = `translateY(${lerp(-420, 0, drop)}px) rotate(${lerp(-200, 0, drop)}deg)`;
    $("#sum").textContent = t > 22.1 ? "₹501" : "₹500"; $("#sum").style.transform = `scale(${1 + .12 * Math.sin(Math.PI * clamp((t - 22.08) / .3))})`; $("#sum").style.transformOrigin = "100% 80%";
    const pr = k(t, 22.45, .5); $(".private").style.opacity = pr; $(".private").style.transform = `translateY(${(1 - pr) * 24}px)`; }

  /* 5. Paying */
  { const up = k(t, 24.05, .85), gone = k(t, 30.5, .7, inn);
    put($("#sheet"), X, lerp(1700, 770, up) - k(t, 27.6, .8, io) * 220 + gone * 1200, 1, 0, t > 24 && t < 31.3 ? 1 : 0);
    const press = Math.sin(Math.PI * clamp((t - 25.35) / .25)), split = k(t, 27.75, .4, io), one = $("#one").style; one.transform = `scale(${1 - press * .05 - split * .1})`; one.opacity = 1 - split;
    const w = k(t, 25.7, .6, land), wo = k(t, 27.5, .3, inn), W = $("#wrong").style; W.opacity = t > 25.7 ? clamp(w * 3) * (1 - wo) : 0; W.transform = `translateY(${lerp(-70, 0, w)}px) scale(${lerp(.7, 1, w)})`;
    $$("#apps u").forEach((u, i) => { const p = k(t, 27.9 + i * .14, .55, land); u.style.opacity = clamp(p * 2.5); u.style.transform = `translate(${(i % 2 ? -1 : 1) * (1 - p) * 90}px, ${(i > 1 ? -1 : 1) * (1 - p) * 40}px) scale(${lerp(.8, 1, p) * (i ? 1 : 1 - .06 * Math.sin(Math.PI * clamp((t - 29.9) / .25)))})`; });
    const id = k(t, 28.75, .5); $("#idrow").style.opacity = id; $("#idrow").style.transform = `translateY(${(1 - id) * 24}px)`; }

  /* 6. The gift goes in */
  { const up = k(t, 30.85, .8), drop = k(t, 31.85, .6, io); put($("#slip"), X, lerp(1500, 430, up) + drop * 238, .72, lerp(3, 0, up), t > 30.8 && t < 32.95 ? 1 : 0); }

  /* 7. The list. The sealed envelope lands as its first row */
  { const up = k(t, 34.75, .85), gone = k(t, 41.95, .7, inn), add = k(t, 35.55, .55, io); put($("#list"), X - 10, lerp(1700, 560, up) + gone * 1200, 1, 0, t > 34.7 && t < 42.7 ? 1 : 0);
    rows.forEach((r, i) => { const base = i ? 134 * (i - 1 + add) : 0; r.style.transform = `translateY(${base}px)`; if (!i) { r.style.opacity = add; r.style.background = `rgba(226,194,122,${.45 * (1 - k(t, 36.6, 1.2, io)) + .45 * Math.sin(Math.PI * clamp((t - 39.7) / 1.1))})`; } });
    $("#total").textContent = rupee(151708 + 501 * k(t, 35.8, 1.0, io));
    // Marks light up: cash and UPI
    rows.forEach((r, i) => { const s = r.querySelector(".how"), p = Math.sin(Math.PI * clamp((t - 37.0 - i * .22) / .5)); s.style.transform = `scale(${1 + p * .16})`; s.style.transformOrigin = "100% 50%"; });
    const seen = k(t, 39.85, .35, io); how[0].style.opacity = 1 - seen; how[0].style.transform = `translateY(${-seen * 22}px)`; how[1].style.opacity = seen; how[1].style.transform = `translateY(${(1 - seen) * 22}px)`; }

  /* 8. The end */
  $("#end").style.visibility = t > 42.9 ? "visible" : "hidden"; $$("#end i").forEach((w, i) => { w.style.transform = `translateY(${(1 - k(t, 43.1 + i * .13, .75)) * 112}%)`; });
}

/* What makes a sound, and when. sound.py reads this list */
const CUES = [[.55, "paper"], [1.15, "paper"], [2.7, "paper"], [5.3, "rise"], [8.1, "crack"], [8.5, "paper"], [13.05, "no"], [14.15, "leaf"], ...Array.from({ length: 12 }, (_, i) => [14.55 + i * .1, "tick", i]), [15.85, "yes"],
  [17.2, "paper"], [19.35, "fall"], [20.3, "tick", 2], [20.4, "tick", 4], [20.5, "tick", 6], [21.15, "tap"], [22.08, "coin"], [24.3, "paper"], [25.4, "tap"], [25.75, "no"], [27.95, "tick", 2], [28.1, "tick", 4], [28.24, "tick", 6], [28.38, "tick", 9], [29.95, "tap"],
  [30.95, "paper"], [32.1, "paper"], [32.75, "leaf"], [33.23, "seal"], [33.45, "yes"], [35.7, "paper"], ...Array.from({ length: 8 }, (_, i) => [35.9 + i * .1, "tick", i + 2]), [36.8, "yes"], ...Array.from({ length: 5 }, (_, i) => [37.2 + i * .22, "tick", i * 2]), [39.85, "tap"], [40.0, "yes"], [42.6, "rise"], [43.3, "end"]];
Object.assign(window, { seek, LENGTH, CUES });

if (!new URLSearchParams(location.search).has("render")) { // watching it in a browser
  const fit = () => { const s = Math.min(innerWidth / 1920, innerHeight / 1080); $("#stage").style.transform = `scale(${s})`; }; addEventListener("resize", fit); fit();
  let now = +new URLSearchParams(location.search).get("t") || 0, last = 0, going = !new URLSearchParams(location.search).has("t");
  addEventListener("keydown", e => { if (e.key === " ") going = !going; if (e.key === "ArrowRight") now += .1; if (e.key === "ArrowLeft") now -= .1; });
  requestAnimationFrame(function loop(ms) { if (going) now = (now + Math.min(.1, (ms - last) / 1000)) % LENGTH; last = ms; seek(now); requestAnimationFrame(loop); });
} else seek(0);
