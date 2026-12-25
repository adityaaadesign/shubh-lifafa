/* The landing page hero: a headline under moving water, with guests' envelopes floating on top. Plain JS, no library.
   Picked by the owner from hero-options-3.html (number 4). */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = q => hero.querySelector(q), hero = document.querySelector(".hero");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;

  // Sample guests. Not real people.
  const GIFTS = [["Rekha Mausi", "दूधो नहाओ, पूतो फलो", "hi", ""], ["Dadi and Dadu", "जुग जुग जियो", "hi", "gold"], ["The Sharma family", "सदा सुखी रहो", "hi", ""], ["Imran & Sana", "Mubarak ho!", "", "cream"], ["Office friends", "Come back soon!", "", ""],
    ["The Patil family", "खूप खूप शुभेच्छा", "mr", "cream"], ["Kabir", "So happy for you two", "", "gold"], ["Meera Bua", "सुखी रहो", "hi", ""], ["Nana and Nani", "खूब खुश रहो", "hi", "cream"], ["The Iyer family", "Wishing you joy", "", ""]];
  function gift([name, words, lang, look], tag = "div") {
    const e = document.createElement(tag), b = document.createElement("b"), s = document.createElement("span"); e.className = "gift " + look; b.textContent = name; s.textContent = words; if (lang) s.lang = lang; e.append(b, s); return e;
  }
  /* Moves for a few seconds, then lies still until someone touches it. So it never distracts, needs no pause button and saves battery. */
  function loop(step, busy) {
    const PLAY = 4600; let on = false, seen = false, last = 0, clock = 0, until = 0;
    const go = now => { if (!on) return; if (busy()) until = Math.max(until, now + 1400); const left = until - now; if (left <= 0) { on = false; return; } const calm = clamp(left / 1300), dt = Math.min(.034, (now - last) / 1000 || .016); clock += dt * calm; step(dt, clock, calm); last = now; requestAnimationFrame(go); };
    const wake = () => { if (!seen || document.hidden) return; until = performance.now() + PLAY; if (!on) { on = true; last = performance.now(); requestAnimationFrame(go); } };
    new IntersectionObserver(x => { seen = x[0].isIntersecting; if (seen) wake(); else on = false; }).observe(hero);
    document.addEventListener("visibilitychange", () => { if (document.hidden) on = false; else wake(); });
    for (const k of ["pointermove", "pointerdown", "headline"]) hero.addEventListener(k, wake, { passive: true });
  }

  /* The pond. */
  {
    const boats = $(".boats"), W = () => hero.clientWidth, H = () => hero.clientHeight, drops = [];
    /* Five cards wrap around the heading, from the owner's drawing: down the right side, then along the bottom to the left.
       Tall screens: two staggered columns that start beside the last short word. Heights come from the real text, so nothing collides. */
    const tall = matchMedia("(max-width: 760px), (max-aspect-ratio: 1/1)"), cards = [GIFTS[2], GIFTS[6], GIFTS[3], [...GIFTS[1].slice(0, 3), "gold flip"], GIFTS[0]];
    let all = [];
    function place() {
      boats.replaceChildren(); const box = hero.getBoundingClientRect(), at = q => $(q).getBoundingClientRect(), top = at("h1").bottom - box.top, end = at(".foot").top - box.top, line = at("h1").height / 3, edge = parseFloat(getComputedStyle($(".nav")).paddingLeft);
      all = cards.map((g, i) => {
        const e = gift(g, "li"); boats.append(e); const w = e.offsetWidth, h = e.offsetHeight, right = W() - edge - w / 2, left = edge + w / 2; let x, y;
        if (tall.matches) { const y0 = top - line + h / 2 + 12, step = (end - 24 - h / 2 - y0) / 2.5; x = i < 3 ? right : left; y = y0 + step * (i < 3 ? i : i - 1.5); }
        else { const step = (right - left) / 3, low = (top + end) / 2 + h * .12, corner = low - h * .5; x = i < 2 ? right : right - step * (i - 1); y = i === 0 ? Math.max(corner - step, 88 + h / 2) : i === 1 ? corner : low + (i === 3 ? h * .08 : 0); }
        const r = [-5, 4, -3, 3, -5][i];
        const b = { e, hx: x / W(), hy: y / H(), r, x, y, vx: 0, vy: 0, a: r, s: i * 1.7, w, h }; grab(b); return b;
      }); show();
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
    if (still) return;
    loop((dt, t, calm) => {
      const pull = mix(9, 1.1, calm), drag = mix(5, 1.25, calm); // as the water calms, every card settles exactly into its place
        for (const b of all) { if (b.held) { b.a += (clamp(b.vx * .02, -16, 16) - b.a) * .12; } else {
        b.vx += ((b.hx * W() - b.x) * pull + Math.sin(t * .5 + b.s) * 8 * calm) * dt; b.vy += ((b.hy * H() - b.y) * pull + Math.cos(t * .43 + b.s * 2) * 8 * calm) * dt; const k = Math.exp(-drag * dt); b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt;
        const mx = b.w * .5, my = b.h * .5; if (b.x < mx || b.x > W() - mx) { b.x = clamp(b.x, mx, W() - mx); b.vx *= -.6; } if (b.y < my || b.y > H() - my) { b.y = clamp(b.y, my, H() - my); b.vy *= -.6; }
        b.a += (b.r + Math.sin(t * .6 + b.s) * 1.5 * calm + clamp(b.vx * .015, -14, 14) - b.a) * (1 - Math.exp(-3 * dt)); }
        const sp = Math.hypot(b.vx, b.vy); if (sp > 60 && Math.random() < .5) drop(b.x, b.y, b.h * .5, Math.min(.55, sp / 1500)); }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.7, d = Math.hypot(dx, dy) || 1, need = (a.w + b.w) * .48; if (d < need) { const f = (need - d) * 9 * dt; if (!a.held) { a.vx -= dx / d * f * 14; a.vy -= dy / d * f * 8; } if (!b.held) { b.vx += dx / d * f * 14; b.vy += dy / d * f * 8; } } }
      if (calm === 1 && t - lastDrop > 1.8) { lastDrop = t; const b = all[Math.floor(Math.random() * all.length)]; if (b) drop(b.x, b.y, b.h * .7, .35); }
      show(); if (water) water.step(drops.splice(0));
    }, () => all.some(b => b.held || Math.hypot(b.vx, b.vy) > 26));
    hero.addEventListener("headline", fit); // the words changed: paint the pond floor again
  }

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
    let sw, sh, A, B; const pic = g.createTexture(), art = ["w-pad", "w-gold"].map(k => { const i = new Image(); i.src = `../art/looks/${k}.webp`; i.onload = () => paint(); return i; });
    const tex = (t, f) => { g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); };
    const buf = () => { const t = g.createTexture(), f = g.createFramebuffer(); tex(t, g.LINEAR); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, sw, sh, 0, g.RGBA, g.HALF_FLOAT, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); return { t, f }; };
    /* The pond floor: painted once, then only bent. The words are measured from the real h1 so the two always match. */
    function paint() {
      if (!c.width) return; const k = document.createElement("canvas"), w = k.width = c.width, h = k.height = c.height, z = w / c.clientWidth, x = k.getContext("2d"), css = getComputedStyle(document.documentElement);
      const f = x.createRadialGradient(w * .5, h * .35, 0, w * .5, h * .35, Math.hypot(w, h) * .75); f.addColorStop(0, "#1F6456"); f.addColorStop(.55, "#164A3E"); f.addColorStop(1, "#0E3129"); x.fillStyle = f; x.fillRect(0, 0, w, h);
      if (art[1].complete && art[1].naturalWidth) { const s = Math.min(w, h) * 1.35; x.globalAlpha = .14; x.drawImage(art[1], w * .5 - s / 2, h * .5 - s / 2, s, s); }
      if (art[0].complete && art[0].naturalWidth) for (const [a, b, s, o] of [[-.04, .64, .22, .3], [1.03, .42, .24, .3], [.5, 1.05, .22, .3]]) { const q = s * Math.min(w, h * 1.4); x.save(); x.globalAlpha = 1; x.translate(a * w, b * h); x.rotate(a * 9); x.filter = "brightness(.62) saturate(1.3) hue-rotate(45deg)"; x.globalAlpha = o + .35; x.drawImage(art[0], -q / 2, -q / 2, q, q); x.restore(); }
      x.globalAlpha = 1; x.fillStyle = css.getPropertyValue("--khadi-50").trim(); x.textBaseline = "alphabetic"; const R = c.getBoundingClientRect();
      for (const s of hero.querySelectorAll("h1 span")) { const cs = getComputedStyle(s), at = document.createRange(); at.selectNodeContents(s); const r = at.getBoundingClientRect(), size = parseFloat(cs.fontSize); x.font = `400 ${size * z}px "Rozha One"`; x.letterSpacing = parseFloat(cs.letterSpacing) * z + "px"; const m = x.measureText("H"), box = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; x.fillText(s.textContent, (r.left - R.left) * z, (r.top - R.top) * z + (r.height * z - box) / 2 + m.fontBoundingBoxAscent); }
      tex(pic, g.LINEAR); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); show();
    }
    const show = () => { if (!A) return; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, c.width, c.height); g.useProgram(draw); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, pic); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.uniform1i(U(draw, "s"), 0); g.uniform1i(U(draw, "t"), 1); g.uniform2f(U(draw, "px"), 1 / sw, 1 / sh); g.drawArrays(g.TRIANGLES, 0, 3); };
    return {
      resize() { const z = Math.min(devicePixelRatio || 1, 1.5); c.width = Math.round(c.clientWidth * z); c.height = Math.round(c.clientHeight * z); sh = 200; sw = Math.max(90, Math.round(sh * c.clientWidth / c.clientHeight)); for (const q of [A, B]) if (q) { g.deleteTexture(q.t); g.deleteFramebuffer(q.f); } A = buf(); B = buf(); paint(); },
      step(d) { if (!A) return; for (let i = 0; i < 2; i++) { g.bindFramebuffer(g.FRAMEBUFFER, B.f); g.viewport(0, 0, sw, sh); g.useProgram(sim); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.uniform1i(U(sim, "s"), 0); g.uniform2f(U(sim, "px"), 1 / sw, 1 / sh); g.uniform1f(U(sim, "asp"), sw / sh); g.uniform1i(U(sim, "n"), i ? 0 : d.length); if (!i && d.length) g.uniform4fv(U(sim, "d"), new Float32Array(d.flat())); g.drawArrays(g.TRIANGLES, 0, 3); [A, B] = [B, A]; } show(); },
    };
  }
})();
