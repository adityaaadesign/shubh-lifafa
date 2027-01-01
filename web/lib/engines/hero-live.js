/* The landing hero: a flower rangoli of thousands of petals, drawn live. Sweep it and it settles back.
   Plain WebGL2, no library. It draws only while something moves. Without WebGL the page keeps its words and the gold flower. */
  const STILL = typeof matchMedia === "undefined" ? { matches: true } : matchMedia("(prefers-reduced-motion: reduce)"); // also imported while the page is made on the server
  const mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* ---- small WebGL kit ---- */
  const HEAD = `#version 300 es
    precision highp float; out vec4 o;`;
  function prog(g, vs, fs) {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const at = {}; const u = n => at[n] ??= g.getUniformLocation(p, n); return { p, u };
  }
  function tex(g, src, { mip = false, repeat = false } = {}) {
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); const w = repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); if (mip) g.generateMipmap(g.TEXTURE_2D); return t;
  }
  const paper = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

  /* Many small painted pieces, drawn in one go. 8 numbers each: x y size turn | tile shade squash lift */
  function sprites(g, atlas) {
    const P = prog(g, `#version 300 es
      layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec2 res; out vec2 uv; out float shade;
      void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1), c = (q - .5) * vec2(1., b.z); float s = sin(a.w), k = cos(a.w); c = mat2(k, s, -s, k) * c * a.z * (1. + b.w); uv = (vec2(mod(b.x, 4.), floor(b.x / 4.)) + q) / 4.; shade = b.y; vec2 p = (a.xy + c) / res * 2. - 1.; gl_Position = vec4(p.x, -p.y, 0, 1); }`,
      HEAD.replace("out vec4 o;", "out vec4 o; in vec2 uv; in float shade; uniform sampler2D art;") + `void main() { vec4 c = texture(art, uv); o = vec4(c.rgb * shade, c.a); }`);
    const T = tex(g, atlas, { mip: true }), buf = g.createBuffer(), vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf);
    for (const i of [0, 1]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, i * 16); g.vertexAttribDivisor(i, 1); }
    return (data, n, w, h) => { g.useProgram(P.p); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, data, g.DYNAMIC_DRAW); g.bindTexture(g.TEXTURE_2D, T); g.uniform2f(P.u("res"), w, h); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); };
  }

  /* ---- painted flowers, made once ---- */
  const tile = (x, i, draw, S = 256) => { x.save(); x.translate((i % 4 + .5) * S, ((i / 4 | 0) + .5) * S); draw(x); x.restore(); };
  function leaf(x, a = "#1d4a26", b = "#5f8f3d") { x.beginPath(); x.moveTo(0, -122); x.bezierCurveTo(46, -70, 44, 50, 0, 122); x.bezierCurveTo(-44, 50, -46, -70, 0, -122); const f = x.createLinearGradient(-40, 0, 40, 0); f.addColorStop(0, b); f.addColorStop(.48, a); f.addColorStop(.52, "#86a955"); f.addColorStop(1, a); x.fillStyle = f; x.fill(); x.strokeStyle = "rgba(220,230,150,.35)"; x.lineWidth = 2; for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 22 + 14); x.quadraticCurveTo(18, i * 22, 32, i * 22 - 16); x.moveTo(0, i * 22 + 14); x.quadraticCurveTo(-18, i * 22, -32, i * 22 - 16); x.stroke(); } }
  function petal(x, c, long = 1) { x.beginPath(); x.moveTo(0, 104); x.bezierCurveTo(-88 / long, 40, -84 / long, -70, -14, -104); x.quadraticCurveTo(0, -92, 14, -104); x.bezierCurveTo(84 / long, -70, 88 / long, 40, 0, 104); const f = x.createLinearGradient(-30, 104, 30, -104); f.addColorStop(0, c[0]); f.addColorStop(.4, c[1]); f.addColorStop(1, c[2]); x.shadowColor = "rgba(5,18,12,.6)"; x.shadowBlur = 18; x.shadowOffsetX = 5; x.shadowOffsetY = 9; x.fillStyle = f; x.fill(); x.shadowColor = "transparent"; x.save(); x.clip(); x.strokeStyle = "rgba(255,255,255,.16)"; x.lineWidth = 5; for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(0, 104); x.quadraticCurveTo(i * 22 / long, 0, i * 16 / long, -104); x.stroke(); } x.restore(); }

  const MAKE = {
    /* A flower rangoli made of thousands of petals. Sweep it and it settles back */
    petals(h, g) {
      const [art, x] = paper(1024); [["#a8360a", "#ee7a12", "#ffb347"], ["#b86a06", "#f4b01c", "#ffe07a"], ["#4d0714", "#a31a30", "#dc4a5e"], ["#a9a37c", "#efe9d2", "#fffef6"], ["#8a2a06", "#d95a0a", "#f98d2a"], ["#a55c06", "#e79a12", "#ffcb4d"], ["#3f0510", "#861428", "#c23a50"]].forEach((c, i) => tile(x, i, x => petal(x, c, i === 3 ? 1.35 : 1))); tile(x, 7, x => { x.shadowColor = "rgba(5,18,12,.6)"; x.shadowBlur = 16; x.shadowOffsetY = 8; leaf(x, "#2a6a35", "#7fb055"); });
      const draw = sprites(g, art); let W, H, N, a, D, cx, cy, R, T = 0;
      const pick = (r, t) => { // which flower goes where, from the middle out
        const lobe = (n, off = 0) => Math.abs(Math.cos(t * n / 2 + off));
        if (r < .075) return 2; if (r < .125) return 3; if (r < .33) { const e = .17 + .155 * lobe(8) ** .7; return r < e - .035 ? 0 : r < e ? 3 : 7; } if (r < .365) return 1;
        if (r < .60) { const e = .40 + .19 * lobe(16) ** .8; return r < e - .05 ? (r < e - .11 ? 2 : 0) : r < e ? 1 : 3; } if (r < .635) return 7; if (r < .665) return 1;
        const e = .70 + .27 * lobe(16, Math.PI / 2) ** .62; return r < e - .075 ? (r < e - .17 ? 1 : 0) : r < e - .035 ? 3 : r < e ? 2 : -1;
      };
      return {
        size(w, hh) {
          W = w; H = hh; seed = 3; const ph = w < 900; const bb = (h.querySelector(".in > :last-child") ?? h.querySelector(".btn")).getBoundingClientRect().bottom - h.getBoundingClientRect().top; /* on phones the flower starts below the last words, and shrinks a little so more of it shows */ R = ph ? Math.min(w * .56, 420, Math.max(w * .44, (hh - bb - 34) / 2)) : Math.min(hh * .52, w * .31); cx = ph ? w * .5 : w * .725; cy = ph ? bb + 22 + R : hh * .53; const s = ph ? 14 : 19, gap = s * .47, want = Math.min(9500, Math.round(R * R * Math.PI / (gap * gap))), L = []; for (let i = 0; i < want; i++) { const r = Math.sqrt((i + .5) / want), t = i * 2.399963, k = pick(r, t); if (k < 0) continue; L.push([r, t, k]); } L.sort((p, q) => q[0] - p[0]);
          N = L.length; a = { hx: new Float32Array(N), hy: new Float32Array(N), x: new Float32Array(N), y: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), r: new Float32Array(N), hr: new Float32Array(N), s: new Float32Array(N), k: new Uint8Array(N), w: new Float32Array(N), sh: new Float32Array(N) }; D = new Float32Array(N * 8);
          L.forEach(([r, t, k], i) => { const j = gap * .35; a.hx[i] = a.x[i] = cx + Math.cos(t) * r * R + (rnd() - .5) * j; a.hy[i] = a.y[i] = cy + Math.sin(t) * r * R + (rnd() - .5) * j; a.hr[i] = a.r[i] = t + Math.PI / 2 + (rnd() - .5) * 1.3; a.s[i] = s * (.86 + rnd() * .36); a.k[i] = k < 3 && rnd() < .4 ? k + 4 - (k === 2 ? 0 : 0) : k; a.sh[i] = .84 + rnd() * .24; }); T = 9;
        },
        begin() { T = 0; const from = [W * 1.05, H * 1.1]; for (let i = 0; i < N; i++) { const q = Math.hypot(a.hx[i] - cx, a.hy[i] - cy) / R; a.x[i] = from[0] + rnd() * 160; a.y[i] = from[1] + rnd() * 200; a.w[i] = -(q * .75 + rnd() * .35); a.r[i] = rnd() * TAU; } }, // thrown in by the handful, the middle first
        step(dt, p) {
          T += dt; let go = 0; const Rr = W < 900 ? 46 : 78, sp = Math.hypot(p.vx, p.vy);
          for (let i = 0; i < N; i++) {
            if (a.w[i] < 0) { a.w[i] = Math.min(0, a.w[i] + dt); go++; continue; } if (p.on && sp > .4) { const dx = a.x[i] - p.x, dy = a.y[i] - p.y, q = dx * dx + dy * dy; if (q < Rr * Rr) { const d = Math.sqrt(q) + 1, k = 1 - d / Rr, z = Math.min(sp, 34) * k; a.vx[i] += p.vx * .24 * k + dx / d * z * .3 + (rnd() - .5) * z * .3; a.vy[i] += p.vy * .24 * k + dy / d * z * .3 + (rnd() - .5) * z * .3; a.w[i] = .5 + rnd() * .9; } }
            if (a.w[i] > 0) { a.w[i] = Math.max(0, a.w[i] - dt); a.vx[i] *= .87; a.vy[i] *= .87; a.r[i] += (a.vx[i] - a.vy[i]) * .035; go++; }
            else { const dx = a.hx[i] - a.x[i], dy = a.hy[i] - a.y[i]; if (Math.abs(dx) + Math.abs(dy) + Math.abs(a.vx[i]) + Math.abs(a.vy[i]) < .15) { a.x[i] = a.hx[i]; a.y[i] = a.hy[i]; a.vx[i] = a.vy[i] = 0; continue; } a.vx[i] = (a.vx[i] + dx * .011) * .84; a.vy[i] = (a.vy[i] + dy * .011) * .84; a.r[i] += (a.hr[i] - a.r[i]) * .06; go++; }
            a.x[i] += a.vx[i]; a.y[i] += a.vy[i];
          } return go > 0;
        },
        draw() { for (let i = 0, o = 0; i < N; i++, o += 8) { const v = Math.min(.9, (Math.abs(a.vx[i]) + Math.abs(a.vy[i])) * .035); D[o] = a.x[i]; D[o + 1] = a.y[i]; D[o + 2] = a.s[i] * 1.35; D[o + 3] = a.r[i]; D[o + 4] = a.k[i]; D[o + 5] = a.sh[i]; D[o + 6] = 1 - v * .4; D[o + 7] = v; } g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); draw(D, N, W, H); },
      };
    },

  };

  async function start(h) {
    if (h.dataset.awake) return; h.dataset.awake = 1; const c = h.querySelector("canvas"), g = c.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" }); if (!g) return; await document.fonts.ready;
    let it; try { it = await MAKE[h.dataset.h](h, g); } catch (e) { console.warn("hero", h.dataset.h, e.message); return; }
    const p = { x: 0, y: 0, vx: 0, vy: 0, on: false, down: false, touch: false }; let last = 0, raf = 0, seen = true, still = false, w = 0, hh = 0, slow = 0, stuck = 0, tired = 0, frames = 0, cap = 2;
    const fit = () => { w = h.clientWidth; hh = h.clientHeight; if (!w) return; const d = Math.min(cap, devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(hh * d); g.viewport(0, 0, c.width, c.height); };
    const wake = () => { if (!raf && !still && seen && !document.hidden && !h.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
    let rest = 0; const tick = now => {
      raf = 0; if (h.hidden) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; if (last && now - last > 30) slow++; stuck = last && now - last > 75 ? stuck + 1 : 0; // only slow frames in a row count: a busy moment while the page loads is not a weak phone
      if (stuck === 5 && cap > 1) { cap = 1; fit(); } if (stuck > 14) { stuck = 0; tired++; still = true; cap = 1; fit(); it.size(w, hh); it.draw(); return; } // too weak right now: show the finished picture and rest until the next touch
      last = now; if (++frames === 50) { if (slow > 25 && cap > 1) { cap = 1; fit(); } frames = slow = 0; } // a slow phone gets fewer pixels, not fewer frames
      rest += dt; let go = false; while (rest > 1 / 120) { go = it.step(1 / 60, p); rest -= 1 / 60; p.vx *= .6; p.vy *= .6; } it.draw(); if (go || p.on) raf = requestAnimationFrame(tick);
    };
    const move = e => { const b = h.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (p.on) { p.vx = mix(p.vx, x - p.x, .6); p.vy = mix(p.vy, y - p.y, .6); } p.x = x; p.y = y; p.on = true; p.touch = e.pointerType !== "mouse"; if (tired < 3) still = false; wake(); }, out = () => { p.on = p.down = false; wake(); };
    h.addEventListener("pointermove", move, { passive: true }); h.addEventListener("pointerdown", e => { p.on = false; move(e); p.down = true; }, { passive: true }); h.addEventListener("pointerup", e => { p.down = false; if (e.pointerType !== "mouse") out(); }); h.addEventListener("pointercancel", out); h.addEventListener("pointerleave", out);
    fit(); it.size(w, hh); if (!STILL.matches) it.begin(); it.draw(); h.classList.add("live"); wake(); if (STILL.matches) { cancelAnimationFrame(raf); raf = 0; }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(h); document.addEventListener("visibilitychange", wake); let was = [w, hh]; new ResizeObserver(() => { const n = [h.clientWidth, h.clientHeight]; if (!n[0] || n[0] === was[0] && Math.abs(n[1] - was[1]) < 90) return; was = n; fit(); it.size(w, hh); it.draw(); wake(); }).observe(h);
    h.stats = () => ({ cap, still, tired, moving: !!raf, w: c.width, h: c.height });
  }
  export { start };
