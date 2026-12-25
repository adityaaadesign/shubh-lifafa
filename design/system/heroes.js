/* Brings a hero to life. Every hero reads complete without this file, apart from its QR and the planted lotuses. */
(() => {
  const ART = new URL("../art/looks/", document.currentScript.src).href, GUEST = "https://shubh-lifafa.vercel.app/guest"; // the QR must open on a phone, so it is always the online page
  const $ = (q, r) => r.querySelector(q), $$ = (q, r) => [...r.querySelectorAll(q)], phone = () => innerWidth < 900 || innerWidth < innerHeight;
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const plant = (row, x, tall, w, k, leaf, d = 0) => { tall = Math.min(tall, w * (leaf ? 3.1 : 4.9) / row.clientHeight * 100); /* a stem always reaches the water */ const i = document.createElement("i"); if (leaf) i.className = "leaf"; i.style.cssText = `--x:${x}%;--t:${tall}%;--w:${w}px;--pic:url("${ART}n-${leaf ? "leaf" : "lotus"}-${leaf ? k % 2 + 1 : k % 4 + 1}.webp");--turn:${k % 2 ? -1 : 1};--d:${Math.round(d)}ms`; i.style.height = tall + "%"; i.style.setProperty("--t", row.clientHeight * tall / 100 + "px"); row.append(i); return i; };
  function grove(row, n, lo, hi, size, dip = .5, calm = 0) { // taller at the sides, lower in the middle where the words are
    row.replaceChildren(); seed = 7 + n; for (let k = 0; k < n; k++) { const u = (k + .5 + (rnd() - .5) * .7) / n, side = Math.abs(u - .5) * 2, t = u < calm ? lo + 6 + rnd() * 12 : lo + (hi - lo) * (dip * side ** 1.3 + (1 - dip) * rnd()); plant(row, u * 100, t, size * (.8 + rnd() * .4) * (k % 4 === 2 ? 1.4 : 1), k, k % 4 === 2, side * 90 + rnd() * 320); }
  }
  const wake = h => { h.classList.add("early"); void h.offsetWidth; const go = () => requestAnimationFrame(() => requestAnimationFrame(() => h.classList.remove("early"))); document.fonts.ready.then(() => setTimeout(go, 120)); setTimeout(() => h.classList.remove("early"), 1500); };
  const code = (h, look) => { ShagunPoster.carry(GUEST); $(".code", h).innerHTML = ShagunPoster.qr(look); $(".code svg", h).setAttribute("aria-label", "QR code that opens a sample envelope"); };

  const MAKE = {
    scan(h) { code(h, "pond"); $(".hint", h).textContent = matchMedia("(pointer: coarse)").matches ? "Tap it to see what guests see" : "Scan it with your phone"; return () => { const p = phone(), t = innerWidth > 600; p ? grove($(".pond-row", h), t ? 12 : 9, 30, 92, t ? 84 : 46, .8) : grove($(".pond-row", h), 22, 34, 96, 58, .6, .52); }; },
    names(h) {
      const row = $(".pond-row", h), [a, b] = $$("input", h), hi = $(".hi", h), cta = $(".btn", h);
      const fit = () => { const n = Math.max(5, ...[a, b].map(i => [...(i.value || i.placeholder)].length)), most = phone() ? Math.min(innerWidth * .19, innerHeight * .1) : Math.min(innerWidth * .115, innerHeight * .2); h.style.setProperty("--size", Math.min(most, a.parentElement.clientWidth / (n * .6)) + "px"); }; // both names stay the same size
      const water = () => { // one lotus for each letter, always in the same place, so typing only adds
        const text = (a.value + b.value).replace(/\s/g, ""), n = text ? Math.min(26, [...text].length)  : 9, was = row.children.length, p = phone();
        while (row.children.length > n) row.lastChild.remove();
        for (let k = was; k < n; k++) { const x = 4 + (k * .618 + .05) % 1 * 92, side = Math.abs(x - 50) / 50, i = plant(row, x, p ? 42 + side * 12 + k * 37 % 14 : 34 + side * 40 + k * 37 % 17, (innerWidth < 600 ? 42 : p ? 74 : 62) * (k % 5 === 4 ? 1.4 : 1), k, k % 5 === 4); i.classList.add("out"); void i.offsetWidth; requestAnimationFrame(() => i.classList.remove("out")); }
      };
      const say = () => { const l = [a.value.trim(), b.value.trim()].filter(Boolean), c = l.join(" "); hi.textContent = c ? l.map(LifafaHindi.guess).join(" & ") : "अनन्या & रोहन"; if (LifafaHindi.has(c)) hi.textContent = ""; hi.style.opacity = c ? 1 : .55; fit(); water(); };
      [a, b].forEach((i, k) => { i.oninput = say; i.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); k || b.value ? cta.click() : b.focus(); } }; });
      cta.addEventListener("click", () => { const c = LifafaCouple.get(); if (a.value.trim() || b.value.trim()) if (!c.done) LifafaCouple.set({ ...c, one: a.value.trim(), two: b.value.trim() }); }); // the names are already filled in on the next page
      return () => { row.replaceChildren(); say(); };
    },
    word(h) { return () => { const p = phone(), t = p && innerWidth > 600; grove($(".back-row", h), p ? 10 : 24, 50, 100, t ? 84 : p ? 40 : 54, .7); grove($(".front-row", h), p ? 7 : 17, p ? 26 : 42, 66, t ? 104 : p ? 52 : 70, .75); }; },
    coin(h) {
      const num = $(".num", h), coin = $(".one", h), box = $(".sumup", h);
      const set = (t, play) => { num.textContent = t.slice(0, -1); box.setAttribute("aria-label", "₹" + t); const n = t.length - 1; box.style.setProperty("--size", Math.min((innerWidth - 2 * parseFloat(getComputedStyle($(".in", h)).left)) / (n * .6 + 1.5), innerHeight * (phone() ? innerHeight < 640 ? .15 : .24 : .46)) + "px"); if (play) { coin.classList.remove("drop"); void coin.offsetWidth; coin.classList.add("drop"); } };
      const press = b => { $$(".steps3 button", h).forEach(x => x.setAttribute("aria-pressed", x === b)); set(b.dataset.sum, true); }; $$(".steps3 button", h).forEach(b => { b.onclick = () => press(b); });
      return first => { const b = $('[aria-pressed="true"]', h); set(b.dataset.sum, first); };
    },
    flower(h) { code(h, "gold"); return () => {}; },
  };
  function start(h) { if (h.dataset.awake) return; h.dataset.awake = 1; const lay = MAKE[h.dataset.h](h); let was = 0; const run = first => { was = innerWidth; lay(first); }; run(true); wake(h); addEventListener("resize", () => { if (!h.hidden && innerWidth !== was) run(false); }); }
  window.LifafaHero = { start };
  document.querySelectorAll(".hero[data-h]:not([hidden])").forEach(start);
})();
