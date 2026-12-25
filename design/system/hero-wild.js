/* The moving parts of the four heroes. Plain JS, no library. */
(() => {
  const n = (new URLSearchParams(location.search).get("h") || "1").replace(/[^1-4]/g, "") || "1";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = (q, e = document) => e.querySelector(q);
  document.querySelectorAll("[data-h]").forEach(e => e.dataset.h === n ? e.hidden = false : e.remove());
  document.body.className = n === "3" ? "paper" : "dark";
  const hero = $(".hero"), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); }; // one slice of a longer move, eased at both ends

  // Sample guests. Not real people.
  const GIFTS = [["Rekha Mausi", "दूधो नहाओ, पूतो फलो", "hi", ""], ["Dadi and Dadu", "जुग जुग जियो", "hi", "gold"], ["The Sharma family", "सदा सुखी रहो", "hi", ""], ["Imran & Sana", "Mubarak ho!", "", "cream"], ["Office friends", "Come back soon!", "", ""],
    ["The Patil family", "खूप खूप शुभेच्छा", "mr", "cream"], ["Kabir", "So happy for you two", "", "gold"], ["Meera Bua", "सुखी रहो", "hi", ""], ["Nana and Nani", "खूब खुश रहो", "hi", "cream"], ["The Iyer family", "Wishing you joy", "", ""]];
  function gift([name, words, lang, look], tag = "div") {
    const e = document.createElement(tag), b = document.createElement("b"), s = document.createElement("span"); e.className = "gift " + look; b.textContent = name; s.textContent = words; if (lang) s.lang = lang; e.append(b, s); return e;
  }
  /* A loop that stops when the hero is off screen, the tab is hidden, or the visitor pauses it. */
  function loop(step) {
    let on = false, seen = true, paused = false, last = 0;
    const go = t => { if (!on) return; step(Math.min(.034, (t - last) / 1000 || .016), t / 1000); last = t; requestAnimationFrame(go); };
    const set = () => { const want = seen && !paused && !document.hidden; if (want && !on) { on = true; last = performance.now(); requestAnimationFrame(go); } else if (!want) on = false; };
    new IntersectionObserver(x => { seen = x[0].isIntersecting; set(); }).observe(hero); document.addEventListener("visibilitychange", set); set();
    const b = $(".pause", hero); if (b) b.addEventListener("click", () => { paused = !paused; b.setAttribute("aria-pressed", paused); b.textContent = paused ? "Play" : "Pause"; set(); });
  }

  const run = {
    /* 1. Break the seal. CSS transitions do the moving, so opening and closing can be interrupted at any point. */
    1() {
      const wax = $(".wax"), again = $(".again"), letter = $(".letter"), box = $(".petals"); let timer;
      const petals = Array.from({ length: 18 }, () => { const i = new Image(34, 34); i.src = "../art/looks/a-centre.webp"; i.alt = ""; box.append(i); return i; });
      function open(focus) {
        clearTimeout(timer); hero.classList.add("open"); again.hidden = false; wax.tabIndex = -1;
        if (focus) letter.querySelector("a").focus({ preventScroll: true });
        if (!still) petals.forEach((p, i) => {
          const a = Math.PI * (1.08 + .84 * (i / 17)) + (Math.random() - .5) * .2, d = 170 + Math.random() * 330, x = Math.cos(a) * d * 1.5, y = Math.sin(a) * d, s = .6 + Math.random() * 1.1, r = (Math.random() - .5) * 500;
          p.animate([{ transform: "translate(0,0) scale(.3)", opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(${s}) rotate(${r * .6}deg)`, opacity: 1, offset: .42, easing: "cubic-bezier(.4,0,.7,1)" }, { transform: `translate(${x * 1.25}px,${y + 620}px) scale(${s}) rotate(${r}deg)`, opacity: 0 }], { duration: 2300 + Math.random() * 900, easing: "cubic-bezier(.1,.8,.3,1)" });
        });
      }
      wax.addEventListener("click", () => open(true));
      again.addEventListener("click", () => { clearTimeout(timer); hero.classList.remove("open"); again.hidden = true; wax.tabIndex = 0; wax.focus({ preventScroll: true }); });
      if (still) open(); else timer = setTimeout(open, 3600); // nobody has to know the trick: it opens by itself
      addEventListener("scroll", () => { if (scrollY > 30 && !hero.classList.contains("open")) open(); }, { passive: true });
    },

    /* 2. Walk into the pond. One number, the scroll, drives everything, so scrolling back plays it backwards. */
    2() {
      const e = { sun: $(".sun"), a: $("h1 span"), b: $("h1 span + span"), ask: $(".ask"), far: $(".far"), lif: $(".lif"), flap: $(".lif .flap"), seal: $(".lif .seal"), card: $(".lif .card"), words: [...document.querySelectorAll(".lif .card > *")], l: $(".near.l"), r: $(".near.r"), stage: $(".stage") };
      let p = 0, target = 0, mx = 0, my = 0, tx = 0, ty = 0, on = false;
      const read = () => { const h = hero.querySelector(".after").offsetTop - hero.offsetTop - innerHeight; target = still ? 0 : clamp(scrollY / Math.max(1, h)); };
      function draw() {
        const h = e.stage.clientHeight, w = e.stage.clientWidth, go = part(p, .04, .5), out = part(p, .05, .3), open = part(p, .46, .59), rise = part(p, .56, .8), fill = part(p, .82, .98);
        e.sun.style.transform = `translate(${mx * -14}px,${my * -10}px) rotate(${p * 90}deg) scale(${mix(1, 1.5, go)})`;
        e.a.style.transform = `translate(${mx * 10 - out * w * 1.15}px,${my * 6}px)`; e.b.style.transform = `translate(${mx * 10 + out * w * 1.15}px,${my * 6}px)`;
        e.ask.style.transform = `translate(-50%,${-out * 60}px)`; e.ask.style.opacity = 1 - part(p, .04, .16); e.ask.style.visibility = p > .16 ? "hidden" : "visible";
        e.far.style.transform = `translate(calc(-50% + ${mx * 12}px),${go * h * .1}px) scale(${mix(1, 1.45, go)})`;
        const near = part(p, .02, .56); e.l.style.transform = `translate(${mx * 34 - near * w * .5}px,${my * 14 + near * h * .32}px) scale(${mix(1, 2.7, near)})`; e.r.style.transform = `translate(${mx * 34 + near * w * .5}px,${my * 14 + near * h * .32}px) scale(${mix(1, 2.7, near)})`;
        const s = mix(w < 760 ? .62 : .52, 1, go); e.lif.style.transform = `translate(${mx * 20}px,${mix(h * (w < 760 ? .24 : .27), h * .1 + rise * h * .1, go)}px) scale(${s}) rotate(${mix(-5, 0, go)}deg)`;
        e.flap.style.transform = `perspective(1400px) rotateX(${open * 180}deg)`; e.flap.style.zIndex = open > .5 ? 1 : 4;
        e.seal.style.transform = `translateY(${part(p, .43, .53) * h * .5}px) rotate(${part(p, .43, .53) * 70}deg)`; e.seal.style.opacity = 1 - part(p, .48, .53);
        // The card comes right out of the envelope, then grows into the paper of the next section.
        e.card.style.transform = `translateY(${mix(-rise * 112, -36, fill)}%) scale(${mix(1, Math.max(w / (e.lif.offsetWidth * .86), h / (e.lif.offsetHeight * .88)) * 2.1, fill)})`; e.card.style.zIndex = fill > 0 ? 7 : 2; for (const k of e.words) k.style.opacity = 1 - part(p, .84, .91);
        const pale = fill > .55; document.body.classList.toggle("paper", pale);
      }
      const tick = () => { p += (target - p) * .16; mx += (tx - mx) * .08; my += (ty - my) * .08; const rest = Math.abs(target - p) < .0004 && Math.abs(tx - mx) + Math.abs(ty - my) < .002; if (rest) { p = target; on = false; } draw(); if (on) requestAnimationFrame(tick); };
      const wake = () => { read(); if (!on) { on = true; requestAnimationFrame(tick); } };
      addEventListener("scroll", wake, { passive: true }); addEventListener("resize", wake);
      if (!still && matchMedia("(hover: hover)").matches) hero.addEventListener("pointermove", x => { tx = x.clientX / innerWidth * 2 - 1; ty = x.clientY / innerHeight * 2 - 1; wake(); });
      read(); p = target; draw();
    },

    /* 3. The ring. While a finger is down the ring is the finger; let go and it keeps its speed. */
    3() {
      const ring = $(".ring"), tilt = $(".tilt"), space = $(".space"), rear = ["green", "gold", "green", "cream", "green", "cream", "gold", "green", "cream", "green"];
      GIFTS.forEach((g, i) => { const it = document.createElement("div"), b = document.createElement("div"); it.className = "it"; b.className = "rear"; b.style.backgroundImage = `url("../art/looks/h-env-${rear[i]}.webp")`; it.append(gift(g), b); it.style.transform = `rotateY(${i * 36}deg) translateZ(var(--r))`; ring.append(it); });
      let a = -18, v = still ? 0 : 150, base = innerWidth <= 760 ? -27 : -17, lean = base, want = base, down = null, lastX = 0, lastT = 0; const IDLE = still ? 0 : 9;
      const draw = () => { ring.style.transform = `rotateY(${a}deg)`; tilt.style.transform = `rotateX(${lean}deg)`; };
      space.addEventListener("pointerdown", x => { if (x.button) return; down = x.pointerId; lastX = x.clientX; lastT = x.timeStamp; v = 0; space.setPointerCapture(down); });
      space.addEventListener("pointermove", x => { if (!still && x.pointerType === "mouse") want = base - (x.clientY / innerHeight - .5) * 8; if (x.pointerId !== down) return; const d = (x.clientX - lastX) * .22, t = Math.max(1, x.timeStamp - lastT); a += d; v = mix(v, d / t * 1000, .4); lastX = x.clientX; lastT = x.timeStamp; draw(); });
      const up = x => { if (x.pointerId !== down) return; down = null; if (x.timeStamp - lastT > 90 || still) v = 0; v = clamp(v, -520, 520); }; space.addEventListener("pointerup", up); space.addEventListener("pointercancel", up);
      space.addEventListener("keydown", x => { const d = { ArrowLeft: 1, ArrowRight: -1 }[x.key]; if (d) { x.preventDefault(); if (still) { a += d * 36; draw(); } else v += d * 90; } });
      let sy = scrollY; addEventListener("scroll", () => { if (!still) v = clamp(v + (scrollY - sy) * .35, -520, 520); sy = scrollY; }, { passive: true });
      draw(); if (still) { $(".pause").remove(); return; }
      loop(dt => { if (down === null) { v += ((v < 0 ? -IDLE : IDLE) - v) * (1 - Math.exp(-1.5 * dt)); a += v * dt; } lean += (want - lean) * (1 - Math.exp(-4 * dt)); draw(); });
    },

    /* 4. Water. A small height map is pushed by the pointer and the envelopes; the picture below is bent by its slope. */
    4() {
      const boats = $(".boats"), small = () => innerWidth <= 760, W = () => hero.clientWidth, H = () => hero.clientHeight, drops = [];
      const homes = [[.885, .28, 6], [.85, .55, -6], [.65, .79, 5], [.13, .63, -8], [.4, .82, 5]], homesSmall = [[.7, .47, 7], [.28, .58, -7], [.72, .67, 5]];
      let all = [];
      function place() {
        const list = !small() ? homes : H() < 720 ? [[.7, .5, 6], [.29, .6, -6]] : homesSmall; boats.replaceChildren(); all = list.map((q, i) => { const e = gift(GIFTS[[2, 1, 3, 0, 6][i]], "li"); boats.append(e); const b = { e, hx: q[0], hy: q[1], r: q[2], x: q[0] * W(), y: q[1] * H(), vx: 0, vy: 0, a: q[2], s: i * 1.7 }; b.w = e.offsetWidth; b.h = e.offsetHeight; grab(b); return b; }); show();
      }
      const show = () => all.forEach(b => { b.e.style.transform = `translate(${b.x - b.w / 2}px,${b.y - b.h / 2}px) rotate(${b.a}deg)`; });
      const drop = (x, y, r, s) => { if (drops.length < 8) drops.push([x / W(), 1 - y / H(), r / H(), s]); };
      function grab(b) {
        let id = null, ox, oy, lx, ly, lt; const at = x => { const r = hero.getBoundingClientRect(); return [x.clientX - r.left, x.clientY - r.top]; };
        b.e.addEventListener("pointerdown", x => { if (x.button) return; id = x.pointerId; b.held = true; b.e.setPointerCapture(id); [lx, ly] = at(x); ox = b.x - lx; oy = b.y - ly; lt = x.timeStamp; b.vx = b.vy = 0; drop(b.x, b.y, b.w * .35, .5); });
        b.e.addEventListener("pointermove", x => { if (x.pointerId !== id) return; const [px, py] = at(x), t = Math.max(1, x.timeStamp - lt) / 1000; b.vx = mix(b.vx, (px - lx) / t, .4); b.vy = mix(b.vy, (py - ly) / t, .4); b.x = px + ox; b.y = py + oy; lx = px; ly = py; lt = x.timeStamp; if (still) show(); });
        const up = x => { if (x.pointerId !== id) return; id = null; b.held = false; if (x.timeStamp - lt > 90 || still) b.vx = b.vy = 0; b.vx = clamp(b.vx, -2400, 2400); b.vy = clamp(b.vy, -2400, 2400); }; b.e.addEventListener("pointerup", up); b.e.addEventListener("pointercancel", up);
      }
      const water = still ? null : pond($(".water")); if (water) hero.classList.add("wet");
      let px, py, lastDrop = 0, wait; hero.addEventListener("pointermove", x => { const r = hero.getBoundingClientRect(), X = x.clientX - r.left, Y = x.clientY - r.top; if (px !== undefined) { const d = Math.hypot(X - px, Y - py); if (d > 5) drop(X, Y, 34, Math.min(.5, d / 90)); } px = X; py = Y; }, { passive: true });
      hero.addEventListener("pointerdown", x => { const r = hero.getBoundingClientRect(); drop(x.clientX - r.left, x.clientY - r.top, 46, 1.1); });
      const fit = () => { if (water) water.resize(); place(); }; let was = [0, 0]; addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(() => { if (W() !== was[0] || Math.abs(H() - was[1]) > 120) { was = [W(), H()]; fit(); } }, 150); });
      document.fonts.ready.then(() => { was = [W(), H()]; fit(); if (water) all.forEach((b, i) => setTimeout(() => drop(b.x, b.y, b.w * .45, 1), 200 + i * 230)); });
      if (still) { $(".pause").remove(); return; }
      loop((dt, t) => {
        for (const b of all) { if (b.held) { b.a += (clamp(b.vx * .02, -16, 16) - b.a) * .12; } else {
          b.vx += ((b.hx * W() - b.x) * 1.1 + Math.sin(t * .5 + b.s) * 14) * dt; b.vy += ((b.hy * H() - b.y) * 1.1 + Math.cos(t * .43 + b.s * 2) * 14) * dt; const k = Math.exp(-1.25 * dt); b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt;
          const mx = b.w * .5, my = b.h * .5; if (b.x < mx || b.x > W() - mx) { b.x = clamp(b.x, mx, W() - mx); b.vx *= -.6; } if (b.y < my || b.y > H() - my) { b.y = clamp(b.y, my, H() - my); b.vy *= -.6; }
          b.a += (b.r + Math.sin(t * .6 + b.s) * 2.5 + clamp(b.vx * .015, -14, 14) - b.a) * (1 - Math.exp(-3 * dt)); }
          const sp = Math.hypot(b.vx, b.vy); if (sp > 60 && Math.random() < .5) drop(b.x, b.y, b.h * .5, Math.min(.55, sp / 1500)); }
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.7, d = Math.hypot(dx, dy) || 1, need = (a.w + b.w) * .48; if (d < need) { const f = (need - d) * 9 * dt; if (!a.held) { a.vx -= dx / d * f * 14; a.vy -= dy / d * f * 8; } if (!b.held) { b.vx += dx / d * f * 14; b.vy += dy / d * f * 8; } } }
        if (t - lastDrop > 1.8) { lastDrop = t; const b = all[Math.floor(Math.random() * all.length)]; if (b) drop(b.x, b.y, b.h * .7, .35); }
        show(); if (water) water.step(drops.splice(0));
      });
    },
  };

  /* WebGL2 water. Returns null where it cannot run; the plain headline then stays visible. */
  function pond(c) {
    const g = c.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }); if (!g || !g.getExtension("EXT_color_buffer_float") || !g.getExtension("OES_texture_float_linear")) return null;
    const V = "#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}", head = "#version 300 es\nprecision highp float;in vec2 u;out vec4 o;";
    const SIM = head + `uniform sampler2D s;uniform vec2 px;uniform float asp;uniform vec4 d[8];uniform int n;
      void main(){vec2 q=texture(s,u).rg;float m=(texture(s,u+vec2(px.x,0)).r+texture(s,u-vec2(px.x,0)).r+texture(s,u+vec2(0,px.y)).r+texture(s,u-vec2(0,px.y)).r)*.25;
      float v=(q.g+(m-q.r)*1.55)*.988;float h=(q.r+v)*.998;for(int i=0;i<n;i++){vec2 e=(u-d[i].xy)*vec2(asp,1.);h-=d[i].w*.5*smoothstep(1.,0.,length(e)/d[i].z);}o=vec4(clamp(h,-3.,3.),v,0,1);}`;
    const DRAW = head + `uniform sampler2D s,t;uniform vec2 px;void main(){float l=texture(s,u-vec2(px.x,0)).r,r=texture(s,u+vec2(px.x,0)).r,b=texture(s,u-vec2(0,px.y)).r,a=texture(s,u+vec2(0,px.y)).r;vec2 k=vec2(l-r,b-a);
      vec3 c=texture(t,u+k*.055).rgb;float sh=dot(normalize(vec3(k*2.4,1.)),normalize(vec3(-.45,.6,.75)));c*=mix(1.,.62+sh*.52,.9);c+=vec3(.95,.8,.5)*pow(max(sh,0.),26.)*smoothstep(.015,.16,length(k))*.5;o=vec4(c,1);}`;
    const make = f => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h); } g.bindAttribLocation(p, 0, "p"); g.linkProgram(p); return p; };
    const sim = make(SIM), draw = make(DRAW), U = (p, k) => g.getUniformLocation(p, k); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    let sw, sh, A, B; const pic = g.createTexture(), art = ["a-ground", "h-gold"].map(k => { const i = new Image(); i.src = `../art/looks/${k}.webp`; i.onload = () => paint(); return i; });
    const tex = (t, f) => { g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); };
    const buf = () => { const t = g.createTexture(), f = g.createFramebuffer(); tex(t, g.LINEAR); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, sw, sh, 0, g.RGBA, g.HALF_FLOAT, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); return { t, f }; };
    /* The pond floor: painted once, then only bent. The words are measured from the real h1 so the two always match. */
    function paint() {
      if (!c.width) return; const k = document.createElement("canvas"), w = k.width = c.width, h = k.height = c.height, z = w / c.clientWidth, x = k.getContext("2d"), css = getComputedStyle(document.documentElement);
      const f = x.createRadialGradient(w * .4, h * .35, 0, w * .4, h * .35, Math.hypot(w, h) * .75); f.addColorStop(0, "#1F6456"); f.addColorStop(.55, "#164A3E"); f.addColorStop(1, "#0E3129"); x.fillStyle = f; x.fillRect(0, 0, w, h);
      if (art[1].complete && art[1].naturalWidth) { const s = Math.min(w, h) * 1.35; x.globalAlpha = .2; x.drawImage(art[1], w * .74 - s / 2, h * .5 - s / 2, s, s); }
      if (art[0].complete && art[0].naturalWidth) for (const [a, b, s, o] of [[.02, .92, .34, .5], [.98, .1, .3, .42], [.66, 1.02, .24, .5], [.3, .04, .15, .4], [1, .82, .2, .5], [.2, .98, .15, .42]]) { const q = s * Math.min(w, h * 1.4); x.save(); x.globalAlpha = 1; x.translate(a * w, b * h); x.rotate(a * 9); x.filter = "brightness(.62) saturate(1.3) hue-rotate(45deg)"; x.globalAlpha = o + .35; x.drawImage(art[0], -q / 2, -q / 2, q, q); x.restore(); }
      x.globalAlpha = 1; x.fillStyle = css.getPropertyValue("--khadi-50").trim(); x.textBaseline = "alphabetic"; const R = c.getBoundingClientRect();
      for (const s of hero.querySelectorAll("h1 span")) { const cs = getComputedStyle(s), r = s.getBoundingClientRect(), size = parseFloat(cs.fontSize); x.font = `400 ${size * z}px "Rozha One"`; x.letterSpacing = parseFloat(cs.letterSpacing) * z + "px"; const m = x.measureText("H"), box = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; x.fillText(s.textContent, (r.left - R.left) * z, (r.top - R.top) * z + (r.height * z - box) / 2 + m.fontBoundingBoxAscent); }
      tex(pic, g.LINEAR); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); show();
    }
    const show = () => { if (!A) return; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, c.width, c.height); g.useProgram(draw); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, pic); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.uniform1i(U(draw, "s"), 0); g.uniform1i(U(draw, "t"), 1); g.uniform2f(U(draw, "px"), 1 / sw, 1 / sh); g.drawArrays(g.TRIANGLES, 0, 3); };
    return {
      resize() { const z = Math.min(devicePixelRatio || 1, 1.5); c.width = Math.round(c.clientWidth * z); c.height = Math.round(c.clientHeight * z); sh = 200; sw = Math.max(90, Math.round(sh * c.clientWidth / c.clientHeight)); for (const q of [A, B]) if (q) { g.deleteTexture(q.t); g.deleteFramebuffer(q.f); } A = buf(); B = buf(); paint(); },
      step(d) { if (!A) return; for (let i = 0; i < 2; i++) { g.bindFramebuffer(g.FRAMEBUFFER, B.f); g.viewport(0, 0, sw, sh); g.useProgram(sim); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.uniform1i(U(sim, "s"), 0); g.uniform2f(U(sim, "px"), 1 / sw, 1 / sh); g.uniform1f(U(sim, "asp"), sw / sh); g.uniform1i(U(sim, "n"), i ? 0 : d.length); if (!i && d.length) g.uniform4fv(U(sim, "d"), new Float32Array(d.flat())); g.drawArrays(g.TRIANGLES, 0, 3); [A, B] = [B, A]; } show(); },
    };
  }
  run[n]();
})();
